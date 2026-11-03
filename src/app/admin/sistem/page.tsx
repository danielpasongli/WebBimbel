import { desc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { paidWithoutAccess, paymentMode } from "@/lib/payments";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Alert } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { retryJobAction } from "../actions";

export default async function Sistem() {
  await requirePermission("jobs.manage");
  const jobs = await db.select().from(schema.jobs).orderBy(desc(schema.jobs.updatedAt)).limit(50);
  const stats = await db.select({ status: schema.jobs.status, c: sql<number>`count(*)::int` }).from(schema.jobs).groupBy(schema.jobs.status);
  const events = await db.select().from(schema.paymentEvents).orderBy(desc(schema.paymentEvents.receivedAt)).limit(30);
  const audits = await db.select({ a: schema.auditLogs, u: schema.users }).from(schema.auditLogs).leftJoin(schema.users, eq(schema.users.id, schema.auditLogs.actorId)).orderBy(desc(schema.auditLogs.createdAt)).limit(100);
  const noAccess = await paidWithoutAccess();
  const [dbSize] = (await db.execute(sql`select pg_size_pretty(pg_database_size(current_database())) as size`)).rows as { size: string }[];
  const dataReq = await db.select().from(schema.dataRequests).where(inArray(schema.dataRequests.status, ["open"]));
  return (
    <>
      <PageHeader title="Sistem & audit" desc={`Mode pembayaran: ${paymentMode()} · Ukuran database: ${dbSize.size} (Supabase Free: 500 MB)`} />
      <div className="space-y-3">
        {noAccess.length > 0 && <Alert tone="red">Pembayaran sah tanpa akses: {noAccess.map((x) => x.code).join(", ")}</Alert>}
        {dataReq.length > 0 && <Alert tone="yellow">{dataReq.length} permintaan data pribadi terbuka.</Alert>}
      </div>
      <section className="mt-6">
        <h2 className="mb-2 text-lg font-bold">Job latar belakang</h2>
        <p className="mb-3 text-sm text-slate-600">{stats.map((s) => `${s.status}: ${s.c}`).join(" · ") || "Belum ada job"}. Jalankan worker dengan <code>npm run worker</code>.</p>
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Jenis</th><th>Status</th><th>Percobaan</th><th>Error terakhir</th><th>Diperbarui</th><th /></tr></thead>
            <tbody>{jobs.map((j) => (
              <tr key={j.id}><td className="font-mono text-xs">{j.type}</td><td><StatusBadge status={j.status} /></td><td>{j.attempts}/{j.maxAttempts}</td><td className="max-w-xs truncate text-xs text-red-700">{j.lastError}</td><td className="text-xs">{fmtWIB(j.updatedAt)}</td>
                <td>{j.status === "failed" && <ActionForm action={retryJobAction}><input type="hidden" name="jobId" value={j.id} /><SubmitButton className="btn-secondary btn-sm">Retry</SubmitButton></ActionForm>}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Notifikasi pembayaran (durable)</h2>
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Diterima</th><th>Ref</th><th>Status provider</th><th>Signature</th><th>Hasil</th><th>Catatan</th></tr></thead>
            <tbody>{events.map((e) => (
              <tr key={e.id}><td className="text-xs">{fmtWIB(e.receivedAt)}</td><td className="font-mono text-xs">{e.providerRef}</td><td>{(e.payload as { transaction_status?: string }).transaction_status}</td><td>{e.signatureOk ? "valid" : <b className="text-red-700">tidak valid</b>}</td><td><StatusBadge status={e.status} /></td><td className="text-xs">{e.note}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Audit log</h2>
        <p className="mb-2 text-xs text-slate-500">Audit tidak dapat diedit dari menu operasional.</p>
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Waktu</th><th>Aktor</th><th>Aksi</th><th>Objek</th><th>Alasan</th></tr></thead>
            <tbody>{audits.map(({ a, u }) => (
              <tr key={a.id}><td className="text-xs">{fmtWIB(a.createdAt)}</td><td>{u?.name ?? "sistem"}</td><td className="font-mono text-xs">{a.action}</td><td className="text-xs">{a.objectType} {a.objectId?.slice(0, 8)}</td><td className="text-xs">{a.reason}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}
