/**
 * Pembayaran, entitlement & refund — PRD §9, FR-04, FR-14.
 * Mode "simulator": gateway tiruan bawaan yang mengirim notifikasi berformat Midtrans
 * (signature SHA512 order_id+status_code+gross_amount+server_key) ke webhook aplikasi.
 * Mode "midtrans": memakai Midtrans Snap (sandbox/produksi) dengan server key asli.
 */
import { and, desc, eq, gt, inArray, lt, sql } from "drizzle-orm";
import { db, schema, type Tx } from "@/db";
import { enqueue } from "./jobs";
import { notify, sendEmail } from "./notify";
import { audit, track } from "./audit";
import { APP_URL, orderCode, rupiah, sha256, sha512 } from "./utils";

const { orders, orderLines, paymentAttempts, paymentEvents, entitlements, products, priceVersions, refunds, users } = schema;

export class PaymentError extends Error {
  constructor(public code: string, message: string, public status = 400) {
    super(message);
  }
}

// Di produksi tidak ada fallback diam-diam: simulator/kunci contoh = akses gratis untuk siapa pun.
const isProd = () => process.env.NODE_ENV === "production";
export const paymentMode = () => {
  if (process.env.PAYMENT_MODE === "midtrans") return "midtrans";
  if (isProd()) throw new Error("PAYMENT_MODE=midtrans wajib di produksi");
  return "simulator";
};
const serverKey = () => {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (key) return key;
  if (isProd()) throw new Error("MIDTRANS_SERVER_KEY wajib di produksi");
  return "SB-Mid-server-SIMULATOR-KEY";
};
const midtransBase = () =>
  process.env.MIDTRANS_IS_PRODUCTION === "true" ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com";
const midtransApi = () => (process.env.MIDTRANS_IS_PRODUCTION === "true" ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com");

export function midtransSignature(orderId: string, statusCode: string, grossAmount: string) {
  return sha512(orderId + statusCode + grossAmount + serverKey());
}

// ---------------------------------------------------------------------------
// Checkout (FR-04) — harga dihitung server dari PriceVersion
// ---------------------------------------------------------------------------
export async function createCheckout(userId: string, productId: string, idempotencyKey: string) {
  const existing = await db.select().from(orders).where(and(eq(orders.userId, userId), eq(orders.idempotencyKey, idempotencyKey)));
  if (existing[0]) {
    const [pa] = await db.select().from(paymentAttempts).where(eq(paymentAttempts.orderId, existing[0].id)).orderBy(desc(paymentAttempts.createdAt));
    return { order: existing[0], payment: pa };
  }
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user?.emailVerifiedAt) throw new PaymentError("unverified", "Verifikasi email terlebih dahulu sebelum membeli paket.");
  const [product] = await db.select().from(products).where(eq(products.id, productId));
  if (!product || product.status !== "PUBLISHED") throw new PaymentError("not_found", "Paket tidak tersedia", 404);
  if (product.isFree) throw new PaymentError("free", "Paket gratis tidak memerlukan pembayaran");
  const [price] = await db.select().from(priceVersions).where(and(eq(priceVersions.productId, product.id), eq(priceVersions.active, true))).orderBy(desc(priceVersions.createdAt)).limit(1);
  if (!price) throw new PaymentError("no_price", "Harga paket belum ditetapkan owner");

  const code = orderCode();
  const { order, payment } = await db.transaction(async (tx) => {
    const [order] = await tx.insert(orders).values({ code, userId, totalAmount: price.amount, idempotencyKey }).returning();
    await tx.insert(orderLines).values({
      orderId: order.id,
      productId: product.id,
      priceVersionId: price.id,
      amount: price.amount,
      durationDays: product.durationDays,
      examQuota: product.examQuota,
      productSnapshot: {
        name: product.name,
        description: product.description,
        features: product.features,
        durationDays: product.durationDays,
        examQuota: product.examQuota,
        classCount: product.classCount,
        refundPolicy: product.refundPolicy,
        examReference: product.examReference,
        price: price.amount,
      },
    });
    const payment = await createPaymentAttempt(tx, order, 1, user, product.name);
    await track("checkout_created", { dedupKey: `checkout:${order.id}`, subject: sha256(userId).slice(0, 12) }, tx);
    return { order, payment };
  });
  return { order, payment };
}

async function createPaymentAttempt(tx: Tx, order: typeof orders.$inferSelect, seq: number, user: typeof users.$inferSelect, productName: string) {
  const providerRef = `${order.code}-${seq}`;
  let snapToken: string | null = null;
  let redirectUrl: string;
  if (paymentMode() === "midtrans") {
    const res = await fetch(`${midtransBase()}/snap/v1/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: "Basic " + Buffer.from(serverKey() + ":").toString("base64"),
      },
      body: JSON.stringify({
        transaction_details: { order_id: providerRef, gross_amount: order.totalAmount },
        item_details: [{ id: order.code, price: order.totalAmount, quantity: 1, name: productName.slice(0, 50) }],
        customer_details: { first_name: user.name, email: user.email },
        callbacks: { finish: `${APP_URL()}/app/pesanan/${order.code}` },
      }),
    });
    if (!res.ok) throw new PaymentError("gateway_error", `Midtrans menolak pembuatan transaksi (${res.status})`, 502);
    const data = (await res.json()) as { token: string; redirect_url: string };
    snapToken = data.token;
    redirectUrl = data.redirect_url;
  } else {
    redirectUrl = `/checkout/simulator/${providerRef}`;
  }
  const [pa] = await tx
    .insert(paymentAttempts)
    .values({ orderId: order.id, provider: paymentMode(), providerRef, amount: order.totalAmount, snapToken, redirectUrl })
    .returning();
  return pa;
}

/** Bayar ulang untuk order yang masih menunggu (payment attempt baru, order sama). */
export async function retryPayment(userId: string, orderCodeValue: string) {
  const [order] = await db.select().from(orders).where(and(eq(orders.code, orderCodeValue), eq(orders.userId, userId)));
  if (!order) throw new PaymentError("not_found", "Order tidak ditemukan", 404);
  if (order.status !== "AWAITING_PAYMENT") throw new PaymentError("bad_state", "Order tidak menunggu pembayaran");
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  const [line] = await db.select().from(orderLines).where(eq(orderLines.orderId, order.id));
  const count = await db.select({ c: sql<number>`count(*)::int` }).from(paymentAttempts).where(eq(paymentAttempts.orderId, order.id));
  return db.transaction((tx) => createPaymentAttempt(tx, order, (count[0]?.c ?? 0) + 1, user!, (line?.productSnapshot as { name: string })?.name ?? "Paket"));
}

// ---------------------------------------------------------------------------
// Notifikasi provider (webhook) — durable, idempoten, tidak menurunkan status
// ---------------------------------------------------------------------------
export type MidtransNotification = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  transaction_id?: string;
  fraud_status?: string;
  currency?: string;
  settlement_time?: string;
  transaction_time?: string;
  merchant_id?: string;
};

export async function handleNotification(payload: MidtransNotification) {
  // Fingerprint stabil seluruh field yang menentukan hasil (termasuk nominal & signature), sehingga
  // notifikasi palsu/bermasalah tidak dapat "menghabiskan" dedup notifikasi asli yang datang kemudian.
  const eventKey = sha256(
    [payload.transaction_id ?? "", payload.order_id, payload.transaction_status, payload.status_code, payload.fraud_status ?? "", payload.gross_amount, payload.currency ?? "", payload.signature_key ?? ""].join("|"),
  );
  const signatureOk =
    typeof payload.signature_key === "string" &&
    payload.signature_key === midtransSignature(String(payload.order_id), String(payload.status_code), String(payload.gross_amount));

  // Simpan event secara durable sebelum memproses.
  const inserted = await db
    .insert(paymentEvents)
    .values({ eventKey, providerRef: payload.order_id ?? null, orderCode: payload.order_id?.replace(/-\d+$/, "") ?? null, payload: payload as never, signatureOk, status: "received" })
    .onConflictDoNothing({ target: paymentEvents.eventKey })
    .returning();
  if (!inserted[0]) {
    // Event yang sama dikirim ulang: proses ulang secara idempoten agar hasil tetap konsisten.
    const [ev] = await db.select().from(paymentEvents).where(eq(paymentEvents.eventKey, eventKey));
    if (ev && ev.status !== "received") return { status: "duplicate" as const };
  }
  const evId = inserted[0]?.id;
  const mark = async (status: string, note?: string) => {
    if (evId) await db.update(paymentEvents).set({ status, note: note ?? null }).where(eq(paymentEvents.id, evId));
    else await db.update(paymentEvents).set({ status, note: note ?? null }).where(eq(paymentEvents.eventKey, eventKey));
  };

  if (!signatureOk) {
    await mark("quarantined", "Signature tidak valid");
    return { status: "quarantined" as const };
  }
  const [pa] = await db.select().from(paymentAttempts).where(eq(paymentAttempts.providerRef, payload.order_id));
  if (!pa) {
    await mark("quarantined", "Payment attempt tidak dikenal");
    return { status: "quarantined" as const };
  }
  const gross = Math.round(Number(payload.gross_amount));
  if (!Number.isFinite(gross) || gross !== pa.amount || (payload.currency && payload.currency !== "IDR")) {
    await mark("quarantined", `Nominal/currency tidak cocok (${payload.gross_amount} ${payload.currency ?? ""} vs ${pa.amount})`);
    return { status: "quarantined" as const };
  }
  if (process.env.MIDTRANS_MERCHANT_ID && payload.merchant_id && payload.merchant_id !== process.env.MIDTRANS_MERCHANT_ID) {
    await mark("quarantined", "Merchant tidak cocok");
    return { status: "quarantined" as const };
  }

  const ts = payload.transaction_status;
  const success = ts === "settlement" || (ts === "capture" && (payload.fraud_status ?? "accept") === "accept");
  const failed = ts === "deny" || ts === "cancel" || ts === "failure";
  const expired = ts === "expire";

  if (success) {
    const paidAt = payload.settlement_time ? new Date(payload.settlement_time.replace(" ", "T") + "+07:00") : new Date();
    await markPaymentSucceeded(pa.id, isNaN(paidAt.getTime()) ? new Date() : paidAt);
  } else if (failed || expired) {
    // Jangan menurunkan status yang sudah SUCCEEDED (urutan webhook tidak dijamin).
    await db
      .update(paymentAttempts)
      .set({ status: failed ? "FAILED" : "EXPIRED" })
      .where(and(eq(paymentAttempts.id, pa.id), eq(paymentAttempts.status, "PENDING")));
  }
  // pending: tidak mengubah apa pun.
  await mark("processed");
  return { status: "processed" as const };
}

/** Inti aktivasi: dipanggil dari webhook atau rekonsiliasi. Aman dipanggil berulang. */
export async function markPaymentSucceeded(paymentAttemptId: string, paidAt: Date) {
  const result = await db.transaction(async (tx) => {
    const [pa] = await tx.select().from(paymentAttempts).where(eq(paymentAttempts.id, paymentAttemptId)).for("update");
    const [order] = await tx.select().from(orders).where(eq(orders.id, pa.orderId)).for("update");
    const firstTimeForAttempt = pa.status !== "SUCCEEDED";
    if (firstTimeForAttempt) {
      await tx.update(paymentAttempts).set({ status: "SUCCEEDED", paidAt }).where(eq(paymentAttempts.id, pa.id));
    }
    if (order.status === "PAID") {
      // Order sudah lunas. Jika ini pembayaran sukses KEDUA, masukkan resolusi refund (AC-07).
      const succeeded = await tx.select().from(paymentAttempts).where(and(eq(paymentAttempts.orderId, order.id), eq(paymentAttempts.status, "SUCCEEDED")));
      if (firstTimeForAttempt && succeeded.length > 1) {
        await tx.insert(refunds).values({ orderId: order.id, amount: pa.amount, reason: `Pembayaran ganda (${pa.providerRef})`, requestedById: "system", status: "REQUESTED" });
        await audit({ action: "payment.double_detected", objectType: "order", objectId: order.id, meta: { providerRef: pa.providerRef } }, tx);
      }
      return { order, activated: false };
    }
    await tx.update(orders).set({ status: "PAID", paidAt }).where(eq(orders.id, order.id));
    const lines = await tx.select().from(orderLines).where(eq(orderLines.orderId, order.id));
    const now = new Date();
    for (const line of lines) {
      // Perpanjangan produk sama: max(aktivasi, expiry lama) + durasi.
      const [current] = await tx
        .select()
        .from(entitlements)
        .where(and(eq(entitlements.userId, order.userId), eq(entitlements.productId, line.productId), eq(entitlements.status, "ACTIVE"), gt(entitlements.endsAt, now)))
        .orderBy(desc(entitlements.endsAt))
        .limit(1);
      const base = current && current.endsAt > now ? current.endsAt : now;
      await tx
        .insert(entitlements)
        .values({
          userId: order.userId,
          productId: line.productId,
          orderLineId: line.id,
          status: "ACTIVE",
          source: "order",
          activatedAt: now,
          endsAt: new Date(base.getTime() + line.durationDays * 86400_000),
          examQuota: line.examQuota,
        })
        .onConflictDoNothing({ target: entitlements.orderLineId }); // satu grant per order-line
    }
    await notify(order.userId, "Pembayaran terverifikasi", `Akses paket untuk order ${order.code} sudah aktif. Selamat belajar!`, "/app/paket", tx);
    await enqueue("email_payment_success", { orderId: order.id }, `email:paid:${order.id}`, tx);
    await enqueue("notify_owner_sale", { orderId: order.id }, `owner:sale:${order.id}`, tx);
    await track("payment_verified", { dedupKey: `payment_verified:${order.id}` }, tx);
    await track("entitlement_activated", { dedupKey: `entitlement_activated:${order.id}`, props: { latencyMs: now.getTime() - paidAt.getTime() } }, tx);
    return { order, activated: true };
  });
  return result;
}

// ---------------------------------------------------------------------------
// Rekonsiliasi (job berkala)
// ---------------------------------------------------------------------------
export async function reconcilePending() {
  const cutoff = new Date(Date.now() - 24 * 3600_000);
  // Order kedaluwarsa setelah 24 jam tanpa pembayaran.
  await db.update(orders).set({ status: "EXPIRED" }).where(and(eq(orders.status, "AWAITING_PAYMENT"), lt(orders.createdAt, cutoff)));
  if (paymentMode() !== "midtrans") return { checked: 0 };
  // Hanya order yang masih menunggu (maks. 24 jam, lihat di atas), terbaru dulu: checkout yang ditinggalkan tidak menyumbat antrean.
  const pending = await db
    .select({ providerRef: paymentAttempts.providerRef })
    .from(paymentAttempts)
    .innerJoin(orders, eq(orders.id, paymentAttempts.orderId))
    .where(and(eq(paymentAttempts.status, "PENDING"), eq(orders.status, "AWAITING_PAYMENT")))
    .orderBy(desc(paymentAttempts.createdAt))
    .limit(50);
  for (const pa of pending) {
    const res = await fetch(`${midtransApi()}/v2/${encodeURIComponent(pa.providerRef)}/status`, {
      headers: { Accept: "application/json", Authorization: "Basic " + Buffer.from(serverKey() + ":").toString("base64") },
    });
    if (!res.ok) continue;
    const data = (await res.json()) as MidtransNotification;
    if (data.signature_key) await handleNotification(data);
  }
  return { checked: pending.length };
}

/** Pembayaran sah tetapi entitlement tidak ada → alarm operasional (NFR-06). */
export async function paidWithoutAccess() {
  const rows = await db.execute(sql`
    SELECT o.code, o.paid_at FROM orders o
    JOIN order_lines l ON l.order_id = o.id
    LEFT JOIN entitlements e ON e.order_line_id = l.id
    WHERE o.status = 'PAID' AND e.id IS NULL`);
  return rows.rows as { code: string; paid_at: string }[];
}

// ---------------------------------------------------------------------------
// Refund (FR-14) — owner mengajukan, Super Admin menyetujui; sukses berdasar provider
// ---------------------------------------------------------------------------
export async function requestRefund(actor: { id: string; role: string }, orderId: string, amount: number, reason: string) {
  if (actor.role !== "SUPERADMIN" && actor.role !== "OWNER") throw new PaymentError("forbidden", "Tidak berwenang", 403);
  if (!reason.trim()) throw new PaymentError("reason_required", "Alasan refund wajib diisi");
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order || order.status !== "PAID") throw new PaymentError("bad_state", "Hanya order lunas yang dapat direfund");
  const paid = await db.select({ s: sql<number>`coalesce(sum(amount),0)::int` }).from(paymentAttempts).where(and(eq(paymentAttempts.orderId, orderId), eq(paymentAttempts.status, "SUCCEEDED")));
  const used = await db
    .select({ s: sql<number>`coalesce(sum(amount),0)::int` })
    .from(refunds)
    .where(and(eq(refunds.orderId, orderId), inArray(refunds.status, ["REQUESTED", "APPROVED", "PROCESSING", "SUCCEEDED"])));
  if (amount <= 0 || amount + (used[0]?.s ?? 0) > (paid[0]?.s ?? 0)) throw new PaymentError("amount_exceeds", "Total refund melebihi pembayaran yang diterima");
  const [r] = await db.insert(refunds).values({ orderId, amount, reason, requestedById: actor.id }).returning();
  await audit({ actorId: actor.id, action: "refund.request", objectType: "refund", objectId: r.id, reason, meta: { amount } });
  return r;
}

export async function decideRefund(actor: { id: string; role: string }, refundId: string, approve: boolean, note: string) {
  // AC-20: owner tidak boleh menyetujui; Super Admin boleh (termasuk pengajuan sendiri) dengan alasan + audit.
  if (actor.role !== "SUPERADMIN") throw new PaymentError("forbidden", "Hanya Super Admin yang dapat memutuskan refund", 403);
  if (!note.trim()) throw new PaymentError("reason_required", "Catatan keputusan wajib diisi");
  // Update bersyarat status: klik ganda tidak memutuskan dua kali.
  const [r] = await db
    .update(refunds)
    .set({ status: approve ? "PROCESSING" : "REJECTED", approvedById: actor.id, decisionNote: note })
    .where(and(eq(refunds.id, refundId), eq(refunds.status, "REQUESTED")))
    .returning();
  if (!r) throw new PaymentError("bad_state", "Refund tidak dalam status diajukan");
  await audit({ actorId: actor.id, action: approve ? "refund.approve" : "refund.reject", objectType: "refund", objectId: refundId, reason: note, meta: { selfApproved: r.requestedById === actor.id } });
}

/** Konfirmasi hasil dari provider (dashboard Midtrans / API) — baru dianggap uang kembali di sini. */
export async function confirmRefund(actor: { id: string; role: string }, refundId: string, success: boolean, providerRef: string) {
  if (actor.role !== "SUPERADMIN") throw new PaymentError("forbidden", "Hanya Super Admin", 403);
  await db.transaction(async (tx) => {
    // Update bersyarat status: konfirmasi ganda tidak menggandakan notifikasi/audit.
    const [r] = await tx
      .update(refunds)
      .set({ status: success ? "SUCCEEDED" : "FAILED", providerRef })
      .where(and(eq(refunds.id, refundId), eq(refunds.status, "PROCESSING")))
      .returning();
    if (!r) throw new PaymentError("bad_state", "Refund tidak sedang diproses");
    if (success) {
      const [order] = await tx.select().from(orders).where(eq(orders.id, r.orderId));
      const total = await tx.select({ s: sql<number>`coalesce(sum(amount),0)::int` }).from(refunds).where(and(eq(refunds.orderId, r.orderId), eq(refunds.status, "SUCCEEDED")));
      // Refund penuh terkonfirmasi → hentikan akses berikutnya; hasil & ledger tidak dihapus.
      if ((total[0]?.s ?? 0) >= order.totalAmount) {
        const lines = await tx.select({ id: orderLines.id }).from(orderLines).where(eq(orderLines.orderId, order.id));
        if (lines.length) await tx.update(entitlements).set({ status: "REVOKED", reason: "Refund penuh terkonfirmasi" }).where(inArray(entitlements.orderLineId, lines.map((l) => l.id)));
      }
      await notify(order.userId, "Refund berhasil", `Refund ${rupiah(r.amount)} untuk order ${order.code} telah dikonfirmasi penyedia pembayaran.`, "/app/pesanan", tx);
      await track("refund_confirmed", { dedupKey: `refund:${r.id}` }, tx);
    }
    await audit({ actorId: actor.id, action: success ? "refund.succeeded" : "refund.failed", objectType: "refund", objectId: refundId, meta: { providerRef } }, tx);
  });
}

// ---------------------------------------------------------------------------
// Email notifikasi (dipanggil worker)
// ---------------------------------------------------------------------------
export async function emailPaymentSuccess(orderId: string) {
  const [row] = await db.select({ o: orders, u: users }).from(orders).innerJoin(users, eq(users.id, orders.userId)).where(eq(orders.id, orderId));
  if (!row) return;
  await sendEmail(row.u.email, `Pembayaran ${row.o.code} terverifikasi`, `Halo ${row.u.name},\n\nPembayaran ${rupiah(row.o.totalAmount)} untuk order ${row.o.code} sudah terverifikasi dan akses paket sudah aktif.\n\nMulai belajar: ${APP_URL()}/app/paket`);
}
