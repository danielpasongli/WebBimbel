"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function StartButton({ eventId, competitive }: { eventId: string; competitive: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Idempotency key tetap sama untuk retry dari halaman ini.
  const key = useRef<string>(crypto.randomUUID());

  async function start() {
    setBusy(true);
    setError(null);
    for (let i = 0; i < 3; i++) {
      try {
        const res = await fetch("/api/attempts/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventId, idempotencyKey: key.current }) });
        const data = await res.json();
        if (res.ok) return router.replace(`/app/ujian/${data.attemptId}`);
        if (res.status < 500) { setError(data.message); setBusy(false); return; }
      } catch { /* jaringan: coba lagi dengan kunci yang sama */ }
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
    setError("Koneksi bermasalah. Coba lagi — kuota tidak akan terpakai dua kali.");
    setBusy(false);
  }

  if (!confirming) return <button className="btn-primary w-full sm:w-auto" onClick={() => setConfirming(true)}>Mulai</button>;
  return (
    <div className="rounded-lg border border-brand-200 bg-brand-50 p-4" role="alertdialog" aria-labelledby="konfirmasi-mulai">
      <p id="konfirmasi-mulai" className="font-semibold">Mulai sekarang?</p>
      <p className="mt-1 text-sm text-slate-700">Timer langsung berjalan dan tidak bisa dijeda.{competitive && " Kuota try out berkurang 1."}</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button className="btn-primary" disabled={busy} onClick={start}>{busy ? "Menyiapkan…" : "Ya, mulai"}</button>
        <button className="btn-secondary" disabled={busy} onClick={() => setConfirming(false)}>Batal</button>
      </div>
    </div>
  );
}
