import { publishedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { PageHeader, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paket" };

export default async function PaketPage() {
  const products = await publishedProducts();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title="Paket belajar" desc="Semua harga sudah final. Akses aktif setelah pembayaran terverifikasi server." />
      {products.length ? <div className="grid gap-6 md:grid-cols-2">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <Empty>Belum ada paket yang dipublikasikan.</Empty>}
    </div>
  );
}
