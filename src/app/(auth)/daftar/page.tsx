import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { registerAction } from "../actions";

export const metadata = { title: "Daftar" };

export default function Daftar() {
  return (
    <>
      <h1 className="text-2xl font-bold">Buat akun</h1>
      <p className="mt-1 text-sm text-slate-600">Sudah punya akun? <Link href="/masuk" className="font-semibold text-brand-700">Masuk</Link></p>
      <ActionForm action={registerAction} className="mt-6">
        <div><label className="label" htmlFor="name">Nama tampilan</label><input className="input" id="name" name="name" autoComplete="name" required /></div>
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" required /></div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <p className="hint">Minimal 8 karakter.</p>
        </div>
        <div>
          <label className="label" htmlFor="track">Track ujian</label>
          <select className="input" id="track" name="track" defaultValue="CPNS">
            <option value="CPNS">CPNS</option>
            <option value="Kedinasan">Sekolah Kedinasan</option>
          </select>
        </div>
        <fieldset className="space-y-2 text-sm">
          <legend className="sr-only">Persetujuan</legend>
          <label className="flex gap-2"><input type="checkbox" name="adult" className="mt-1" /> <span>Saya berusia 18 tahun ke atas.</span></label>
          <label className="flex gap-2"><input type="checkbox" name="terms" className="mt-1" /> <span>Saya menyetujui <Link className="text-brand-700 underline" href="/syarat" target="_blank">Syarat Layanan</Link> dan <Link className="text-brand-700 underline" href="/privasi" target="_blank">Kebijakan Privasi</Link>. <span className="text-red-600">*</span></span></label>
          <label className="flex gap-2"><input type="checkbox" name="marketing" className="mt-1" /> <span>Saya bersedia menerima info promo & jadwal (opsional).</span></label>
        </fieldset>
        <SubmitButton className="btn-primary w-full">Daftar</SubmitButton>
      </ActionForm>
    </>
  );
}
