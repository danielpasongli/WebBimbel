import Link from "next/link";
import { consumeVerifyToken, resendVerificationAction } from "../actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Verifikasi email" };
export const dynamic = "force-dynamic";

export default async function Verifikasi({ searchParams }: { searchParams: Promise<{ token?: string; sent?: string }> }) {
  const { token, sent } = await searchParams;
  if (token) {
    const r = await consumeVerifyToken(token);
    const msg = { ok: "Email berhasil diverifikasi.", used: "Tautan ini sudah pernah dipakai.", expired: "Tautan sudah kedaluwarsa. Minta tautan baru.", invalid: "Tautan tidak valid." }[r];
    return (
      <>
        <h1 className="text-2xl font-bold">Verifikasi email</h1>
        <p className="mt-3 text-slate-700">{msg}</p>
        <Link href="/app" className="btn-primary mt-6 w-full">Ke dashboard</Link>
      </>
    );
  }
  const s = await getSession();
  return (
    <>
      <h1 className="text-2xl font-bold">Periksa email kamu</h1>
      <p className="mt-3 text-slate-700">{sent ? "Kami sudah mengirim tautan verifikasi." : "Akun kamu belum terverifikasi."} Klik tautan di email untuk mengaktifkan pembelian paket.</p>
      {process.env.NODE_ENV !== "production" && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Mode lokal: email tidak benar-benar dikirim. Buka <Link href="/dev/mailbox" className="font-semibold underline">kotak surat developer</Link> untuk melihatnya.</p>
      )}
      {s && !s.user.emailVerifiedAt && (
        <ActionForm action={resendVerificationAction} className="mt-6">
          <SubmitButton className="btn-secondary w-full">Kirim ulang tautan</SubmitButton>
        </ActionForm>
      )}
      <Link href="/app" className="btn-ghost mt-3 w-full">Lanjut ke dashboard</Link>
    </>
  );
}
