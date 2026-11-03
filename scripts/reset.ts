/** Hapus seluruh data & skema lalu jalankan migrasi + seed ulang. HANYA untuk lokal/development. */
import "dotenv/config";
import { Pool } from "pg";
import { execSync } from "node:child_process";

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Reset dilarang di produksi");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;");
  await pool.end();
  execSync("npx tsx scripts/migrate.ts && npx tsx scripts/seed.ts", { stdio: "inherit" });
}
main().catch((e) => { console.error(e); process.exit(1); });
