import { apiUser, sameOrigin } from "@/lib/auth";
import { finalizeAttempt } from "@/lib/exam";
import { apiError, badOrigin, json, unauthorized } from "@/lib/api";
import { db, schema } from "@/db";
import { and, eq } from "drizzle-orm";

/** Submit idempoten: retry mengembalikan submission yang sama. */
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await sameOrigin())) return badOrigin();
  const s = await apiUser();
  if (!s) return unauthorized();
  try {
    const { id } = await params;
    const sub = await finalizeAttempt(id, "manual_submit", s.user.id);
    const [sv] = await db.select().from(schema.scoreVersions).where(and(eq(schema.scoreVersions.submissionId, sub.id), eq(schema.scoreVersions.active, true)));
    return json({ submissionId: sub.id, reason: sub.reason, scored: !!sv });
  } catch (e) {
    return apiError(e);
  }
}
