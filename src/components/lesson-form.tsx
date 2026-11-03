import { ActionForm, SubmitButton } from "./action-form";
import { saveLessonAction } from "@/app/admin/actions";

type L = { id: string; productId: string; topic: string; title: string; kind: string; body: string; url: string | null; position: number; isPreview: boolean; status: string };

export function LessonForm({ l, products }: { l?: L; products: { id: string; name: string }[] }) {
  return (
    <ActionForm action={saveLessonAction}>
      <input type="hidden" name="id" value={l?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="productId">Paket</label><select className="input" id="productId" name="productId" defaultValue={l?.productId}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div><label className="label" htmlFor="topic">Topik</label><input className="input" id="topic" name="topic" defaultValue={l?.topic ?? "TWK"} required /></div>
      </div>
      <div><label className="label" htmlFor="title">Judul</label><input className="input" id="title" name="title" defaultValue={l?.title} required /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="kind">Jenis</label><select className="input" id="kind" name="kind" defaultValue={l?.kind ?? "text"}><option value="text">Teks</option><option value="pdf">PDF (tautan)</option><option value="video">Video eksternal</option></select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="url">Tautan PDF/video (https)</label><input className="input" id="url" name="url" defaultValue={l?.url ?? ""} placeholder="https://" /></div>
      </div>
      <div><label className="label" htmlFor="body">Isi materi</label><textarea className="input min-h-64 font-mono text-xs" id="body" name="body" defaultValue={l?.body} /><p className="hint">Teks biasa. Pisahkan paragraf dengan baris kosong; baris diawali &quot;- &quot; menjadi daftar.</p></div>
      <div className="flex flex-wrap items-center gap-6">
        <div className="w-28"><label className="label" htmlFor="position">Urutan</label><input className="input" type="number" id="position" name="position" defaultValue={l?.position ?? 1} /></div>
        <label className="flex gap-2 text-sm"><input type="checkbox" name="isPreview" defaultChecked={l?.isPreview} /> Materi contoh (boleh dibuka publik)</label>
        <label className="flex gap-2 text-sm"><input type="checkbox" name="publish" defaultChecked={l ? l.status === "PUBLISHED" : true} /> Terbitkan</label>
      </div>
      <SubmitButton>Simpan materi</SubmitButton>
    </ActionForm>
  );
}
