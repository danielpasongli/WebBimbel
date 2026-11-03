"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requirePermission, revokeAllSessions } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { cancelItemAndRegrade, ExamError } from "@/lib/exam";
import { confirmRefund, decideRefund, PaymentError, requestRefund } from "@/lib/payments";
import { notify } from "@/lib/notify";
import { parseWIBInput, sha256, slugify } from "@/lib/utils";
import { CHECKLIST } from "@/lib/checklist";
import type { ActionState } from "@/components/action-form";
import type { Role, SubtestRule, ThresholdRule } from "@/db/schema";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const int = (fd: FormData, k: string) => Number.parseInt(str(fd, k) || "0", 10);
const fail = (e: unknown): ActionState => {
  if (e instanceof ExamError || e instanceof PaymentError) return { error: e.message };
  if (e instanceof z.ZodError) return { error: e.issues[0].message };
  throw e;
};

// =========================================================================
// Paket & harga (FR-03)
// =========================================================================
const productSchema = z.object({
  name: z.string().min(3, "Nama paket minimal 3 karakter"),
  tagline: z.string().optional(),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  track: z.string().min(2),
  features: z.string(),
  durationDays: z.number().int().positive("Masa akses wajib diisi"),
  examQuota: z.number().int().min(0),
  classCount: z.number().int().min(0),
  refundPolicy: z.string().min(10, "Kebijakan refund wajib diisi"),
  examReference: z.string().min(5, "Acuan ujian wajib diisi"),
});

export async function saveProductAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("products.manage");
  try {
    const d = productSchema.parse({
      name: str(fd, "name"), tagline: str(fd, "tagline"), description: str(fd, "description"), track: str(fd, "track"), features: str(fd, "features"),
      durationDays: int(fd, "durationDays"), examQuota: int(fd, "examQuota"), classCount: int(fd, "classCount"), refundPolicy: str(fd, "refundPolicy"), examReference: str(fd, "examReference"),
    });
    const id = str(fd, "id");
    const isFree = fd.get("isFree") === "on";
    if (id) {
      await db.update(schema.products).set({ ...d, isFree }).where(eq(schema.products.id, id));
      await audit({ actorId: user.id, action: "product.update", objectType: "product", objectId: id });
      revalidatePath(`/admin/paket/${id}`);
      return { ok: "Paket disimpan." };
    }
    let slug = slugify(d.name) || "paket";
    const [dup] = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.slug, slug));
    if (dup) slug = `${slug}-${Date.now().toString(36)}`;
    const [p] = await db.insert(schema.products).values({ ...d, slug, isFree }).returning();
    await audit({ actorId: user.id, action: "product.create", objectType: "product", objectId: p.id });
    redirect(`/admin/paket/${p.id}`);
  } catch (e) {
    return fail(e);
  }
}

export async function setPriceAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("products.manage");
  const productId = str(fd, "productId");
  const amount = int(fd, "amount");
  if (!Number.isInteger(amount) || amount < 1000) return { error: "Harga minimal Rp1.000 (bilangan bulat rupiah)." };
  // Harga lama tidak diubah — buat PriceVersion baru agar order lama tetap sesuai snapshot.
  await db.transaction(async (tx) => {
    await tx.update(schema.priceVersions).set({ active: false }).where(eq(schema.priceVersions.productId, productId));
    await tx.insert(schema.priceVersions).values({ productId, amount, active: true });
    await audit({ actorId: user.id, action: "price.set", objectType: "product", objectId: productId, meta: { amount } }, tx);
  });
  revalidatePath(`/admin/paket/${productId}`);
  return { ok: "Harga baru berlaku untuk checkout berikutnya." };
}

export async function setProductStatusAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("products.manage");
  const id = str(fd, "id");
  const status = str(fd, "status") as "DRAFT" | "PUBLISHED" | "ARCHIVED";
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  if (!p) return { error: "Paket tidak ditemukan" };
  if (status === "PUBLISHED" && !p.isFree) {
    const [pv] = await db.select().from(schema.priceVersions).where(and(eq(schema.priceVersions.productId, id), eq(schema.priceVersions.active, true)));
    if (!pv) return { error: "Tetapkan harga terlebih dahulu (PRD: harga wajib disahkan sebelum dijual)." };
  }
  await db.update(schema.products).set({ status }).where(eq(schema.products.id, id));
  await audit({ actorId: user.id, action: `product.${status.toLowerCase()}`, objectType: "product", objectId: id });
  revalidatePath(`/admin/paket/${id}`);
  return { ok: `Status paket: ${status}` };
}

// =========================================================================
// Materi & kelas (FR-05, FR-06)
// =========================================================================
export async function saveLessonAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("content.manage");
  const id = str(fd, "id");
  const data = {
    productId: str(fd, "productId"),
    topic: str(fd, "topic"),
    title: str(fd, "title"),
    kind: str(fd, "kind") || "text",
    body: str(fd, "body"),
    url: str(fd, "url") || null,
    position: int(fd, "position"),
    isPreview: fd.get("isPreview") === "on",
    status: (fd.get("publish") === "on" ? "PUBLISHED" : "DRAFT") as "PUBLISHED" | "DRAFT",
  };
  if (!data.productId || !data.title || !data.topic) return { error: "Paket, topik dan judul wajib diisi." };
  if (data.url && !/^https:\/\//.test(data.url)) return { error: "Tautan harus diawali https://" };
  if (id) await db.update(schema.lessons).set(data).where(eq(schema.lessons.id, id));
  else await db.insert(schema.lessons).values(data);
  await audit({ actorId: user.id, action: id ? "lesson.update" : "lesson.create", objectType: "lesson", objectId: id || null });
  revalidatePath("/admin/materi");
  if (!id) redirect("/admin/materi");
  return { ok: "Materi disimpan." };
}

export async function saveLiveSessionAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("content.manage");
  const id = str(fd, "id");
  const startsAt = parseWIBInput(str(fd, "startsAt"));
  const endsAt = parseWIBInput(str(fd, "endsAt"));
  if (isNaN(startsAt.getTime()) || isNaN(endsAt.getTime()) || endsAt <= startsAt) return { error: "Waktu mulai/selesai tidak valid." };
  const meetingUrl = str(fd, "meetingUrl") || null;
  const recordingUrl = str(fd, "recordingUrl") || null;
  for (const u of [meetingUrl, recordingUrl]) if (u && !/^https:\/\//.test(u)) return { error: "Tautan harus diawali https://" };
  const data = { productId: str(fd, "productId"), title: str(fd, "title"), teacher: str(fd, "teacher"), startsAt, endsAt, meetingUrl, recordingUrl, recordingPublished: fd.get("recordingPublished") === "on" };
  if (!data.title || !data.productId) return { error: "Judul dan paket wajib diisi." };
  let changedSchedule = false;
  if (id) {
    const [old] = await db.select().from(schema.liveSessions).where(eq(schema.liveSessions.id, id));
    changedSchedule = !!old && (old.startsAt.getTime() !== startsAt.getTime() || old.meetingUrl !== meetingUrl);
    await db.update(schema.liveSessions).set(data).where(eq(schema.liveSessions.id, id));
  } else {
    await db.insert(schema.liveSessions).values(data);
  }
  // Perubahan jadwal/tautan diberitahukan ke peserta berhak (FR-06).
  if (changedSchedule) {
    const holders = await db.selectDistinct({ userId: schema.entitlements.userId }).from(schema.entitlements).where(and(eq(schema.entitlements.productId, data.productId), eq(schema.entitlements.status, "ACTIVE")));
    for (const h of holders) await notify(h.userId, "Jadwal kelas berubah", `Kelas "${data.title}" diperbarui. Cek jadwal terbaru.`, "/app/kelas");
  }
  await audit({ actorId: user.id, action: id ? "live_session.update" : "live_session.create", objectType: "live_session", objectId: id || null });
  revalidatePath("/admin/kelas");
  return { ok: changedSchedule ? "Disimpan dan peserta diberi notifikasi." : "Jadwal kelas disimpan." };
}

// =========================================================================
// Bank soal berversi (FR-07)
// =========================================================================
function readOptions(fd: FormData, subtest: string) {
  const opts = [0, 1, 2, 3, 4].map((i) => ({ text: str(fd, `opt${i}`), weight: int(fd, `w${i}`) })).filter((o) => o.text);
  if (opts.length < 2) throw new ExamError("options", "Minimal 2 opsi jawaban.");
  if (subtest === "TKP") {
    if (opts.some((o) => o.weight < 1 || o.weight > 5)) throw new ExamError("weights", "Bobot TKP harus 1–5.");
  } else {
    const correct = opts.filter((o) => o.weight > 0);
    if (correct.length !== 1) throw new ExamError("key", "TWK/TIU wajib memiliki tepat satu kunci jawaban.");
    for (const o of opts) o.weight = o.weight > 0 ? 5 : 0;
  }
  return opts;
}

export async function createQuestionAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("questions.manage");
  try {
    const subtest = str(fd, "subtest");
    if (!["TWK", "TIU", "TKP"].includes(subtest)) return { error: "Subtes tidak valid" };
    const opts = readOptions(fd, subtest);
    const stem = str(fd, "stem");
    if (stem.length < 5) return { error: "Isi soal terlalu pendek." };
    const qid = await db.transaction(async (tx) => {
      const [q] = await tx.insert(schema.questions).values({ subtest, topic: str(fd, "topic") || subtest }).returning();
      const [qv] = await tx.insert(schema.questionVersions).values({ questionId: q.id, version: 1, stem, explanation: str(fd, "explanation"), source: str(fd, "source"), rights: str(fd, "rights"), createdById: user.id }).returning();
      await tx.insert(schema.questionOptions).values(opts.map((o, i) => ({ questionVersionId: qv.id, position: i + 1, text: o.text, weight: o.weight })));
      await audit({ actorId: user.id, action: "question.create", objectType: "question", objectId: q.id }, tx);
      return q.id;
    });
    redirect(`/admin/soal/${qid}`);
  } catch (e) {
    return fail(e);
  }
}

/** Edit selalu membuat versi baru (draft); versi terbit tidak pernah diubah (AC-09). */
export async function newQuestionVersionAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("questions.manage");
  try {
    const questionId = str(fd, "questionId");
    const [q] = await db.select().from(schema.questions).where(eq(schema.questions.id, questionId));
    if (!q) return { error: "Soal tidak ditemukan" };
    const opts = readOptions(fd, q.subtest);
    const [latest] = await db.select().from(schema.questionVersions).where(eq(schema.questionVersions.questionId, q.id)).orderBy(desc(schema.questionVersions.version)).limit(1);
    if (latest?.status === "DRAFT") {
      // Draft terakhir boleh ditimpa (belum pernah terbit / dipakai).
      await db.transaction(async (tx) => {
        await tx.update(schema.questionVersions).set({ stem: str(fd, "stem"), explanation: str(fd, "explanation"), source: str(fd, "source"), rights: str(fd, "rights") }).where(eq(schema.questionVersions.id, latest.id));
        await tx.delete(schema.questionOptions).where(eq(schema.questionOptions.questionVersionId, latest.id));
        await tx.insert(schema.questionOptions).values(opts.map((o, i) => ({ questionVersionId: latest.id, position: i + 1, text: o.text, weight: o.weight })));
      });
      await db.update(schema.questions).set({ topic: str(fd, "topic") || q.topic }).where(eq(schema.questions.id, q.id));
      revalidatePath(`/admin/soal/${q.id}`);
      return { ok: `Draft versi ${latest.version} diperbarui.` };
    }
    await db.transaction(async (tx) => {
      const [qv] = await tx.insert(schema.questionVersions).values({ questionId: q.id, version: (latest?.version ?? 0) + 1, stem: str(fd, "stem"), explanation: str(fd, "explanation"), source: str(fd, "source"), rights: str(fd, "rights"), createdById: user.id }).returning();
      await tx.insert(schema.questionOptions).values(opts.map((o, i) => ({ questionVersionId: qv.id, position: i + 1, text: o.text, weight: o.weight })));
      await tx.update(schema.questions).set({ topic: str(fd, "topic") || q.topic }).where(eq(schema.questions.id, q.id));
      await audit({ actorId: user.id, action: "question.new_version", objectType: "question", objectId: q.id, meta: { version: qv.version } }, tx);
    });
    revalidatePath(`/admin/soal/${q.id}`);
    return { ok: "Versi draft baru dibuat. Periksa lalu publish melalui checklist." };
  } catch (e) {
    return fail(e);
  }
}


export async function publishQuestionVersionAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("questions.manage");
  const qvId = str(fd, "qvId");
  const [qv] = await db.select().from(schema.questionVersions).where(eq(schema.questionVersions.id, qvId));
  if (!qv || qv.status !== "DRAFT") return { error: "Versi tidak dalam status draft." };
  const checklist = Object.fromEntries(CHECKLIST.map(([k]) => [k, fd.get(`c_${k}`) === "on"]));
  if (!Object.values(checklist).every(Boolean)) return { error: "Semua butir checklist wajib dicentang sebelum publish." };
  if (!qv.source || !qv.rights) return { error: "Sumber dan hak penggunaan wajib diisi." };
  if (!qv.explanation) return { error: "Pembahasan wajib diisi." };
  const opts = await db.select().from(schema.questionOptions).where(eq(schema.questionOptions.questionVersionId, qv.id));
  // Pembuat yang memeriksa sendiri = self_checked; orang berbeda = independently_reviewed.
  const reviewType = qv.createdById && qv.createdById !== user.id ? "INDEPENDENTLY_REVIEWED" : "SELF_CHECKED";
  const hash = sha256(JSON.stringify([qv.stem, opts.map((o) => [o.text, o.weight]), qv.explanation]));
  await db.update(schema.questionVersions).set({ status: "PUBLISHED", checklist, reviewType, reviewedById: user.id, publishedAt: new Date(), hash }).where(eq(schema.questionVersions.id, qv.id));
  await audit({ actorId: user.id, action: "question.publish", objectType: "question_version", objectId: qv.id, meta: { reviewType, hash } });
  revalidatePath(`/admin/soal/${qv.questionId}`);
  return { ok: `Versi ${qv.version} terbit (${reviewType === "SELF_CHECKED" ? "self_checked" : "independently_reviewed"}).` };
}

// =========================================================================
// Profil ujian berversi (FR-08)
// =========================================================================
export async function createProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("profiles.manage");
  const code = str(fd, "code").toUpperCase();
  const status = str(fd, "status") as "VERIFIED" | "HISTORICAL" | "PENDING_SOURCE_VERIFICATION";
  const source = str(fd, "source");
  const year = int(fd, "year");
  if (!code || !str(fd, "name")) return { error: "Kode dan nama profil wajib diisi." };
  // AC-10: profil tidak boleh diklaim resmi tanpa sumber tervalidasi.
  if (status === "VERIFIED" && (source.length < 15 || !/https?:\/\//.test(source) || fd.get("sourceChecked") !== "on"))
    return { error: "Status Terverifikasi butuh tautan sumber resmi dan konfirmasi bahwa lampiran aturan sudah diperiksa. Simpan sebagai 'Menunggu verifikasi sumber' bila belum." };
  const subtests: SubtestRule[] = ["TWK", "TIU", "TKP"].map((c) => ({
    code: c,
    name: { TWK: "Tes Wawasan Kebangsaan", TIU: "Tes Intelegensia Umum", TKP: "Tes Karakteristik Pribadi" }[c]!,
    count: int(fd, `count_${c}`),
    max: c === "TKP" ? int(fd, `count_${c}`) * 5 : int(fd, `count_${c}`) * 5,
    mode: c === "TKP" ? "weighted" : "key",
    ...(c !== "TKP" ? { correctWeight: 5 } : {}),
  }));
  if (subtests.some((s) => s.count <= 0)) return { error: "Jumlah soal per subtes wajib diisi." };
  const min = { TWK: int(fd, "min_TWK"), TIU: int(fd, "min_TIU"), TKP: int(fd, "min_TKP") };
  const total = int(fd, "min_total");
  const thresholds: ThresholdRule = total > 0 ? { type: "total_and_subtest", total, min } : { type: "per_subtest", min };
  const [last] = await db.select().from(schema.examProfiles).where(eq(schema.examProfiles.code, code)).orderBy(desc(schema.examProfiles.version)).limit(1);
  const [p] = await db.insert(schema.examProfiles).values({
    code, version: (last?.version ?? 0) + 1, name: str(fd, "name"), track: str(fd, "track"), year, category: str(fd, "category") || "Umum",
    status, source, sourceHash: source ? sha256(source) : null, subtests, durationMinutes: int(fd, "duration"), thresholds,
    accommodation: str(fd, "accommodation") || null,
    verifiedBy: status !== "PENDING_SOURCE_VERIFICATION" ? user.name : null, verifiedAt: status !== "PENDING_SOURCE_VERIFICATION" ? new Date() : null,
  }).returning();
  await audit({ actorId: user.id, action: "profile.create_version", objectType: "exam_profile", objectId: p.id, meta: { code, version: p.version, status } });
  revalidatePath("/admin/profil");
  return { ok: `Profil ${code} versi ${p.version} dibuat.` };
}

// =========================================================================
// Form ujian (FR-08)
// =========================================================================
export async function createFormAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("events.manage");
  const profileId = str(fd, "profileId");
  const kind = str(fd, "kind");
  const qvIds = fd.getAll("qv").map(String);
  const [profile] = await db.select().from(schema.examProfiles).where(eq(schema.examProfiles.id, profileId));
  if (!profile) return { error: "Pilih profil." };
  if (!qvIds.length) return { error: "Pilih minimal satu soal." };
  const rows = await db
    .select({ id: schema.questionVersions.id, status: schema.questionVersions.status, subtest: schema.questions.subtest })
    .from(schema.questionVersions)
    .innerJoin(schema.questions, eq(schema.questions.id, schema.questionVersions.questionId))
    .where(inArray(schema.questionVersions.id, qvIds));
  if (rows.some((r) => r.status !== "PUBLISHED")) return { error: "Form hanya boleh berisi versi soal yang sudah terbit." };
  const order = ["TWK", "TIU", "TKP"];
  rows.sort((a, b) => order.indexOf(a.subtest) - order.indexOf(b.subtest) || qvIds.indexOf(a.id) - qvIds.indexOf(b.id));
  if (kind === "simulation") {
    // Validasi komposisi sesuai profil.
    for (const s of profile.subtests) {
      const n = rows.filter((r) => r.subtest === s.code).length;
      if (n !== s.count) return { error: `Komposisi tidak sesuai profil: ${s.code} butuh ${s.count} soal, terpilih ${n}.` };
    }
  }
  // Cegah soal event bocor lewat latihan: soal di form simulasi tidak boleh dipakai di form latihan dan sebaliknya.
  const used = await db
    .select({ qv: schema.formItems.questionVersionId, kind: schema.examForms.kind })
    .from(schema.formItems)
    .innerJoin(schema.examForms, eq(schema.examForms.id, schema.formItems.formId))
    .where(and(inArray(schema.formItems.questionVersionId, qvIds), ne(schema.examForms.kind, kind)));
  if (used.length) return { error: `${used.length} soal sudah dipakai di form jenis lain (simulasi vs latihan). Gunakan soal terpisah agar tidak bocor.` };
  const [f] = await db.transaction(async (tx) => {
    const res = await tx.insert(schema.examForms).values({ profileId, name: str(fd, "name") || "Form baru", kind, status: "PUBLISHED", hash: sha256(rows.map((r) => r.id).join(",")) }).returning();
    await tx.insert(schema.formItems).values(rows.map((r, i) => ({ formId: res[0].id, questionVersionId: r.id, position: i + 1, subtest: r.subtest })));
    await tx.update(schema.examProfiles).set({ locked: true }).where(eq(schema.examProfiles.id, profileId));
    await audit({ actorId: user.id, action: "form.create", objectType: "exam_form", objectId: res[0].id, meta: { items: rows.length } }, tx);
    return res;
  });
  redirect(`/admin/form/${f.id}`);
}

export async function cancelItemAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("results.regrade");
  try {
    const r = await cancelItemAndRegrade(str(fd, "formItemId"), str(fd, "reason"), user.id);
    revalidatePath(`/admin/form/${str(fd, "formId")}`);
    return { ok: `Item dibatalkan. ${r.affected} hasil peserta dihitung ulang (batch ${r.batchId.slice(0, 8)}).` };
  } catch (e) {
    return fail(e);
  }
}

// =========================================================================
// Event (FR-09)
// =========================================================================
export async function saveEventAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("events.manage");
  const id = str(fd, "id");
  const opensAt = parseWIBInput(str(fd, "opensAt"));
  const latestStartAt = parseWIBInput(str(fd, "latestStartAt"));
  const hardCloseAt = parseWIBInput(str(fd, "hardCloseAt"));
  const releaseAt = parseWIBInput(str(fd, "releaseAt"));
  const durationMinutes = int(fd, "durationMinutes");
  const mode = str(fd, "mode");
  if ([opensAt, latestStartAt, hardCloseAt, releaseAt].some((d) => isNaN(d.getTime()))) return { error: "Semua waktu wajib diisi." };
  if (!(opensAt <= latestStartAt && latestStartAt <= hardCloseAt)) return { error: "Urutan waktu harus: buka ≤ batas mulai ≤ tutup." };
  if (mode === "competitive" && latestStartAt.getTime() + durationMinutes * 60_000 > hardCloseAt.getTime())
    return { error: "Untuk event kompetitif, waktu tutup harus ≥ batas mulai + durasi, agar peserta terakhir mendapat waktu penuh." };
  if (mode === "competitive" && releaseAt < hardCloseAt) return { error: "Pembahasan event kompetitif dirilis setelah seluruh jendela event berakhir." };
  const [form] = await db.select({ f: schema.examForms, p: schema.examProfiles }).from(schema.examForms).innerJoin(schema.examProfiles, eq(schema.examProfiles.id, schema.examForms.profileId)).where(eq(schema.examForms.id, str(fd, "formId")));
  if (!form) return { error: "Pilih form." };
  if (mode === "competitive" && form.f.kind !== "simulation") return { error: "Event kompetitif harus memakai form simulasi." };
  const data = { title: str(fd, "title"), formId: form.f.id, productId: str(fd, "productId"), mode, durationMinutes, opensAt, latestStartAt, hardCloseAt, releaseAt, capacity: int(fd, "capacity") || 25, shuffleOptions: fd.get("shuffleOptions") === "on", status: (fd.get("publish") === "on" ? "PUBLISHED" : "DRAFT") as "PUBLISHED" | "DRAFT" };
  if (!data.title) return { error: "Judul wajib diisi." };
  if (id) {
    const [{ c }] = await db.select({ c: count() }).from(schema.attempts).where(eq(schema.attempts.eventId, id));
    if (c > 0) {
      const [old] = await db.select().from(schema.examEvents).where(eq(schema.examEvents.id, id));
      if (old.formId !== data.formId || old.durationMinutes !== durationMinutes || old.mode !== mode) return { error: "Event sudah memiliki attempt: form, durasi dan mode tidak dapat diubah. Buat event baru." };
    }
    await db.update(schema.examEvents).set(data).where(eq(schema.examEvents.id, id));
  } else {
    await db.insert(schema.examEvents).values(data);
  }
  await audit({ actorId: user.id, action: id ? "event.update" : "event.create", objectType: "exam_event", objectId: id || null, meta: { profileStatus: form.p.status } });
  revalidatePath("/admin/event");
  if (!id) redirect("/admin/event");
  return { ok: "Event disimpan." };
}

// =========================================================================
// Peserta & entitlement
// =========================================================================
export async function manualGrantAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("entitlement.manual");
  const reason = str(fd, "reason");
  if (reason.length < 5) return { error: "Alasan kompensasi wajib diisi." };
  const days = int(fd, "days");
  const quota = int(fd, "quota");
  const userId = str(fd, "userId");
  const productId = str(fd, "productId");
  if (days <= 0) return { error: "Durasi hari harus > 0." };
  const [e] = await db.insert(schema.entitlements).values({ userId, productId, status: "ACTIVE", source: "manual", reason, endsAt: new Date(Date.now() + days * 86400_000), examQuota: quota }).returning();
  await audit({ actorId: user.id, action: "entitlement.manual_grant", objectType: "entitlement", objectId: e.id, reason, meta: { userId, productId, days, quota } });
  await notify(userId, "Akses paket ditambahkan", `Admin menambahkan akses paket: ${reason}`, "/app/paket");
  revalidatePath(`/admin/peserta/${userId}`);
  return { ok: "Akses manual diberikan dan tercatat di audit." };
}

export async function returnQuotaAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("entitlement.manual");
  const reason = str(fd, "reason");
  if (reason.length < 5) return { error: "Alasan wajib diisi (gangguan yang dibuktikan log)." };
  const id = str(fd, "entitlementId");
  await db.update(schema.entitlements).set({ quotaUsed: sql`greatest(${schema.entitlements.quotaUsed} - 1, 0)` }).where(eq(schema.entitlements.id, id));
  await audit({ actorId: user.id, action: "entitlement.quota_returned", objectType: "entitlement", objectId: id, reason });
  revalidatePath(`/admin/peserta/${str(fd, "userId")}`);
  return { ok: "1 kuota dikembalikan (beraudit)." };
}

export async function setUserStatusAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("students.enrollment");
  const id = str(fd, "userId");
  const status = str(fd, "status") as "ACTIVE" | "SUSPENDED";
  if (status !== "ACTIVE" && status !== "SUSPENDED") return { error: "Status tidak valid." };
  const [target] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!target) return { error: "Akun tidak ditemukan" };
  if (target.role !== "STUDENT" && user.role !== "SUPERADMIN") return { error: "Owner hanya dapat mengelola akun siswa." };
  if (target.role === "SUPERADMIN" && status !== "ACTIVE") {
    const [{ c }] = await db.select({ c: count() }).from(schema.users).where(and(eq(schema.users.role, "SUPERADMIN"), eq(schema.users.status, "ACTIVE")));
    if (c <= 1) return { error: "Tidak bisa menonaktifkan Super Admin aktif terakhir." };
  }
  await db.update(schema.users).set({ status }).where(eq(schema.users.id, id));
  if (status !== "ACTIVE") await revokeAllSessions(id);
  await audit({ actorId: user.id, action: `user.${status.toLowerCase()}`, objectType: "user", objectId: id, reason: str(fd, "reason") || null });
  revalidatePath(`/admin/peserta/${id}`);
  revalidatePath("/admin/pengguna");
  return { ok: `Status akun: ${status}` };
}

// =========================================================================
// Role (hanya Super Admin, lewat server) — FR-02, AC-03
// =========================================================================
export async function setRoleAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("users.roles");
  const id = str(fd, "userId");
  const role = str(fd, "role") as Role;
  const reason = str(fd, "reason");
  if (!["SUPERADMIN", "OWNER", "STUDENT"].includes(role)) return { error: "Role tidak valid." };
  if (reason.length < 5) return { error: "Alasan perubahan role wajib diisi." };
  const [target] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!target) return { error: "Akun tidak ditemukan" };
  if (target.role === "SUPERADMIN" && role !== "SUPERADMIN") {
    const [{ c }] = await db.select({ c: count() }).from(schema.users).where(and(eq(schema.users.role, "SUPERADMIN"), eq(schema.users.status, "ACTIVE")));
    if (c <= 1) return { error: "Tidak bisa menurunkan Super Admin aktif terakhir." };
  }
  await db.update(schema.users).set({ role, mfaEnabled: role === "STUDENT" ? false : target.mfaEnabled }).where(eq(schema.users.id, id));
  await revokeAllSessions(id);
  await audit({ actorId: user.id, action: "user.role_change", objectType: "user", objectId: id, reason, meta: { from: target.role, to: role } });
  revalidatePath("/admin/pengguna");
  return { ok: `Role diubah menjadi ${role}. Sesi akun tersebut dikeluarkan.` };
}

// =========================================================================
// Refund (FR-14)
// =========================================================================
export async function requestRefundAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("refund.request");
  try {
    await requestRefund(user, str(fd, "orderId"), int(fd, "amount"), str(fd, "reason"));
    revalidatePath("/admin/penjualan");
    return { ok: "Pengajuan refund dicatat. Menunggu keputusan Super Admin." };
  } catch (e) {
    return fail(e);
  }
}

export async function decideRefundAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("refund.approve");
  try {
    await decideRefund(user, str(fd, "refundId"), str(fd, "decision") === "approve", str(fd, "note"));
    revalidatePath("/admin/penjualan");
    return { ok: "Keputusan dicatat. Proses refund di dashboard provider lalu konfirmasi hasilnya di sini." };
  } catch (e) {
    return fail(e);
  }
}

export async function confirmRefundAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("refund.approve");
  try {
    await confirmRefund(user, str(fd, "refundId"), str(fd, "result") === "success", str(fd, "providerRef"));
    revalidatePath("/admin/penjualan");
    return { ok: "Hasil refund dari provider dicatat." };
  } catch (e) {
    return fail(e);
  }
}

// =========================================================================
// Tiket & sistem
// =========================================================================
export async function resolveTicketAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("tickets.manage");
  const id = str(fd, "ticketId");
  const status = str(fd, "status");
  const resolution = str(fd, "resolution");
  if (status === "resolved" && resolution.length < 3) return { error: "Isi resolusi sebelum menutup tiket." };
  const [t] = await db.update(schema.supportTickets).set({ status, resolution: resolution || null, resolvedById: user.id }).where(eq(schema.supportTickets.id, id)).returning();
  if (t) await notify(t.userId, "Tiket diperbarui", `Tiket "${t.subject}": ${resolution || status}`, "/app/bantuan");
  await audit({ actorId: user.id, action: "ticket.update", objectType: "ticket", objectId: id, meta: { status } });
  revalidatePath("/admin/tiket");
  return { ok: "Tiket diperbarui dan peserta diberi notifikasi." };
}

export async function retryJobAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requirePermission("jobs.manage");
  const id = str(fd, "jobId");
  // Retry aman: handler idempoten, status dikembalikan ke pending dengan jatah percobaan baru.
  await db.update(schema.jobs).set({ status: "pending", attempts: 0, runAt: new Date() }).where(and(eq(schema.jobs.id, id), eq(schema.jobs.status, "failed")));
  await audit({ actorId: user.id, action: "job.retry", objectType: "job", objectId: id });
  revalidatePath("/admin/sistem");
  return { ok: "Job dijadwalkan ulang." };
}
