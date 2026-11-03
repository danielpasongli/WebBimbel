import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { forgotAction } from "../actions";

export const metadata = { title: "Lupa password" };

export default function Lupa() {
  return (
    <>
      <h1 className="text-2xl font-bold">Lupa password</h1>
      <p className="mt-1 text-sm text-slate-600">Masukkan email akun. Kami akan mengirim tautan untuk membuat password baru.</p>
      <ActionForm action={forgotAction} className="mt-6">
        <div><label className="label" htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" required /></div>
        <SubmitButton className="btn-primary w-full">Kirim tautan reset</SubmitButton>
      </ActionForm>
      <p className="mt-4 text-center text-sm"><Link href="/masuk" className="text-brand-700">Kembali ke halaman masuk</Link></p>
    </>
  );
}
