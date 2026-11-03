import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { paymentMode } from "@/lib/payments";
import { rupiah } from "@/lib/utils";
import { simulatePaymentAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Simulator pembayaran" };

/**
 * Gateway tiruan untuk pengembangan lokal (PAYMENT_MODE=simulator).
 * Tombol di sini mengirim notifikasi berformat Midtrans (bertanda tangan) ke /api/payments/webhook,
 * sehingga alur aktivasi yang diuji sama dengan produksi.
 */
export default async function Simulator({ params }: { params: Promise<{ ref: string }> }) {
  if (paymentMode() !== "simulator") notFound();
  const { user } = await requireUser();
  const { ref } = await params;
  const [row] = await db.select({ pa: schema.paymentAttempts, o: schema.orders }).from(schema.paymentAttempts).innerJoin(schema.orders, eq(schema.orders.id, schema.paymentAttempts.orderId)).where(eq(schema.paymentAttempts.providerRef, ref));
  if (!row || row.o.userId !== user.id) notFound();
  if (row.o.status === "PAID") redirect(`/app/pesanan/${row.o.code}`);
  const btn = (status: string, label: string, cls: string) => (
    <form action={simulatePaymentAction}>
      <input type="hidden" name="ref" value={ref} />
      <input type="hidden" name="status" value={status} />
      <button className={`${cls} w-full`}>{label}</button>
    </form>
  );
  return (
    <main className="grid min-h-screen place-items-center bg-slate-800 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Simulator pembayaran — bukan transaksi nyata</p>
        <h1 className="mt-2 text-xl font-bold">Bayar {rupiah(row.pa.amount)}</h1>
        <p className="text-sm text-slate-500">Order {row.o.code} · ref {ref}</p>
        <div className="mt-6 space-y-2">
          {btn("settlement", "Bayar (sukses)", "btn-primary")}
          {btn("pending", "Kirim status pending", "btn-secondary")}
          {btn("deny", "Pembayaran ditolak", "btn-secondary")}
          {btn("expire", "Biarkan kedaluwarsa", "btn-secondary")}
        </div>
        <a href={`/app/pesanan/${row.o.code}`} className="btn-ghost mt-4 w-full">Kembali ke merchant</a>
      </div>
    </main>
  );
}
