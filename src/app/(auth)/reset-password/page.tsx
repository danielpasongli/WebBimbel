import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { resetAction } from "../actions";

export const metadata = { title: "Reset password" };

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-bold">Buat password baru</h1>
      <ActionForm action={resetAction} className="mt-6">
        <input type="hidden" name="token" value={token ?? ""} />
        <div><label className="label" htmlFor="password">Password baru</label><input className="input" id="password" name="password" type="password" minLength={8} autoComplete="new-password" required /></div>
        <div><label className="label" htmlFor="confirm">Ulangi password</label><input className="input" id="confirm" name="confirm" type="password" minLength={8} autoComplete="new-password" required /></div>
        <SubmitButton className="btn-primary w-full">Simpan password</SubmitButton>
      </ActionForm>
      <p className="mt-4 text-center text-sm"><Link href="/masuk" className="text-brand-700">Ke halaman masuk</Link></p>
    </>
  );
}
