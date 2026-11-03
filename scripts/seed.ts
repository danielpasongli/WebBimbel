/**
 * Data awal untuk mencoba aplikasi secara lokal.
 * Semua soal & materi adalah CONTOH internal — owner wajib mengganti/memeriksa sebelum dijual.
 * Harga paket hanya contoh; PRD Q4 mewajibkan owner menetapkan harga, durasi dan kuota.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool, schema } from "../src/db";
import { CPNS_2024_SUBTESTS, CPNS_2024_THRESHOLD } from "../src/lib/scoring";
import { sha256 } from "../src/lib/utils";
import { TWK, TIU, TKP, LESSONS, type SeedQuestion } from "./seed-data";

const DAY = 86400_000;

async function main() {
  const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, "admin@bimbel.local"));
  if (existing) {
    console.log("Seed sudah pernah dijalankan. Gunakan `npm run db:reset` untuk mengulang dari awal.");
    return;
  }
  const now = new Date();
  const pw = (p: string) => bcrypt.hash(p, 11);

  // ---- Akun (3 role) ----
  const [admin] = await db.insert(schema.users).values({ email: "admin@bimbel.local", name: "Developer (Super Admin)", passwordHash: await pw("Admin#12345"), role: "SUPERADMIN", emailVerifiedAt: now }).returning();
  const [owner] = await db.insert(schema.users).values({ email: "kakak@bimbel.local", name: "Kak Rina (Owner/Pengajar)", passwordHash: await pw("Owner#12345"), role: "OWNER", emailVerifiedAt: now }).returning();
  const [siswa] = await db.insert(schema.users).values({ email: "siswa@bimbel.local", name: "Budi Santoso", passwordHash: await pw("Siswa#12345"), role: "STUDENT", emailVerifiedAt: now, track: "CPNS" }).returning();
  const [calon] = await db.insert(schema.users).values({ email: "calon@bimbel.local", name: "Sari Wulandari", passwordHash: await pw("Siswa#12345"), role: "STUDENT", emailVerifiedAt: now, track: "CPNS" }).returning();
  for (const u of [siswa, calon]) {
    await db.insert(schema.consents).values([
      { userId: u.id, purpose: "terms", version: "2026-10", granted: true },
      { userId: u.id, purpose: "privacy", version: "2026-10", granted: true },
      { userId: u.id, purpose: "marketing", version: "2026-10", granted: false },
    ]);
  }

  // ---- Profil ujian ----
  const [cpns2024] = await db.insert(schema.examProfiles).values({
    code: "CPNS-UMUM-2024", version: 1, name: "SKD CPNS 2024 — Formasi Umum (historis)", track: "CPNS", year: 2024, category: "Umum",
    status: "HISTORICAL",
    source: "PPSS BKN 2024 (https://www.bkn.go.id/wp-content/uploads/2025/06/LKj_PPSS_2024.pdf) & Pengumuman Seleksi CPNS BKN TA 2024; ditelusuri 28 Okt 2026",
    subtests: CPNS_2024_SUBTESTS, durationMinutes: 100, thresholds: CPNS_2024_THRESHOLD,
    verifiedBy: owner.name, verifiedAt: now, locked: true,
  }).returning();
  await db.insert(schema.examProfiles).values({
    code: "KEDINASAN-2026", version: 1, name: "SKD Sekolah Kedinasan 2026 (menunggu verifikasi sumber)", track: "Kedinasan", year: 2026, category: "Umum",
    status: "PENDING_SOURCE_VERIFICATION",
    source: "KepmenPANRB 406/2026 — metadata terverifikasi, angka lampiran belum terbaca",
    subtests: CPNS_2024_SUBTESTS, durationMinutes: 100, thresholds: CPNS_2024_THRESHOLD,
  });

  // ---- Bank soal ----
  async function insertQuestion(q: SeedQuestion) {
    const [qq] = await db.insert(schema.questions).values({ subtest: q.subtest, topic: q.topic }).returning();
    const hash = sha256(JSON.stringify([q.stem, q.options, q.explanation]));
    const [qv] = await db.insert(schema.questionVersions).values({
      questionId: qq.id, version: 1, stem: q.stem, explanation: q.explanation,
      source: "Contoh internal (seed) — ganti dengan soal asli milik bimbel", rights: "Milik bimbel (contoh)",
      status: "PUBLISHED", reviewType: "SELF_CHECKED",
      checklist: { kunci: true, pembahasan: true, sumber: true, bahasa: true, preview: true },
      hash, createdById: owner.id, reviewedById: owner.id, publishedAt: now,
    }).returning();
    await db.insert(schema.questionOptions).values(q.options.map((o, i) => ({ questionVersionId: qv.id, position: i + 1, text: o.text, weight: o.weight })));
    return { qvId: qv.id, subtest: q.subtest };
  }
  // Soal simulasi dan latihan dipisah agar soal event tidak bocor lewat latihan (PRD §4).
  const simQs = [...TWK.slice(0, 30), ...TIU.slice(0, 35), ...TKP.slice(0, 45)];
  const practiceQs = [...TWK.slice(30), ...TIU.slice(35), ...TKP.slice(45)];
  const sim = [];
  for (const q of simQs) sim.push(await insertQuestion(q));
  const prac = [];
  for (const q of practiceQs) prac.push(await insertQuestion(q));

  async function makeForm(name: string, kind: string, items: { qvId: string; subtest: string }[]) {
    const [f] = await db.insert(schema.examForms).values({ profileId: cpns2024.id, name, kind, status: "PUBLISHED", hash: sha256(items.map((i) => i.qvId).join(",")) }).returning();
    await db.insert(schema.formItems).values(items.map((it, i) => ({ formId: f.id, questionVersionId: it.qvId, position: i + 1, subtest: it.subtest })));
    return f;
  }
  const simForm = await makeForm("Simulasi SKD #1 (110 soal)", "simulation", sim);
  const pracForm = await makeForm("Latihan Pendek Campuran (22 soal)", "practice", prac);
  const freeForm = await makeForm("Latihan Gratis (9 soal)", "practice", [...prac.filter((p) => p.subtest === "TWK").slice(0, 3), ...prac.filter((p) => p.subtest === "TIU").slice(0, 3), ...prac.filter((p) => p.subtest === "TKP").slice(0, 3)]);

  // ---- Produk ----
  const [paid] = await db.insert(schema.products).values({
    slug: "paket-skd-intensif", name: "Paket SKD Intensif", tagline: "Belajar terarah + try out bertimer dengan pembahasan",
    description: "Paket sekali bayar untuk persiapan SKD CPNS: materi inti TWK, TIU dan TKP, kelas live bersama pengajar, latihan pendek, serta try out simulasi bertimer dengan skor per subtes dan pembahasan.",
    track: "CPNS",
    features: "6 materi inti TWK/TIU/TKP\n2 kelas live + rekaman\n3 kuota try out simulasi kompetitif\nLatihan pendek tanpa batas dengan pembahasan\nSkor per subtes & status ambang simulasi\nRiwayat hasil dan bantuan tiket",
    durationDays: 90, examQuota: 3, classCount: 2,
    refundPolicy: "Refund penuh dapat diajukan dalam 3×24 jam setelah pembayaran selama belum memulai try out. Pembayaran ganda dikembalikan penuh. Event yang dibatalkan penyelenggara diberi pilihan jadwal pengganti atau refund.",
    examReference: "Simulasi mengacu fixture historis SKD CPNS 2024 formasi umum (bukan otomatis aturan 2026).",
    status: "PUBLISHED",
  }).returning();
  await db.insert(schema.priceVersions).values({ productId: paid.id, amount: 149000 });

  const [free] = await db.insert(schema.products).values({
    slug: "kelas-gratis", name: "Kelas Gratis Contoh", tagline: "Coba materi & latihan singkat tanpa bayar",
    description: "Akses contoh untuk melihat cara belajar di platform: satu materi pengantar dan latihan singkat 9 soal dengan pembahasan.",
    track: "CPNS", features: "1 materi pengantar\nLatihan singkat 9 soal + pembahasan", durationDays: 3650, examQuota: 0, classCount: 0,
    refundPolicy: "Gratis — tidak ada pembayaran.", examReference: "Latihan contoh, tidak mewakili simulasi penuh.", isFree: true, status: "PUBLISHED",
  }).returning();

  // ---- Materi ----
  await db.insert(schema.lessons).values(
    LESSONS.map((l, i) => ({ productId: paid.id, topic: l.topic, title: l.title, kind: "text", body: l.body, position: i + 1, isPreview: i === 0, status: "PUBLISHED" as const })),
  );
  await db.insert(schema.lessons).values({
    productId: free.id, topic: "Pengantar", title: "Mengenal SKD: TWK, TIU dan TKP", kind: "text", position: 1, status: "PUBLISHED",
    body: "Seleksi Kompetensi Dasar (SKD) terdiri atas tiga subtes.\n\n- TWK (Tes Wawasan Kebangsaan): Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, integritas, bela negara dan bahasa negara.\n- TIU (Tes Intelegensia Umum): kemampuan verbal, numerik dan figural/logika.\n- TKP (Tes Karakteristik Pribadi): pelayanan publik, jejaring kerja, sosial budaya, teknologi informasi, profesionalisme dan anti-radikalisme.\n\nPada fixture historis CPNS 2024 formasi umum: TWK 30 soal, TIU 35 soal, TKP 45 soal dengan waktu 100 menit. Jawaban benar TWK/TIU bernilai 5; TKP memakai bobot 1–5. Aturan tahun target dapat berbeda — selalu periksa pengumuman resmi.\n\nGunakan latihan singkat di kelas gratis ini untuk mencoba ruang ujian dan membaca pembahasan.",
  });

  // ---- Kelas live ----
  await db.insert(schema.liveSessions).values([
    { productId: paid.id, title: "Bedah TWK: Pancasila & UUD 1945", teacher: owner.name, startsAt: new Date(now.getTime() + 3 * DAY), endsAt: new Date(now.getTime() + 3 * DAY + 90 * 60_000), meetingUrl: "https://meet.google.com/contoh-tautan-kelas" },
    { productId: paid.id, title: "Strategi TIU: Deret & Aritmetika Cepat", teacher: owner.name, startsAt: new Date(now.getTime() + 7 * DAY), endsAt: new Date(now.getTime() + 7 * DAY + 90 * 60_000), meetingUrl: "https://meet.google.com/contoh-tautan-kelas-2" },
  ]);

  // ---- Event ----
  const opens = new Date(now.getTime() - DAY);
  const latest = new Date(now.getTime() + 30 * DAY);
  const close = new Date(latest.getTime() + 100 * 60_000);
  await db.insert(schema.examEvents).values([
    { title: "Try Out Simulasi SKD #1", formId: simForm.id, productId: paid.id, mode: "competitive", durationMinutes: 100, opensAt: opens, latestStartAt: latest, hardCloseAt: close, releaseAt: close, capacity: 25 },
    { title: "Latihan Pendek Campuran", formId: pracForm.id, productId: paid.id, mode: "practice", durationMinutes: 20, opensAt: opens, latestStartAt: new Date(now.getTime() + 365 * DAY), hardCloseAt: new Date(now.getTime() + 366 * DAY), releaseAt: opens, capacity: 1000 },
    { title: "Latihan Gratis 9 Soal", formId: freeForm.id, productId: free.id, mode: "practice", durationMinutes: 10, opensAt: opens, latestStartAt: new Date(now.getTime() + 365 * DAY), hardCloseAt: new Date(now.getTime() + 366 * DAY), releaseAt: opens, capacity: 1000 },
  ]);

  // ---- Akses contoh untuk akun siswa ----
  await db.insert(schema.entitlements).values({ userId: siswa.id, productId: paid.id, status: "ACTIVE", source: "manual", reason: "Akun demo (seed)", endsAt: new Date(now.getTime() + 90 * DAY), examQuota: 3 });
  await db.insert(schema.auditLogs).values({ actorId: admin.id, action: "entitlement.manual_grant", objectType: "user", objectId: siswa.id, reason: "Akun demo (seed)" });

  console.log("✔ Seed selesai.\n");
  console.log("  Super Admin : admin@bimbel.local / Admin#12345");
  console.log("  Owner       : kakak@bimbel.local / Owner#12345");
  console.log("  Siswa aktif : siswa@bimbel.local / Siswa#12345");
  console.log("  Calon siswa : calon@bimbel.local / Siswa#12345 (belum membeli paket)");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => pool.end());
