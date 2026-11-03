import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { explanationReleased } from "@/lib/exam";
import { THRESHOLD_LABEL } from "@/lib/scoring";
import { fmtWIB, cn } from "@/lib/utils";
import { Alert, Badge, PageHeader, RichText } from "@/components/ui";
import { isStaff } from "@/lib/permissions";

export default async function HasilDetail({ params, searchParams }: { params: Promise<{ attemptId: string }>; searchParams: Promise<{ filter?: string }> }) {
  const { user } = await requireUser();
  const { attemptId } = await params;
  const { filter } = await searchParams;
  const [a] = await db.select().from(schema.attempts).where(eq(schema.attempts.id, attemptId));
  // Hasil hanya untuk pemilik (staf dapat melihat lewat dashboard).
  if (!a || (a.userId !== user.id && !isStaff(user.role))) notFound();
  if (a.status === "IN_PROGRESS") redirect(`/app/ujian/${a.id}`);
  const [sub] = await db.select().from(schema.submissions).where(eq(schema.submissions.attemptId, a.id));
  const scores = sub ? await db.select().from(schema.scoreVersions).where(eq(schema.scoreVersions.submissionId, sub.id)).orderBy(desc(schema.scoreVersions.version)) : [];
  const sv = scores.find((s) => s.active);
  const released = explanationReleased(a);
  const profile = a.snapshot.profile;

  const aqs = await db.select().from(schema.attemptQuestions).where(eq(schema.attemptQuestions.attemptId, a.id)).orderBy(asc(schema.attemptQuestions.position));
  const fullForm = profile.subtests.every((s) => aqs.filter((q) => q.subtest === s.code).length === s.count);

  let review: { q: typeof aqs[number]; stem: string; explanation: string; options: { id: string; text: string; weight: number }[]; chosen: string | null; cancelled: boolean }[] = [];
  if (released && aqs.length) {
    // Kunci/bobot/pembahasan hanya dikirim setelah rilis (AC-17).
    const qvIds = aqs.map((q) => q.questionVersionId);
    const qvs = await db.select().from(schema.questionVersions).where(inArray(schema.questionVersions.id, qvIds));
    const opts = await db.select().from(schema.questionOptions).where(inArray(schema.questionOptions.questionVersionId, qvIds));
    const ans = await db.select().from(schema.answers).where(eq(schema.answers.attemptId, a.id));
    const fis = await db.select().from(schema.formItems).where(inArray(schema.formItems.id, aqs.map((q) => q.formItemId)));
    review = aqs.map((q) => {
      const qv = qvs.find((x) => x.id === q.questionVersionId)!;
      return {
        q,
        stem: qv.stem,
        explanation: qv.explanation,
        options: q.optionOrder.map((oid) => opts.find((o) => o.id === oid)!).filter(Boolean),
        chosen: ans.find((x) => x.attemptQuestionId === q.id)?.optionId ?? null,
        cancelled: fis.find((f) => f.id === q.formItemId)?.cancelled ?? false,
      };
    });
  }
  const shown = review.filter((r) => {
    if (filter === "salah") {
      const max = Math.max(...r.options.map((o) => o.weight));
      return (r.options.find((o) => o.id === r.chosen)?.weight ?? 0) < max;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/app/hasil" className="text-sm text-brand-700 hover:underline">← Riwayat</Link>
      <PageHeader title={a.snapshot.event.title} desc={<>{profile.name} · selesai {fmtWIB(a.finalizedAt)} · {a.finalizeReason === "deadline_expired" ? "dikumpulkan otomatis saat waktu habis" : "dikumpulkan manual"}</>} />
      {!sv ? (
        <Alert tone="blue" title="Skor sedang diproses">Jawaban kamu sudah terkunci. Muat ulang halaman ini dalam beberapa saat.</Alert>
      ) : (
        <>
          <section className="card">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Total skor</p>
                <p className="text-4xl font-extrabold">{sv.total}<span className="text-lg font-semibold text-slate-400"> / {sv.maxTotal}</span></p>
              </div>
              <Badge tone={a.mode === "competitive" ? "purple" : "gray"}>{a.mode === "competitive" ? "Percobaan kompetitif" : "Latihan"}</Badge>
            </div>
            <div className="mt-6 space-y-4">
              {sv.subtests.map((s) => {
                const min = "min" in profile.thresholds ? profile.thresholds.min[s.code] : undefined;
                return (
                  <div key={s.code}>
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">{s.code} <span className="font-normal text-slate-500">· {s.correct} benar/terbaik dari {s.total} · {s.answered} dijawab</span></span>
                      <span>{s.score} / {s.max}{fullForm && min !== undefined && <span className="text-slate-400"> (ambang {min})</span>}</span>
                    </div>
                    <div className="mt-1 h-2.5 rounded bg-slate-100"><div className={cn("h-2.5 rounded", fullForm && min !== undefined && s.score < min ? "bg-red-500" : "bg-brand-500")} style={{ width: `${s.max ? (s.score / s.max) * 100 : 0}%` }} /></div>
                  </div>
                );
              })}
            </div>
            {fullForm ? (
              <p className={cn("mt-6 rounded-lg px-4 py-3 text-sm font-semibold", sv.thresholdStatus === "met" ? "bg-emerald-50 text-emerald-800" : sv.thresholdStatus === "not_met" ? "bg-red-50 text-red-800" : "bg-slate-100 text-slate-700")}>
                {THRESHOLD_LABEL[sv.thresholdStatus as keyof typeof THRESHOLD_LABEL]} — {profile.name}
              </p>
            ) : <p className="mt-6 text-sm text-slate-500">Latihan ini tidak memakai komposisi penuh, sehingga status ambang tidak dievaluasi.</p>}
            <p className="mt-3 text-xs text-slate-500">Hasil simulasi bukan pernyataan lulus seleksi resmi, peluang diterima, atau peringkat pelamar pemerintah.</p>
          </section>
          {scores.length > 1 && (
            <section className="card mt-4">
              <h2 className="font-bold">Riwayat koreksi skor</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {scores.map((s) => <li key={s.id}>Versi {s.version}: {s.total}/{s.maxTotal} — {s.reason} ({fmtWIB(s.createdAt)}) {s.active && <Badge tone="green">aktif</Badge>}</li>)}
              </ul>
            </section>
          )}
        </>
      )}

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Pembahasan</h2>
          {released && <div className="flex gap-2 text-sm"><Link href="?" className={cn("btn-sm btn", !filter ? "bg-slate-900 text-white" : "btn-secondary")}>Semua</Link><Link href="?filter=salah" className={cn("btn-sm btn", filter === "salah" ? "bg-slate-900 text-white" : "btn-secondary")}>Salah/belum maksimal</Link></div>}
        </div>
        {!released ? (
          <Alert tone="blue">Pembahasan try out kompetitif dirilis setelah seluruh jendela event berakhir: {fmtWIB(a.snapshot.event.releaseAt)}.</Alert>
        ) : (
          <ol className="space-y-4">
            {shown.map(({ q, stem, explanation, options, chosen, cancelled }) => {
              const max = Math.max(...options.map((o) => o.weight));
              return (
                <li key={q.id} className="card">
                  <p className="text-xs font-semibold text-slate-500">Soal {q.position} · {q.subtest} {cancelled && <Badge tone="red">Dibatalkan</Badge>}</p>
                  <p className="mt-2 whitespace-pre-line">{stem}</p>
                  <ul className="mt-3 space-y-1 text-sm">
                    {options.map((o, i) => (
                      <li key={o.id} className={cn("rounded border px-3 py-2", o.weight === max ? "border-emerald-300 bg-emerald-50" : o.id === chosen ? "border-red-300 bg-red-50" : "border-slate-200")}>
                        <b>{String.fromCharCode(65 + i)}.</b> {o.text}
                        <span className="float-right text-xs text-slate-500">{o.id === chosen && "jawabanmu · "}{q.subtest === "TKP" ? `bobot ${o.weight}` : o.weight === max ? "kunci" : ""}</span>
                      </li>
                    ))}
                  </ul>
                  {!chosen && <p className="mt-2 text-xs text-amber-700">Tidak dijawab (nilai 0)</p>}
                  <div className="mt-3 rounded bg-slate-50 p-3 text-sm"><RichText text={explanation} /></div>
                  <Link href={`/app/bantuan?attempt=${a.id}&soal=${q.position}`} className="mt-2 inline-block text-xs text-slate-500 underline">Laporkan soal ini</Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
