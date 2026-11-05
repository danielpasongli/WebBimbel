import Link from "next/link";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { paidWithoutAccess } from "@/lib/payments";
import { can } from "@/lib/permissions";
import { fmtWIB, rupiah } from "@/lib/utils";
import { Alert, PageHeader, Stat } from "@/components/ui";

export default async function AdminHome() {
  const { user } = await requirePermission("admin.access");
  const since = new Date(Date.now() - 30 * 86400_000);
  const [students] = await db.select({ c: count() }).from(schema.users).where(eq(schema.users.role, "STUDENT"));
  const [activeEnt] = await db.select({ c: sql<number>`count(distinct user_id)::int` }).from(schema.entitlements).where(and(eq(schema.entitlements.status, "ACTIVE"), gte(schema.entitlements.endsAt, new Date())));
  const [sales] = await db.select({ s: sql<number>`coalesce(sum(total_amount),0)::int`, c: count() }).from(schema.orders).where(and(eq(schema.orders.status, "PAID"), gte(schema.orders.paidAt, since)));
  const [refunded] = await db.select({ s: sql<number>`coalesce(sum(amount),0)::int` }).from(schema.refunds).where(and(eq(schema.refunds.status, "SUCCEEDED"), gte(schema.refunds.updatedAt, since)));
  const [started] = await db.select({ c: count() }).from(schema.attempts).where(gte(schema.attempts.createdAt, since));
  const [finished] = await db.select({ c: count() }).from(schema.attempts).where(and(gte(schema.attempts.createdAt, since), eq(schema.attempts.status, "SCORED")));
  const [openTickets] = await db.select({ c: count() }).from(schema.supportTickets).where(eq(schema.supportTickets.status, "open"));
  const [pendingFinal] = await db.select({ c: count() }).from(schema.attempts).where(and(eq(schema.attempts.status, "FINALIZED"), sql`finalized_at < now() - interval '60 seconds'`));
  const subAvg = await db.execute(sql`
    SELECT s->>'code' AS code, round(avg((s->>'score')::int))::int AS avg, max((s->>'max')::int) AS max
    FROM score_versions sv, jsonb_array_elements(sv.subtests) s
    WHERE sv.active AND sv.created_at >= ${since} GROUP BY 1 ORDER BY array_position(array['TWK','TIU','TKP'], s->>'code')`);
  const noAccess = await paidWithoutAccess();
  const [failedJobs] = await db.select({ c: count() }).from(schema.jobs).where(eq(schema.jobs.status, "failed"));
  const [quarantined] = await db.select({ c: count() }).from(schema.paymentEvents).where(eq(schema.paymentEvents.status, "quarantined"));
  const recentOrders = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(5);

  return (
    <>
      <PageHeader title="Ringkasan" desc="Angka 30 hari terakhir. Penjualan hanya dari pembayaran terverifikasi; refund dilaporkan terpisah." />
      <div className="mb-6 space-y-3">
        {noAccess.length > 0 && <Alert tone="red" title={`${noAccess.length} pembayaran sah tanpa akses`}>Periksa order: {noAccess.map((x) => x.code).join(", ")}</Alert>}
        {pendingFinal.c > 0 && <Alert tone="red">{pendingFinal.c} attempt sudah difinalisasi &gt;60 detik tetapi belum dinilai. Pastikan worker berjalan.</Alert>}
        {can(user.role, "jobs.manage") && failedJobs.c > 0 && <Alert tone="yellow">{failedJobs.c} job gagal. <Link href="/admin/sistem" className="underline">Lihat</Link></Alert>}
        {can(user.role, "jobs.manage") && quarantined.c > 0 && <Alert tone="yellow">{quarantined.c} notifikasi pembayaran dikarantina. <Link href="/admin/sistem" className="underline">Periksa</Link></Alert>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Siswa terdaftar" value={students.c} href="/admin/peserta" />
        <Stat label="Peserta dengan akses aktif" value={activeEnt.c} />
        <Stat label="Penjualan terverifikasi" value={rupiah(sales.s)} hint={`${sales.c} order · refund ${rupiah(refunded.s)}`} href="/admin/penjualan" />
        <Stat label="Tiket terbuka" value={openTickets.c} href="/admin/tiket" />
        <Stat label="Attempt dimulai" value={started.c} />
        <Stat label="Completion rate" value={started.c ? `${Math.round((finished.c / started.c) * 100)}%` : "-"} hint="attempt dinilai / attempt dimulai" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-bold">Rata-rata skor subtes (cohort)</h2>
          {(subAvg.rows as { code: string; avg: number; max: number }[]).length === 0 ? <p className="mt-2 text-sm text-slate-500">Belum ada hasil.</p> : (
            <ul className="mt-3 space-y-3">
              {(subAvg.rows as { code: string; avg: number; max: number }[]).map((r) => (
                <li key={r.code}>
                  <div className="flex justify-between text-sm"><span className="font-semibold">{r.code}</span><span>{r.avg} / {r.max}</span></div>
                  <div className="mt-1 h-2 rounded-xl bg-slate-100"><div className="h-2 rounded-xl bg-brand-500" style={{ width: `${(r.avg / r.max) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <h2 className="font-bold">Order terbaru</h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {recentOrders.map((o) => <li key={o.id} className="flex justify-between py-2"><span className="font-mono text-xs">{o.code}</span><span>{rupiah(o.totalAmount)}</span><span className="text-slate-500">{fmtWIB(o.createdAt)}</span></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
