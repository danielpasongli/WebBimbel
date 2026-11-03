"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { midtransSignature, paymentMode } from "@/lib/payments";

export async function simulatePaymentAction(fd: FormData) {
  if (paymentMode() !== "simulator") return;
  const { user } = await requireUser();
  const ref = String(fd.get("ref"));
  const status = String(fd.get("status"));
  const [row] = await db.select({ pa: schema.paymentAttempts, o: schema.orders }).from(schema.paymentAttempts).innerJoin(schema.orders, eq(schema.orders.id, schema.paymentAttempts.orderId)).where(eq(schema.paymentAttempts.providerRef, ref));
  if (!row || row.o.userId !== user.id) return;
  const statusCode = status === "settlement" ? "200" : status === "pending" ? "201" : "202";
  const gross = `${row.pa.amount}.00`;
  const now = new Date(Date.now() + 7 * 3600_000).toISOString().replace("T", " ").slice(0, 19);
  const payload = {
    order_id: ref,
    status_code: statusCode,
    gross_amount: gross,
    signature_key: midtransSignature(ref, statusCode, gross),
    transaction_status: status,
    transaction_id: `SIM-${ref}`,
    fraud_status: "accept",
    currency: "IDR",
    transaction_time: now,
    ...(status === "settlement" ? { settlement_time: now } : {}),
  };
  // Kirim lewat HTTP ke webhook aplikasi sendiri, sama seperti provider asli.
  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  await fetch(`${proto}://${host}/api/payments/webhook`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  redirect(`/app/pesanan/${row.o.code}`);
}
