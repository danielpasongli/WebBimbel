import { z } from "zod";
import { apiUser, sameOrigin } from "@/lib/auth";
import { saveAnswer } from "@/lib/exam";
import { apiError, badOrigin, json, unauthorized } from "@/lib/api";

const Body = z.object({
  attemptQuestionId: z.string().min(1),
  optionId: z.string().nullable(),
  flagged: z.boolean(),
  revision: z.number().int().positive(),
  leaseId: z.string().min(1),
});

/** Autosave: ACK dikirim hanya setelah commit (PRD §8.3). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await sameOrigin())) return badOrigin();
  const s = await apiUser();
  if (!s) return unauthorized();
  try {
    const { id } = await params;
    const b = Body.parse(await req.json());
    return json(await saveAnswer(id, s.user.id, b));
  } catch (e) {
    if (e instanceof z.ZodError) return json({ error: "validation", message: "Data tidak valid" }, 400);
    return apiError(e);
  }
}
