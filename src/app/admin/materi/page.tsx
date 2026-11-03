import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader, StatusBadge, Badge } from "@/components/ui";

export default async function AdminMateri() {
  await requirePermission("content.manage");
  const rows = await db.select({ l: schema.lessons, p: schema.products }).from(schema.lessons).innerJoin(schema.products, eq(schema.products.id, schema.lessons.productId)).orderBy(asc(schema.products.name), asc(schema.lessons.position));
  const prog = await db.select({ lessonId: schema.lessonProgress.lessonId }).from(schema.lessonProgress);
  return (
    <>
      <PageHeader title="Materi" actions={<Link href="/admin/materi/baru" className="btn-primary">Materi baru</Link>} />
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>#</th><th>Judul</th><th>Paket</th><th>Jenis</th><th>Selesai dibaca</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.map(({ l, p }) => (
            <tr key={l.id}><td>{l.position}</td><td className="font-medium">{l.title}<div className="text-xs text-slate-500">{l.topic} {l.isPreview && <Badge tone="blue">contoh</Badge>}</div></td><td>{p.name}</td><td>{l.kind}</td><td>{prog.filter((x) => x.lessonId === l.id).length}</td><td><StatusBadge status={l.status} /></td><td className="text-right"><Link className="text-brand-700" href={`/admin/materi/${l.id}`}>Edit</Link></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
