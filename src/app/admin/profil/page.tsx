import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Alert, Badge } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { createProfileAction } from "../actions";

export default async function Profil() {
  await requirePermission("profiles.manage");
  const rows = await db.select().from(schema.examProfiles).orderBy(schema.examProfiles.code, desc(schema.examProfiles.version));
  return (
    <>
      <PageHeader title="Profil ujian" desc="Profil berversi menyimpan komposisi, durasi, scoring dan ambang. Profil yang sudah dipakai attempt terkunci; perubahan aturan = versi baru." />
      <Alert tone="yellow">Angka CPNS 2024 adalah fixture historis, bukan otomatis aturan 2026. Profil tahun target hanya boleh berstatus <b>Terverifikasi</b> setelah lampiran aturan resmi diperiksa.</Alert>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {rows.map((p) => (
          <article key={p.id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div><h2 className="font-bold">{p.name}</h2><p className="text-xs text-slate-500">{p.code} · v{p.version} · {p.track} {p.year} · {p.category}</p></div>
              <div className="flex flex-col items-end gap-1"><StatusBadge status={p.status} />{p.locked && <Badge>terkunci</Badge>}</div>
            </div>
            <table className="table mt-3"><thead><tr><th>Subtes</th><th>Soal</th><th>Maks</th><th>Ambang</th></tr></thead>
              <tbody>{p.subtests.map((s) => <tr key={s.code}><td>{s.code}</td><td>{s.count}</td><td>{s.max}</td><td>{p.thresholds.min[s.code] ?? "-"}</td></tr>)}</tbody>
            </table>
            <p className="mt-2 text-sm">Durasi {p.durationMinutes} menit{p.thresholds.type === "total_and_subtest" && ` · ambang total ${p.thresholds.total}`}</p>
            <p className="mt-2 break-words text-xs text-slate-500">Sumber: {p.source}</p>
            <p className="text-xs text-slate-500">Diverifikasi: {p.verifiedBy ?? "-"} {p.verifiedAt && `(${fmtWIB(p.verifiedAt)})`}</p>
          </article>
        ))}
      </div>
      <section className="card mt-8 max-w-3xl">
        <h2 className="mb-4 font-bold">Buat profil / versi baru</h2>
        <ActionForm action={createProfileAction}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Kode (sama = versi baru)</label><input className="input" name="code" placeholder="KEDINASAN-2026" required /></div>
            <div><label className="label">Nama</label><input className="input" name="name" required /></div>
            <div><label className="label">Track</label><select className="input" name="track"><option>CPNS</option><option>Kedinasan</option></select></div>
            <div><label className="label">Tahun</label><input className="input" type="number" name="year" defaultValue={2026} /></div>
            <div><label className="label">Kategori</label><input className="input" name="category" defaultValue="Umum" /></div>
            <div><label className="label">Durasi (menit)</label><input className="input" type="number" name="duration" defaultValue={100} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["TWK", "TIU", "TKP"].map((c) => <div key={c}><label className="label">Jumlah {c}</label><input className="input" type="number" name={`count_${c}`} defaultValue={{ TWK: 30, TIU: 35, TKP: 45 }[c]} /></div>)}
            {["TWK", "TIU", "TKP"].map((c) => <div key={c}><label className="label">Ambang {c}</label><input className="input" type="number" name={`min_${c}`} defaultValue={{ TWK: 65, TIU: 80, TKP: 166 }[c]} /></div>)}
          </div>
          <div className="w-60"><label className="label">Ambang total (opsional)</label><input className="input" type="number" name="min_total" defaultValue={0} /><p className="hint">Isi untuk kategori khusus yang memakai syarat total + subtes.</p></div>
          <div><label className="label">Aturan akomodasi</label><input className="input" name="accommodation" placeholder="mis. tambahan waktu untuk peserta disabilitas sesuai ketentuan" /></div>
          <div><label className="label">Sumber resmi (tautan + nomor dokumen)</label><textarea className="input" name="source" required /></div>
          <div><label className="label">Status</label><select className="input" name="status" defaultValue="PENDING_SOURCE_VERIFICATION"><option value="PENDING_SOURCE_VERIFICATION">Menunggu verifikasi sumber</option><option value="HISTORICAL">Historis</option><option value="VERIFIED">Terverifikasi (aturan tahun target)</option></select></div>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="sourceChecked" /> Saya sudah membaca lampiran aturan resmi dan angka di atas sesuai.</label>
          <SubmitButton>Simpan profil</SubmitButton>
        </ActionForm>
      </section>
    </>
  );
}
