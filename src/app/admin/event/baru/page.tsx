import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { EventForm } from "@/components/event-form";

export default async function NewEvent() {
  await requirePermission("events.manage");
  const forms = await db.select({ id: schema.examForms.id, name: schema.examForms.name, kind: schema.examForms.kind }).from(schema.examForms);
  const products = await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products);
  return <div className="max-w-3xl"><PageHeader title="Event baru" /><div className="card"><EventForm forms={forms} products={products} /></div></div>;
}
