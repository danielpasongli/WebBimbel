import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { JobHandler } from "./jobs";
import { scoreAttemptById } from "./exam";
import { emailPaymentSuccess, reconcilePending } from "./payments";
import { notify } from "./notify";
import { rupiah } from "./utils";

export const handlers: Record<string, JobHandler> = {
  async score_attempt(p) {
    await scoreAttemptById(String(p.attemptId), { reason: "initial" });
  },
  async email_payment_success(p) {
    await emailPaymentSuccess(String(p.orderId));
  },
  async notify_owner_sale(p) {
    const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, String(p.orderId)));
    if (!o) return;
    const owners = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.role, "OWNER"));
    for (const ow of owners) await notify(ow.id, "Penjualan baru", `Order ${o.code} lunas: ${rupiah(o.totalAmount)}.`, "/admin/penjualan");
  },
  async reconcile_payments() {
    await reconcilePending();
  },
};
