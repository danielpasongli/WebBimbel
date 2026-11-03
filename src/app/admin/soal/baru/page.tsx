import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { QuestionForm } from "@/components/question-form";

export default async function NewQuestion() {
  await requirePermission("questions.manage");
  return <div className="max-w-3xl"><PageHeader title="Soal baru" desc="Disimpan sebagai draft. Publish setelah preview dan checklist." /><div className="card"><QuestionForm /></div></div>;
}
