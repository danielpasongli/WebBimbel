"use server";
import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, getSession, hashPassword, logout, markSessionMfaPassed, revokeAllSessions, verifyPassword } from "@/lib/auth";
import { audit, track } from "@/lib/audit";
import { sendEmail } from "@/lib/notify";
import { verifyTotp } from "@/lib/totp";
import { APP_URL, randomToken, sha256 } from "@/lib/utils";
import { isStaff } from "@/lib/permissions";
import type { ActionState } from "@/components/action-form";

const CONSENT_VERSION = "2026-10";

async function issueToken(userId: string, type: "VERIFY_EMAIL" | "RESET_PASSWORD", ttlMs: number) {
  const token = randomToken();
  await db.insert(schema.authTokens).values({ userId, type, tokenHash: sha256(token), expiresAt: new Date(Date.now() + ttlMs) });
  return token;
}

async function sendVerification(user: { id: string; email: string; name: string }) {
  const token = await issueToken(user.id, "VERIFY_EMAIL", 24 * 3600_000);
  await sendEmail(user.email, "Verifikasi email akun bimbel", `Halo ${user.name},\n\nKlik tautan berikut untuk memverifikasi email (berlaku 24 jam):\n${APP_URL()}/verifikasi?token=${token}`);
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter").max(100),
  track: z.enum(["CPNS", "Kedinasan"]),
});

export async function registerAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (fd.get("adult") !== "on")
    return { error: "Pilot saat ini hanya untuk peserta berusia 18 tahun ke atas. Pendaftaran peserta di bawah 18 tahun memerlukan persetujuan wali dan akan dibuka kemudian." };
  if (fd.get("terms") !== "on") return { error: "Kamu perlu menyetujui Syarat Layanan dan Kebijakan Privasi." };
  const { name, email, password, track: tr } = parsed.data;
  const [dup] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
  if (dup) return { error: "Email sudah terdaftar. Silakan masuk atau reset password." };
  const [user] = await db.insert(schema.users).values({ name, email, passwordHash: await hashPassword(password), track: tr, role: "STUDENT" }).returning();
  // Consent layanan & komunikasi pemasaran dicatat terpisah dengan versi (FR-01, AC-01).
  await db.insert(schema.consents).values([
    { userId: user.id, purpose: "terms", version: CONSENT_VERSION, granted: true },
    { userId: user.id, purpose: "privacy", version: CONSENT_VERSION, granted: true },
    { userId: user.id, purpose: "marketing", version: CONSENT_VERSION, granted: fd.get("marketing") === "on" },
  ]);
  await sendVerification(user);
  await createSession(user.id, false);
  redirect("/verifikasi?sent=1");
}

export async function loginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  const generic = { error: "Email atau password salah." };
  if (!user) return generic;
  if (user.lockedUntil && user.lockedUntil > new Date())
    return { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit atau reset password." };
  if (!(await verifyPassword(password, user.passwordHash))) {
    const fails = user.failedLogins + 1;
    await db.update(schema.users).set({ failedLogins: fails, lockedUntil: fails >= 5 ? new Date(Date.now() + 15 * 60_000) : null }).where(eq(schema.users.id, user.id));
    return generic;
  }
  if (user.status !== "ACTIVE") return { error: "Akun dinonaktifkan. Hubungi admin." };
  await db.update(schema.users).set({ failedLogins: 0, lockedUntil: null }).where(eq(schema.users.id, user.id));
  const needMfa = isStaff(user.role) && user.mfaEnabled;
  await createSession(user.id, !needMfa);
  if (isStaff(user.role)) await audit({ actorId: user.id, action: "auth.login", objectType: "user", objectId: user.id });
  const next = String(fd.get("next") ?? "");
  if (needMfa) redirect("/mfa");
  // Tolak "//x" dan "/\x": browser membaca keduanya sebagai domain lain (open redirect).
  redirect(/^\/(?![/\\])/.test(next) ? next : isStaff(user.role) ? "/admin" : "/app");
}

export async function mfaAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const s = await getSession();
  if (!s) redirect("/masuk");
  // Batas percobaan sama dengan login password, agar kode 6 digit tidak bisa di-brute force.
  if (s.user.lockedUntil && s.user.lockedUntil > new Date())
    return { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit." };
  if (!s.user.mfaSecret || !verifyTotp(s.user.mfaSecret, String(fd.get("code") ?? ""))) {
    const fails = s.user.failedLogins + 1;
    await db.update(schema.users).set({ failedLogins: fails, lockedUntil: fails >= 5 ? new Date(Date.now() + 15 * 60_000) : null }).where(eq(schema.users.id, s.user.id));
    return { error: "Kode tidak valid. Periksa jam perangkat dan coba lagi." };
  }
  await db.update(schema.users).set({ failedLogins: 0, lockedUntil: null }).where(eq(schema.users.id, s.user.id));
  await markSessionMfaPassed(s.sessionId);
  await audit({ actorId: s.user.id, action: "auth.mfa_passed", objectType: "user", objectId: s.user.id });
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/");
}

export async function resendVerificationAction(): Promise<ActionState> {
  const s = await getSession();
  if (!s) redirect("/masuk");
  if (s.user.emailVerifiedAt) return { ok: "Email sudah terverifikasi." };
  await sendVerification(s.user);
  return { ok: "Tautan verifikasi baru sudah dikirim." };
}

export async function consumeVerifyToken(token: string) {
  const [t] = await db
    .select()
    .from(schema.authTokens)
    .where(and(eq(schema.authTokens.tokenHash, sha256(token)), eq(schema.authTokens.type, "VERIFY_EMAIL")));
  if (!t) return "invalid";
  if (t.usedAt) return "used";
  if (t.expiresAt < new Date()) return "expired";
  await db.update(schema.authTokens).set({ usedAt: new Date() }).where(and(eq(schema.authTokens.id, t.id), isNull(schema.authTokens.usedAt)));
  await db.update(schema.users).set({ emailVerifiedAt: new Date() }).where(eq(schema.users.id, t.userId));
  await track("signup_verified", { dedupKey: `signup_verified:${t.userId}`, subject: sha256(t.userId).slice(0, 12) });
  return "ok";
}

export async function forgotAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (user) {
    const token = await issueToken(user.id, "RESET_PASSWORD", 3600_000);
    await sendEmail(user.email, "Reset password akun bimbel", `Halo ${user.name},\n\nKlik tautan berikut untuk membuat password baru (berlaku 1 jam, sekali pakai):\n${APP_URL()}/reset-password?token=${token}\n\nAbaikan email ini jika kamu tidak memintanya.`);
  }
  // Respons sama untuk email terdaftar/tidak, mencegah enumerasi akun.
  return { ok: "Jika email terdaftar, tautan reset sudah dikirim. Periksa kotak masuk kamu." };
}

export async function resetAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const token = String(fd.get("token") ?? "");
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) return { error: "Password minimal 8 karakter." };
  if (password !== String(fd.get("confirm") ?? "")) return { error: "Konfirmasi password tidak sama." };
  // Token sekali pakai: update bersyarat usedAt IS NULL (AC-01).
  const used = await db
    .update(schema.authTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(schema.authTokens.tokenHash, sha256(token)), eq(schema.authTokens.type, "RESET_PASSWORD"), isNull(schema.authTokens.usedAt), gt(schema.authTokens.expiresAt, new Date())))
    .returning();
  if (!used[0]) return { error: "Tautan reset tidak valid, kedaluwarsa, atau sudah dipakai." };
  await db.update(schema.users).set({ passwordHash: await hashPassword(password), failedLogins: 0, lockedUntil: null }).where(eq(schema.users.id, used[0].userId));
  await revokeAllSessions(used[0].userId);
  await audit({ actorId: used[0].userId, action: "auth.password_reset", objectType: "user", objectId: used[0].userId });
  return { ok: "Password berhasil diubah. Semua sesi lama sudah dikeluarkan — silakan masuk kembali." };
}
