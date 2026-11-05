# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Siswa (utama):** campuran calon taruna sekolah kedinasan (lulusan SMA) dan pelamar CPNS (lulusan D3/S1) yang menyiapkan Seleksi Kompetensi Dasar (SKD: TWK, TIU, TKP). Belajar dari ponsel maupun laptop; try out bertimer sering dikerjakan dalam satu duduk panjang.
- **Owner/Pengajar:** mengelola paket, harga, materi, bank soal, event try out, peserta, tiket, dan refund dari dashboard admin.
- **Super Admin (developer):** peran, sistem, job, audit, persetujuan refund.

## Product Purpose
Bimbel online SKD satu merek: siswa membeli paket, membaca materi, ikut kelas live, latihan pendek, dan try out SKD bertimer dengan skor per subtes plus pembahasan. Sukses berarti siswa membeli paket, menyelesaikan try out tanpa kehilangan jawaban, dan memahami hasilnya.

## Positioning
Belum diputuskan oleh owner. Bukti di repositori (hipotesis, bukan keputusan): try out yang bisa dipercaya — timer server, autosave tahan putus koneksi, scoring teruji, skor per subtes dan status ambang yang transparan, dengan peringatan bahwa skor simulasi bukan jaminan kelulusan.

## Operating Context
- Try out: timer server, autosave per jawaban, satu tab yang memegang hak tulis (tab lain baca-saja), lanjut setelah koneksi putus, kumpulkan atau berakhir otomatis saat deadline.
- Profil ujian berversi; fixture SKD CPNS 2024 Umum (historis): TWK 30 soal/ambang 65, TIU 35/80, TKP 45/166.
- Pembayaran Midtrans (lokal: simulator); email transaksional; notifikasi dalam aplikasi.

## Capabilities and Constraints
- Stack yang ada: Next.js 15 App Router, React 19, Tailwind CSS 3, PostgreSQL/Drizzle. Komponen UI dibuat sendiri (kelas `.btn`, `.card`, `.input`, dst. di `src/app/globals.css`).
- Bahasa antarmuka: Bahasa Indonesia.
- Istilah: paket, materi, kelas live, latihan, try out, event, attempt, pembahasan, ambang batas, subtes TWK/TIU/TKP, kuota, masa akses.
- Wajib dipertahankan: penafian bahwa skor simulasi bukan jaminan kelulusan/peringkat resmi; label status verifikasi profil ujian; status simpan jawaban (tersimpan/menunggu koneksi/gagal).

## Brand Commitments
Nama "SKD Nusantara" dan pengajar "Kak Lidia" di kode adalah placeholder; nama, logo, dan profil pengajar belum final.

Preferensi tetap (2026-11-05): owner memilih gaya standar bimbel online yang rapi, bukan dunia visual konseptual. Acuan dan warna diserahkan ke Claude: kerapian Ruangguru dan ketegasan Zenius, warna merek biru.

## Evidence on Hand
Belum ada foto pengajar, testimoni, hasil alumni, logo, maupun nama final. Jangan mengarang testimoni, jumlah alumni, tingkat kelulusan, atau klaim peringkat. Soal dan materi di seed adalah contoh, bukan konten asli.

## Product Principles
1. Kepercayaan di atas hype: angka dan klaim hanya yang bisa dibuktikan.
2. Ujian tidak boleh kehilangan jawaban; status penyimpanan selalu terlihat jelas.
3. Hasil harus bisa dibaca: skor per subtes, ambang, dan pembahasan mudah dipahami.
4. Nyaman di ponsel sama pentingnya dengan di laptop.

## Accessibility & Inclusion
Sesi try out panjang (±100 menit): keterbacaan teks soal, target sentuh yang cukup besar di ponsel, kontras tinggi, dan fokus keyboard yang terlihat.
