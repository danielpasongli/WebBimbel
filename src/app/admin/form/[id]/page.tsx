import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, Badge, Alert } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { cancelItemAction } from "../../actions";

export default async function FormDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requirePermission("events.manage");
  const { id } = await params;
  const [row] = await db.select({ f: schema.examForms, p: schema.examProfiles }).from(schema.examForms).innerJoin(schema.examProfiles, eq(schema.examProfiles.id, schema.examForms.profileId)).where(eq(schema.examForms.id, id));
  if (!row) notFound();
  const items = await db.select({ fi: schema.formItems, qv: schema.questionVersions }).from(schema.formItems).innerJoin(schema.questionVersions, eq(schema.questionVersions.id, schema.formItems.questionVersionId)).where(eq(schema.formItems.formId, id)).orderBy(asc(schema.formItems.position));
  const batches = await db.select().from(schema.regradeBatches).where(eq(schema.regradeBatches.formId, id)).orderBy(desc(schema.regradeBatches.createdAt));
  return (
    <>
      <Link href="/admin/form" className="text-sm text-brand-700 hover:underline">← Form</Link>
      <PageHeader title={row.f.name} desc={<>{row.f.kind === "simulation" ? "Simulasi" : "Latihan"} · {row.p.name} v{row.p.version} · hash <code className="text-xs">{row.f.hash?.slice(0, 12)}</code></>} />
      <Alert tone="blue">Koreksi kunci/bobot: perbaiki soal sebagai versi baru untuk form berikutnya. Untuk hasil yang sudah terbit, batalkan item di sini — semua peserta terdampak mendapat score version baru, maksimum disesuaikan, ambang tidak dievaluasi, dan peserta diberi notifikasi.</Alert>
      {batches.length > 0 && (
        <section className="card mt-4"><h2 className="font-bold">Riwayat regrade</h2>
          <ul className="mt-2 space-y-1 text-sm">{batches.map((b) => <li key={b.id}>{fmtWIB(b.createdAt)} — {b.action}: {b.reason} ({b.affected} peserta)</li>)}</ul>
        </section>
      )}
      <div className="card mt-6 overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>No</th><th>Subtes</th><th>Soal</th><th>Status</th><th /></tr></thead>
          <tbody>{items.map(({ fi, qv }) => (
            <tr key={fi.id}>
              <td>{fi.position}</td><td>{fi.subtest}</td>
              <td className="max-w-lg"><Link href={`/admin/soal/${qv.questionId}?v=${qv.version}`} className="line-clamp-2 hover:underline">{qv.stem}</Link><span className="text-xs text-slate-500">v{qv.version}</span></td>
              <td>{fi.cancelled ? <Badge tone="red">Dibatalkan</Badge> : <Badge tone="green">Aktif</Badge>}</td>
              <td className="min-w-64">
                {!fi.cancelled && can(user.role, "results.regrade") && (
                  <details><summary className="cursor-pointer text-sm text-red-700">Batalkan & regrade</summary>
                    <ActionForm action={cancelItemAction} className="mt-2 space-y-2">
                      <input type="hidden" name="formItemId" value={fi.id} /><input type="hidden" name="formId" value={id} />
                      <input className="input" name="reason" placeholder="Alasan (mis. kunci ambigu)" required />
                      <SubmitButton className="btn-danger btn-sm" confirm="Batalkan item ini dan hitung ulang semua peserta terdampak?">Konfirmasi</SubmitButton>
                    </ActionForm>
                  </details>
                )}
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
