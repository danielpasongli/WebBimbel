import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { fmtWIB, rupiah } from "@/lib/utils";
import { PageHeader, StatusBadge } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { manualGrantAction, returnQuotaAction, setUserStatusAction } from "../../actions";

export default async function PesertaDetail({ params }: { params: Promise<{ id: string }> }) {
  const { user: me } = await requirePermission("students.view");
  const { id } = await params;
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!u) notFound();
  const ents = await db.select({ e: schema.entitlements, p: schema.products }).from(schema.entitlements).innerJoin(schema.products, eq(schema.products.id, schema.entitlements.productId)).where(eq(schema.entitlements.userId, id)).orderBy(desc(schema.entitlements.createdAt));
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, id)).orderBy(desc(schema.orders.createdAt));
  const atts = await db
    .select({ a: schema.attempts, sv: schema.scoreVersions })
    .from(schema.attempts)
    .leftJoin(schema.submissions, eq(schema.submissions.attemptId, schema.attempts.id))
    .leftJoin(schema.scoreVersions, and(eq(schema.scoreVersions.submissionId, schema.submissions.id), eq(schema.scoreVersions.active, true)))
    .where(eq(schema.attempts.userId, id)).orderBy(desc(schema.attempts.createdAt));
  const products = await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products);
  const consents = await db.select().from(schema.consents).where(eq(schema.consents.userId, id)).orderBy(desc(schema.consents.createdAt));
  return (
    <>
      <Link href="/admin/peserta" className="text-sm text-brand-700 hover:underline">← Peserta</Link>
      <PageHeader title={u.name} desc={<>{u.email} · {u.track} · <StatusBadge status={u.status} /> · daftar {fmtWIB(u.createdAt)}</>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card">
          <h2 className="font-bold">Akses paket</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {ents.map(({ e, p }) => (
              <li key={e.id} className="rounded border border-slate-200 p-3">
                <div className="flex justify-between"><b>{p.name}</b><StatusBadge status={e.status} /></div>
                <p className="text-slate-600">Sumber {e.source}{e.reason && ` — ${e.reason}`} · s.d. {fmtWIB(e.endsAt)} · kuota {e.examQuota - e.quotaUsed}/{e.examQuota}</p>
                {can(me.role, "entitlement.manual") && e.quotaUsed > 0 && (
                  <details className="mt-2"><summary className="cursor-pointer text-xs text-brand-700">Kembalikan 1 kuota (kompensasi gangguan)</summary>
                    <ActionForm action={returnQuotaAction} className="mt-2 space-y-2"><input type="hidden" name="entitlementId" value={e.id} /><input type="hidden" name="userId" value={u.id} /><input className="input" name="reason" placeholder="Alasan berdasarkan log" required /><SubmitButton className="btn-secondary btn-sm">Kembalikan</SubmitButton></ActionForm>
                  </details>
                )}
              </li>
            ))}
            {ents.length === 0 && <li className="text-slate-500">Belum ada.</li>}
          </ul>
          {can(me.role, "entitlement.manual") ? (
            <details className="mt-4"><summary className="cursor-pointer text-sm font-semibold text-brand-700">Beri akses manual (Super Admin)</summary>
              <ActionForm action={manualGrantAction} className="mt-3 space-y-2">
                <input type="hidden" name="userId" value={u.id} />
                <select className="input" name="productId" aria-label="Paket">{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <div className="grid grid-cols-2 gap-2"><input className="input" type="number" name="days" placeholder="Hari" aria-label="Durasi hari" required /><input className="input" type="number" name="quota" placeholder="Kuota" aria-label="Kuota" defaultValue={0} /></div>
                <input className="input" name="reason" placeholder="Alasan kompensasi" aria-label="Alasan" required />
                <SubmitButton className="btn-primary btn-sm">Beri akses</SubmitButton>
              </ActionForm>
            </details>
          ) : <p className="mt-4 text-xs text-slate-500">Kompensasi akses manual diajukan ke Super Admin melalui tiket.</p>}
        </section>
        <section className="card">
          <h2 className="font-bold">Status akun</h2>
          <ActionForm action={setUserStatusAction} className="mt-3 space-y-2">
            <input type="hidden" name="userId" value={u.id} />
            <input type="hidden" name="status" value={u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"} />
            <input className="input" name="reason" placeholder="Alasan" aria-label="Alasan" />
            <SubmitButton className={u.status === "ACTIVE" ? "btn-danger btn-sm" : "btn-primary btn-sm"}>{u.status === "ACTIVE" ? "Tangguhkan akun" : "Aktifkan kembali"}</SubmitButton>
          </ActionForm>
          <h3 className="mt-6 font-semibold">Consent</h3>
          <ul className="mt-1 text-xs text-slate-600">{consents.map((c) => <li key={c.id}>{c.purpose} v{c.version}: {c.granted ? "setuju" : "menolak"} ({fmtWIB(c.createdAt)})</li>)}</ul>
        </section>
        <section className="card xl:col-span-2">
          <h2 className="font-bold">Attempt</h2>
          <table className="table mt-2"><thead><tr><th>Ujian</th><th>Mulai</th><th>Status</th><th>Skor</th><th /></tr></thead>
            <tbody>{atts.map(({ a, sv }) => <tr key={a.id}><td>{a.snapshot.event.title} <span className="text-xs text-slate-500">({a.mode})</span></td><td>{fmtWIB(a.startedAt)}</td><td><StatusBadge status={a.status} /></td><td>{sv ? `${sv.total}/${sv.maxTotal}` : "-"}</td><td><Link className="text-brand-700" href={`/app/hasil/${a.id}`}>Lihat</Link></td></tr>)}</tbody>
          </table>
          <h2 className="mt-6 font-bold">Order</h2>
          <table className="table mt-2"><thead><tr><th>Kode</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
            <tbody>{orders.map((o) => <tr key={o.id}><td className="font-mono text-xs">{o.code}</td><td>{rupiah(o.totalAmount)}</td><td><StatusBadge status={o.status} /></td><td>{fmtWIB(o.createdAt)}</td></tr>)}</tbody>
          </table>
        </section>
      </div>
    </>
  );
}
