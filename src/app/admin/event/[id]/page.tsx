import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { EventForm } from "@/components/event-form";

export default async function EditEvent({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("events.manage");
  const { id } = await params;
  const [e] = await db.select().from(schema.examEvents).where(eq(schema.examEvents.id, id));
  if (!e) notFound();
  const forms = await db.select({ id: schema.examForms.id, name: schema.examForms.name, kind: schema.examForms.kind }).from(schema.examForms);
  const products = await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products);
  return <div className="max-w-3xl"><PageHeader title={`Edit: ${e.title}`} /><div className="card"><EventForm e={e} forms={forms} products={products} /></div></div>;
}
