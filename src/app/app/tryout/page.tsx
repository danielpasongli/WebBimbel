import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { accessibleProductIds, eventsFor } from "@/lib/student";
import { fmtWIB } from "@/lib/utils";
import { Badge, Empty, PageHeader } from "@/components/ui";

export default async function TryoutList() {
  const { user } = await requireUser();
  const ids = await accessibleProductIds(user.id);
  const events = await eventsFor(ids);
  const mine = await db.select().from(schema.attempts).where(eq(schema.attempts.userId, user.id));
  const now = new Date();
  const section = (mode: string, title: string, desc: string) => {
    const list = events.filter((e) => e.ev.mode === mode);
    return (
      <section className="mb-8">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mb-3 text-sm text-slate-600">{desc}</p>
        {list.length === 0 ? <Empty>Belum ada.</Empty> : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map(({ ev, form, product }) => {
              const att = mine.filter((a) => a.eventId === ev.id);
              const running = att.find((a) => a.status === "IN_PROGRESS");
              const closed = now > ev.latestStartAt;
              const notOpen = now < ev.opensAt;
              return (
                <article key={ev.id} className="card flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{ev.title}</h3>
                    {running ? <Badge tone="blue">Berlangsung</Badge> : closed ? <Badge>Ditutup</Badge> : notOpen ? <Badge tone="yellow">Belum dibuka</Badge> : <Badge tone="green">Terbuka</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{product.name} · {form.name}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-1 text-sm">
                    <dt className="text-slate-500">Durasi</dt><dd>{ev.durationMinutes ? `${ev.durationMinutes} menit` : "Tanpa timer"}</dd>
                    <dt className="text-slate-500">Mulai paling lambat</dt><dd>{fmtWIB(ev.latestStartAt)}</dd>
                    <dt className="text-slate-500">Dikerjakan</dt><dd>{att.length}x</dd>
                  </dl>
                  <div className="mt-4 flex flex-1 items-end gap-2">
                    {running ? <Link href={`/app/ujian/${running.id}`} className="btn-primary btn-sm">Lanjutkan</Link> : <Link href={`/app/tryout/${ev.id}`} className="btn-primary btn-sm">{mode === "competitive" ? "Buka preflight" : "Mulai latihan"}</Link>}
                    {att.some((a) => a.status === "SCORED") && <Link href="/app/hasil" className="btn-secondary btn-sm">Riwayat</Link>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };
  return (
    <>
      <PageHeader title="Try out & latihan" desc="Semua waktu ditampilkan dalam WIB dan mengikuti jam server." />
      {section("competitive", "Try out simulasi (kompetitif)", "Satu percobaan sah per event; memakai kuota paket. Pembahasan dirilis setelah event ditutup.")}
      {section("practice", "Latihan", "Boleh diulang tanpa memakai kuota. Pembahasan tampil setelah selesai.")}
    </>
  );
}
