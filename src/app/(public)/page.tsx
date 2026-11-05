import Link from "next/link";
import { publishedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

const steps = [
  { t: "Pelajari materi inti", d: "Materi TWK, TIU dan TKP yang disusun langsung oleh pengajar, bisa dibaca dari ponsel." },
  { t: "Latihan pendek", d: "Latihan singkat dengan pembahasan begitu selesai, untuk menguatkan topik yang lemah." },
  { t: "Try out bertimer", d: "Simulasi dengan timer server, autosave, dan bisa dilanjutkan setelah koneksi putus." },
  { t: "Baca hasil & pembahasan", d: "Skor per subtes, status ambang simulasi, dan pembahasan setiap soal." },
];

// Ikon garis 24px, satu ketebalan.
const icons = {
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>,
  save: <><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M7 3v5h8M7 21v-7h10v7" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
};
const facts: [keyof typeof icons, string, string][] = [
  ["timer", "Timer server", "Tidak terpengaruh jam perangkat"],
  ["save", "Autosave", "Jawaban aman saat koneksi putus"],
  ["chart", "Skor per subtes", "TWK, TIU, TKP terhadap ambang"],
];

// Contoh hasil (data sintetis) di kartu beranda.
const scores: [string, number, number, number][] = [["TWK", 85, 150, 65], ["TIU", 110, 175, 80], ["TKP", 172, 225, 166]];

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

export default async function Home() {
  const products = await publishedProducts();
  const total = scores.reduce((a, [, s]) => a + s, 0);
  const max = scores.reduce((a, [, , m]) => a + m, 0);
  return (
    <>
      <section className="border-b border-slate-200 bg-gradient-to-b from-white to-brand-50/60">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="max-w-[15ch] text-4xl leading-[1.08] text-slate-950 sm:text-5xl md:text-[3.5rem]">
              Belajar terarah, try out yang <span className="text-brand-600">bisa dipercaya.</span>
            </h1>
            <p className="mt-5 max-w-[50ch] text-lg leading-8 text-slate-600">
              Materi dari pengajar, latihan pendek, dan simulasi SKD bertimer dengan skor per subtes yang transparan, lengkap dengan pembahasan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/paket" className="btn-primary px-6 py-3 text-base">Lihat paket</Link>
              <Link href="/paket/kelas-gratis" className="btn-secondary px-6 py-3 text-base">Coba gratis</Link>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {facts.map(([icon, t, d]) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200"><Icon name={icon} /></span>
                  <span><span className="block text-sm font-bold text-slate-900">{t}</span><span className="block text-xs leading-5 text-slate-500">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>

          <figure className="card p-6 sm:p-7" aria-label="Contoh hasil try out">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-bold text-slate-900">Hasil Try Out SKD</p>
                <p className="text-xs text-slate-500">Contoh tampilan, data sintetis</p>
              </div>
              <span className="badge bg-emerald-50 text-emerald-700">Memenuhi ambang</span>
            </div>
            <p className="mt-6 text-sm text-slate-500">Total skor</p>
            <p className="text-5xl font-extrabold tabular-nums text-slate-950">{total}<span className="text-xl font-bold text-slate-400"> / {max}</span></p>
            <div className="mt-6 space-y-5">
              {scores.map(([c, s, m, t], i) => (
                <div key={c}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold text-slate-900">{c}</span>
                    <span className="tabular-nums text-slate-600"><b className="text-slate-900">{s}</b> / {m} <span className="text-slate-400">· ambang {t}</span></span>
                  </div>
                  <div className="relative mt-2 h-2.5 rounded-full bg-slate-100">
                    <div className="bar-fill h-2.5 rounded-full bg-brand-600" style={{ width: `${(s / m) * 100}%`, "--i": i } as React.CSSProperties} />
                    <span aria-hidden className="absolute -top-1 h-[18px] w-0.5 rounded-full bg-slate-900" style={{ left: `${(t / m) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <figcaption className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-600">Garis hitam menandai nilai ambang batas, mengacu SKD CPNS 2024 Umum (historis). Skor simulasi bukan jaminan kelulusan atau peringkat seleksi resmi.</figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="alur">
        <h2 id="alur" className="text-3xl">Alur belajar</h2>
        <p className="mt-2 max-w-[60ch] text-slate-600">Empat langkah yang sama untuk setiap paket, dari materi sampai pembahasan.</p>
        <ol className="relative mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          <span aria-hidden className="absolute left-5 right-5 top-5 hidden h-0.5 bg-brand-100 md:block" />
          {steps.map((s, i) => (
            <li key={s.t} className="relative flex gap-4 md:block">
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white ring-4 ring-slate-50">{i + 1}</span>
              <div className="md:mt-4">
                <h3 className="text-lg">{s.t}</h3>
                <p className="mt-1 max-w-[34ch] text-sm leading-6 text-slate-600">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10" aria-labelledby="paket">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="paket" className="text-3xl">Pilih paket</h2>
            <p className="mt-2 text-slate-600">Harga final, sekali bayar. Akses aktif otomatis setelah pembayaran terverifikasi.</p>
          </div>
          <Link href="/paket" className="text-sm font-semibold text-brand-700 hover:underline">Bandingkan semua paket</Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-6 pt-10">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-600 px-8 py-10 text-white sm:flex-row sm:items-center md:px-12">
          <div>
            <h2 className="text-2xl text-white md:text-3xl">Mulai dari latihan gratis</h2>
            <p className="mt-2 max-w-[48ch] text-brand-100">Coba materi pengantar dan latihan 9 soal lengkap dengan pembahasan, tanpa bayar.</p>
          </div>
          <Link href="/paket/kelas-gratis" className="btn shrink-0 bg-white px-6 py-3 text-base text-brand-700 hover:bg-brand-50">Coba gratis</Link>
        </div>
      </section>
    </>
  );
}
