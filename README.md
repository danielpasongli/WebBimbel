# Web Bimbel SKD — Kedinasan & CPNS

Implementasi **PRD Web Bimbel SKD v1.0** (P0): satu merek, web responsif, materi & kelas, try out SKD bertimer, pembayaran, dan dashboard tiga role (Super Admin, Owner/Pengajar, Siswa).

Versi ini **langsung bisa dijalankan di komputer lokal** tanpa akun Supabase/Midtrans:
pembayaran memakai *simulator* bawaan yang mengirim notifikasi berformat Midtrans ke webhook aplikasi, dan email transaksional disimpan ke database (dibaca di `/dev/mailbox`).

## Stack

| Lapisan | Pilihan |
|---|---|
| Web/API | Next.js 15 (App Router) + TypeScript, runtime Node.js |
| UI | Tailwind CSS (komponen sendiri, mobile-first, label/fokus aksesibel) |
| Database | PostgreSQL (lokal / Docker / Supabase) |
| Data access & migrasi | **Drizzle ORM** + drizzle-kit (lihat catatan di bawah) |
| Auth | Sesi server (cookie httpOnly, token di-hash), bcrypt, TOTP MFA staf |
| Background job | Tabel `jobs` di PostgreSQL (outbox, `SKIP LOCKED`, retry/backoff) + `npm run worker` |
| Pembayaran | Midtrans Snap (`PAYMENT_MODE=midtrans`) atau simulator lokal |
| Tes | Vitest (scoring murni + integrasi database) |

> **Catatan perbedaan dari PRD:** PRD merekomendasikan Prisma. Proyek ini memakai Drizzle karena tidak membutuhkan *engine binary* terpisah, migrasinya berupa SQL biasa yang mudah ditinjau, dan mendukung `SELECT … FOR UPDATE` yang dipakai mesin ujian. PRD §19 mengizinkan penggantian baseline teknis. Auth juga dibuat sendiri (bukan Supabase Auth) agar bisa jalan lokal; tabel `users`/`sessions` dapat dipetakan ke Supabase Auth nanti.

## Menjalankan di Windows (lokal)

Prasyarat: **Node.js 20+** dan **PostgreSQL 15+** (pilih salah satu cara di bawah).

1. **Siapkan PostgreSQL**
   - *Opsi A — Docker Desktop:* di folder proyek jalankan `docker compose up -d`.
   - *Opsi B — PostgreSQL installer Windows:* buat database bernama `bimbel` (user `postgres`, password sesuai instalasi).
   - *Opsi C — Supabase:* buat proyek, salin *connection string* (Session pooler) ke `DATABASE_URL`.
2. **Konfigurasi**: salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL`.
3. **Instal & siapkan data**
   ```bash
   npm install
   npm run setup        # migrasi + data contoh
   ```
4. **Jalankan** (dua terminal)
   ```bash
   npm run dev          # web → http://localhost:3000
   npm run worker       # worker latar belakang (expiry, scoring ulang, email, rekonsiliasi)
   ```

### Akun demo

| Role | Email | Password |
|---|---|---|
| Super Admin (developer) | admin@bimbel.local | Admin#12345 |
| Owner/Pengajar (kakak) | kakak@bimbel.local | Owner#12345 |
| Siswa dengan paket aktif | siswa@bimbel.local | Siswa#12345 |
| Siswa belum membeli | calon@bimbel.local | Siswa#12345 |

**Ganti/hapus akun demo sebelum produksi.** `npm run db:reset` menghapus seluruh data lokal dan mengisi ulang data contoh.

### Mencoba alur lengkap
1. Daftar akun baru di `/daftar` → buka `/dev/mailbox` → klik tautan verifikasi.
2. Buka **Paket SKD Intensif** → *Beli sekarang* → di halaman simulator klik **Bayar (sukses)** → akses aktif otomatis.
3. **Try out & latihan** → mulai latihan/try out → jawab, refresh, buka di tab kedua (menjadi baca-saja) → kumpulkan → lihat skor & pembahasan.
4. Masuk sebagai Owner/Super Admin → kelola paket/harga, materi, kelas, bank soal (versi + checklist publish), profil ujian, form, event, peserta, refund, tiket, sistem & audit.

## Fitur yang sudah diimplementasikan (P0)

| FR | Isi |
|---|---|
| FR-01 | Daftar/login, verifikasi email, lupa/reset password (token sekali pakai), revoke sesi, consent layanan & marketing terpisah berversi, MFA TOTP staf, penguncian setelah 5 login gagal |
| FR-02 | Matriks izin tunggal untuk menu & server (`src/lib/permissions.ts`), role hanya diubah Super Admin via server dengan alasan + audit, Super Admin aktif terakhir dilindungi |
| FR-03 | Paket dengan harga final (PriceVersion), masa akses, kuota, jadwal, isi, acuan ujian, refund; publish ditolak bila harga belum ditetapkan |
| FR-04 | Order dari harga server + snapshot ketentuan, checkout, webhook ber-signature (SHA512 Midtrans), cek nominal/currency/merchant, event durable + idempoten, status tidak mundur, satu grant per order-line, pembayaran ganda → antrean refund, rekonsiliasi berkala |
| FR-05/06 | Materi teks/PDF/video eksternal per topik, progres idempoten, kontrol akses per objek, kelas live dengan tautan yang hanya dibuka peserta berhak dalam jendela waktu, rekaman, notifikasi perubahan jadwal |
| FR-07 | Bank soal berversi, opsi & bobot, pembahasan, sumber/hak, preview, checklist publish, label `self_checked` / `independently_reviewed`, versi terbit immutable |
| FR-08 | Profil ujian berversi (fixture CPNS 2024 historis, profil 2026 `pending_source_verification`), status Terverifikasi butuh sumber; form divalidasi terhadap komposisi; soal simulasi & latihan dipisah |
| FR-09 | Preflight, kuota, batas mulai, start idempoten, satu attempt kompetitif per event, kapasitas event |
| FR-10 | Timer server (kebal jam perangkat), autosave dengan revision & lease satu tab, takeover eksplisit, resume, status simpan (tersimpan/menunggu koneksi/gagal) |
| FR-11 | Submit/expiry atomik dengan lock baris, satu submission, scoring teruji, hasil per subtes + status ambang simulasi, pembahasan sesuai release policy |
| FR-12 | Latihan pendek yang bisa diulang, pembahasan setelah selesai, filter soal salah, riwayat |
| FR-13 | Tiket bantuan, laporan soal, pembatalan item + regrade seluruh peserta terdampak (ScoreVersion baru, riwayat, notifikasi) |
| FR-14 | Refund: owner mengajukan, Super Admin memutuskan (boleh self-approve dengan catatan + audit), sukses hanya setelah konfirmasi provider, refund penuh mencabut akses |
| FR-15 | Dashboard order/attempt/job, retry job aman, audit log, alarm *paid tanpa akses*, finalisasi tertunda, notifikasi pembayaran dikarantina, health endpoint `/api/health` |
| FR-16 | Notifikasi dalam aplikasi + email transaksional, permintaan akses/koreksi/penghapusan data |

Belum dibuat (P1/P2 sesuai PRD): WhatsApp otomatis, ranking publik, portal wali, kupon, import massal soal, upload berkas ke storage (materi PDF/video saat ini berupa tautan https).

## Pengujian

```bash
npm test
```
Membutuhkan database uji terpisah (default `postgresql://postgres:postgres@localhost:5432/bimbel_test`, ubah dengan `TEST_DATABASE_URL`). **Isi database uji dihapus setiap kali tes dijalankan.**

Tes yang tersedia: fixture scoring AC-15/AC-16/AC-19, start bersamaan & kuota (AC-11), payload tanpa kunci (AC-17), lease/revision/retry (AC-13), deadline & submit bersaing expiry (AC-14), regrade, webhook palsu/nominal salah/berulang/pembayaran ganda (AC-04–07), aturan persetujuan refund (AC-20).

Masih perlu dilakukan sebelum pilot (lihat PRD §17): load test 50 pengguna (k6), uji browser/perangkat & aksesibilitas, uji backup/restore, pengujian keamanan.

## Deploy (Railway + Supabase)

1. Buat proyek Supabase → salin connection string ke `DATABASE_URL`.
2. Railway: dua service dari repo yang sama
   - **web**: build `npm run build`, start `npm run start`
   - **worker**: start `npm run worker`
3. Jalankan migrasi sekali per rilis: `npm run db:migrate` (jangan dari semua instance bersamaan). Seed data contoh **tidak** untuk produksi.
4. Variabel produksi: `APP_URL`, `PAYMENT_MODE=midtrans`, `MIDTRANS_SERVER_KEY`, `MIDTRANS_IS_PRODUCTION`, `REQUIRE_STAFF_MFA=true`, `EMAIL_MODE` (ganti `sendEmail` di `src/lib/notify.ts` dengan penyedia email/SMTP).
5. Atur *Payment Notification URL* di dashboard Midtrans ke `https://domain-anda/api/payments/webhook`.

## Struktur

```
src/
  app/(public)      halaman publik (beranda, paket, kebijakan)
  app/(auth)        daftar, masuk, verifikasi, reset, MFA
  app/app           area siswa (materi, kelas, try out, ruang ujian, hasil, pesanan, bantuan)
  app/admin         dashboard owner & Super Admin
  app/api           API ujian (start/answers/lease/submit), webhook pembayaran, health
  db/schema.ts      model data (PRD §12)
  lib/exam.ts       mesin ujian (start, autosave, lease, finalisasi, scoring, regrade)
  lib/scoring.ts    scoring murni + fixture CPNS 2024
  lib/payments.ts   checkout, webhook, entitlement, refund, rekonsiliasi
worker/index.ts     worker latar belakang
drizzle/            migrasi SQL
scripts/            migrate, seed (data contoh), reset
tests/              Vitest
```

## Hal yang wajib diputuskan owner sebelum menjual (PRD §19)
Harga, masa akses, kuota & jumlah kelas (seed memakai contoh Rp149.000/90 hari/3 kuota), kebijakan refund & kompensasi, merek/domain, verifikasi aturan tahun target, isi halaman privasi/syarat, serta penggantian **seluruh soal & materi contoh** dengan konten asli milik bimbel.
