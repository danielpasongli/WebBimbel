import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { activePrice } from "@/lib/catalog";
import { rupiah } from "@/lib/utils";
import { PageHeader, StatusBadge } from "@/components/ui";

export default async function AdminPaket() {
  await requirePermission("products.manage");
  const prods = await db.select().from(schema.products).orderBy(desc(schema.products.createdAt));
  const prices = await Promise.all(prods.map((p) => activePrice(p.id)));
  return (
    <>
      <PageHeader title="Paket & harga" actions={<Link href="/admin/paket/baru" className="btn-primary">Paket baru</Link>} />
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Paket</th><th>Harga aktif</th><th>Akses</th><th>Kuota</th><th>Status</th><th /></tr></thead>
          <tbody>{prods.map((p, i) => (
            <tr key={p.id}>
              <td className="font-medium">{p.name}<div className="text-xs text-slate-500">/{p.slug}</div></td>
              <td>{p.isFree ? "Gratis" : prices[i] ? rupiah(prices[i]!.amount) : <span className="text-amber-700">Belum ditetapkan</span>}</td>
              <td>{p.durationDays} hari</td><td>{p.examQuota}</td>
              <td><StatusBadge status={p.status} /></td>
              <td className="text-right"><Link href={`/admin/paket/${p.id}`} className="text-brand-700">Kelola</Link></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
