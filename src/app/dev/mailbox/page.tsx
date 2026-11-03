import { notFound } from "next/navigation";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { fmtWIB } from "@/lib/utils";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kotak surat developer" };

/** Hanya untuk development: menampilkan email yang "dikirim" aplikasi (EMAIL_MODE=mailbox). */
export default async function Mailbox() {
  // Di produksi hanya Super Admin yang boleh membuka (dan hanya bila EMAIL_MODE=mailbox).
  if (process.env.NODE_ENV === "production") {
    const s = await getSession();
    if (process.env.EMAIL_MODE !== "mailbox" || s?.user.role !== "SUPERADMIN" || (s.user.mfaEnabled && !s.mfaPassed)) notFound();
  }
  const mails = await db.select().from(schema.emailOutbox).orderBy(desc(schema.emailOutbox.createdAt)).limit(50);
  const linkify = (t: string) =>
    t.split(/(https?:\/\/\S+)/g).map((part, i) => (part.startsWith("http") ? <a key={i} href={part} className="break-all text-brand-700 underline">{part}</a> : part));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Kotak surat developer</h1>
      <p className="mt-1 text-sm text-slate-600">Email transaksional di mode lokal disimpan di database, tidak dikirim keluar. Halaman ini tidak tersedia di produksi.</p>
      <div className="mt-6 space-y-4">
        {mails.map((m) => (
          <article key={m.id} className="card">
            <p className="text-xs text-slate-500">{fmtWIB(m.createdAt)} · ke {m.to}</p>
            <h2 className="mt-1 font-semibold">{m.subject}</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{linkify(m.body)}</p>
          </article>
        ))}
        {mails.length === 0 && <p className="text-sm text-slate-500">Belum ada email.</p>}
      </div>
    </main>
  );
}
