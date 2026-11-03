import { db, schema, type Tx } from "@/db";

export async function notify(userId: string, title: string, body: string, link?: string, tx?: Tx) {
  await (tx ?? db).insert(schema.notifications).values({ userId, title, body, link: link ?? null });
}

/**
 * Email transaksional. Mode "mailbox" (lokal) menyimpan email ke tabel email_outbox
 * dan dapat dibaca di /dev/mailbox. Untuk produksi, ganti implementasi ini dengan SMTP/penyedia email.
 */
export async function sendEmail(to: string, subject: string, body: string, tx?: Tx) {
  await (tx ?? db).insert(schema.emailOutbox).values({ to, subject, body, status: process.env.EMAIL_MODE === "mailbox" || !process.env.EMAIL_MODE ? "sent" : "queued" });
}
