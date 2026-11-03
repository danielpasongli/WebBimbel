import { db, schema } from "@/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { LessonForm } from "@/components/lesson-form";

export default async function NewLesson() {
  await requirePermission("content.manage");
  const products = await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products);
  return <div className="max-w-3xl"><PageHeader title="Materi baru" /><div className="card"><LessonForm products={products} /></div></div>;
}
