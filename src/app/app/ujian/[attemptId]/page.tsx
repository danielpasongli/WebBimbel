import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { ExamRoom } from "./exam-room";

export const metadata = { title: "Ruang ujian" };

export default async function UjianPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { user } = await requireUser();
  const { attemptId } = await params;
  const [a] = await db.select({ id: schema.attempts.id, userId: schema.attempts.userId, status: schema.attempts.status }).from(schema.attempts).where(eq(schema.attempts.id, attemptId));
  if (!a || a.userId !== user.id) notFound();
  if (a.status !== "IN_PROGRESS") redirect(`/app/hasil/${a.id}`);
  return <ExamRoom attemptId={a.id} />;
}
