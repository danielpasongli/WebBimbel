/**
 * Worker latar belakang (PRD §10): expiry attempt, scoring/regrade, notifikasi, rekonsiliasi.
 * Jalankan terpisah dari web:  npm run worker
 * Ujian tetap aman bila worker terlambat — API menolak jawaban setelah deadline dan
 * attempt yang lewat deadline difinalisasi saat diakses.
 */
import "dotenv/config";
import { claimJobs, enqueue, runJob } from "@/lib/jobs";
import { handlers } from "@/lib/job-handlers";
import { expireDueAttempts } from "@/lib/exam";
import { pool } from "@/db";

let stopping = false;
let lastReconcile = 0;

async function tick() {
  const expired = await expireDueAttempts();
  if (expired) console.log(`[worker] ${expired} attempt difinalisasi karena deadline`);

  // Rekonsiliasi pembayaran tiap 5 menit (dedup per jendela waktu).
  if (Date.now() - lastReconcile > 5 * 60_000) {
    lastReconcile = Date.now();
    const slot = Math.floor(Date.now() / 300_000);
    await enqueue("reconcile_payments", {}, `reconcile:${slot}`);
  }

  const jobs = await claimJobs(20);
  for (const job of jobs) {
    await runJob(job, handlers);
    console.log(`[worker] job ${job.type} (${job.id}) selesai dijalankan, percobaan ke-${job.attempts}`);
  }
}

async function main() {
  console.log("[worker] berjalan. Tekan Ctrl+C untuk berhenti.");
  while (!stopping) {
    try {
      await tick();
    } catch (e) {
      console.error("[worker] error:", e);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  await pool.end();
}

process.on("SIGINT", () => (stopping = true));
process.on("SIGTERM", () => (stopping = true));
main();
