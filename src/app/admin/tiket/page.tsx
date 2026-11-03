import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB } from "@/lib/utils";
import { PageHeader, StatusBadge, Badge, Empty } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { resolveTicketAction } from "../actions";

export default async function Tiket() {
  await requirePermission("tickets.manage");
  const rows = await db.select({ t: schema.supportTickets, u: schema.users }).from(schema.supportTickets).innerJoin(schema.users, eq(schema.users.id, schema.supportTickets.userId)).orderBy(schema.supportTickets.status, desc(schema.supportTickets.createdAt));
  return (
    <>
      <PageHeader title="Tiket bantuan" desc="Owner menangani akademik; developer menangani teknis. Keputusan dan resolusi tercatat dan diberitahukan." />
      {rows.length === 0 ? <Empty>Belum ada tiket.</Empty> : (
        <div className="space-y-3">
          {rows.map(({ t, u }) => (
            <article key={t.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="font-semibold">{t.subject}</p><p className="text-xs text-slate-500">{u.name} · {fmtWIB(t.createdAt)} · <Badge>{t.category}</Badge></p></div>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{t.body}</p>
              <p className="mt-2 text-xs text-slate-500">
                {t.orderCode && <>Order {t.orderCode} · </>}
                {t.attemptId && <>Attempt <Link className="underline" href={`/app/hasil/${t.attemptId}`}>{t.attemptId.slice(0, 8)}</Link> · </>}
                {t.questionRef && <>Soal no. {t.questionRef}</>}
              </p>
              <ActionForm action={resolveTicketAction} className="mt-3 space-y-2">
                <input type="hidden" name="ticketId" value={t.id} />
                <textarea className="input" name="resolution" defaultValue={t.resolution ?? ""} placeholder="Balasan / resolusi" aria-label="Resolusi" />
                <div className="flex gap-2">
                  <button name="status" value="in_progress" className="btn-secondary btn-sm">Tandai ditangani</button>
                  <button name="status" value="resolved" className="btn-primary btn-sm">Selesaikan</button>
                </div>
              </ActionForm>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
