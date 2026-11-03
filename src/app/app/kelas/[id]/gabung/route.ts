import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { hasProductAccess } from "@/lib/exam";

/** Tautan pertemuan/rekaman hanya diberikan kepada peserta berhak dan dalam jendela waktu (FR-06). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const s = await apiUser();
  if (!s) return NextResponse.redirect(new URL("/masuk", req.url));
  const { id } = await params;
  const [ls] = await db.select().from(schema.liveSessions).where(eq(schema.liveSessions.id, id));
  if (!ls || !(await hasProductAccess(s.user.id, ls.productId))) return new NextResponse("Tidak berhak mengakses kelas ini", { status: 403 });
  const now = Date.now();
  if (req.nextUrl.searchParams.get("rekaman")) {
    if (!ls.recordingPublished || !ls.recordingUrl) return new NextResponse("Rekaman belum tersedia", { status: 404 });
    return NextResponse.redirect(ls.recordingUrl);
  }
  if (!ls.meetingUrl || now < ls.startsAt.getTime() - 15 * 60_000 || now > ls.endsAt.getTime()) return new NextResponse("Kelas belum/tidak sedang berlangsung", { status: 403 });
  return NextResponse.redirect(ls.meetingUrl);
}
