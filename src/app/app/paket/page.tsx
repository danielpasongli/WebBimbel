import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { accessibleProducts } from "@/lib/student";
import { fmtWIB } from "@/lib/utils";
import { Empty, PageHeader } from "@/components/ui";

export default async function MyPackages() {
  const { user } = await requireUser();
  const prods = await accessibleProducts(user.id);
  return (
    <>
      <PageHeader title="Paket saya" actions={<Link href="/paket" className="btn-secondary">Lihat semua paket</Link>} />
      {prods.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {prods.map(({ product: p, entitlement: e }) => (
            <article key={p.id} className="card">
              <h2 className="text-lg font-bold">{p.name}</h2>
              {e ? (
                <dl className="mt-2 grid grid-cols-2 gap-1 text-sm">
                  <dt className="text-slate-500">Aktif sampai</dt><dd>{fmtWIB(e.endsAt)}</dd>
                  <dt className="text-slate-500">Kuota try out</dt><dd>{e.examQuota - e.quotaUsed} dari {e.examQuota} tersisa</dd>
                </dl>
              ) : <p className="mt-2 text-sm text-slate-500">Paket gratis</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/app/belajar/${p.id}`} className="btn-primary btn-sm">Materi</Link>
                <Link href="/app/tryout" className="btn-secondary btn-sm">Try out</Link>
                <Link href="/app/kelas" className="btn-secondary btn-sm">Kelas</Link>
              </div>
            </article>
          ))}
        </div>
      ) : <Empty>Kamu belum memiliki paket aktif. <Link href="/paket" className="text-brand-700 underline">Pilih paket</Link></Empty>}
    </>
  );
}
