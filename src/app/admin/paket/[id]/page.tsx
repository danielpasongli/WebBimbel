import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { fmtWIB, rupiah } from "@/lib/utils";
import { PageHeader, StatusBadge } from "@/components/ui";
import { ProductForm } from "@/components/product-form";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { setPriceAction, setProductStatusAction } from "../../actions";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("products.manage");
  const { id } = await params;
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  if (!p) notFound();
  const prices = await db.select().from(schema.priceVersions).where(eq(schema.priceVersions.productId, id)).orderBy(desc(schema.priceVersions.createdAt));
  return (
    <>
      <PageHeader title={p.name} desc={<>Status: <StatusBadge status={p.status} /> · <Link href={`/paket/${p.slug}`} className="text-brand-700 underline">lihat halaman publik</Link></>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="card"><ProductForm p={p} /></div>
        <div className="space-y-6">
          <section className="card">
            <h2 className="font-bold">Publikasi</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["PUBLISHED", "DRAFT", "ARCHIVED"] as const).filter((s) => s !== p.status).map((s) => (
                <ActionForm key={s} action={setProductStatusAction} className="space-y-2"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value={s} /><SubmitButton className={s === "PUBLISHED" ? "btn-primary btn-sm" : "btn-secondary btn-sm"}>{s === "PUBLISHED" ? "Publish" : s === "DRAFT" ? "Jadikan draft" : "Arsipkan"}</SubmitButton></ActionForm>
              ))}
            </div>
          </section>
          {!p.isFree && (
            <section className="card">
              <h2 className="font-bold">Harga</h2>
              <p className="mt-1 text-xs text-slate-500">Perubahan membuat versi harga baru. Order lama tetap memakai snapshot harga saat dibeli.</p>
              <ActionForm action={setPriceAction} className="mt-3">
                <input type="hidden" name="productId" value={p.id} />
                <div><label className="label" htmlFor="amount">Harga final (Rp)</label><input className="input" type="number" min={1000} step={1} id="amount" name="amount" required /></div>
                <SubmitButton className="btn-primary btn-sm">Tetapkan harga</SubmitButton>
              </ActionForm>
              <ul className="mt-4 space-y-1 text-sm">{prices.map((pv) => <li key={pv.id} className="flex justify-between"><span>{rupiah(pv.amount)}{pv.active && <b className="ml-2 text-emerald-700">aktif</b>}</span><span className="text-xs text-slate-500">{fmtWIB(pv.createdAt)}</span></li>)}</ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
