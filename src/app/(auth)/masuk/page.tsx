import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { loginAction } from "../actions";

export const metadata = { title: "Masuk" };

export default async function Masuk({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-bold">Masuk</h1>
      <p className="mt-1 text-sm text-slate-600">Belum punya akun? <Link href={`/daftar${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-700">Daftar</Link></p>
      <ActionForm action={loginAction} className="mt-6">
        <input type="hidden" name="next" value={next ?? ""} />
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" required /></div>
        <div><label className="label" htmlFor="password">Password</label><input className="input" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <SubmitButton className="btn-primary w-full">Masuk</SubmitButton>
      </ActionForm>
      <p className="mt-4 text-center text-sm"><Link href="/lupa-password" className="text-brand-700 hover:underline">Lupa password?</Link></p>
      {process.env.NODE_ENV !== "production" && (
        <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <p className="font-semibold">Akun demo (lokal):</p>
          <p>admin@bimbel.local / Admin#12345 — Super Admin</p>
          <p>kakak@bimbel.local / Owner#12345 — Owner/Pengajar</p>
          <p>siswa@bimbel.local / Siswa#12345 — Siswa (paket aktif)</p>
          <p>calon@bimbel.local / Siswa#12345 — Siswa (belum beli)</p>
        </div>
      )}
    </>
  );
}
