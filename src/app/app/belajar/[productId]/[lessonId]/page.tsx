import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { hasProductAccess } from "@/lib/exam";
import { RichText } from "@/components/ui";
import { completeLessonAction } from "@/app/app/actions";

export default async function LessonPage({ params }: { params: Promise<{ productId: string; lessonId: string }> }) {
  const { user } = await requireUser();
  const { productId, lessonId } = await params;
  const [l] = await db.select().from(schema.lessons).where(and(eq(schema.lessons.id, lessonId), eq(schema.lessons.productId, productId), eq(schema.lessons.status, "PUBLISHED")));
  if (!l) notFound();
  // Akses per objek: materi paket lain ditolak walau ID ditebak (AC-08).
  if (!(await hasProductAccess(user.id, l.productId))) redirect("/app/paket?error=no_access");
  const [done] = await db.select().from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, user.id), eq(schema.lessonProgress.lessonId, l.id)));
  return (
    <article className="mx-auto max-w-3xl">
      <Link href={`/app/belajar/${productId}`} className="text-sm text-brand-700 hover:underline">← Daftar materi</Link>
      <p className="mt-4 text-sm font-semibold text-slate-500">{l.topic}</p>
      <h1 className="mt-1 text-2xl font-bold">{l.title}</h1>
      <div className="card mt-6">
        {l.kind !== "text" && l.url && (
          <p className="mb-4 rounded bg-slate-50 p-3 text-sm">
            {l.kind === "video" ? "Video" : "Dokumen PDF"}: <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline">buka di tab baru</a>
          </p>
        )}
        <RichText text={l.body} />
      </div>
      <div className="mt-6 flex items-center justify-between">
        {done ? <p className="font-semibold text-emerald-600">✓ Materi ini sudah selesai</p> : (
          <form action={completeLessonAction}>
            <input type="hidden" name="lessonId" value={l.id} />
            <button className="btn-primary">Tandai selesai</button>
          </form>
        )}
        <Link href="/app/tryout" className="btn-secondary">Latihan</Link>
      </div>
    </article>
  );
}
