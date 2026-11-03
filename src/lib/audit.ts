import { db, schema, type Tx } from "@/db";

export async function audit(
  entry: { actorId?: string | null; action: string; objectType: string; objectId?: string | null; reason?: string | null; meta?: unknown },
  tx?: Tx,
) {
  const runner = tx ?? db;
  await runner.insert(schema.auditLogs).values({
    actorId: entry.actorId ?? null,
    action: entry.action,
    objectType: entry.objectType,
    objectId: entry.objectId ?? null,
    reason: entry.reason ?? null,
    meta: (entry.meta ?? null) as never,
  });
}

export async function track(name: string, opts: { dedupKey?: string; subject?: string; props?: Record<string, unknown> } = {}, tx?: Tx) {
  const runner = tx ?? db;
  await runner
    .insert(schema.analyticsEvents)
    .values({ name, dedupKey: opts.dedupKey ?? null, subject: opts.subject ?? null, props: (opts.props ?? null) as never })
    .onConflictDoNothing();
}
