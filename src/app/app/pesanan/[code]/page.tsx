import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtWIB, rupiah } from "@/lib/utils";
import { Alert, PageHeader, StatusBadge } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { retryPaymentAction } from "@/app/app/actions";
import { AutoRefresh } from "@/components/auto-refresh";

export default async function OrderDetail({ params }: { params: Promise<{ code: string }> }) {
  const { user } = await requireUser();
  const { code } = await params;
  const [o] = await db.select().from(schema.orders).where(and(eq(schema.orders.code, code), eq(schema.orders.userId, user.id)));
  if (!o) notFound();
  const lines = await db.select().from(schema.orderLines).where(eq(schema.orderLines.orderId, o.id));
  const pays = await db.select().from(schema.paymentAttempts).where(eq(schema.paymentAttempts.orderId, o.id)).orderBy(desc(schema.paymentAttempts.createdAt));
  const refunds = await db.select().from(schema.refunds).where(eq(schema.refunds.orderId, o.id));
  const latest = pays[0];
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/pesanan" className="text-sm text-brand-700 hover:underline">← Pesanan</Link>
      <PageHeader title={`Order ${o.code}`} desc={`Dibuat ${fmtWIB(o.createdAt)}`} actions={<StatusBadge status={o.status} />} />
      {/* Halaman kembali dari gateway hanya menampilkan status server (PRD §6). */}
      {o.status === "AWAITING_PAYMENT" && (
        <>
          <AutoRefresh seconds={5} />
          <Alert tone="yellow" title="Menunggu verifikasi pembayaran">
            Status diperbarui otomatis setelah server menerima konfirmasi dari penyedia pembayaran. Bukti transfer/screenshot tidak mengaktifkan akses.
          </Alert>
          <div className="mt-4 flex flex-wrap gap-2">
            {latest?.status === "PENDING" && latest.redirectUrl && <a href={latest.redirectUrl} className="btn-primary">Lanjutkan pembayaran</a>}
            <ActionForm action={retryPaymentAction}><input type="hidden" name="code" value={o.code} /><SubmitButton className="btn-secondary">Buat pembayaran baru</SubmitButton></ActionForm>
          </div>
        </>
      )}
      {o.status === "PAID" && <Alert tone="green" title="Pembayaran terverifikasi">Akses paket sudah aktif. <Link href="/app/paket" className="font-semibold underline">Mulai belajar</Link></Alert>}
      <section className="card mt-6">
        <h2 className="font-bold">Rincian</h2>
        {lines.map((l) => {
          const snap = l.productSnapshot as { name: string; durationDays: number; examQuota: number; refundPolicy: string };
          return (
            <div key={l.id} className="mt-3 text-sm">
              <p className="flex justify-between"><span>{snap.name}</span><b>{rupiah(l.amount)}</b></p>
              <p className="text-slate-500">Akses {snap.durationDays} hari · {snap.examQuota} kuota try out</p>
              <p className="mt-2 text-xs text-slate-500">Kebijakan refund saat membeli: {snap.refundPolicy}</p>
            </div>
          );
        })}
        <p className="mt-4 flex justify-between border-t border-slate-100 pt-3 font-bold"><span>Total</span><span>{rupiah(o.totalAmount)}</span></p>
      </section>
      <section className="card mt-4">
        <h2 className="font-bold">Riwayat pembayaran</h2>
        <ul className="mt-2 space-y-1 text-sm">{pays.map((p) => <li key={p.id} className="flex justify-between"><span className="font-mono text-xs">{p.providerRef}</span><StatusBadge status={p.status} /></li>)}</ul>
        {refunds.length > 0 && <>
          <h3 className="mt-4 font-semibold">Refund</h3>
          <ul className="mt-1 space-y-1 text-sm">{refunds.map((r) => <li key={r.id} className="flex justify-between"><span>{rupiah(r.amount)} — {r.reason}</span><StatusBadge status={r.status} /></li>)}</ul>
        </>}
        <p className="mt-4 text-xs text-slate-500">Ada kendala? <Link href={`/app/bantuan?order=${o.code}`} className="underline">Kirim tiket bantuan</Link>.</p>
      </section>
    </div>
  );
}
