import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Badge } from "@/components/ui";

export default async function AdminHasil({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  await requirePermission("results.view");
  const { event } = await searchParams;
  const events = await db.select().from(schema.examEvents).orderBy(desc(schema.examEvents.opensAt));
  const rows = await db
    .select({ a: schema.attempts, u: schema.users, sv: schema.scoreVersions })
    .from(schema.attempts)
    .innerJoin(schema.users, eq(schema.users.id, schema.attempts.userId))
    .leftJoin(schema.submissions, eq(schema.submissions.attemptId, schema.attempts.id))
    .leftJoin(schema.scoreVersions, and(eq(schema.scoreVersions.submissionId, schema.submissions.id), eq(schema.scoreVersions.active, true)))
    .where(event ? eq(schema.attempts.eventId, event) : undefined)
    .orderBy(desc(schema.attempts.createdAt))
    .limit(300);
  const scored = rows.filter((r) => r.sv);
  const met = scored.filter((r) => r.sv!.thresholdStatus === "met").length;
  return (
    <>
      <PageHeader title="Hasil peserta" desc="Ringkasan cohort untuk owner. Ranking publik belum aktif (P1)." />
      <form className="mb-4 flex gap-2">
        <select name="event" defaultValue={event ?? ""} className="input w-auto" aria-label="Filter event"><option value="">Semua event</option>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
        <button className="btn-secondary">Tampilkan</button>
      </form>
      <p className="mb-3 text-sm text-slate-600">{rows.length} attempt · {scored.length} dinilai · {met} memenuhi ambang simulasi</p>
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Peserta</th><th>Ujian</th><th>Mulai</th><th>Status</th><th>Subtes</th><th>Total</th><th>Ambang</th><th /></tr></thead>
          <tbody>{rows.map(({ a, u, sv }) => (
            <tr key={a.id}>
              <td>{u.name}</td>
              <td>{a.snapshot.event.title} <Badge tone={a.mode === "competitive" ? "purple" : "gray"}>{a.mode === "competitive" ? "komp." : "latihan"}</Badge></td>
              <td className="text-xs">{fmtWIB(a.startedAt)}</td>
              <td><StatusBadge status={a.status} />{a.finalizeReason === "deadline_expired" && <div className="text-xs text-slate-500">auto-submit</div>}</td>
              <td className="text-xs">{sv?.subtests.map((s) => `${s.code} ${s.score}`).join(" · ") ?? "-"}</td>
              <td className="font-semibold">{sv ? sv.total : "-"}</td>
              <td className="text-xs">{sv?.thresholdStatus ?? "-"}</td>
              <td><Link href={`/app/hasil/${a.id}`} className="text-brand-700">Detail</Link></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
