import Link from "next/link";
import { rupiah } from "@/lib/utils";

type P = { slug: string; name: string; tagline: string | null; features: string; durationDays: number; examQuota: number; isFree: boolean; price: { amount: number } | null };

export function ProductCard({ p }: { p: P }) {
  return (
    <article className="card flex flex-col">
      <h3 className="text-lg font-bold">{p.name}</h3>
      {p.tagline && <p className="mt-1 text-sm text-slate-600">{p.tagline}</p>}
      <p className="mt-4 text-3xl font-extrabold tabular-nums text-slate-900">{p.isFree ? "Gratis" : p.price ? rupiah(p.price.amount) : "Harga belum ditetapkan"}</p>
      {!p.isFree && <p className="text-xs text-slate-500">Sekali bayar · akses {p.durationDays} hari · {p.examQuota} kuota try out</p>}
      <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
        {p.features.split("\n").filter(Boolean).map((f) => (
          <li key={f} className="flex gap-2"><span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-slate-900" />{f}</li>
        ))}
      </ul>
      <Link href={`/paket/${p.slug}`} className="btn-primary mt-6 w-full">Lihat detail paket</Link>
    </article>
  );
}
