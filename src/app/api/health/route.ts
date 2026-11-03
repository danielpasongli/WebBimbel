import { sql } from "drizzle-orm";
import { db } from "@/db";
import { json } from "@/lib/api";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    const r = await db.execute(sql`select count(*)::int as c from jobs where status = 'pending' and run_at < now() - interval '2 minutes'`);
    return json({ ok: true, db: "up", staleJobs: (r.rows[0] as { c: number }).c, time: new Date().toISOString() });
  } catch {
    return json({ ok: false, db: "down" }, 503);
  }
}
