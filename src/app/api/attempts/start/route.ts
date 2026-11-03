import { z } from "zod";
import { apiUser, sameOrigin } from "@/lib/auth";
import { startAttempt } from "@/lib/exam";
import { apiError, badOrigin, json, unauthorized } from "@/lib/api";

const Body = z.object({ eventId: z.string().min(1), idempotencyKey: z.string().min(8).max(100) });

export async function POST(req: Request) {
  if (!(await sameOrigin())) return badOrigin();
  const s = await apiUser();
  if (!s) return unauthorized();
  try {
    const b = Body.parse(await req.json());
    const a = await startAttempt(s.user.id, b.eventId, b.idempotencyKey);
    return json({ attemptId: a.id, deadline: a.deadline, serverTime: new Date().toISOString() });
  } catch (e) {
    if (e instanceof z.ZodError) return json({ error: "validation", message: "Data tidak valid" }, 400);
    return apiError(e);
  }
}
