import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { Empty, PageHeader, StatusBadge, Badge } from "@/components/ui";

export default async function Riwayat() {
  const { user } = await requireUser();
  const rows = await db
    .select({ a: schema.attempts, sv: schema.scoreVersions })
    .from(schema.attempts)
    .leftJoin(schema.submissions, eq(schema.submissions.attemptId, schema.attempts.id))
    .leftJoin(schema.scoreVersions, and(eq(schema.scoreVersions.submissionId, schema.submissions.id), eq(schema.scoreVersions.active, true)))
    .where(eq(schema.attempts.userId, user.id))
    .orderBy(desc(schema.attempts.createdAt));
  return (
    <>
      <PageHeader title="Hasil & riwayat" desc="Skor per subtes untuk setiap try out dan latihan." />
      {rows.length === 0 ? <Empty>Belum ada riwayat.</Empty> : (
        <div className="card overflow-x-auto p-0">
          <table className="table">
            <thead><tr><th>Ujian</th><th>Jenis</th><th>Status</th><th>Skor per subtes</th><th>Total</th><th /></tr></thead>
            <tbody>
              {rows.map(({ a, sv }) => (
                <tr key={a.id}>
                  <td className="font-medium">{a.snapshot.event.title}<div className="text-xs font-normal text-slate-500">{fmtWIB(a.startedAt)}</div></td>
                  <td><Badge tone={a.mode === "competitive" ? "purple" : "gray"}>{a.mode === "competitive" ? "Kompetitif" : "Latihan"}</Badge></td>
                  <td><StatusBadge status={a.status} /></td>
                  <td className="text-xs">{sv ? sv.subtests.map((s) => `${s.code} ${s.score}/${s.max}`).join(" · ") : "-"}</td>
                  <td className="font-semibold">{sv ? `${sv.total}/${sv.maxTotal}` : "-"}</td>
                  <td className="text-right">{a.status === "IN_PROGRESS" ? <Link className="text-brand-700" href={`/app/ujian/${a.id}`}>Lanjutkan</Link> : <Link className="text-brand-700" href={`/app/hasil/${a.id}`}>Detail</Link>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
