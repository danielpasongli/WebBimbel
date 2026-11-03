import Link from "next/link";
import { and, desc, eq, ilike, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader, StatusBadge, Badge } from "@/components/ui";

export default async function BankSoal({ searchParams }: { searchParams: Promise<{ sub?: string; q?: string }> }) {
  await requirePermission("questions.manage");
  const { sub, q } = await searchParams;
  // Versi terbaru per soal.
  const latest = db.$with("latest").as(
    db.select({ questionId: schema.questionVersions.questionId, v: sql<number>`max(${schema.questionVersions.version})`.as("v") }).from(schema.questionVersions).groupBy(schema.questionVersions.questionId),
  );
  const rows = await db.with(latest)
    .select({ q: schema.questions, qv: schema.questionVersions })
    .from(schema.questions)
    .innerJoin(latest, eq(latest.questionId, schema.questions.id))
    .innerJoin(schema.questionVersions, and(eq(schema.questionVersions.questionId, schema.questions.id), eq(schema.questionVersions.version, latest.v)))
    .where(and(sub ? eq(schema.questions.subtest, sub) : undefined, q ? ilike(schema.questionVersions.stem, `%${q}%`) : undefined))
    .orderBy(schema.questions.subtest, desc(schema.questions.createdAt))
    .limit(300);
  return (
    <>
      <PageHeader title="Bank soal" desc="Setiap edit membuat versi baru; form ujian merujuk versi tertentu." actions={<Link href="/admin/soal/baru" className="btn-primary">Soal baru</Link>} />
      <form className="mb-4 flex flex-wrap gap-2">
        <select name="sub" defaultValue={sub ?? ""} className="input w-auto" aria-label="Filter subtes"><option value="">Semua subtes</option><option>TWK</option><option>TIU</option><option>TKP</option></select>
        <input name="q" defaultValue={q ?? ""} className="input w-64" placeholder="Cari isi soal…" aria-label="Cari" />
        <button className="btn-secondary">Filter</button>
      </form>
      <p className="mb-2 text-sm text-slate-500">{rows.length} soal</p>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Subtes</th><th>Soal</th><th>Topik</th><th>Versi</th><th>Status</th><th>Review</th><th /></tr></thead>
          <tbody>{rows.map(({ q, qv }) => (
            <tr key={q.id}>
              <td><Badge tone="blue">{q.subtest}</Badge></td>
              <td className="max-w-md"><p className="line-clamp-2">{qv.stem}</p></td>
              <td>{q.topic}</td><td>v{qv.version}</td>
              <td><StatusBadge status={qv.status} /></td>
              <td className="text-xs">{qv.reviewType === "INDEPENDENTLY_REVIEWED" ? "independently_reviewed" : qv.reviewType === "SELF_CHECKED" ? "self_checked" : "-"}</td>
              <td className="text-right"><Link className="text-brand-700" href={`/admin/soal/${q.id}`}>Buka</Link></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
