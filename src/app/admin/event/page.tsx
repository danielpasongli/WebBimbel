import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Badge } from "@/components/ui";

export default async function Events() {
  await requirePermission("events.manage");
  const rows = await db.select({ e: schema.examEvents, n: count(schema.attempts.id) }).from(schema.examEvents).leftJoin(schema.attempts, eq(schema.attempts.eventId, schema.examEvents.id)).groupBy(schema.examEvents.id).orderBy(desc(schema.examEvents.opensAt));
  return (
    <>
      <PageHeader title="Event try out & latihan" desc="Semua waktu dalam WIB. Event kompetitif: waktu tutup ≥ batas mulai + durasi." actions={<Link href="/admin/event/baru" className="btn-primary">Event baru</Link>} />
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Event</th><th>Mode</th><th>Jendela</th><th>Peserta</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.map(({ e, n }) => (
            <tr key={e.id}><td className="font-medium">{e.title}<div className="text-xs text-slate-500">{e.durationMinutes} menit</div></td><td><Badge tone={e.mode === "competitive" ? "purple" : "gray"}>{e.mode === "competitive" ? "Kompetitif" : "Latihan"}</Badge></td>
              <td className="text-xs">{fmtWIB(e.opensAt)}<br />mulai ≤ {fmtWIB(e.latestStartAt)}<br />tutup {fmtWIB(e.hardCloseAt)}</td><td>{n} / {e.capacity}</td><td><StatusBadge status={e.status} /></td>
              <td className="text-right"><Link className="text-brand-700" href={`/admin/event/${e.id}`}>Edit</Link> · <Link className="text-brand-700" href={`/admin/hasil?event=${e.id}`}>Hasil</Link></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
