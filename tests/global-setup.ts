/** Menyiapkan database uji terpisah (TEST_DATABASE_URL) lalu migrasi + seed. Database uji DIHAPUS isinya. */
import { Pool } from "pg";
import { execSync } from "node:child_process";

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/bimbel_test";
  if (!/test/.test(url)) throw new Error("TEST_DATABASE_URL harus mengarah ke database uji (nama mengandung 'test')");
  const pool = new Pool({ connectionString: url });
  try {
    await pool.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;");
  } catch (e) {
    console.warn("Database uji tidak tersedia — tes integrasi akan gagal.", e);
  } finally {
    await pool.end();
  }
  execSync("npx tsx scripts/migrate.ts && npx tsx scripts/seed.ts", { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } });
}
