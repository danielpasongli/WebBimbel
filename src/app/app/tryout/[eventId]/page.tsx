import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ExamError, preflight } from "@/lib/exam";
import { fmtWIB } from "@/lib/utils";
import { Alert, Badge, PageHeader, StatusBadge } from "@/components/ui";
import { StartButton } from "./start-button";

export default async function Preflight({ params }: { params: Promise<{ eventId: string }> }) {
  const { user } = await requireUser();
  const { eventId } = await params;
  let pf;
  try {
    pf = await preflight(user.id, eventId);
  } catch (e) {
    if (e instanceof ExamError) notFound();
    throw e;
  }
  if (pf.activeAttempt) redirect(`/app/ujian/${pf.activeAttempt.id}`);
  const { event, profile } = pf;
  const competitive = event.mode === "competitive";
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/tryout" className="text-sm text-brand-700 hover:underline">← Try out & latihan</Link>
      <PageHeader title={event.title} desc={<>{competitive ? "Try out kompetitif" : "Latihan"} · {pf.form.name}</>} />
      <div className="card space-y-4">
        <h2 className="font-bold">Sebelum mulai</h2>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Jumlah soal</dt><dd className="font-medium">{pf.itemCount} soal</dd></div>
          <div><dt className="text-slate-500">Durasi</dt><dd className="font-medium">{event.durationMinutes ? `${event.durationMinutes} menit (tidak bisa dijeda)` : "Tanpa timer"}</dd></div>
          <div><dt className="text-slate-500">Profil acuan</dt><dd className="font-medium">{profile.name} <StatusBadge status={profile.status} /></dd></div>
          <div><dt className="text-slate-500">Event ditutup</dt><dd className="font-medium">{fmtWIB(event.hardCloseAt)}</dd></div>
          {competitive && pf.entitlement && <div><dt className="text-slate-500">Kuota try out</dt><dd className="font-medium">{pf.entitlement.examQuota - pf.entitlement.quotaUsed} tersisa (berkurang 1 saat mulai)</dd></div>}
          <div><dt className="text-slate-500">Pembahasan</dt><dd className="font-medium">{competitive ? `Dirilis ${fmtWIB(event.releaseAt)}` : "Langsung setelah selesai"}</dd></div>
        </dl>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          <li>Waktu dihitung server sejak kamu menekan <b>Mulai</b>. Refresh atau koneksi putus tidak menambah waktu.</li>
          <li>Jawaban tersimpan otomatis. Perhatikan status simpan di bagian atas ruang ujian.</li>
          <li>Ujian hanya bisa ditulis dari satu tab/perangkat. Tab lain akan menjadi baca-saja.</li>
          <li>Saat waktu habis, jawaban yang sudah tersimpan otomatis dikumpulkan.</li>
          {competitive && <li>Hanya satu percobaan kompetitif yang sah. Pengulangan dilakukan lewat latihan.</li>}
          {TWKTIUTKP(profile.subtests)}
        </ul>
        {profile.status === "PENDING_SOURCE_VERIFICATION" && <Alert tone="yellow">Profil ini masih menunggu verifikasi sumber resmi; hasil hanya untuk latihan.</Alert>}
        {pf.issues.length > 0 ? (
          <Alert tone="red" title="Belum bisa dimulai">
            <ul className="list-disc pl-5">{pf.issues.map((i) => <li key={i}>{i}</li>)}</ul>
          </Alert>
        ) : (
          <StartButton eventId={event.id} competitive={competitive} />
        )}
        {pf.existing.length > 0 && (
          <p className="text-sm text-slate-600">Riwayat: {pf.existing.map((a) => <span key={a.id} className="mr-2"><Link href={`/app/hasil/${a.id}`} className="text-brand-700 underline">{fmtWIB(a.startedAt)}</Link> <Badge>{a.mode === "competitive" ? "kompetitif" : "latihan"}</Badge></span>)}</p>
        )}
      </div>
    </div>
  );
}

function TWKTIUTKP(subs: { code: string; count: number; max: number }[]) {
  return <li>Komposisi profil: {subs.map((s) => `${s.code} ${s.count} soal (maks ${s.max})`).join(", ")}.</li>;
}
