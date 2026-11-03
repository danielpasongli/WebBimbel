import Link from "next/link";
import { and, asc, desc, eq, gt, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { accessibleProducts, eventsFor } from "@/lib/student";
import { fmtWIB } from "@/lib/utils";
import { Alert, Empty, PageHeader, Stat, StatusBadge } from "@/components/ui";

export default async function StudentHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await requireUser();
  const { error } = await searchParams;
  const prods = await accessibleProducts(user.id);
  const ids = prods.map((p) => p.product.id);
  const events = (await eventsFor(ids)).filter((e) => e.ev.latestStartAt > new Date());
  const sessions = ids.length
    ? await db.select().from(schema.liveSessions).where(and(inArray(schema.liveSessions.productId, ids), gt(schema.liveSessions.endsAt, new Date()))).orderBy(asc(schema.liveSessions.startsAt)).limit(3)
    : [];
  const recent = await db
    .select({ a: schema.attempts, sv: schema.scoreVersions })
    .from(schema.attempts)
    .leftJoin(schema.submissions, eq(schema.submissions.attemptId, schema.attempts.id))
    .leftJoin(schema.scoreVersions, and(eq(schema.scoreVersions.submissionId, schema.submissions.id), eq(schema.scoreVersions.active, true)))
    .where(eq(schema.attempts.userId, user.id))
    .orderBy(desc(schema.attempts.createdAt))
    .limit(5);
  const lessonsDone = await db.$count(schema.lessonProgress, eq(schema.lessonProgress.userId, user.id));
  const inProgress = recent.find((r) => r.a.status === "IN_PROGRESS");

  return (
    <>
      <PageHeader title={`Halo, ${user.name.split(" ")[0]}!`} desc="Lanjutkan belajar dan pantau hasil try out kamu." />
      <div className="space-y-4">
        {error === "forbidden" && <Alert tone="red">Kamu tidak memiliki izin untuk membuka halaman tersebut.</Alert>}
        {!user.emailVerifiedAt && <Alert tone="yellow" title="Email belum terverifikasi">Verifikasi email agar dapat membeli paket. <Link href="/verifikasi" className="font-semibold underline">Kirim ulang tautan</Link></Alert>}
        {inProgress && <Alert tone="blue" title="Ada ujian yang sedang berjalan">{inProgress.a.snapshot.event.title} — <Link className="font-semibold underline" href={`/app/ujian/${inProgress.a.id}`}>lanjutkan sekarang</Link> (waktu tetap berjalan).</Alert>}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Paket aktif" value={prods.filter((p) => p.entitlement).length} href="/app/paket" />
        <Stat label="Materi selesai" value={lessonsDone} />
        <Stat label="Try out & latihan dikerjakan" value={recent.length} href="/app/hasil" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-bold">Try out & latihan tersedia</h2>
          {events.length ? (
            <ul className="mt-3 divide-y divide-slate-100 text-sm">
              {events.slice(0, 5).map(({ ev }) => (
                <li key={ev.id} className="flex items-center justify-between gap-3 py-2">
                  <div><p className="font-medium">{ev.title}</p><p className="text-xs text-slate-500">{ev.mode === "competitive" ? "Kompetitif" : "Latihan"} · mulai sebelum {fmtWIB(ev.latestStartAt)}</p></div>
                  <Link href={`/app/tryout/${ev.id}`} className="btn-secondary btn-sm">Buka</Link>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-slate-500">Belum ada. <Link href="/paket" className="text-brand-700 underline">Lihat paket</Link></p>}
        </section>
        <section className="card">
          <h2 className="font-bold">Kelas terdekat</h2>
          {sessions.length ? (
            <ul className="mt-3 space-y-2 text-sm">{sessions.map((s) => <li key={s.id}><b>{s.title}</b><br /><span className="text-slate-500">{fmtWIB(s.startsAt)} · {s.teacher}</span></li>)}</ul>
          ) : <p className="mt-3 text-sm text-slate-500">Tidak ada jadwal kelas dalam waktu dekat.</p>}
        </section>
      </div>
      <section className="mt-6">
        <h2 className="mb-3 font-bold">Hasil terbaru</h2>
        {recent.length ? (
          <div className="card overflow-x-auto p-0">
            <table className="table">
              <thead><tr><th>Ujian</th><th>Status</th><th>Skor</th><th /></tr></thead>
              <tbody>
                {recent.map(({ a, sv }) => (
                  <tr key={a.id}>
                    <td>{a.snapshot.event.title}<div className="text-xs text-slate-500">{fmtWIB(a.startedAt)}</div></td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>{sv ? `${sv.total}/${sv.maxTotal}` : "-"}</td>
                    <td className="text-right">{a.status === "IN_PROGRESS" ? <Link className="text-brand-700" href={`/app/ujian/${a.id}`}>Lanjutkan</Link> : <Link className="text-brand-700" href={`/app/hasil/${a.id}`}>Lihat</Link>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>Belum ada hasil. Coba latihan pertama kamu!</Empty>}
      </section>
    </>
  );
}
