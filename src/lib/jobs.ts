import { sql } from "drizzle-orm";
import { db, schema, type Tx } from "@/db";

/**
 * Antrean pekerjaan durable di PostgreSQL (pola outbox, PRD §10).
 * Job dimasukkan dalam transaksi yang sama dengan perubahan bisnis; worker memindai dan
 * mengeksekusi dengan retry. Setiap handler wajib idempoten.
 */
export async function enqueue(type: string, payload: Record<string, unknown>, dedupKey: string, tx?: Tx, runAt?: Date) {
  await (tx ?? db)
    .insert(schema.jobs)
    .values({ type, payload, dedupKey, runAt: runAt ?? new Date() })
    .onConflictDoNothing({ target: schema.jobs.dedupKey });
}

export type JobRow = typeof schema.jobs.$inferSelect;
export type JobHandler = (payload: Record<string, unknown>, job: JobRow) => Promise<void>;

/** Klaim job yang jatuh tempo memakai SKIP LOCKED sehingga aman untuk lebih dari satu worker. */
export async function claimJobs(limit = 10): Promise<JobRow[]> {
  const res = await db.execute(sql`
    UPDATE jobs SET status = 'running', attempts = attempts + 1, updated_at = now()
    WHERE id IN (
      SELECT id FROM jobs
      WHERE (status = 'pending' AND run_at <= now())
         OR (status = 'running' AND updated_at < now() - interval '5 minutes')
      ORDER BY run_at
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id, type, payload, dedup_key, status, attempts, max_attempts, run_at, last_error, created_at, updated_at`);
  return (res.rows as Record<string, unknown>[]).map((r) => ({
    id: r.id as string,
    type: r.type as string,
    payload: r.payload as Record<string, unknown>,
    dedupKey: r.dedup_key as string,
    status: r.status as string,
    attempts: Number(r.attempts),
    maxAttempts: Number(r.max_attempts),
    runAt: new Date(r.run_at as string),
    lastError: (r.last_error as string) ?? null,
    createdAt: new Date(r.created_at as string),
    updatedAt: new Date(r.updated_at as string),
  }));
}

export async function runJob(job: JobRow, handlers: Record<string, JobHandler>) {
  const handler = handlers[job.type];
  try {
    if (!handler) throw new Error(`Handler untuk job ${job.type} tidak ditemukan`);
    await handler(job.payload, job);
    await db.execute(sql`UPDATE jobs SET status = 'done', last_error = NULL, updated_at = now() WHERE id = ${job.id}`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const failed = job.attempts >= job.maxAttempts;
    const backoffSec = Math.min(300, 2 ** job.attempts * 5);
    await db.execute(sql`
      UPDATE jobs SET status = ${failed ? "failed" : "pending"}, last_error = ${msg.slice(0, 500)},
        run_at = now() + (${backoffSec} || ' seconds')::interval, updated_at = now()
      WHERE id = ${job.id}`);
  }
}
