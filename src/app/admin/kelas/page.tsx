import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB, toWIBInput } from "@/lib/utils";
import { PageHeader } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { saveLiveSessionAction } from "../actions";

type LS = typeof schema.liveSessions.$inferSelect;

function SessionForm({ s, products, teacher }: { s?: LS; products: { id: string; name: string }[]; teacher: string }) {
  return (
    <ActionForm action={saveLiveSessionAction} className="space-y-3">
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Judul</label><input className="input" name="title" defaultValue={s?.title} required /></div>
        <div><label className="label">Paket</label><select className="input" name="productId" defaultValue={s?.productId}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div><label className="label">Mulai (WIB)</label><input className="input" type="datetime-local" name="startsAt" defaultValue={toWIBInput(s?.startsAt)} required /></div>
        <div><label className="label">Selesai (WIB)</label><input className="input" type="datetime-local" name="endsAt" defaultValue={toWIBInput(s?.endsAt)} required /></div>
        <div><label className="label">Pengajar</label><input className="input" name="teacher" defaultValue={s?.teacher ?? teacher} required /></div>
        <div><label className="label">Tautan pertemuan (https)</label><input className="input" name="meetingUrl" defaultValue={s?.meetingUrl ?? ""} /></div>
        <div><label className="label">Tautan rekaman (https)</label><input className="input" name="recordingUrl" defaultValue={s?.recordingUrl ?? ""} /></div>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="recordingPublished" defaultChecked={s?.recordingPublished} /> Publikasikan rekaman</label>
      </div>
      <SubmitButton className="btn-primary btn-sm">{s ? "Simpan" : "Tambah jadwal"}</SubmitButton>
    </ActionForm>
  );
}

export default async function AdminKelas() {
  const { user } = await requirePermission("content.manage");
  const products = await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products).where(eq(schema.products.isFree, false));
  const rows = await db.select().from(schema.liveSessions).orderBy(asc(schema.liveSessions.startsAt));
  return (
    <>
      <PageHeader title="Jadwal kelas" desc="Tautan pertemuan hanya diberikan kepada peserta berhak, mulai 15 menit sebelum kelas. Perubahan jadwal/tautan otomatis diberitahukan." />
      <section className="card mb-6"><h2 className="mb-3 font-bold">Jadwal baru</h2><SessionForm products={products} teacher={user.name} /></section>
      <div className="space-y-4">
        {rows.map((s) => (
          <details key={s.id} className="card">
            <summary className="cursor-pointer font-semibold">{s.title} <span className="font-normal text-slate-500">— {fmtWIB(s.startsAt)}</span></summary>
            <div className="mt-4"><SessionForm s={s} products={products} teacher={user.name} /></div>
          </details>
        ))}
      </div>
    </>
  );
}
