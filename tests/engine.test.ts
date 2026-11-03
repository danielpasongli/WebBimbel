/**
 * Tes integrasi mesin ujian & pembayaran terhadap PostgreSQL (database uji).
 * Mencakup AC-06, AC-07, AC-11, AC-13, AC-14, AC-17, AC-19, AC-20.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { db, pool, schema } from "@/db";
import { acquireLease, cancelItemAndRegrade, ExamError, finalizeAttempt, getAttemptState, saveAnswer, startAttempt } from "@/lib/exam";
import { createCheckout, decideRefund, handleNotification, midtransSignature, requestRefund, retryPayment } from "@/lib/payments";
import { randomUUID } from "node:crypto";

let siswa: typeof schema.users.$inferSelect;
let calon: typeof schema.users.$inferSelect;
let owner: typeof schema.users.$inferSelect;
let admin: typeof schema.users.$inferSelect;
let compEvent: typeof schema.examEvents.$inferSelect;
let pracEvent: typeof schema.examEvents.$inferSelect;
let paidProduct: typeof schema.products.$inferSelect;

beforeAll(async () => {
  const byEmail = async (e: string) => (await db.select().from(schema.users).where(eq(schema.users.email, e)))[0];
  siswa = await byEmail("siswa@bimbel.local");
  calon = await byEmail("calon@bimbel.local");
  owner = await byEmail("kakak@bimbel.local");
  admin = await byEmail("admin@bimbel.local");
  [compEvent] = await db.select().from(schema.examEvents).where(eq(schema.examEvents.mode, "competitive"));
  [pracEvent] = await db.select().from(schema.examEvents).where(eq(schema.examEvents.title, "Latihan Pendek Campuran"));
  [paidProduct] = await db.select().from(schema.products).where(eq(schema.products.slug, "paket-skd-intensif"));
});
afterAll(async () => { await pool.end(); });

const code = (e: unknown) => (e instanceof ExamError ? e.code : String(e));

describe("Start attempt (AC-11)", () => {
  it("start bersamaan dengan kunci berbeda → satu attempt kompetitif & satu kuota", async () => {
    const [entBefore] = await db.select().from(schema.entitlements).where(eq(schema.entitlements.userId, siswa.id));
    const results = await Promise.allSettled(Array.from({ length: 5 }, () => startAttempt(siswa.id, compEvent.id, randomUUID())));
    const ids = new Set(results.filter((r) => r.status === "fulfilled").map((r) => (r as PromiseFulfilledResult<{ id: string }>).value.id));
    expect(ids.size).toBe(1);
    const [entAfter] = await db.select().from(schema.entitlements).where(eq(schema.entitlements.userId, siswa.id));
    expect(entAfter.quotaUsed - entBefore.quotaUsed).toBe(1);
  });
  it("retry dengan idempotency key sama mengembalikan attempt sama", async () => {
    const key = randomUUID();
    const a = await startAttempt(siswa.id, pracEvent.id, key);
    const b = await startAttempt(siswa.id, pracEvent.id, key);
    expect(a.id).toBe(b.id);
    await finalizeAttempt(a.id, "manual_submit", siswa.id);
  });
  it("tanpa entitlement ditolak", async () => {
    await expect(startAttempt(calon.id, compEvent.id, randomUUID())).rejects.toSatisfy((e) => code(e) === "no_access");
  });
  it("start setelah latest-start ditolak tanpa mengurangi kuota", async () => {
    const [ev] = await db.insert(schema.examEvents).values({ ...compEvent, id: undefined as never, title: "Event lewat", opensAt: new Date(Date.now() - 7200_000), latestStartAt: new Date(Date.now() - 3600_000), hardCloseAt: new Date(Date.now() - 1000), releaseAt: new Date() }).returning();
    const [before] = await db.select().from(schema.entitlements).where(eq(schema.entitlements.userId, siswa.id));
    await expect(startAttempt(siswa.id, ev.id, randomUUID())).rejects.toSatisfy((e) => code(e) === "start_closed");
    const [after] = await db.select().from(schema.entitlements).where(eq(schema.entitlements.userId, siswa.id));
    expect(after.quotaUsed).toBe(before.quotaUsed);
  });
});

describe("Autosave, lease & deadline (AC-12/13/14/17)", () => {
  it("payload ujian tidak memuat bobot/kunci/pembahasan", async () => {
    const [a] = await db.select().from(schema.attempts).where(and(eq(schema.attempts.userId, siswa.id), eq(schema.attempts.eventId, compEvent.id)));
    const st = await getAttemptState(a.id, siswa.id);
    const raw = JSON.stringify(st);
    expect(raw).not.toMatch(/weight|explanation|"key"/);
    expect(st.questions).toHaveLength(110);
  });

  it("lease: tab kedua read-only, revision lama tidak menimpa, retry identik di-ACK", async () => {
    const [a] = await db.select().from(schema.attempts).where(and(eq(schema.attempts.userId, siswa.id), eq(schema.attempts.eventId, compEvent.id)));
    const tab1 = await acquireLease(a.id, siswa.id, null, false);
    expect(tab1.writable).toBe(true);
    const tab2 = await acquireLease(a.id, siswa.id, null, false);
    expect(tab2.writable).toBe(false);
    const st = await getAttemptState(a.id, siswa.id);
    const q = st.questions[0];
    const [o1, o2] = q.options;
    const r1 = await saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: o1.id, flagged: false, revision: 1, leaseId: tab1.leaseId! });
    expect(r1.revision).toBe(1);
    // Retry identik → ACK sebelumnya
    const r1b = await saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: o1.id, flagged: false, revision: 1, leaseId: tab1.leaseId! });
    expect(r1b.duplicate).toBe(true);
    // Revision sama payload beda → konflik
    await expect(saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: o2.id, flagged: false, revision: 1, leaseId: tab1.leaseId! })).rejects.toSatisfy((e) => code(e) === "revision_conflict");
    await saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: o2.id, flagged: false, revision: 3, leaseId: tab1.leaseId! });
    // Revision lama tidak menimpa
    await expect(saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: o1.id, flagged: false, revision: 2, leaseId: tab1.leaseId! })).rejects.toSatisfy((e) => code(e) === "stale_revision");
    // Takeover mencabut lease lama
    const tab2b = await acquireLease(a.id, siswa.id, null, true);
    await expect(saveAnswer(a.id, siswa.id, { attemptQuestionId: st.questions[1].id, optionId: st.questions[1].options[0].id, flagged: false, revision: 1, leaseId: tab1.leaseId! })).rejects.toSatisfy((e) => code(e) === "lease_lost");
    await saveAnswer(a.id, siswa.id, { attemptQuestionId: st.questions[1].id, optionId: st.questions[1].options[0].id, flagged: false, revision: 1, leaseId: tab2b.leaseId! });
    const after = await getAttemptState(a.id, siswa.id);
    expect(after.questions[0].answer?.optionId).toBe(o2.id);
  });

  it("deadline: save sesudah deadline ditolak; retry yang sah tetap di-ACK; submit bersaing expiry → satu submission", async () => {
    const [a] = await db.select().from(schema.attempts).where(and(eq(schema.attempts.userId, siswa.id), eq(schema.attempts.eventId, compEvent.id)));
    const lease = (await acquireLease(a.id, siswa.id, null, true)).leaseId!;
    const st = await getAttemptState(a.id, siswa.id);
    const q = st.questions[2];
    await saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: q.options[0].id, flagged: false, revision: 1, leaseId: lease });
    // Majukan deadline ke masa lalu (simulasi waktu habis).
    await db.update(schema.attempts).set({ deadline: new Date(Date.now() - 10) }).where(eq(schema.attempts.id, a.id));
    const dup = await saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: q.options[0].id, flagged: false, revision: 1, leaseId: lease });
    expect(dup.duplicate).toBe(true);
    await expect(saveAnswer(a.id, siswa.id, { attemptQuestionId: q.id, optionId: q.options[1].id, flagged: false, revision: 2, leaseId: lease })).rejects.toSatisfy((e) => code(e) === "deadline_passed");
    const subs = await Promise.all([finalizeAttempt(a.id, "manual_submit", siswa.id), finalizeAttempt(a.id, "deadline_expired"), finalizeAttempt(a.id, "manual_submit", siswa.id)]);
    expect(new Set(subs.map((s) => s.id)).size).toBe(1);
    expect(subs[0].reason).toBe("deadline_expired");
    const [att] = await db.select().from(schema.attempts).where(eq(schema.attempts.id, a.id));
    expect(att.status).toBe("SCORED");
  });

  it("percobaan kompetitif kedua ditolak", async () => {
    await expect(startAttempt(siswa.id, compEvent.id, randomUUID())).rejects.toSatisfy((e) => code(e) === "already_attempted");
  });
});

describe("Regrade (AC-19)", () => {
  it("item dibatalkan → score version baru, maksimum turun, ambang tidak dievaluasi", async () => {
    const [a] = await db.select().from(schema.attempts).where(and(eq(schema.attempts.userId, siswa.id), eq(schema.attempts.eventId, compEvent.id)));
    const [aq] = await db.select().from(schema.attemptQuestions).where(and(eq(schema.attemptQuestions.attemptId, a.id), eq(schema.attemptQuestions.position, 1)));
    const r = await cancelItemAndRegrade(aq.formItemId, "Kunci ambigu (uji)", owner.id);
    expect(r.affected).toBeGreaterThanOrEqual(1);
    const [sub] = await db.select().from(schema.submissions).where(eq(schema.submissions.attemptId, a.id));
    const svs = await db.select().from(schema.scoreVersions).where(eq(schema.scoreVersions.submissionId, sub.id));
    expect(svs.length).toBe(2);
    const active = svs.find((s) => s.active)!;
    expect(active.maxTotal).toBe(545);
    expect(active.thresholdStatus).toBe("not_evaluated");
    await db.update(schema.formItems).set({ cancelled: false }).where(eq(schema.formItems.id, aq.formItemId));
  });
});

describe("Pembayaran (AC-04/05/06/07)", () => {
  const notif = (ref: string, amount: number, status = "settlement", txid = `TX-${ref}`) => {
    const sc = status === "settlement" ? "200" : "201";
    const gross = `${amount}.00`;
    return { order_id: ref, status_code: sc, gross_amount: gross, signature_key: midtransSignature(ref, sc, gross), transaction_status: status, transaction_id: txid, fraud_status: "accept", currency: "IDR" };
  };

  it("signature salah / nominal mismatch tidak mengaktifkan akses", async () => {
    const { payment } = await createCheckout(calon.id, paidProduct.id, randomUUID());
    expect(payment.amount).toBe(149000); // harga dari server
    const bad = { ...notif(payment.providerRef, payment.amount), signature_key: "x" };
    expect((await handleNotification(bad)).status).toBe("quarantined");
    expect((await handleNotification(notif(payment.providerRef, 1000))).status).toBe("quarantined");
    const ents = await db.select().from(schema.entitlements).where(eq(schema.entitlements.userId, calon.id));
    expect(ents).toHaveLength(0);
  });

  it("webhook sukses 10x + pending terlambat → satu grant, paid tidak mundur", async () => {
    const { order, payment } = await createCheckout(calon.id, paidProduct.id, randomUUID());
    await Promise.all(Array.from({ length: 10 }, () => handleNotification(notif(payment.providerRef, payment.amount))));
    await handleNotification(notif(payment.providerRef, payment.amount, "pending", `TX-P-${payment.providerRef}`));
    const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(o.status).toBe("PAID");
    const [pa] = await db.select().from(schema.paymentAttempts).where(eq(schema.paymentAttempts.id, payment.id));
    expect(pa.status).toBe("SUCCEEDED");
    const lines = await db.select().from(schema.orderLines).where(eq(schema.orderLines.orderId, order.id));
    const ents = await db.select().from(schema.entitlements).where(eq(schema.entitlements.orderLineId, lines[0].id));
    expect(ents).toHaveLength(1);
  });

  it("dua pembayaran sah untuk satu order → satu grant + refund request otomatis", async () => {
    const { order, payment } = await createCheckout(calon.id, paidProduct.id, randomUUID());
    const p2 = await retryPayment(calon.id, order.code);
    await handleNotification(notif(payment.providerRef, payment.amount));
    await handleNotification(notif(p2.providerRef, p2.amount));
    const lines = await db.select().from(schema.orderLines).where(eq(schema.orderLines.orderId, order.id));
    expect(await db.$count(schema.entitlements, eq(schema.entitlements.orderLineId, lines[0].id))).toBe(1);
    const refunds = await db.select().from(schema.refunds).where(eq(schema.refunds.orderId, order.id));
    expect(refunds).toHaveLength(1);
    expect(refunds[0].amount).toBe(149000);
  });

  it("refund: owner tidak bisa menyetujui, Super Admin bisa self-approve", async () => {
    const { order, payment } = await createCheckout(calon.id, paidProduct.id, randomUUID());
    await handleNotification(notif(payment.providerRef, payment.amount));
    const r = await requestRefund(owner, order.id, 50000, "uji");
    await expect(decideRefund(owner, r.id, true, "ok")).rejects.toThrow();
    const r2 = await requestRefund(admin, order.id, 50000, "uji self");
    await decideRefund(admin, r2.id, true, "self-approve beralasan");
    const [after] = await db.select().from(schema.refunds).where(eq(schema.refunds.id, r2.id));
    expect(after.status).toBe("PROCESSING"); // belum dianggap kembali sebelum konfirmasi provider
    await expect(requestRefund(admin, order.id, 100000, "melebihi")).rejects.toThrow();
  });
});

describe("Kapasitas event", () => {
  it("dua siswa berbeda start bersamaan pada sisa 1 kursi → hanya satu masuk", async () => {
    // calon sudah punya entitlement dari tes pembayaran di atas.
    const [ev] = await db.insert(schema.examEvents).values({ ...compEvent, id: undefined as never, title: "Event kapasitas 1", capacity: 1 }).returning();
    const results = await Promise.allSettled([startAttempt(siswa.id, ev.id, randomUUID()), startAttempt(calon.id, ev.id, randomUUID())]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
    expect(code(rejected.reason)).toBe("capacity_full");
  });
});
