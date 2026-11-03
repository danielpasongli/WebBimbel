import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtWIB, cn } from "@/lib/utils";
import { Empty, PageHeader } from "@/components/ui";
import { markAllReadAction } from "@/app/app/actions";

export default async function Notifikasi() {
  const { user } = await requireUser();
  const rows = await db.select().from(schema.notifications).where(eq(schema.notifications.userId, user.id)).orderBy(desc(schema.notifications.createdAt)).limit(100);
  return (
    <>
      <PageHeader title="Notifikasi" actions={<form action={markAllReadAction}><button className="btn-secondary btn-sm">Tandai semua dibaca</button></form>} />
      {rows.length === 0 ? <Empty>Tidak ada notifikasi.</Empty> : (
        <ul className="space-y-2">
          {rows.map((n) => (
            <li key={n.id} className={cn("card py-3", !n.readAt && "border-brand-300 bg-brand-50/40")}>
              <p className="font-semibold">{n.title}</p>
              <p className="text-sm text-slate-700">{n.body}</p>
              <p className="mt-1 text-xs text-slate-500">{fmtWIB(n.createdAt)} {n.link && <Link href={n.link} className="ml-2 text-brand-700 underline">Buka</Link>}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
