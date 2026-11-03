import "server-only";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { randomToken, sha256 } from "./utils";
import { can, isStaff, type Permission } from "./permissions";

export const SESSION_COOKIE = "bimbel_session";
const SESSION_DAYS = 14;

export type SessionUser = typeof schema.users.$inferSelect;
export type CurrentSession = { user: SessionUser; sessionId: string; mfaPassed: boolean };

export const hashPassword = (pw: string) => bcrypt.hash(pw, 11);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export function staffMfaRequired() {
  return (process.env.REQUIRE_STAFF_MFA ?? "false").toLowerCase() === "true";
}

export async function createSession(userId: string, mfaPassed: boolean) {
  const token = randomToken();
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await db.insert(schema.sessions).values({
    tokenHash: sha256(token),
    userId,
    mfaPassed,
    userAgent: ua,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86400_000),
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function getSession(): Promise<CurrentSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({ s: schema.sessions, u: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.tokenHash, sha256(token)), isNull(schema.sessions.revokedAt), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  const row = rows[0];
  if (!row || row.u.status !== "ACTIVE") return null;
  return { user: row.u, sessionId: row.s.id, mfaPassed: row.s.mfaPassed };
}

export async function markSessionMfaPassed(sessionId: string) {
  await db.update(schema.sessions).set({ mfaPassed: true }).where(eq(schema.sessions.id, sessionId));
}

export async function logout() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) {
    await db.update(schema.sessions).set({ revokedAt: new Date() }).where(eq(schema.sessions.tokenHash, sha256(token)));
  }
  (await cookies()).delete(SESSION_COOKIE);
}

export async function revokeAllSessions(userId: string) {
  await db.update(schema.sessions).set({ revokedAt: new Date() }).where(and(eq(schema.sessions.userId, userId), isNull(schema.sessions.revokedAt)));
}

/** Wajib login. Staf dengan MFA aktif harus lolos MFA dulu. */
export async function requireUser(): Promise<CurrentSession> {
  const s = await getSession();
  if (!s) redirect("/masuk");
  if (isStaff(s.user.role)) {
    if (s.user.mfaEnabled && !s.mfaPassed) redirect("/mfa");
    if (!s.user.mfaEnabled && staffMfaRequired()) redirect("/mfa/setup?wajib=1");
  }
  return s;
}

export async function requirePermission(perm: Permission): Promise<CurrentSession> {
  const s = await requireUser();
  if (!can(s.user.role, perm)) redirect("/app?error=forbidden");
  return s;
}

/** Untuk route handler API: kembalikan null bila tidak sah (tanpa redirect). */
export async function apiUser(): Promise<CurrentSession | null> {
  const s = await getSession();
  if (!s) return null;
  if (isStaff(s.user.role) && s.user.mfaEnabled && !s.mfaPassed) return null;
  return s;
}

/** Proteksi CSRF sederhana untuk route handler: Origin harus sama dengan host. */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return true; // navigasi same-origin dari beberapa browser tidak mengirim Origin pada GET
  try {
    return new URL(origin).host === h.get("host");
  } catch {
    return false;
  }
}
