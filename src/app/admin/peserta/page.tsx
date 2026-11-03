import Link from "next/link";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge } from "@/components/ui";

export default async function Peserta({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("students.view");
  const { q } = await searchParams;
  const rows = await db
    .select({
      u: schema.users,
      active: sql<number>`(select count(*)::int from entitlements e where e.user_id = ${schema.users.id} and e.status = 'ACTIVE' and e.ends_at > now())`,
      attempts: sql<number>`(select count(*)::int from attempts a where a.user_id = ${schema.users.id})`,
    })
    .from(schema.users)
    .where(and(eq(schema.users.role, "STUDENT"), q ? or(ilike(schema.users.email, `%${q}%`), ilike(schema.users.name, `%${q}%`)) : undefined))
    .orderBy(desc(schema.users.createdAt))
    .limit(200);
  return (
    <>
      <PageHeader title="Peserta" />
      <form className="mb-4 flex gap-2"><input name="q" defaultValue={q ?? ""} className="input w-72" placeholder="Cari nama/email…" aria-label="Cari peserta" /><button className="btn-secondary">Cari</button></form>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Nama</th><th>Email</th><th>Track</th><th>Paket aktif</th><th>Attempt</th><th>Status</th><th>Daftar</th><th /></tr></thead>
          <tbody>{rows.map(({ u, active, attempts }) => (
            <tr key={u.id}><td className="font-medium">{u.name}</td><td>{u.email}{!u.emailVerifiedAt && <span className="ml-1 text-xs text-amber-700">(belum verifikasi)</span>}</td><td>{u.track}</td><td>{active}</td><td>{attempts}</td><td><StatusBadge status={u.status} /></td><td className="text-xs">{fmtWIB(u.createdAt, { time: false })}</td><td className="text-right"><Link href={`/admin/peserta/${u.id}`} className="text-brand-700">Detail</Link></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
