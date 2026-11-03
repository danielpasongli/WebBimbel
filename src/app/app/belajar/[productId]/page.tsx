import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { hasProductAccess } from "@/lib/exam";
import { PageHeader, Empty } from "@/components/ui";

export default async function LessonList({ params }: { params: Promise<{ productId: string }> }) {
  const { user } = await requireUser();
  const { productId } = await params;
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, productId));
  if (!p) notFound();
  if (!(await hasProductAccess(user.id, p.id))) redirect(`/paket/${p.slug}`);
  const lessons = await db.select().from(schema.lessons).where(and(eq(schema.lessons.productId, p.id), eq(schema.lessons.status, "PUBLISHED"))).orderBy(asc(schema.lessons.position));
  const done = new Set((await db.select().from(schema.lessonProgress).where(eq(schema.lessonProgress.userId, user.id))).map((x) => x.lessonId));
  const topics = [...new Set(lessons.map((l) => l.topic))];
  const completed = lessons.filter((l) => done.has(l.id)).length;
  return (
    <>
      <PageHeader title={p.name} desc={`${completed} dari ${lessons.length} materi selesai`} />
      <div className="mb-6 h-2 rounded bg-slate-200" role="progressbar" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={lessons.length} aria-label="Progres materi">
        <div className="h-2 rounded bg-emerald-500" style={{ width: `${lessons.length ? (completed / lessons.length) * 100 : 0}%` }} />
      </div>
      {lessons.length === 0 && <Empty>Materi belum tersedia.</Empty>}
      <div className="space-y-6">
        {topics.map((t) => (
          <section key={t}>
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">{t}</h2>
            <ul className="card divide-y divide-slate-100 p-0">
              {lessons.filter((l) => l.topic === t).map((l) => (
                <li key={l.id}>
                  <Link href={`/app/belajar/${p.id}/${l.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50">
                    <span>{l.title} <span className="ml-1 text-xs text-slate-400">({l.kind === "video" ? "video" : l.kind === "pdf" ? "PDF" : "teks"})</span></span>
                    {done.has(l.id) ? <span className="text-sm font-semibold text-emerald-600">✓ Selesai</span> : <span className="text-sm text-slate-400">Belum</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-8 card flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">Sudah membaca materi? Uji pemahaman lewat latihan pendek.</p>
        <Link href="/app/tryout" className="btn-primary btn-sm">Ke latihan</Link>
      </div>
    </>
  );
}
