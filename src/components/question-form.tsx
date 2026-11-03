import { ActionForm, SubmitButton } from "./action-form";
import { createQuestionAction, newQuestionVersionAction } from "@/app/admin/actions";

type Init = { questionId?: string; subtest?: string; topic?: string; stem?: string; explanation?: string; source?: string; rights?: string; options?: { text: string; weight: number }[] };

export function QuestionForm({ init }: { init?: Init }) {
  const editing = !!init?.questionId;
  const opts = init?.options ?? [];
  const sub = init?.subtest ?? "TWK";
  return (
    <ActionForm action={editing ? newQuestionVersionAction : createQuestionAction}>
      {editing && <input type="hidden" name="questionId" value={init!.questionId} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="subtest">Subtes</label>
          <select className="input" id="subtest" name="subtest" defaultValue={sub} disabled={editing}>
            <option value="TWK">TWK</option><option value="TIU">TIU</option><option value="TKP">TKP</option>
          </select>
        </div>
        <div><label className="label" htmlFor="topic">Topik/tag</label><input className="input" id="topic" name="topic" defaultValue={init?.topic} required /></div>
      </div>
      <div><label className="label" htmlFor="stem">Isi soal</label><textarea className="input min-h-28" id="stem" name="stem" defaultValue={init?.stem} required /></div>
      <fieldset>
        <legend className="label">Opsi jawaban & bobot</legend>
        <p className="hint mb-2">TWK/TIU: isi bobot 5 pada satu kunci, 0 untuk lainnya. TKP: bobot 1–5 per opsi. Urutan opsi diacak saat ujian; bobot melekat pada opsi.</p>
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-2">
              <span className="mt-2 w-5 text-sm font-bold text-slate-500">{String.fromCharCode(65 + i)}</span>
              <input className="input" name={`opt${i}`} defaultValue={opts[i]?.text} aria-label={`Opsi ${String.fromCharCode(65 + i)}`} />
              <input className="input w-20" type="number" min={0} max={5} name={`w${i}`} defaultValue={opts[i]?.weight ?? 0} aria-label={`Bobot opsi ${String.fromCharCode(65 + i)}`} />
            </div>
          ))}
        </div>
      </fieldset>
      <div><label className="label" htmlFor="explanation">Pembahasan</label><textarea className="input min-h-24" id="explanation" name="explanation" defaultValue={init?.explanation} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="source">Sumber</label><input className="input" id="source" name="source" defaultValue={init?.source ?? "Soal asli buatan pengajar"} /></div>
        <div><label className="label" htmlFor="rights">Hak penggunaan</label><input className="input" id="rights" name="rights" defaultValue={init?.rights ?? "Milik bimbel"} /></div>
      </div>
      <SubmitButton>{editing ? "Simpan sebagai draft versi baru" : "Simpan draft"}</SubmitButton>
    </ActionForm>
  );
}
