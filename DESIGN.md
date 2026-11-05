---
name: SKD Nusantara
description: Bimbel online SKD CPNS & kedinasan yang rapi dan terpercaya; putih bersih, biru merek, kartu bersudut lembut.
colors:
  brand-50: "#eff5ff"
  brand-100: "#dbe8fe"
  brand-200: "#bfd6fe"
  brand-500: "#3b74f6"
  brand-600: "#2557eb"
  brand-700: "#1d44d8"
  brand-800: "#1e39af"
  brand-900: "#1e358a"
  brand-950: "#172254"
  white: "#ffffff"
  slate-50: "#f8fafc"
  slate-100: "#f1f5f9"
  slate-200: "#e2e8f0"
  slate-300: "#cbd5e1"
  slate-400: "#94a3b8"
  slate-500: "#64748b"
  slate-600: "#475569"
  slate-700: "#334155"
  slate-900: "#0f172a"
  slate-950: "#020617"
  tinta: "#dc2626"
  sukses-bg: "#ecfdf5"
  sukses-text: "#047857"
  ragu-bg: "#fef3c7"
  ragu-border: "#fcd34d"
  ragu-text: "#78350f"
  galat-bg: "#fef2f2"
  galat-text: "#b91c1c"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  lede:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.78
  body-soal:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.88
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: "'tnum'"
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
  bubble-label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1
rounded:
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "24px"
  full: "9999px"
spacing:
  btn-sm: "6px 12px"
  btn: "10px 16px"
  btn-lg: "12px 24px"
  input: "10px 14px"
  card: "20px"
  card-plan: "24px"
  halaman: "16px"
components:
  button-primary:
    backgroundColor: "{colors.brand-600}"
    textColor: "{colors.white}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.brand-700}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "#1e293b"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.slate-50}"
  button-ghost:
    textColor: "{colors.slate-700}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-ghost-hover:
    backgroundColor: "{colors.slate-100}"
  button-danger:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.white}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-sm:
    rounded: "{rounded.lg}"
    padding: "6px 12px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.slate-900}"
    rounded: "{rounded.xl}"
    padding: "10px 14px"
  card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  card-header:
    backgroundColor: "{colors.brand-600}"
    textColor: "{colors.white}"
  badge-gray:
    backgroundColor: "{colors.slate-100}"
    textColor: "{colors.slate-700}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-blue:
    backgroundColor: "{colors.brand-50}"
    textColor: "{colors.brand-700}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-green:
    backgroundColor: "{colors.sukses-bg}"
    textColor: "{colors.sukses-text}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-red:
    backgroundColor: "{colors.galat-bg}"
    textColor: "{colors.galat-text}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  bubble:
    backgroundColor: "{colors.white}"
    textColor: "{colors.slate-600}"
    typography: "{typography.bubble-label}"
    rounded: "{rounded.full}"
    size: "24px"
  bubble-selected:
    backgroundColor: "{colors.brand-600}"
    textColor: "{colors.white}"
    typography: "{typography.bubble-label}"
    rounded: "{rounded.full}"
    size: "24px"
  nav-link:
    textColor: "{colors.slate-600}"
    rounded: "{rounded.xl}"
    padding: "10px 12px"
  nav-link-active:
    backgroundColor: "{colors.brand-50}"
    textColor: "{colors.brand-700}"
    rounded: "{rounded.xl}"
    padding: "10px 12px"
  cta-band:
    backgroundColor: "{colors.brand-600}"
    textColor: "{colors.white}"
    rounded: "{rounded.3xl}"
    padding: "40px 48px"
---

# Design System: SKD Nusantara

## Overview

**Creative North Star: "Standar Kategori yang Rapi"**

Dunia visual ini sengaja tidak memakai metafora. Ia mengikuti standar kategori bimbel online (sekerapian Ruangguru dan Zenius, dalam versi sendiri): latar putih dan abu sangat muda, satu biru merek untuk aksi dan status aktif, kartu putih bersudut lembut dengan bayangan halus, dan satu keluarga huruf untuk semua teks. Kejelasan dan konsistensi adalah identitasnya; kepercayaan datang dari angka yang terbaca, status yang jelas, dan tata letak yang tidak mengejutkan.

Kepadatannya sedang: kartu berpadding 20–24px, jarak antar-seksi lega di halaman publik, lebih rapat di area siswa dan admin. Warna status berupa latar pastel dengan teks gelap senada, tidak pernah blok jenuh kecuali aksi utama, timer, dan galat kritis.

Nama token Tailwind `tinta` dan `stabilo` serta kelas `.kop`, `.pen-ring`, `.pen-red`, `.bubble-filled` dipertahankan hanya agar kelas lama tetap jalan; maknanya kini: `tinta` = merah galat/di bawah ambang, `stabilo` = kuning sorotan/ragu, `.kop` = kepala kartu biru merek, `.pen-ring`/`.bubble-filled` = bubble terpilih biru penuh, `.pen-red` = teks merah tebal. Keluarga `font-serif` dan `font-hand` dipetakan ke Plus Jakarta Sans, sehingga semua teks memakai satu huruf.

**Key Characteristics:**
- Latar `slate-50`, kartu putih `rounded-2xl` dengan border `slate-200` dan bayangan halus.
- Biru merek `brand-600` (#2557eb) untuk tombol utama, tautan, status aktif, bubble terpilih, dan bar skor.
- Plus Jakarta Sans 400–800 untuk semua teks; judul 800 dengan tracking -0.02em.
- Status sebagai pil pastel (latar -50, teks -700).
- Sudut 12px untuk kontrol, 16px untuk kartu, 24px untuk pita CTA; pil penuh untuk badge dan bubble.
- Satu animasi isi bar saat muat; selebihnya transisi warna 150ms.

## Colors

Netral slate dingin di atas putih, satu biru merek yang membawa semua aksi, dan warna status pastel yang hanya muncul ketika ada status.

### Primary
- **Biru Merek** (brand-600): tombol utama, kotak logo, bubble terpilih, bar skor, penanda langkah, pita CTA penutup, ring kartu paket saat hover/fokus, tombol filter aktif. Hover ke brand-700. Brand-700 juga warna tautan teks dan teks status aktif; brand-50 latar tautan navigasi aktif, badge biru, dan ujung gradasi hero; brand-100 untuk seleksi teks, halo fokus input, dan garis penghubung langkah; brand-500 untuk cincin fokus global dan border input saat fokus.

### Secondary
- **Merah Galat** (tinta, #dc2626): tombol bahaya, timer saat sisa kurang dari 5 menit, penanda "belum tersimpan" (garis putus), pesan galat, badge hitungan notifikasi. Latar pastel galat untuk badge dan alert merah serta status "tidak memenuhi ambang".

### Tertiary
- **Kuning Ragu** (ragu-bg, ragu-border, ragu-text): hanya untuk sorotan dan "ragu": nomor soal yang ditandai ragu, status menunggu koneksi, badge dan alert kuning. Token Tailwind `stabilo` (#fcd34d) bernilai sama dengan ragu-border.
- **Hijau Sukses** (sukses-bg, sukses-text): status sukses sebagai pil pastel: tersimpan, memenuhi ambang, lunas, terbit, tanda "kunci" di pembahasan.

### Neutral
- **Putih** (white): kartu, input, tombol sekunder, header situs (90% dengan blur), sidebar aplikasi, footer.
- **Slate 50** (slate-50): latar halaman, kepala tabel, keterangan di kartu contoh.
- **Slate 100 / 200 / 300** : latar pil abu dan alas bar skor / border kartu dan pemisah / border input dan tombol sekunder.
- **Slate 400 / 500 / 600 / 700**: placeholder dan angka sekunder / teks bantu / teks isi sekunder dan tautan navigasi diam / teks isi.
- **Slate 900 / 950**: teks utama, timer ujian normal, garis penanda ambang di kartu contoh / judul hero.

### Named Rules
**The One Blue Rule.** Biru merek adalah satu-satunya warna aksi. Tombol utama, tautan, dan status aktif selalu biru; warna lain tidak pernah mengisi tombol kecuali merah untuk aksi berbahaya.

**The Pastel Status Rule.** Status selalu pil atau kotak pastel (latar -50, teks -700/-800). Blok merah penuh hanya untuk timer kritis dan tombol bahaya.

## Typography

**Font:** Plus Jakarta Sans (400, 500, 600, 700, 800), dengan ui-sans-serif, system-ui

**Character:** Satu keluarga huruf buatan Indonesia, tegas pada 800 untuk judul dan ramah pada 400 untuk isi. Hierarki dibangun dari ukuran dan ketebalan, bukan dari pasangan huruf.

### Hierarchy
- **Display** (800, 2.25rem → 3rem di sm → 3.5rem di md, line-height 1.08, -0.02em): judul hero beranda, maksimal 15ch. Akhir judul boleh diwarnai brand-600.
- **Headline** (800, 1.875rem, -0.02em): judul seksi dan judul halaman (PageHeader 1.5rem → 1.875rem di sm). Semua h1–h3 ekstra tebal dengan `text-wrap: balance`.
- **Title** (800, 1.25rem; 1.125rem untuk judul langkah): judul kartu paket dan langkah.
- **Lede** (400, 1.125rem, leading 2rem, maks 50ch): paragraf pembuka hero.
- **Body soal** (400, 1.0625rem, leading 2rem, maks 68ch): materi, batang soal, pembahasan.
- **Body** (400, 0.875rem): formulir, tabel, navigasi, deskripsi. Angka tabular di seluruh body.
- **Label** (600, 0.75rem): kepala tabel, badge, petunjuk.
- **Label bubble** (700, 12px): huruf opsi di dalam bubble 24px.
- **Angka besar** (800, 1.875–3rem, tabular): harga paket, total skor, statistik.

### Named Rules
**The One Family Rule.** Semua teks memakai Plus Jakarta Sans. Kelas `font-serif` dan `font-hand` tetap ada di kode tetapi dipetakan ke huruf yang sama; jangan memperkenalkan huruf kedua.

## Layout

Wadah publik maksimal 72rem (max-w-6xl) dengan padding samping 16px; hasil maksimal 56rem. Hero beranda: grid dua kolom (1.1fr / 1fr) di lg, teks dan dua tombol di kiri, kartu contoh hasil di kanan, di atas gradasi putih ke brand-50 60% dan dipisah border bawah slate-200; padding vertikal 56px → 80px di md. Di bawah judul ada tiga fakta mekanisme berikon (grid 3 kolom di sm). Alur belajar adalah stepper empat langkah: horizontal dengan garis penghubung brand-100 di md, vertikal di seluler. Paket tersusun grid dua kolom di md, jarak 24px. Seksi publik berjarak 40–64px.

Area aplikasi memakai sidebar putih 256px yang lengket di lg dengan border kanan slate-200; di bawah lg sidebar menjadi bilah atas dengan navigasi bergulir horizontal. Konten utama berpadding 16/24/40px menurut breakpoint. Ruang ujian memakai grid soal + panel nomor 300px.

## Elevation & Depth

Sistem ini rata dengan bayangan halus: kartu putih terangkat sedikit dari latar slate-50 lewat bayangan lembut berwarna slate-900 transparan, ditambah border 1px. Tombol utama membawa bayangan biru tipis. Header situs memakai putih 90% dengan blur sedang agar konten di bawahnya tidak bertabrakan.

### Shadow Vocabulary
- **Kartu** (`box-shadow: 0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -16px rgb(15 23 42 / 0.18)`): semua kartu, termasuk kartu contoh hasil dan kartu paket.
- **Tombol utama** (`box-shadow: 0 1px 2px rgb(37 87 235 / 0.25), 0 6px 16px -8px rgb(37 87 235 / 0.55)`): bayangan biru tipis di bawah tombol brand-600.
- **Ubin ikon** (`shadow-sm` + ring 1px slate-200): kotak ikon fakta di hero.
- **Hover kartu statistik** (`shadow-md`): kartu statistik yang dapat diklik.

### Named Rules
**The Soft Lift Rule.** Bayangan selalu lembut, berwarna slate atau biru transparan, dan jatuh ke bawah. Tidak ada bayangan offset keras atau bayangan hitam pekat.

## Shapes

Sudut lembut dan konsisten menurut ukuran wadah: 8px untuk tombol kecil dan tautan header, 12px untuk tombol, input, alert, tautan sidebar, ubin ikon, dan kotak logo, 16px untuk kartu dan wadah kosong, 24px untuk pita CTA penutup. Bentuk pil penuh untuk badge, bubble opsi, nomor soal, penanda langkah, bar skor, dan tombol ikon notifikasi. Border 1px (slate-200 untuk kartu, slate-300 untuk kontrol); wadah kosong memakai border putus. Ikon adalah SVG garis seragam (stroke 1.8–2, ujung bulat), 18–24px; centang fitur paket berada di lingkaran brand transparan 12%.

## Components

### Buttons
Rapi, padat, dan jelas mana aksi utamanya.
- **Shape:** 12px, tebal 700, 0.875rem, gap 8px untuk ikon.
- **Primary:** brand-600 teks putih, 10px 16px, bayangan tombol utama. Di hero 12px 24px, 1rem.
- **Hover / Focus:** transisi warna 150ms ke brand-700; fokus global berupa cincin brand-500 2px dengan offset 2px putih. Disabled: opasitas 50%.
- **Secondary:** putih dengan border slate-300, teks slate-800; hover border slate-400 dan latar slate-50.
- **Ghost:** teks slate-700 tanpa wadah; hover slate-100.
- **Danger:** merah galat; hover red-700.
- **Small:** 8px, 6px 12px, 0.75rem.
- **Tombol putih di pita biru:** latar putih teks brand-700, hover brand-50.

### Chips (badge status)
- **Style:** pil penuh, 2px 10px, 0.75rem semibold, tanpa border. Abu (slate-100/700), biru (brand-50/700), hijau (emerald-50/700), kuning (amber-50/800), merah (red-50/700).
- **State:** mewakili status data, tidak dapat diklik. Badge "Lengkap" menandai paket berbayar.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** putih.
- **Shadow Strategy:** bayangan Kartu (lihat Elevation & Depth).
- **Border:** 1px slate-200.
- **Internal Padding:** 20px; kartu paket dan kartu contoh hasil 24px (28px di sm).
- **Kepala kartu** (`.kop`): pita brand-600 teks putih tebal bila kartu butuh kepala berwarna.

### Inputs / Fields
- **Style:** putih, border slate-300, 12px, 10px 14px, 0.875rem; placeholder slate-400. Label 0.875rem semibold slate-800 di atas (jarak 6px), petunjuk 0.75rem slate-500 di bawah.
- **Focus:** border brand-500 dan halo 4px brand-100.

### Alerts
Kotak 12px dengan border 1px dan latar pastel senada: biru (brand-200/50/900), hijau (emerald-200/50/900), kuning (amber-200/50/900), merah (red-200/50/800). Judul semibold.

### Navigation
- **Header publik:** lengket, putih 90% blur, border bawah slate-200, tinggi 64px. Logo = kotak ikon buku brand-600 36px sudut 12px + nama 1.125rem 800. Tautan berupa pil 8px, 8px 12px, semibold; aktif = latar brand-50 teks brand-700, diam = slate-600 dengan hover slate-100. Di seluler tautan pindah ke baris kedua yang bergulir.
- **Sidebar aplikasi:** tautan 12px, 10px 12px, semibold, aktif = brand-50/brand-700.
- **Tautan kembali:** brand-700 semibold dengan panah mask SVG.

### Bubble opsi dan nomor soal
Bubble 24px pil penuh, border slate-300, latar putih, label 12px tebal slate-600. Terpilih = biru merek penuh, teks putih. Panel nomor soal memakai bubble 44px di seluler (36px di lg) untuk target sentuh: dijawab = biru, ragu = kuning pastel bergaris amber-300, belum tersimpan = garis luar putus merah, soal aktif = cincin fokus.

### Kartu contoh hasil (signature)
Kartu 24px di hero: judul, label "contoh, data sintetis", pil hijau "Memenuhi ambang", total skor 3rem 800, lalu bar subtes. Bar: alas slate-100 pil 10px, isi brand-600, garis ambang tegak 2px slate-900. Isi bar tumbuh dari kiri saat muat (`bar-fill`). Penafian skor simulasi dalam kotak slate-50 12px di bawahnya. Di halaman hasil, bar yang sama berganti merah bila skor di bawah ambang.

### Stepper alur belajar
Empat penanda langkah bulat 40px brand-600 berangka putih dengan cincin 4px warna latar, dihubungkan garis 2px brand-100 di md.

### Kartu paket
Kartu 24px: nama (title), badge "Lengkap" untuk paket berbayar, harga 1.875rem 800, ringkasan masa akses dan kuota, daftar fitur bercentang lingkaran biru, tombol penuh lebar. Setiap kartu paket mendapat ring 2px brand-600 saat hover atau saat fokus keyboard di dalamnya; paket berbayar memakai tombol utama, paket gratis tombol sekunder.

### Pita CTA penutup
Wadah brand-600 sudut 24px, 40px 32–48px, judul putih, deskripsi brand-100, tombol putih teks brand-700.

### Motion
Isi bar skor: `transform: scaleX` dari 0, 900ms `cubic-bezier(0.16, 1, 0.3, 1)`, jeda `calc(i * 120ms + 200ms)`, hanya bila `prefers-reduced-motion: no-preference`. Selebihnya transisi warna 150ms.

## Do's and Don'ts

### Do:
- **Do** pakai brand-600 untuk setiap aksi utama, dengan bayangan biru tipis dan sudut 12px.
- **Do** letakkan konten dalam kartu putih 16px dengan border slate-200 dan bayangan Kartu di atas latar slate-50.
- **Do** tampilkan status sebagai pil atau kotak pastel (latar -50, teks -700).
- **Do** pakai Plus Jakarta Sans untuk semua teks; judul 800 dengan tracking -0.02em.
- **Do** tandai jawaban terpilih dengan bubble biru merek penuh.
- **Do** pakai ikon SVG garis seragam (stroke 1.8–2, ujung bulat).
- **Do** sertakan penafian skor simulasi di setiap tampilan skor.
- **Do** hentikan animasi isi bar ketika pengguna meminta gerak dikurangi.

### Don't:
- **Don't** isi tombol dengan warna selain biru merek, kecuali merah untuk aksi berbahaya.
- **Don't** pakai kuning selain untuk sorotan, ragu, dan menunggu.
- **Don't** perkenalkan huruf kedua (serif atau tulisan tangan).
- **Don't** pakai sudut tajam (di bawah 8px) pada tombol, input, atau kartu.
- **Don't** pakai bayangan offset keras atau bayangan hitam pekat.
- **Don't** tambahkan animasi gulir atau gerak selain isi bar saat muat dan transisi warna 150ms.
