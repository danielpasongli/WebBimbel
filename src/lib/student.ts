import { and, desc, eq, gt, inArray } from "drizzle-orm";
import { db, schema } from "@/db";

/** Produk yang boleh diakses siswa: entitlement aktif + paket gratis yang terbit. */
export async function accessibleProducts(userId: string) {
  const ents = await db
    .select({ e: schema.entitlements, p: schema.products })
    .from(schema.entitlements)
    .innerJoin(schema.products, eq(schema.products.id, schema.entitlements.productId))
    .where(and(eq(schema.entitlements.userId, userId), eq(schema.entitlements.status, "ACTIVE"), gt(schema.entitlements.endsAt, new Date())))
    .orderBy(desc(schema.entitlements.endsAt));
  const free = await db.select().from(schema.products).where(and(eq(schema.products.isFree, true), eq(schema.products.status, "PUBLISHED")));
  const map = new Map<string, { product: typeof schema.products.$inferSelect; entitlement: typeof schema.entitlements.$inferSelect | null }>();
  for (const r of ents) if (!map.has(r.p.id)) map.set(r.p.id, { product: r.p, entitlement: r.e });
  for (const p of free) if (!map.has(p.id)) map.set(p.id, { product: p, entitlement: null });
  return [...map.values()];
}

export async function accessibleProductIds(userId: string) {
  return (await accessibleProducts(userId)).map((x) => x.product.id);
}

export async function eventsFor(productIds: string[]) {
  if (!productIds.length) return [];
  return db
    .select({ ev: schema.examEvents, form: schema.examForms, product: schema.products })
    .from(schema.examEvents)
    .innerJoin(schema.examForms, eq(schema.examForms.id, schema.examEvents.formId))
    .innerJoin(schema.products, eq(schema.products.id, schema.examEvents.productId))
    .where(and(inArray(schema.examEvents.productId, productIds), eq(schema.examEvents.status, "PUBLISHED")))
    .orderBy(schema.examEvents.opensAt);
}
