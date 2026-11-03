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

// Potongan lembar jawaban contoh: [nomor, subtes, indeks opsi terisi].
const sheet: [number, string, number][] = [[1, "TWK", 2], [2, "TWK", 0], [3, "TWK", 3], [36, "TIU", 1], [37, "TIU", 4], [71, "TKP", 2]];
const scores: [string, number, number, number][] = [["TWK", 85, 150, 65], ["TIU", 110, 175, 80], ["TKP", 172, 225, 166]];

export default async function Home() {
  const products = await publishedProducts();
  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <p className="text-sm font-semibold text-brand-700">SKD CPNS & Sekolah Kedinasan</p>
            <h1 className="mt-3 max-w-[16ch] text-4xl font-extrabold leading-[1.08] tracking-[-0.02em] text-slate-900 md:text-[3.25rem]">Belajar terarah, try out yang bisa dipercaya.</h1>
            <p className="mt-5 max-w-[52ch] text-lg leading-8 text-slate-600">
              Materi dari pengajar, latihan pendek, dan simulasi SKD bertimer dengan skor per subtes yang transparan — lengkap dengan pembahasan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/paket" className="btn-primary px-6 py-3 text-base">Lihat paket</Link>
              <Link href="/paket/kelas-gratis" className="btn-secondary px-6 py-3 text-base">Coba gratis</Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">Skor simulasi bukan jaminan kelulusan atau peringkat seleksi resmi.</p>
          </div>
          <figure className="rounded-[10px] border border-brand-200 bg-white p-5 sm:p-6" aria-label="Contoh lembar jawaban dan ringkasan hasil simulasi">
            <div aria-hidden className="space-y-2.5">
              {sheet.map(([n, sub, pick], r) => (
                <div key={n} className="flex items-center gap-3">
                  <span className="w-7 text-right text-sm font-semibold tabular-nums text-brand-700">{n}</span>
                  <span className="flex gap-1.5">
                    {"ABCDE".split("").map((l, i) => (
                      <span key={l} className={i === pick ? "bubble bubble-filled ljk-fill" : "bubble"} style={i === pick ? ({ "--i": r } as React.CSSProperties) : undefined}>{l}</span>
                    ))}
                  </span>
                  <span className="ml-auto text-xs text-brand-600">{sub}</span>
                </div>
              ))}
            </div>
            <figcaption className="mt-6 space-y-4 border-t border-brand-100 pt-5">
              {scores.map(([c, s, m, t]) => (
                <div key={c}>
                  <div className="flex justify-between text-sm"><span className="font-semibold">{c}</span><span className="tabular-nums">{s} dari {m} <span className="text-slate-500">(ambang {t})</span></span></div>
                  <div className="relative mt-1.5 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-slate-900" style={{ width: `${(s / m) * 100}%` }} />
                    <span aria-hidden className="absolute -top-1 h-4 w-0.5 bg-brand-600" style={{ left: `${(t / m) * 100}%` }} />
                  </div>
                </div>
              ))}
              <p className="text-sm font-semibold text-emerald-800">Memenuhi nilai ambang batas simulasi, mengacu SKD CPNS 2024 Umum (historis).</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold">Alur belajar</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.t} className="border-t-2 border-slate-900 pt-4">
              <span className="bubble bubble-filled">{i + 1}</span>
              <h3 className="mt-3 font-semibold">{s.t}</h3>
              <p className="mt-1 max-w-[34ch] text-sm leading-6 text-slate-600">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <h2 className="text-2xl font-bold">Paket</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>
    </>
  );
}
