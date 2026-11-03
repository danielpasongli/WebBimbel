import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export async function publishedProducts() {
  const prods = await db.select().from(schema.products).where(eq(schema.products.status, "PUBLISHED")).orderBy(schema.products.isFree, schema.products.createdAt);
  return Promise.all(prods.map(async (p) => ({ ...p, price: await activePrice(p.id) })));
}

export async function activePrice(productId: string) {
  const [pv] = await db
    .select()
    .from(schema.priceVersions)
    .where(and(eq(schema.priceVersions.productId, productId), eq(schema.priceVersions.active, true)))
    .orderBy(desc(schema.priceVersions.createdAt))
    .limit(1);
  return pv ?? null;
}
