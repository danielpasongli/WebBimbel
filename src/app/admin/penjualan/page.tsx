import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { fmtWIB, rupiah } from "@/lib/utils";
import { PageHeader, StatusBadge, Stat } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { confirmRefundAction, decideRefundAction, requestRefundAction } from "../actions";
import { paymentMode } from "@/lib/payments";

export default async function Penjualan() {
  const { user } = await requirePermission("sales.view");
  const since = new Date(Date.now() - 30 * 86400_000);
  const orders = await db.select({ o: schema.orders, u: schema.users }).from(schema.orders).innerJoin(schema.users, eq(schema.users.id, schema.orders.userId)).orderBy(desc(schema.orders.createdAt)).limit(100);
  const refunds = await db.select({ r: schema.refunds, o: schema.orders }).from(schema.refunds).innerJoin(schema.orders, eq(schema.orders.id, schema.refunds.orderId)).orderBy(desc(schema.refunds.createdAt));
  const [paid] = await db.select({ s: sql<number>`coalesce(sum(total_amount),0)::int`, c: sql<number>`count(*)::int` }).from(schema.orders).where(and(eq(schema.orders.status, "PAID"), gte(schema.orders.paidAt, since)));
  const [pending] = await db.select({ c: sql<number>`count(*)::int` }).from(schema.orders).where(eq(schema.orders.status, "AWAITING_PAYMENT"));
  const [ref] = await db.select({ s: sql<number>`coalesce(sum(amount),0)::int` }).from(schema.refunds).where(eq(schema.refunds.status, "SUCCEEDED"));
  return (
    <>
      <PageHeader title="Penjualan & refund" desc={`Mode pembayaran: ${paymentMode()}. Penjualan dihitung dari pembayaran terverifikasi; pending bukan pendapatan.`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Terverifikasi 30 hari" value={rupiah(paid.s)} hint={`${paid.c} order`} />
        <Stat label="Menunggu pembayaran" value={pending.c} hint="tidak dihitung pendapatan" />
        <Stat label="Refund terkonfirmasi" value={rupiah(ref.s)} />
      </div>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Refund</h2>
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Order</th><th>Nominal</th><th>Alasan</th><th>Status</th><th>Tindakan</th></tr></thead>
            <tbody>{refunds.map(({ r, o }) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{o.code}<div className="font-sans text-slate-500">{fmtWIB(r.createdAt)}</div></td>
                <td>{rupiah(r.amount)}</td>
                <td className="max-w-xs text-xs">{r.reason}{r.decisionNote && <div className="text-slate-500">Keputusan: {r.decisionNote}</div>}{r.requestedById === user.id && <div className="text-slate-500">(pengajuan Anda)</div>}</td>
                <td><StatusBadge status={r.status} /></td>
                <td className="min-w-64">
                  {r.status === "REQUESTED" && (can(user.role, "refund.approve") ? (
                    <ActionForm action={decideRefundAction} className="space-y-2">
                      <input type="hidden" name="refundId" value={r.id} />
                      <input className="input" name="note" placeholder="Catatan keputusan (wajib)" required />
                      <div className="flex gap-2">
                        <button name="decision" value="approve" className="btn-primary btn-sm">Setujui</button>
                        <button name="decision" value="reject" className="btn-secondary btn-sm">Tolak</button>
                      </div>
                    </ActionForm>
                  ) : <span className="text-xs text-slate-500">Menunggu Super Admin</span>)}
                  {r.status === "PROCESSING" && can(user.role, "refund.approve") && (
                    <ActionForm action={confirmRefundAction} className="space-y-2">
                      <input type="hidden" name="refundId" value={r.id} />
                      <input className="input" name="providerRef" placeholder="Referensi refund provider" required />
                      <div className="flex gap-2">
                        <button name="result" value="success" className="btn-primary btn-sm">Provider: berhasil</button>
                        <button name="result" value="failed" className="btn-secondary btn-sm">Provider: gagal</button>
                      </div>
                    </ActionForm>
                  )}
                </td>
              </tr>
            ))}{refunds.length === 0 && <tr><td colSpan={5} className="text-center text-slate-500">Belum ada refund.</td></tr>}</tbody>
          </table>
        </div>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Order</h2>
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Kode</th><th>Pembeli</th><th>Total</th><th>Status</th><th>Dibayar</th><th>Ajukan refund</th></tr></thead>
            <tbody>{orders.map(({ o, u }) => (
              <tr key={o.id}>
                <td className="font-mono text-xs">{o.code}<div className="font-sans text-slate-500">{fmtWIB(o.createdAt)}</div></td>
                <td>{u.name}<div className="text-xs text-slate-500">{u.email}</div></td>
                <td>{rupiah(o.totalAmount)}</td><td><StatusBadge status={o.status} /></td><td className="text-xs">{fmtWIB(o.paidAt)}</td>
                <td className="min-w-56">
                  {o.status === "PAID" && (
                    <details><summary className="cursor-pointer text-sm text-brand-700">Ajukan</summary>
                      <ActionForm action={requestRefundAction} className="mt-2 space-y-2">
                        <input type="hidden" name="orderId" value={o.id} />
                        <input className="input" type="number" name="amount" defaultValue={o.totalAmount} max={o.totalAmount} aria-label="Nominal refund" />
                        <input className="input" name="reason" placeholder="Alasan" aria-label="Alasan" required />
                        <SubmitButton className="btn-secondary btn-sm">Ajukan refund</SubmitButton>
                      </ActionForm>
                    </details>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}
