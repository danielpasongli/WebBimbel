import { notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { RichText } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PreviewLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [row] = await db.select({ l: schema.lessons, p: schema.products }).from(schema.lessons).innerJoin(schema.products, eq(schema.products.id, schema.lessons.productId)).where(eq(schema.lessons.id, id));
  // Hanya materi contoh/gratis yang boleh dibuka publik.
  if (!row || row.l.status !== "PUBLISHED" || !(row.l.isPreview || row.p.isFree)) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link href={`/paket/${row.p.slug}`} className="text-sm text-brand-700 hover:underline">← {row.p.name}</Link>
      <p className="mt-4 text-sm font-semibold text-slate-500">{row.l.topic} · Materi contoh</p>
      <h1 className="mt-1 text-3xl font-bold">{row.l.title}</h1>
      <div className="card mt-6"><RichText text={row.l.body} /></div>
    </article>
  );
}
