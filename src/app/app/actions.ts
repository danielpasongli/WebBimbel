"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getSession, requireUser } from "@/lib/auth";
import { createCheckout, PaymentError, retryPayment } from "@/lib/payments";
import { hasProductAccess } from "@/lib/exam";
import { audit, track } from "@/lib/audit";
import { newTotpSecret, verifyTotp } from "@/lib/totp";
import { sha256 } from "@/lib/utils";
import type { ActionState } from "@/components/action-form";

export async function checkoutAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await getSession();
  if (!s) redirect("/masuk");
  if (fd.get("agree") !== "on") return { error: "Centang persetujuan isi paket & kebijakan refund." };
  let url: string;
  try {
    // Harga TIDAK diambil dari browser — server menghitung dari PriceVersion aktif (AC-04).
    const { payment } = await createCheckout(s.user.id, String(fd.get("productId")), String(fd.get("idem")));
    url = payment.redirectUrl ?? "/app/pesanan";
  } catch (e) {
    if (e instanceof PaymentError) {
      if (e.code === "unverified") return { error: "Verifikasi email terlebih dahulu (cek kotak masuk), lalu ulangi pembelian." };
      return { error: e.message };
    }
    throw e;
  }
  redirect(url);
}

export async function retryPaymentAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requireUser();
  let url: string;
  try {
    const pa = await retryPayment(user.id, String(fd.get("code")));
    url = pa.redirectUrl ?? "/app/pesanan";
  } catch (e) {
    if (e instanceof PaymentError) return { error: e.message };
    throw e;
  }
  redirect(url);
}

export async function completeLessonAction(fd: FormData) {
  const { user } = await requireUser();
  const lessonId = String(fd.get("lessonId"));
  const [lesson] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, lessonId));
  if (!lesson || !(await hasProductAccess(user.id, lesson.productId))) return;
  // Idempoten: retry tidak menggandakan progres (AC-08).
  const inserted = await db.insert(schema.lessonProgress).values({ userId: user.id, lessonId }).onConflictDoNothing().returning();
  if (inserted[0]) await track("lesson_completed", { dedupKey: `lesson:${user.id}:${lessonId}`, subject: sha256(user.id).slice(0, 12), props: { lessonId } });
  revalidatePath(`/app/belajar/${lesson.productId}`);
}

const ticketSchema = z.object({
  category: z.enum(["akademik", "teknis", "pembayaran", "lainnya"]),
  subject: z.string().trim().min(4, "Judul minimal 4 karakter").max(120),
  body: z.string().trim().min(10, "Jelaskan kendala minimal 10 karakter").max(4000),
  orderCode: z.string().trim().max(40).optional(),
  attemptId: z.string().trim().max(60).optional(),
  questionRef: z.string().trim().max(60).optional(),
});

export async function createTicketAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requireUser();
  const parsed = ticketSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  // Ownership: referensi order/attempt hanya boleh milik sendiri.
  if (d.orderCode) {
    const [o] = await db.select().from(schema.orders).where(and(eq(schema.orders.code, d.orderCode), eq(schema.orders.userId, user.id)));
    if (!o) return { error: "Kode order tidak ditemukan pada akunmu." };
  }
  if (d.attemptId) {
    const [a] = await db.select().from(schema.attempts).where(and(eq(schema.attempts.id, d.attemptId), eq(schema.attempts.userId, user.id)));
    if (!a) return { error: "Attempt tidak ditemukan pada akunmu." };
  }
  await db.insert(schema.supportTickets).values({ userId: user.id, category: d.category, subject: d.subject, body: d.body, orderCode: d.orderCode || null, attemptId: d.attemptId || null, questionRef: d.questionRef || null });
  revalidatePath("/app/bantuan");
  return { ok: "Tiket terkirim. Kami akan membalas melalui notifikasi." };
}

export async function markAllReadAction() {
  const { user } = await requireUser();
  await db.update(schema.notifications).set({ readAt: new Date() }).where(and(eq(schema.notifications.userId, user.id), isNull(schema.notifications.readAt)));
  revalidatePath("/app/notifikasi");
}

export async function updateProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requireUser();
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  const track = String(fd.get("track") ?? "CPNS");
  await db.update(schema.users).set({ name, track }).where(eq(schema.users.id, user.id));
  const marketing = fd.get("marketing") === "on";
  await db.insert(schema.consents).values({ userId: user.id, purpose: "marketing", version: "2026-10", granted: marketing });
  revalidatePath("/app/akun");
  return { ok: "Profil disimpan." };
}

export async function dataRequestAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { user } = await requireUser();
  const kind = String(fd.get("kind"));
  if (!["access", "correction", "deletion"].includes(kind)) return { error: "Jenis permintaan tidak valid." };
  const note = String(fd.get("note") ?? "").slice(0, 2000);
  await db.insert(schema.dataRequests).values({ userId: user.id, kind, note });
  await audit({ actorId: user.id, action: `data_request.${kind}`, objectType: "user", objectId: user.id });
  return { ok: "Permintaan dicatat. Kami akan menindaklanjuti sesuai kebijakan privasi." };
}

// ---- MFA staf (TOTP) ----
export async function startMfaSetupAction() {
  const { user } = await requireUser();
  if (user.role === "STUDENT" || user.mfaEnabled) return;
  await db.update(schema.users).set({ mfaSecret: newTotpSecret() }).where(eq(schema.users.id, user.id));
  revalidatePath("/mfa/setup");
}

export async function enableMfaAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await getSession();
  if (!s) redirect("/masuk");
  if (!s.user.mfaSecret) return { error: "Mulai setup terlebih dahulu." };
  if (!verifyTotp(s.user.mfaSecret, String(fd.get("code") ?? ""))) return { error: "Kode tidak cocok. Pastikan jam ponsel akurat." };
  await db.update(schema.users).set({ mfaEnabled: true }).where(eq(schema.users.id, s.user.id));
  await db.update(schema.sessions).set({ mfaPassed: true }).where(eq(schema.sessions.id, s.sessionId));
  await audit({ actorId: s.user.id, action: "auth.mfa_enabled", objectType: "user", objectId: s.user.id });
  revalidatePath("/mfa/setup");
  return { ok: "MFA aktif. Login berikutnya akan meminta kode autentikator." };
}
