import { ActionForm, SubmitButton } from "./action-form";
import { saveProductAction } from "@/app/admin/actions";

type P = { id: string; name: string; tagline: string | null; description: string; track: string; features: string; durationDays: number; examQuota: number; classCount: number; refundPolicy: string; examReference: string; isFree: boolean };

export function ProductForm({ p }: { p?: P }) {
  return (
    <ActionForm action={saveProductAction}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Nama paket</label><input className="input" id="name" name="name" defaultValue={p?.name} required /></div>
        <div><label className="label" htmlFor="track">Track</label><select className="input" id="track" name="track" defaultValue={p?.track ?? "CPNS"}><option>CPNS</option><option>Kedinasan</option></select></div>
      </div>
      <div><label className="label" htmlFor="tagline">Tagline</label><input className="input" id="tagline" name="tagline" defaultValue={p?.tagline ?? ""} /></div>
      <div><label className="label" htmlFor="description">Deskripsi</label><textarea className="input min-h-24" id="description" name="description" defaultValue={p?.description} required /></div>
      <div><label className="label" htmlFor="features">Isi paket (satu per baris)</label><textarea className="input min-h-24" id="features" name="features" defaultValue={p?.features} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="durationDays">Masa akses (hari)</label><input className="input" type="number" min={1} id="durationDays" name="durationDays" defaultValue={p?.durationDays ?? 90} required /></div>
        <div><label className="label" htmlFor="examQuota">Kuota try out kompetitif</label><input className="input" type="number" min={0} id="examQuota" name="examQuota" defaultValue={p?.examQuota ?? 3} required /></div>
        <div><label className="label" htmlFor="classCount">Jumlah kelas live</label><input className="input" type="number" min={0} id="classCount" name="classCount" defaultValue={p?.classCount ?? 0} /></div>
      </div>
      <div><label className="label" htmlFor="examReference">Acuan ujian</label><input className="input" id="examReference" name="examReference" defaultValue={p?.examReference} required /><p className="hint">Sebutkan profil/tahun yang dipakai. Jangan klaim aturan tahun target sebelum sumber diverifikasi.</p></div>
      <div><label className="label" htmlFor="refundPolicy">Kebijakan refund</label><textarea className="input" id="refundPolicy" name="refundPolicy" defaultValue={p?.refundPolicy} required /></div>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="isFree" defaultChecked={p?.isFree} /> Paket gratis (tanpa checkout)</label>
      <SubmitButton>{p ? "Simpan perubahan" : "Buat paket"}</SubmitButton>
    </ActionForm>
  );
}
