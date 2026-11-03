import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { CHECKLIST } from "@/lib/checklist";
import { fmtWIB, cn } from "@/lib/utils";
import { PageHeader, StatusBadge, Badge, RichText } from "@/components/ui";
import { QuestionForm } from "@/components/question-form";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { publishQuestionVersionAction } from "../../actions";

export default async function QuestionDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string }> }) {
  await requirePermission("questions.manage");
  const { id } = await params;
  const { v } = await searchParams;
  const [q] = await db.select().from(schema.questions).where(eq(schema.questions.id, id));
  if (!q) notFound();
  const versions = await db.select().from(schema.questionVersions).where(eq(schema.questionVersions.questionId, id)).orderBy(desc(schema.questionVersions.version));
  const cur = versions.find((x) => String(x.version) === v) ?? versions[0];
  const opts = await db.select().from(schema.questionOptions).where(eq(schema.questionOptions.questionVersionId, cur.id)).orderBy(asc(schema.questionOptions.position));
  const usage = await db.select({ f: schema.examForms, fi: schema.formItems }).from(schema.formItems).innerJoin(schema.examForms, eq(schema.examForms.id, schema.formItems.formId)).where(inArray(schema.formItems.questionVersionId, versions.map((x) => x.id)));
  const latest = versions[0];
  const latestOpts = latest.id === cur.id ? opts : await db.select().from(schema.questionOptions).where(eq(schema.questionOptions.questionVersionId, latest.id)).orderBy(asc(schema.questionOptions.position));
  return (
    <>
      <Link href="/admin/soal" className="text-sm text-brand-700 hover:underline">← Bank soal</Link>
      <PageHeader title={`Soal ${q.subtest} · ${q.topic}`} desc={<>Versi: {versions.map((x) => <Link key={x.id} href={`?v=${x.version}`} className={cn("ml-1 underline", x.id === cur.id && "font-bold")}>v{x.version}</Link>)}</>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <section className="card">
            <div className="flex items-center justify-between"><h2 className="font-bold">Preview tampilan siswa — v{cur.version}</h2><StatusBadge status={cur.status} /></div>
            <p className="mt-3 whitespace-pre-line">{cur.stem}</p>
            <ul className="mt-3 space-y-1 text-sm">{opts.map((o, i) => <li key={o.id} className="rounded border border-slate-200 px-3 py-2"><b>{String.fromCharCode(65 + i)}.</b> {o.text}<span className="float-right text-xs text-slate-500">bobot {o.weight}</span></li>)}</ul>
            <div className="mt-3 rounded bg-slate-50 p-3 text-sm"><p className="mb-1 font-semibold">Pembahasan</p><RichText text={cur.explanation || "(kosong)"} /></div>
            <dl className="mt-3 grid grid-cols-2 gap-1 text-xs text-slate-600">
              <dt>Sumber</dt><dd>{cur.source || "-"}</dd><dt>Hak</dt><dd>{cur.rights || "-"}</dd>
              <dt>Review</dt><dd>{cur.reviewType ?? "-"}</dd><dt>Terbit</dt><dd>{fmtWIB(cur.publishedAt)}</dd>
              <dt>Hash</dt><dd className="truncate font-mono">{cur.hash ?? "-"}</dd>
            </dl>
          </section>
          {cur.status === "DRAFT" && (
            <section className="card">
              <h2 className="font-bold">Checklist publish</h2>
              <ActionForm action={publishQuestionVersionAction} className="mt-3 space-y-2">
                <input type="hidden" name="qvId" value={cur.id} />
                {CHECKLIST.map(([k, label]) => <label key={k} className="flex gap-2 text-sm"><input type="checkbox" name={`c_${k}`} /> {label}</label>)}
                <SubmitButton>Publish versi {cur.version}</SubmitButton>
              </ActionForm>
            </section>
          )}
          <section className="card">
            <h2 className="font-bold">Dipakai di form</h2>
            {usage.length ? <ul className="mt-2 space-y-1 text-sm">{usage.map(({ f, fi }) => <li key={fi.id}><Link href={`/admin/form/${f.id}`} className="text-brand-700 underline">{f.name}</Link> · no. {fi.position} {fi.cancelled && <Badge tone="red">dibatalkan</Badge>}</li>)}</ul> : <p className="mt-2 text-sm text-slate-500">Belum dipakai.</p>}
          </section>
        </div>
        <section className="card">
          <h2 className="mb-1 font-bold">Edit</h2>
          <p className="mb-4 text-xs text-slate-500">{latest.status === "DRAFT" ? `Mengubah draft v${latest.version}.` : `Versi v${latest.version} sudah terbit — perubahan akan menjadi draft v${latest.version + 1}. Form yang sudah memakai versi lama tidak berubah; koreksi hasil dilakukan lewat regrade.`}</p>
          <QuestionForm init={{ questionId: q.id, subtest: q.subtest, topic: q.topic, stem: latest.stem, explanation: latest.explanation, source: latest.source, rights: latest.rights, options: latestOpts.map((o) => ({ text: o.text, weight: o.weight })) }} />
        </section>
      </div>
    </>
  );
}
