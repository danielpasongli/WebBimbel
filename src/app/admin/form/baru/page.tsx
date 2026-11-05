import { and, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader, Badge } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { createFormAction } from "../../actions";

export default async function NewForm() {
  await requirePermission("events.manage");
  const profiles = await db.select().from(schema.examProfiles).orderBy(desc(schema.examProfiles.createdAt));
  const qvs = await db
    .select({ id: schema.questionVersions.id, version: schema.questionVersions.version, stem: schema.questionVersions.stem, subtest: schema.questions.subtest, topic: schema.questions.topic, usedIn: sql<string>`(select string_agg(distinct f.kind, ',') from form_items fi join exam_forms f on f.id = fi.form_id where fi.question_version_id = ${schema.questionVersions.id})` })
    .from(schema.questionVersions)
    .innerJoin(schema.questions, eq(schema.questions.id, schema.questionVersions.questionId))
    .where(and(eq(schema.questionVersions.status, "PUBLISHED")))
    .orderBy(schema.questions.subtest, schema.questions.topic);
  return (
    <>
      <PageHeader title="Form baru" desc="Pilih versi soal yang sudah terbit. Soal simulasi dan latihan harus terpisah agar soal event tidak bocor." />
      <ActionForm action={createFormAction} className="space-y-4">
        <div className="card grid gap-3 sm:grid-cols-3">
          <div><label className="label">Nama form</label><input className="input" name="name" required /></div>
          <div><label className="label">Jenis</label><select className="input" name="kind"><option value="simulation">Simulasi (komposisi penuh)</option><option value="practice">Latihan</option></select></div>
          <div><label className="label">Profil</label><select className="input" name="profileId">{profiles.map((p) => <option key={p.id} value={p.id}>{p.name} v{p.version}</option>)}</select></div>
        </div>
        {["TWK", "TIU", "TKP"].map((s) => (
          <fieldset key={s} className="card">
            <legend className="px-1 font-bold">{s} ({qvs.filter((q) => q.subtest === s).length} tersedia)</legend>
            <div className="max-h-80 space-y-1 overflow-y-auto">
              {qvs.filter((q) => q.subtest === s).map((q) => (
                <label key={q.id} className="flex gap-2 rounded-xl px-2 py-1 text-sm hover:bg-slate-50">
                  <input type="checkbox" name="qv" value={q.id} className="mt-1" />
                  <span className="flex-1"><span className="text-xs text-slate-500">[{q.topic} · v{q.version}]</span> {q.stem.slice(0, 140)}{q.stem.length > 140 && "…"}</span>
                  {q.usedIn && <Badge>{q.usedIn.replace("simulation", "simulasi").replace("practice", "latihan")}</Badge>}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <SubmitButton>Buat form</SubmitButton>
      </ActionForm>
    </>
  );
}
