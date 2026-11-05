import Link from "next/link";
import { rupiah } from "@/lib/utils";

type P = { slug: string; name: string; tagline: string | null; features: string; durationDays: number; examQuota: number; isFree: boolean; price: { amount: number } | null };

export function ProductCard({ p }: { p: P }) {
  return (
    <article className="card flex flex-col p-6 transition-shadow duration-150 hover:ring-2 hover:ring-brand-600 focus-within:ring-2 focus-within:ring-brand-600">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl">{p.name}</h3>
        {!p.isFree && <span className="badge shrink-0 bg-brand-50 text-brand-700">Lengkap</span>}
      </div>
      {p.tagline && <p className="mt-1 text-sm text-slate-600">{p.tagline}</p>}
      <p className="mt-5 text-3xl font-extrabold tabular-nums text-slate-900">{p.isFree ? "Gratis" : p.price ? rupiah(p.price.amount) : "Harga belum ditetapkan"}</p>
      <p className="mt-1 text-sm text-slate-500">{p.isFree ? "Tanpa bayar, tanpa kartu" : `Sekali bayar · akses ${p.durationDays} hari · ${p.examQuota}× try out`}</p>
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
        {p.features.split("\n").filter(Boolean).map((f) => (
          <li key={f} className="flex gap-2.5">
            <svg aria-hidden width="18" height="18" viewBox="0 0 20 20" className="shrink-0 text-brand-600"><circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.12" /><path d="M6 10.5 8.6 13 14 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {f}
          </li>
        ))}
      </ul>
      <Link href={`/paket/${p.slug}`} className={`${p.isFree ? "btn-secondary" : "btn-primary"} mt-6 w-full`}>Lihat detail paket</Link>
    </article>
  );
}
