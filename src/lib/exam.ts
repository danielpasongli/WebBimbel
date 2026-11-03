/**
 * Mesin ujian — PRD §8.2–8.4, FR-09..FR-13, kontrak operasi §13.
 * Semua keputusan waktu memakai jam server setelah lock baris attempt diperoleh.
 */
import { and, asc, desc, eq, gt, inArray, lt, sql } from "drizzle-orm";
import { db, schema, type Tx } from "@/db";
import type { AttemptSnapshot } from "@/db/schema";
import { scoreAttempt } from "./scoring";
import { enqueue } from "./jobs";
import { notify } from "./notify";
import { audit, track } from "./audit";
import { randomToken, sha256, shuffle } from "./utils";

const { attempts, attemptQuestions, answers, submissions, scoreVersions, examEvents, examForms, examProfiles, formItems, questionVersions, questionOptions, entitlements, products } = schema;

export class ExamError extends Error {
  constructor(public code: string, message: string, public status = 400, public extra?: Record<string, unknown>) {
    super(message);
  }
}

function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

// ---------------------------------------------------------------------------
// Entitlement
// ---------------------------------------------------------------------------
export async function getActiveEntitlement(userId: string, productId: string, tx?: Tx) {
  const rows = await (tx ?? db)
    .select()
    .from(entitlements)
    .where(and(eq(entitlements.userId, userId), eq(entitlements.productId, productId), eq(entitlements.status, "ACTIVE"), gt(entitlements.endsAt, new Date())))
    .orderBy(desc(entitlements.endsAt))
    .limit(1);
  return rows[0] ?? null;
}

export async function hasProductAccess(userId: string, productId: string) {
  const [p] = await db.select({ isFree: products.isFree }).from(products).where(eq(products.id, productId));
  if (p?.isFree) return true;
  return !!(await getActiveEntitlement(userId, productId));
}

// ---------------------------------------------------------------------------
// Preflight & start (FR-09)
// ---------------------------------------------------------------------------
export async function preflight(userId: string, eventId: string) {
  const [ev] = await db
    .select({ event: examEvents, form: examForms, profile: examProfiles, product: products })
    .from(examEvents)
    .innerJoin(examForms, eq(examForms.id, examEvents.formId))
    .innerJoin(examProfiles, eq(examProfiles.id, examForms.profileId))
    .innerJoin(products, eq(products.id, examEvents.productId))
    .where(eq(examEvents.id, eventId));
  if (!ev) throw new ExamError("not_found", "Event tidak ditemukan", 404);
  const now = new Date();
  const ent = ev.product.isFree ? null : await getActiveEntitlement(userId, ev.product.id);
  const existing = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.eventId, eventId)))
    .orderBy(desc(attempts.createdAt));
  const itemCount = await db.select({ c: sql<number>`count(*)::int` }).from(formItems).where(eq(formItems.formId, ev.form.id));
  const competitive = ev.event.mode === "competitive";
  const issues: string[] = [];
  if (ev.event.status !== "PUBLISHED") issues.push("Event belum dipublikasikan.");
  if (!ev.product.isFree && !ent) issues.push("Kamu belum memiliki akses aktif ke paket ini.");
  if (now < ev.event.opensAt) issues.push("Event belum dibuka.");
  if (now > ev.event.latestStartAt) issues.push("Batas waktu mulai sudah lewat.");
  if (competitive && ev.event.durationMinutes > 0 && now.getTime() + ev.event.durationMinutes * 60_000 > ev.event.hardCloseAt.getTime())
    issues.push("Sisa waktu sebelum event ditutup kurang dari durasi penuh.");
  if (competitive && ent && ent.quotaUsed >= ent.examQuota) issues.push("Kuota try out pada paketmu sudah habis.");
  const activeAttempt = existing.find((a) => a.status === "IN_PROGRESS");
  const competitiveDone = competitive && existing.some((a) => a.mode === "competitive" && a.status !== "IN_PROGRESS");
  if (competitiveDone) issues.push("Kamu sudah memakai percobaan kompetitif untuk event ini. Gunakan latihan untuk mengulang.");
  return { ...ev, entitlement: ent, existing, activeAttempt, itemCount: itemCount[0]?.c ?? 0, issues: activeAttempt ? [] : issues, serverTime: now };
}

export async function startAttempt(userId: string, eventId: string, idempotencyKey: string) {
  // Retry idempoten: kunci yang sama mengembalikan attempt yang sama tanpa mengurangi kuota.
  const prior = await db.select().from(attempts).where(and(eq(attempts.userId, userId), eq(attempts.idempotencyKey, idempotencyKey)));
  if (prior[0]) return prior[0];

  try {
    return await db.transaction(async (tx) => {
      const [ev] = await tx
        .select({ event: examEvents, form: examForms, profile: examProfiles, product: products })
        .from(examEvents)
        .innerJoin(examForms, eq(examForms.id, examEvents.formId))
        .innerJoin(examProfiles, eq(examProfiles.id, examForms.profileId))
        .innerJoin(products, eq(products.id, examEvents.productId))
        .where(eq(examEvents.id, eventId));
      if (!ev || ev.event.status !== "PUBLISHED") throw new ExamError("not_found", "Event tidak tersedia", 404);
      const { event, form, profile, product } = ev;
      const competitive = event.mode === "competitive";
      const now = new Date();

      if (now < event.opensAt) throw new ExamError("not_open", "Event belum dibuka");
      if (now > event.latestStartAt) throw new ExamError("start_closed", "Batas waktu mulai sudah lewat");
      const durMs = event.durationMinutes * 60_000;
      if (competitive && durMs > 0 && now.getTime() + durMs > event.hardCloseAt.getTime())
        throw new ExamError("insufficient_window", "Sisa waktu sebelum event ditutup kurang dari durasi penuh");

      // Lanjutkan attempt yang masih berjalan (tidak memberi waktu baru).
      const running = await tx.select().from(attempts).where(and(eq(attempts.userId, userId), eq(attempts.eventId, eventId), eq(attempts.status, "IN_PROGRESS")));
      if (running[0]) return running[0];

      // Hak akses & kuota — lock baris entitlement agar kuota tidak terpakai ganda.
      let ent: typeof entitlements.$inferSelect | null = null;
      if (!product.isFree) {
        const rows = await tx
          .select()
          .from(entitlements)
          .where(and(eq(entitlements.userId, userId), eq(entitlements.productId, product.id), eq(entitlements.status, "ACTIVE"), gt(entitlements.endsAt, now)))
          .orderBy(desc(entitlements.endsAt))
          .limit(1)
          .for("update");
        ent = rows[0] ?? null;
        if (!ent) throw new ExamError("no_access", "Kamu belum memiliki akses aktif ke paket ini", 403);
        if (competitive && ent.quotaUsed >= ent.examQuota) throw new ExamError("quota_exhausted", "Kuota try out sudah habis");
      }

      if (competitive) {
        // Lock baris event: siswa berbeda yang start bersamaan antre di sini, sehingga hitungan kapasitas akurat.
        await tx.select({ id: examEvents.id }).from(examEvents).where(eq(examEvents.id, eventId)).for("update");
        const [{ c }] = await tx
          .select({ c: sql<number>`count(*)::int` })
          .from(attempts)
          .where(and(eq(attempts.eventId, eventId), eq(attempts.mode, "competitive")));
        if (c >= event.capacity) throw new ExamError("capacity_full", "Kapasitas event sudah penuh");
      }

      const deadline = durMs > 0 ? new Date(Math.min(now.getTime() + durMs, event.hardCloseAt.getTime())) : null;
      const snapshot: AttemptSnapshot = {
        profile: { id: profile.id, code: profile.code, version: profile.version, name: profile.name, year: profile.year, category: profile.category, status: profile.status, subtests: profile.subtests, thresholds: profile.thresholds },
        form: { id: form.id, name: form.name, hash: form.hash },
        event: { id: event.id, title: event.title, mode: event.mode, releaseAt: event.releaseAt.toISOString(), hardCloseAt: event.hardCloseAt.toISOString() },
        durationMinutes: event.durationMinutes,
        entitlement: ent ? { id: ent.id, quotaBefore: ent.examQuota - ent.quotaUsed } : null,
      };

      const [attempt] = await tx
        .insert(attempts)
        .values({
          userId,
          eventId,
          entitlementId: ent?.id ?? null,
          mode: event.mode,
          competitiveKey: competitive ? `${userId}:${eventId}` : null,
          idempotencyKey,
          status: "IN_PROGRESS",
          startedAt: now,
          deadline,
          snapshot,
        })
        .returning();

      // Snapshot urutan soal & opsi.
      const items = await tx.select().from(formItems).where(eq(formItems.formId, form.id)).orderBy(asc(formItems.position));
      if (items.length === 0) throw new ExamError("empty_form", "Form ujian belum memiliki soal");
      const opts = await tx
        .select({ id: questionOptions.id, qv: questionOptions.questionVersionId, position: questionOptions.position })
        .from(questionOptions)
        .where(inArray(questionOptions.questionVersionId, items.map((i) => i.questionVersionId)))
        .orderBy(asc(questionOptions.position));
      const byQv = new Map<string, string[]>();
      for (const o of opts) byQv.set(o.qv, [...(byQv.get(o.qv) ?? []), o.id]);
      await tx.insert(attemptQuestions).values(
        items.map((it, idx) => {
          const ids = byQv.get(it.questionVersionId) ?? [];
          return {
            attemptId: attempt.id,
            position: idx + 1,
            formItemId: it.id,
            questionVersionId: it.questionVersionId,
            subtest: it.subtest,
            optionOrder: event.shuffleOptions ? shuffle(ids) : ids,
          };
        }),
      );

      // Kuota berkurang hanya ketika attempt berhasil dimulai (dalam transaksi yang sama).
      if (competitive && ent) {
        await tx.update(entitlements).set({ quotaUsed: sql`${entitlements.quotaUsed} + 1` }).where(eq(entitlements.id, ent.id));
      }
      await track("attempt_started", { dedupKey: `attempt_started:${attempt.id}`, subject: sha256(userId).slice(0, 12), props: { mode: event.mode, eventId, formId: form.id } }, tx);
      return attempt;
    });
  } catch (e) {
    if (isUniqueViolation(e)) {
      // Start bersamaan: kembalikan attempt yang sudah tercipta (idempotency key atau competitiveKey).
      const again = await db.select().from(attempts).where(and(eq(attempts.userId, userId), eq(attempts.idempotencyKey, idempotencyKey)));
      if (again[0]) return again[0];
      const comp = await db.select().from(attempts).where(eq(attempts.competitiveKey, `${userId}:${eventId}`));
      if (comp[0]) {
        if (comp[0].status === "IN_PROGRESS") return comp[0];
        throw new ExamError("already_attempted", "Percobaan kompetitif untuk event ini sudah dipakai", 409);
      }
    }
    throw e;
  }
}

// ---------------------------------------------------------------------------
// Resume & lease (FR-10)
// ---------------------------------------------------------------------------
async function loadOwnedAttempt(attemptId: string, userId: string) {
  const [a] = await db.select().from(attempts).where(eq(attempts.id, attemptId));
  if (!a || a.userId !== userId) throw new ExamError("not_found", "Attempt tidak ditemukan", 404);
  return a;
}

export async function getAttemptState(attemptId: string, userId: string) {
  let a = await loadOwnedAttempt(attemptId, userId);
  if (a.status === "IN_PROGRESS" && a.deadline && a.deadline <= new Date()) {
    await finalizeAttempt(a.id, "deadline_expired");
    a = await loadOwnedAttempt(attemptId, userId);
  }
  const aqs = await db.select().from(attemptQuestions).where(eq(attemptQuestions.attemptId, a.id)).orderBy(asc(attemptQuestions.position));
  const qvIds = aqs.map((q) => q.questionVersionId);
  const qvs = qvIds.length ? await db.select({ id: questionVersions.id, stem: questionVersions.stem }).from(questionVersions).where(inArray(questionVersions.id, qvIds)) : [];
  // Bobot/kunci/pembahasan TIDAK dikirim ke payload ujian siswa (PRD §8.4, AC-17).
  const opts = qvIds.length ? await db.select({ id: questionOptions.id, text: questionOptions.text }).from(questionOptions).where(inArray(questionOptions.questionVersionId, qvIds)) : [];
  const stemMap = new Map(qvs.map((q) => [q.id, q.stem]));
  const optMap = new Map(opts.map((o) => [o.id, o.text]));
  const ans = await db.select().from(answers).where(eq(answers.attemptId, a.id));
  const ansMap = new Map(ans.map((x) => [x.attemptQuestionId, x]));
  return {
    attempt: {
      id: a.id,
      status: a.status,
      mode: a.mode,
      title: a.snapshot.event.title,
      profileName: a.snapshot.profile.name,
      deadline: a.deadline?.toISOString() ?? null,
      startedAt: a.startedAt?.toISOString() ?? null,
      leaseId: a.leaseId,
      subtests: a.snapshot.profile.subtests.map((s) => ({ code: s.code, name: s.name })),
    },
    serverTime: new Date().toISOString(),
    questions: aqs.map((q) => ({
      id: q.id,
      position: q.position,
      subtest: q.subtest,
      stem: stemMap.get(q.questionVersionId) ?? "",
      options: q.optionOrder.map((oid, i) => ({ id: oid, label: String.fromCharCode(65 + i), text: optMap.get(oid) ?? "" })),
      answer: ansMap.has(q.id)
        ? { optionId: ansMap.get(q.id)!.optionId, flagged: ansMap.get(q.id)!.flagged, revision: ansMap.get(q.id)!.revision }
        : null,
    })),
  };
}

/** Ambil lease tulis. takeover=true mencabut lease tab/perangkat lain secara eksplisit. */
export async function acquireLease(attemptId: string, userId: string, currentLease: string | null, takeover: boolean) {
  return db.transaction(async (tx) => {
    const [a] = await tx.select().from(attempts).where(eq(attempts.id, attemptId)).for("update");
    if (!a || a.userId !== userId) throw new ExamError("not_found", "Attempt tidak ditemukan", 404);
    if (a.status !== "IN_PROGRESS") throw new ExamError("attempt_closed", "Attempt sudah selesai", 409);
    if (a.leaseId && currentLease === a.leaseId) return { leaseId: a.leaseId, writable: true };
    if (a.leaseId && !takeover) return { leaseId: null, writable: false };
    const leaseId = randomToken(16);
    await tx.update(attempts).set({ leaseId, leaseAt: new Date() }).where(eq(attempts.id, attemptId));
    return { leaseId, writable: true };
  });
}

// ---------------------------------------------------------------------------
// Autosave (FR-10, PRD §8.3)
// ---------------------------------------------------------------------------
export type SaveInput = { attemptQuestionId: string; optionId: string | null; flagged: boolean; revision: number; leaseId: string };

export async function saveAnswer(attemptId: string, userId: string, input: SaveInput) {
  const payloadHash = sha256(JSON.stringify([input.attemptQuestionId, input.optionId, input.flagged]));
  return db.transaction(async (tx) => {
    // Penguncian per attempt: simpan & finalisasi berbagi lock yang sama.
    const [a] = await tx.select().from(attempts).where(eq(attempts.id, attemptId)).for("update");
    const acceptedAt = new Date(); // titik keputusan: waktu server SETELAH lock diperoleh
    if (!a || a.userId !== userId) throw new ExamError("not_found", "Attempt tidak ditemukan", 404);

    const [aq] = await tx.select().from(attemptQuestions).where(and(eq(attemptQuestions.id, input.attemptQuestionId), eq(attemptQuestions.attemptId, attemptId)));
    if (!aq) throw new ExamError("bad_question", "Soal tidak termasuk attempt ini", 400);

    const [existing] = await tx.select().from(answers).where(eq(answers.attemptQuestionId, aq.id));
    if (existing) {
      if (existing.revision === input.revision) {
        // Retry revision + payload sama → ACK commit sebelumnya (termasuk sesudah deadline).
        if (existing.payloadHash === payloadHash) return { revision: existing.revision, acceptedAt: existing.acceptedAt.toISOString(), duplicate: true };
        throw new ExamError("revision_conflict", "Revision sama dengan isi berbeda ditolak", 409, { currentRevision: existing.revision });
      }
      if (existing.revision > input.revision) {
        throw new ExamError("stale_revision", "Jawaban yang lebih baru sudah tersimpan", 409, { currentRevision: existing.revision, optionId: existing.optionId });
      }
    }

    if (a.status !== "IN_PROGRESS") throw new ExamError("attempt_closed", "Attempt sudah difinalisasi", 409);
    if (a.deadline && acceptedAt >= a.deadline) throw new ExamError("deadline_passed", "Waktu ujian sudah habis", 409);
    if (!a.leaseId || a.leaseId !== input.leaseId) throw new ExamError("lease_lost", "Sesi ini tidak memegang hak tulis (dibuka di tab/perangkat lain)", 409);
    if (input.optionId && !aq.optionOrder.includes(input.optionId)) throw new ExamError("bad_option", "Opsi tidak valid untuk soal ini", 400);

    if (existing) {
      await tx.update(answers).set({ optionId: input.optionId, flagged: input.flagged, revision: input.revision, payloadHash, acceptedAt }).where(eq(answers.id, existing.id));
    } else {
      await tx.insert(answers).values({ attemptId, attemptQuestionId: aq.id, optionId: input.optionId, flagged: input.flagged, revision: input.revision, payloadHash, acceptedAt });
    }
    return { revision: input.revision, acceptedAt: acceptedAt.toISOString(), duplicate: false };
  });
}

// ---------------------------------------------------------------------------
// Submit / expiry (FR-11) — satu submission unik per attempt
// ---------------------------------------------------------------------------
export async function finalizeAttempt(attemptId: string, requested: "manual_submit" | "deadline_expired", userId?: string) {
  const result = await db.transaction(async (tx) => {
    const [a] = await tx.select().from(attempts).where(eq(attempts.id, attemptId)).for("update");
    if (!a) throw new ExamError("not_found", "Attempt tidak ditemukan", 404);
    if (userId && a.userId !== userId) throw new ExamError("not_found", "Attempt tidak ditemukan", 404);
    const [existingSub] = await tx.select().from(submissions).where(eq(submissions.attemptId, a.id));
    if (existingSub) return { submission: existingSub, created: false };
    if (a.status !== "IN_PROGRESS") throw new ExamError("bad_state", "Attempt tidak dalam status berjalan", 409);
    const now = new Date();
    if (requested === "deadline_expired" && a.deadline && now < a.deadline) {
      throw new ExamError("not_expired", "Deadline belum tercapai", 409);
    }
    const reason = a.deadline && now >= a.deadline ? "deadline_expired" : requested;
    await tx.update(attempts).set({ status: "FINALIZED", finalizedAt: now, finalizeReason: reason, leaseId: null }).where(eq(attempts.id, a.id));
    const [sub] = await tx.insert(submissions).values({ attemptId: a.id, reason, finalAt: now }).returning();
    await enqueue("score_attempt", { attemptId: a.id }, `score:${a.id}`, tx);
    await track("attempt_finalized", { dedupKey: `attempt_finalized:${a.id}`, subject: sha256(a.userId).slice(0, 12), props: { reason, mode: a.mode } }, tx);
    return { submission: sub, created: true };
  });
  // Scoring segera (best effort). Jika gagal, attempt tetap finalized dan job diulang worker.
  try {
    await scoreAttemptById(attemptId, { reason: "initial" });
  } catch (e) {
    console.error("[scoring] gagal, akan diulang oleh worker:", e);
  }
  return result.submission;
}

export async function expireDueAttempts(limit = 50) {
  const due = await db
    .select({ id: attempts.id })
    .from(attempts)
    .where(and(eq(attempts.status, "IN_PROGRESS"), lt(attempts.deadline, new Date())))
    .limit(limit);
  for (const d of due) {
    try {
      await finalizeAttempt(d.id, "deadline_expired");
    } catch (e) {
      if (!(e instanceof ExamError)) throw e;
    }
  }
  return due.length;
}

// ---------------------------------------------------------------------------
// Scoring & regrade
// ---------------------------------------------------------------------------
export async function scoreAttemptById(attemptId: string, opts: { reason: string; regradeBatchId?: string; createdById?: string; force?: boolean }) {
  return db.transaction(async (tx) => {
    const [a] = await tx.select().from(attempts).where(eq(attempts.id, attemptId)).for("update");
    if (!a) throw new Error("attempt hilang");
    const [sub] = await tx.select().from(submissions).where(eq(submissions.attemptId, a.id));
    if (!sub) throw new Error("attempt belum disubmit");
    const prev = await tx.select().from(scoreVersions).where(eq(scoreVersions.submissionId, sub.id)).orderBy(desc(scoreVersions.version));
    if (prev.length && !opts.force) return prev[0]; // idempoten untuk scoring awal

    const aqs = await tx.select().from(attemptQuestions).where(eq(attemptQuestions.attemptId, a.id));
    const fiIds = aqs.map((q) => q.formItemId);
    const fis = fiIds.length ? await tx.select({ id: formItems.id, cancelled: formItems.cancelled }).from(formItems).where(inArray(formItems.id, fiIds)) : [];
    const cancelled = new Map(fis.map((f) => [f.id, f.cancelled]));
    const qvIds = aqs.map((q) => q.questionVersionId);
    const opts2 = qvIds.length ? await tx.select().from(questionOptions).where(inArray(questionOptions.questionVersionId, qvIds)) : [];
    const ans = await tx.select().from(answers).where(eq(answers.attemptId, a.id));
    const ansMap = new Map(ans.map((x) => [x.attemptQuestionId, x.optionId]));

    const result = scoreAttempt(
      a.snapshot.profile.subtests,
      a.snapshot.profile.thresholds,
      aqs.map((q) => ({
        subtest: q.subtest,
        cancelled: cancelled.get(q.formItemId) ?? false,
        options: opts2.filter((o) => o.questionVersionId === q.questionVersionId).map((o) => ({ id: o.id, weight: o.weight })),
        chosenOptionId: ansMap.get(q.id) ?? null,
      })),
    );

    if (prev.length) await tx.update(scoreVersions).set({ active: false }).where(eq(scoreVersions.submissionId, sub.id));
    const [sv] = await tx
      .insert(scoreVersions)
      .values({
        submissionId: sub.id,
        version: (prev[0]?.version ?? 0) + 1,
        active: true,
        total: result.total,
        maxTotal: result.maxTotal,
        subtests: result.subtests,
        thresholdStatus: result.thresholdStatus,
        reason: opts.reason,
        regradeBatchId: opts.regradeBatchId ?? null,
        createdById: opts.createdById ?? null,
      })
      .returning();
    await tx.update(attempts).set({ status: "SCORED" }).where(eq(attempts.id, a.id));
    if (!prev.length) {
      await notify(a.userId, "Hasil try out tersedia", `Skor ${a.snapshot.event.title}: ${result.total}/${result.maxTotal}.`, `/app/hasil/${a.id}`, tx);
      await track("score_published", { dedupKey: `score_published:${a.id}`, props: { mode: a.mode } }, tx);
    }
    return sv;
  });
}

/** Koreksi item: batalkan item lalu regrade seluruh peserta terdampak (FR-13, AC-19). */
export async function cancelItemAndRegrade(formItemId: string, reason: string, actorId: string) {
  const [fi] = await db.select().from(formItems).where(eq(formItems.id, formItemId));
  if (!fi) throw new ExamError("not_found", "Item tidak ditemukan", 404);
  if (!reason.trim()) throw new ExamError("reason_required", "Alasan koreksi wajib diisi");
  const batchId = await db.transaction(async (tx) => {
    await tx.update(formItems).set({ cancelled: true }).where(eq(formItems.id, fi.id));
    const [b] = await tx.insert(schema.regradeBatches).values({ formId: fi.formId, formItemId: fi.id, action: "cancel_item", reason, createdById: actorId }).returning();
    await audit({ actorId, action: "regrade.cancel_item", objectType: "form_item", objectId: fi.id, reason, meta: { batchId: b.id } }, tx);
    return b.id;
  });
  const affected = await db
    .select({ attemptId: attempts.id, userId: attempts.userId })
    .from(attempts)
    .innerJoin(attemptQuestions, eq(attemptQuestions.attemptId, attempts.id))
    .innerJoin(submissions, eq(submissions.attemptId, attempts.id))
    .where(eq(attemptQuestions.formItemId, fi.id));
  for (const row of affected) {
    await scoreAttemptById(row.attemptId, { reason: `regrade: ${reason}`, regradeBatchId: batchId, createdById: actorId, force: true });
    await notify(row.userId, "Skor try out diperbarui", `Ada koreksi soal: ${reason}. Skor kamu dihitung ulang.`, `/app/hasil/${row.attemptId}`);
  }
  await db.update(schema.regradeBatches).set({ affected: affected.length }).where(eq(schema.regradeBatches.id, batchId));
  await track("regrade_completed", { dedupKey: `regrade:${batchId}`, props: { affected: affected.length } });
  return { batchId, affected: affected.length };
}

/** Pembahasan event kompetitif dirilis setelah releaseAt; latihan langsung setelah selesai. */
export function explanationReleased(a: { mode: string; status: string; snapshot: AttemptSnapshot }) {
  if (a.status !== "FINALIZED" && a.status !== "SCORED") return false;
  if (a.mode !== "competitive") return true;
  return new Date() >= new Date(a.snapshot.event.releaseAt);
}
