import { apiUser } from "@/lib/auth";
import { getAttemptState } from "@/lib/exam";
import { apiError, json, unauthorized } from "@/lib/api";

/** Resume: membaca keadaan server, jawaban sah terakhir dan deadline yang sama. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await apiUser();
  if (!s) return unauthorized();
  try {
    const { id } = await params;
    return json(await getAttemptState(id, s.user.id));
  } catch (e) {
    return apiError(e);
  }
}
