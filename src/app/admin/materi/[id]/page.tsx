import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { LessonForm } from "@/components/lesson-form";

export default async function EditLesson({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.manage");
  const { id } = await params;
  const [l] = await db.select().from(schema.lessons).where(eq(schema.lessons.id, id));
  if (!l) notFound();
  const products = await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products);
  return <div className="max-w-3xl"><PageHeader title={`Edit: ${l.title}`} /><div className="card"><LessonForm l={l} products={products} /></div></div>;
}
