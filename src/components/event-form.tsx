import { ActionForm, SubmitButton } from "./action-form";
import { saveEventAction } from "@/app/admin/actions";
import { toWIBInput } from "@/lib/utils";

type E = { id: string; title: string; formId: string; productId: string; mode: string; durationMinutes: number; opensAt: Date; latestStartAt: Date; hardCloseAt: Date; releaseAt: Date; capacity: number; shuffleOptions: boolean; status: string };

export function EventForm({ e, forms, products }: { e?: E; forms: { id: string; name: string; kind: string }[]; products: { id: string; name: string }[] }) {
  return (
    <ActionForm action={saveEventAction}>
      <input type="hidden" name="id" value={e?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label">Judul</label><input className="input" name="title" defaultValue={e?.title} required /></div>
        <div><label className="label">Paket (hak akses)</label><select className="input" name="productId" defaultValue={e?.productId}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div><label className="label">Form</label><select className="input" name="formId" defaultValue={e?.formId}>{forms.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.kind === "simulation" ? "simulasi" : "latihan"})</option>)}</select></div>
        <div><label className="label">Mode</label><select className="input" name="mode" defaultValue={e?.mode ?? "competitive"}><option value="competitive">Kompetitif (1 percobaan sah, pakai kuota)</option><option value="practice">Latihan (boleh diulang)</option></select></div>
        <div><label className="label">Durasi (menit, 0 = tanpa timer khusus latihan)</label><input className="input" type="number" min={0} name="durationMinutes" defaultValue={e?.durationMinutes ?? 100} /></div>
        <div><label className="label">Dibuka (WIB)</label><input className="input" type="datetime-local" name="opensAt" defaultValue={toWIBInput(e?.opensAt)} required /></div>
        <div><label className="label">Batas mulai terakhir (WIB)</label><input className="input" type="datetime-local" name="latestStartAt" defaultValue={toWIBInput(e?.latestStartAt)} required /></div>
        <div><label className="label">Ditutup (hard close, WIB)</label><input className="input" type="datetime-local" name="hardCloseAt" defaultValue={toWIBInput(e?.hardCloseAt)} required /></div>
        <div><label className="label">Rilis pembahasan (WIB)</label><input className="input" type="datetime-local" name="releaseAt" defaultValue={toWIBInput(e?.releaseAt)} required /></div>
        <div><label className="label">Kapasitas peserta</label><input className="input" type="number" name="capacity" defaultValue={e?.capacity ?? 25} /><p className="hint">Sesuaikan dengan kapasitas yang sudah diuji (pilot: 25).</p></div>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex gap-2"><input type="checkbox" name="shuffleOptions" defaultChecked={e?.shuffleOptions ?? true} /> Acak urutan opsi</label>
        <label className="flex gap-2"><input type="checkbox" name="publish" defaultChecked={e ? e.status === "PUBLISHED" : true} /> Terbitkan</label>
      </div>
      <SubmitButton>Simpan event</SubmitButton>
    </ActionForm>
  );
}
