import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader, StatusBadge, Badge } from "@/components/ui";

export default async function Forms() {
  await requirePermission("events.manage");
  const rows = await db.select({ f: schema.examForms, p: schema.examProfiles, n: count(schema.formItems.id) }).from(schema.examForms).innerJoin(schema.examProfiles, eq(schema.examProfiles.id, schema.examForms.profileId)).leftJoin(schema.formItems, eq(schema.formItems.formId, schema.examForms.id)).groupBy(schema.examForms.id, schema.examProfiles.id).orderBy(desc(schema.examForms.createdAt));
  return (
    <>
      <PageHeader title="Form ujian" desc="Form berisi versi soal tertentu. Form simulasi divalidasi terhadap komposisi profil." actions={<Link href="/admin/form/baru" className="btn-primary">Form baru</Link>} />
      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Form</th><th>Jenis</th><th>Profil</th><th>Soal</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.map(({ f, p, n }) => (
            <tr key={f.id}><td className="font-medium">{f.name}</td><td><Badge tone={f.kind === "simulation" ? "purple" : "gray"}>{f.kind === "simulation" ? "Simulasi" : "Latihan"}</Badge></td><td className="text-xs">{p.name} v{p.version}</td><td>{n}</td><td><StatusBadge status={f.status} /></td><td className="text-right"><Link className="text-brand-700" href={`/admin/form/${f.id}`}>Detail</Link></td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
