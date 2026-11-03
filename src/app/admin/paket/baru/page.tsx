import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ProductForm } from "@/components/product-form";

export default async function NewProduct() {
  await requirePermission("products.manage");
  return <div className="max-w-3xl"><PageHeader title="Paket baru" desc="Paket dibuat sebagai draft. Tetapkan harga lalu publish." /><div className="card"><ProductForm /></div></div>;
}
