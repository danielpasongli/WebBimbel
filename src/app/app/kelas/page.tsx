import { and, asc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { accessibleProductIds } from "@/lib/student";
import { fmtWIB } from "@/lib/utils";
import { Empty, PageHeader, Badge } from "@/components/ui";

const JOIN_EARLY_MIN = 15;

export default async function Kelas() {
  const { user } = await requireUser();
  const ids = await accessibleProductIds(user.id);
  const rows = ids.length ? await db.select().from(schema.liveSessions).where(inArray(schema.liveSessions.productId, ids)).orderBy(asc(schema.liveSessions.startsAt)) : [];
  const now = Date.now();
  return (
    <>
      <PageHeader title="Kelas live" desc={`Tombol bergabung muncul ${JOIN_EARLY_MIN} menit sebelum kelas dimulai. Semua waktu dalam WIB.`} />
      {rows.length === 0 ? <Empty>Belum ada jadwal kelas untuk paketmu.</Empty> : (
        <div className="space-y-3">
          {rows.map((s) => {
            const open = now >= s.startsAt.getTime() - JOIN_EARLY_MIN * 60_000 && now <= s.endsAt.getTime();
            const past = now > s.endsAt.getTime();
            return (
              <article key={s.id} className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold">{s.title}</h2>
                  <p className="text-sm text-slate-600">{fmtWIB(s.startsAt)} – {fmtWIB(s.endsAt).split(", ").pop()} · {s.teacher}</p>
                </div>
                <div>
                  {open && s.meetingUrl ? <a href={`/app/kelas/${s.id}/gabung`} className="btn-primary btn-sm">Gabung kelas</a>
                    : past ? (s.recordingPublished && s.recordingUrl ? <a href={`/app/kelas/${s.id}/gabung?rekaman=1`} className="btn-secondary btn-sm">Tonton rekaman</a> : <Badge>Selesai · rekaman belum tersedia</Badge>)
                    : <Badge tone="blue">Akan datang</Badge>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
