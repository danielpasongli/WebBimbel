import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { getSession } from "@/lib/auth";
import { totpUri } from "@/lib/totp";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { enableMfaAction, startMfaSetupAction } from "@/app/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Keamanan akun staf" };

export default async function MfaSetup({ searchParams }: { searchParams: Promise<{ wajib?: string }> }) {
  const s = await getSession();
  if (!s) redirect("/masuk");
  if (s.user.role === "STUDENT") redirect("/app");
  const { wajib } = await searchParams;
  if (s.user.mfaEnabled) {
    return (
      <>
        <h1 className="text-2xl font-bold">MFA aktif</h1>
        <p className="mt-2 text-slate-600">Akun staf kamu sudah dilindungi verifikasi dua langkah.</p>
        <Link href="/admin" className="btn-primary mt-6 w-full">Ke dashboard</Link>
      </>
    );
  }
  const qr = s.user.mfaSecret ? await QRCode.toDataURL(totpUri(s.user.mfaSecret, s.user.email)) : null;
  return (
    <>
      <h1 className="text-2xl font-bold">Aktifkan MFA staf</h1>
      {wajib && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Akun staf wajib memakai verifikasi dua langkah sebelum membuka dashboard.</p>}
      <p className="mt-2 text-sm text-slate-600">Gunakan aplikasi autentikator (Google Authenticator, Microsoft Authenticator, dsb.).</p>
      {!qr ? (
        <form action={startMfaSetupAction} className="mt-6"><button className="btn-primary w-full">Mulai setup</button></form>
      ) : (
        <div className="mt-6 space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Kode QR untuk aplikasi autentikator" className="mx-auto h-48 w-48" />
          <p className="break-all text-center text-xs text-slate-500">Kunci manual: <code>{s.user.mfaSecret}</code></p>
          <ActionForm action={enableMfaAction}>
            <div><label className="label" htmlFor="code">Kode 6 digit</label><input className="input text-center tracking-widest" id="code" name="code" inputMode="numeric" required /></div>
            <SubmitButton className="btn-primary w-full">Aktifkan</SubmitButton>
          </ActionForm>
        </div>
      )}
      {!wajib && <Link href="/admin" className="btn-ghost mt-3 w-full">Nanti saja</Link>}
    </>
  );
}
