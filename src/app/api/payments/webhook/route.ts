import { handleNotification, type MidtransNotification } from "@/lib/payments";
import { json } from "@/lib/api";

/**
 * HTTP Notification Midtrans (dan simulator lokal). Event disimpan durable sebelum ACK.
 * Status 200 dikembalikan juga untuk event yang dikarantina agar provider tidak mengulang tanpa henti;
 * event bermasalah terlihat di dashboard Super Admin.
 */
export async function POST(req: Request) {
  let payload: MidtransNotification;
  try {
    payload = (await req.json()) as MidtransNotification;
  } catch {
    return json({ error: "bad_json" }, 400);
  }
  if (!payload?.order_id) return json({ error: "bad_payload" }, 400);
  try {
    const r = await handleNotification(payload);
    return json({ ok: true, status: r.status });
  } catch (e) {
    console.error("[webhook]", e);
    // 500 → provider akan mengirim ulang; pemrosesan idempoten.
    return json({ error: "internal" }, 500);
  }
}
