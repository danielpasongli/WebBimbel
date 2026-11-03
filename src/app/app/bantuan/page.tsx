import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Empty } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { createTicketAction } from "@/app/app/actions";

export default async function Bantuan({ searchParams }: { searchParams: Promise<{ order?: string; attempt?: string; soal?: string }> }) {
  const { user } = await requireUser();
  const sp = await searchParams;
  const tickets = await db.select().from(schema.supportTickets).where(eq(schema.supportTickets.userId, user.id)).orderBy(desc(schema.supportTickets.createdAt));
  return (
    <>
      <PageHeader title="Bantuan" desc="Kirim keluhan soal, pembayaran, atau kendala teknis. Owner menangani akademik, developer menangani teknis." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 font-bold">Tiket baru</h2>
          <ActionForm action={createTicketAction} resetOnOk>
            <div>
              <label className="label" htmlFor="category">Kategori</label>
              <select id="category" name="category" className="input" defaultValue={sp.soal ? "akademik" : sp.order ? "pembayaran" : "teknis"}>
                <option value="akademik">Akademik / soal</option>
                <option value="pembayaran">Pembayaran</option>
                <option value="teknis">Teknis</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>
            <div><label className="label" htmlFor="subject">Judul</label><input id="subject" name="subject" className="input" required defaultValue={sp.soal ? `Laporan soal nomor ${sp.soal}` : ""} /></div>
            <div><label className="label" htmlFor="body">Penjelasan</label><textarea id="body" name="body" className="input min-h-28" required /></div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="label" htmlFor="orderCode">Kode order</label><input id="orderCode" name="orderCode" className="input" defaultValue={sp.order ?? ""} /></div>
              <div><label className="label" htmlFor="attemptId">ID attempt</label><input id="attemptId" name="attemptId" className="input" defaultValue={sp.attempt ?? ""} /></div>
              <div><label className="label" htmlFor="questionRef">No. soal</label><input id="questionRef" name="questionRef" className="input" defaultValue={sp.soal ?? ""} /></div>
            </div>
            <SubmitButton>Kirim tiket</SubmitButton>
          </ActionForm>
        </section>
        <section>
          <h2 className="mb-3 font-bold">Tiket saya</h2>
          {tickets.length === 0 ? <Empty>Belum ada tiket.</Empty> : (
            <ul className="space-y-3">
              {tickets.map((t) => (
                <li key={t.id} className="card">
                  <div className="flex items-start justify-between gap-2"><p className="font-semibold">{t.subject}</p><StatusBadge status={t.status} /></div>
                  <p className="text-xs text-slate-500">{t.category} · {fmtWIB(t.createdAt)}</p>
                  <p className="mt-2 whitespace-pre-line text-sm">{t.body}</p>
                  {t.resolution && <p className="mt-3 rounded bg-emerald-50 p-2 text-sm text-emerald-900"><b>Balasan:</b> {t.resolution}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
