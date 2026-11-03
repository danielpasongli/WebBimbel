import { redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { getSession } from "@/lib/auth";
import { mfaAction, logoutAction } from "../actions";

export const metadata = { title: "Verifikasi dua langkah" };
export const dynamic = "force-dynamic";

export default async function Mfa() {
  const s = await getSession();
  if (!s) redirect("/masuk");
  if (s.mfaPassed || !s.user.mfaEnabled) redirect("/admin");
  return (
    <>
      <h1 className="text-2xl font-bold">Verifikasi dua langkah</h1>
      <p className="mt-1 text-sm text-slate-600">Masukkan 6 digit kode dari aplikasi autentikator untuk akun staf.</p>
      <ActionForm action={mfaAction} className="mt-6">
        <div><label className="label" htmlFor="code">Kode</label><input className="input text-center text-lg tracking-widest" id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></div>
        <SubmitButton className="btn-primary w-full">Verifikasi</SubmitButton>
      </ActionForm>
      <form action={logoutAction} className="mt-3"><button className="btn-ghost w-full">Keluar</button></form>
    </>
  );
}
