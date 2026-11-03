import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/permissions";
import { PageHeader } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { dataRequestAction, updateProfileAction } from "@/app/app/actions";

export default async function Akun() {
  const { user } = await requireUser();
  const [mk] = await db.select().from(schema.consents).where(and(eq(schema.consents.userId, user.id), eq(schema.consents.purpose, "marketing"))).orderBy(desc(schema.consents.createdAt)).limit(1);
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Akun" desc={`${user.email} · ${ROLE_LABEL[user.role]}`} />
      <section className="card">
        <h2 className="mb-4 font-bold">Profil</h2>
        <ActionForm action={updateProfileAction}>
          <div><label className="label" htmlFor="name">Nama tampilan</label><input id="name" name="name" className="input" defaultValue={user.name} required /></div>
          <div>
            <label className="label" htmlFor="track">Track</label>
            <select id="track" name="track" className="input" defaultValue={user.track ?? "CPNS"}><option value="CPNS">CPNS</option><option value="Kedinasan">Sekolah Kedinasan</option></select>
          </div>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="marketing" defaultChecked={mk?.granted ?? false} className="mt-1" /> Terima info promo & jadwal (opsional)</label>
          <SubmitButton>Simpan</SubmitButton>
        </ActionForm>
      </section>
      {user.role !== "STUDENT" && (
        <section className="card">
          <h2 className="font-bold">Keamanan staf</h2>
          <p className="mt-1 text-sm text-slate-600">MFA: {user.mfaEnabled ? "aktif" : "belum aktif"}.</p>
          {!user.mfaEnabled && <Link href="/mfa/setup" className="btn-primary btn-sm mt-3">Aktifkan MFA</Link>}
        </section>
      )}
      <section className="card">
        <h2 className="mb-1 font-bold">Permintaan data pribadi</h2>
        <p className="mb-4 text-sm text-slate-600">Minta salinan, koreksi, atau penghapusan data sesuai <Link href="/privasi" className="underline">kebijakan privasi</Link>. Data transaksi yang wajib disimpan akan dijelaskan saat penanganan.</p>
        <ActionForm action={dataRequestAction} resetOnOk>
          <select name="kind" className="input" aria-label="Jenis permintaan"><option value="access">Salinan data</option><option value="correction">Koreksi data</option><option value="deletion">Penghapusan data</option></select>
          <textarea name="note" className="input" placeholder="Catatan (opsional)" aria-label="Catatan" />
          <SubmitButton className="btn-secondary">Kirim permintaan</SubmitButton>
        </ActionForm>
      </section>
    </div>
  );
}
