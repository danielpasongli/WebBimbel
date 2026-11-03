import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtWIB, rupiah } from "@/lib/utils";
import { Empty, PageHeader, StatusBadge } from "@/components/ui";

export default async function Pesanan() {
  const { user } = await requireUser();
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt));
  return (
    <>
      <PageHeader title="Pesanan" />
      {orders.length === 0 ? <Empty>Belum ada pesanan.</Empty> : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Kode</th><th>Tanggal</th><th>Total</th><th>Status</th><th /></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}><td className="font-mono text-xs">{o.code}</td><td>{fmtWIB(o.createdAt)}</td><td>{rupiah(o.totalAmount)}</td><td><StatusBadge status={o.status} /></td><td className="text-right"><Link className="text-brand-700" href={`/app/pesanan/${o.code}`}>Detail</Link></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
