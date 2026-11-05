"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";

type Option = { id: string; label: string; text: string };
type Question = { id: string; position: number; subtest: string; stem: string; options: Option[]; answer: { optionId: string | null; flagged: boolean; revision: number } | null };
type State = {
  attempt: { id: string; status: string; mode: string; title: string; profileName: string; deadline: string | null; leaseId: string | null; subtests: { code: string; name: string }[] };
  serverTime: string;
  questions: Question[];
};
type Local = { optionId: string | null; flagged: boolean; acked: number; rev: number; status: "saved" | "saving" | "offline" | "failed" };
type QueueItem = { qid: string; optionId: string | null; flagged: boolean; revision: number };

const MAX_QUEUE = 200;

export function ExamRoom({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [state, setState] = useState<State | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [local, setLocal] = useState<Record<string, Local>>({});
  const [current, setCurrent] = useState(0);
  const [writable, setWritable] = useState(false);
  const [leaseLost, setLeaseLost] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [online, setOnline] = useState(true);
  const [announce, setAnnounce] = useState("");

  const leaseRef = useRef<string | null>(null);
  const queue = useRef<QueueItem[]>([]);
  const flushing = useRef(false);
  // Jam server berbasis performance.now(): kebal terhadap perubahan jam perangkat (AC-12).
  const clock = useRef<{ server: number; perf: number }>({ server: Date.now(), perf: 0 });
  const serverNow = () => clock.current.server + (performance.now() - clock.current.perf);
  const finishing = useRef(false);

  const goResult = useCallback(() => router.replace(`/app/hasil/${attemptId}`), [router, attemptId]);

  const load = useCallback(async () => {
    const res = await fetch(`/api/attempts/${attemptId}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) { setLoadError(data.message ?? "Gagal memuat ujian"); return null; }
    const st = data as State;
    clock.current = { server: new Date(st.serverTime).getTime(), perf: performance.now() };
    if (st.attempt.status !== "IN_PROGRESS") { goResult(); return null; }
    setState(st);
    setLocal((prev) => {
      const next: Record<string, Local> = {};
      for (const q of st.questions) {
        const p = prev[q.id];
        const serverRev = q.answer?.revision ?? 0;
        // Pertahankan perubahan lokal yang belum diakui server.
        if (p && p.rev > serverRev) next[q.id] = p;
        else next[q.id] = { optionId: q.answer?.optionId ?? null, flagged: q.answer?.flagged ?? false, acked: serverRev, rev: serverRev, status: "saved" };
      }
      return next;
    });
    return st;
  }, [attemptId, goResult]);

  const acquire = useCallback(async (takeover: boolean) => {
    const stored = sessionStorage.getItem(`lease:${attemptId}`);
    const res = await fetch(`/api/attempts/${attemptId}/lease`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leaseId: stored, takeover }) });
    const data = await res.json();
    if (res.status === 409) { goResult(); return; }
    if (res.ok && data.writable) {
      leaseRef.current = data.leaseId;
      sessionStorage.setItem(`lease:${attemptId}`, data.leaseId);
      setWritable(true);
      setLeaseLost(false);
    } else {
      setWritable(false);
      setLeaseLost(true);
    }
  }, [attemptId, goResult]);

  useEffect(() => {
    (async () => {
      const st = await load();
      if (st) await acquire(false);
    })();
  }, [load, acquire]);

  // ---------------- Antrean simpan ----------------
  const flush = useCallback(async () => {
    if (flushing.current) return;
    flushing.current = true;
    try {
      while (queue.current.length) {
        const item = queue.current[0];
        if (!leaseRef.current) break;
        let res: Response;
        try {
          res = await fetch(`/api/attempts/${attemptId}/answers`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ attemptQuestionId: item.qid, optionId: item.optionId, flagged: item.flagged, revision: item.revision, leaseId: leaseRef.current }),
          });
        } catch {
          setOnline(false);
          setLocal((l) => ({ ...l, [item.qid]: { ...l[item.qid], status: "offline" } }));
          await new Promise((r) => setTimeout(r, 2000));
          continue; // retry revision & payload yang sama (idempoten)
        }
        setOnline(true);
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          queue.current.shift();
          setLocal((l) => {
            const cur = l[item.qid];
            const acked = Math.max(cur.acked, item.revision);
            return { ...l, [item.qid]: { ...cur, acked, status: cur.rev <= acked ? "saved" : "saving" } };
          });
          continue;
        }
        if (res.status >= 500) {
          setLocal((l) => ({ ...l, [item.qid]: { ...l[item.qid], status: "offline" } }));
          await new Promise((r) => setTimeout(r, 2000));
          continue;
        }
        // 401: jawaban tetap di antrean agar terkirim setelah login ulang.
        if (res.status === 401) { setLoadError("Sesi berakhir. Masuk kembali untuk melanjutkan — waktu tetap berjalan."); break; }
        queue.current.shift();
        if (data.error === "lease_lost") { leaseRef.current = null; setWritable(false); setLeaseLost(true); break; }
        if (data.error === "deadline_passed" || data.error === "attempt_closed") { queue.current = []; goResult(); break; }
        if (data.error === "stale_revision") { await load(); continue; }
        setLocal((l) => ({ ...l, [item.qid]: { ...l[item.qid], status: "failed" } }));
      }
    } finally {
      flushing.current = false;
    }
  }, [attemptId, goResult, load]);

  const localRef = useRef(local);
  localRef.current = local;

  const enqueue = useCallback((qid: string, patch: Partial<Pick<Local, "optionId" | "flagged">>) => {
    if (!writable) return;
    const cur = localRef.current[qid];
    const next: Local = { ...cur, ...patch, rev: cur.rev + 1, status: "saving" };
    localRef.current = { ...localRef.current, [qid]: next };
    // Hanya simpan permintaan terbaru per soal (item terdepan mungkin sedang dikirim); revision selalu naik.
    queue.current = queue.current.filter((x, i) => i === 0 || x.qid !== qid);
    if (queue.current.length >= MAX_QUEUE) queue.current.splice(1, 1);
    queue.current.push({ qid, optionId: next.optionId, flagged: next.flagged, revision: next.rev });
    setLocal((l) => ({ ...l, [qid]: { ...l[qid], optionId: next.optionId, flagged: next.flagged, rev: Math.max(l[qid].rev, next.rev), status: "saving" } }));
    setTimeout(flush, 0);
  }, [writable, flush]);

  useEffect(() => {
    const on = () => { setOnline(true); flush(); };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, [flush]);

  const unsaved = useMemo(() => Object.values(local).filter((x) => x.rev > x.acked).length, [local]);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (unsaved > 0) { e.preventDefault(); } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [unsaved]);

  // ---------------- Submit / waktu habis ----------------
  const submit = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    setSubmitting(true);
    // Upayakan antrean selesai dulu (maks ~8 detik).
    const until = performance.now() + 8000;
    while (queue.current.length && performance.now() < until) { await flush(); await new Promise((r) => setTimeout(r, 300)); }
    for (let i = 0; i < 5; i++) {
      try {
        const res = await fetch(`/api/attempts/${attemptId}/submit`, { method: "POST" });
        if (res.ok || res.status === 409) break;
      } catch { /* retry */ }
      await new Promise((r) => setTimeout(r, 1500));
    }
    queue.current = [];
    sessionStorage.removeItem(`lease:${attemptId}`);
    goResult();
  }, [attemptId, flush, goResult]);

  const submitRef = useRef(submit);
  submitRef.current = submit;

  useEffect(() => {
    if (!state?.attempt.deadline) return;
    const deadline = new Date(state.attempt.deadline).getTime();
    const announced = new Set<number>();
    const tick = () => {
      const ms = deadline - serverNow();
      setRemaining(ms);
      const min = Math.ceil(ms / 60000);
      if ([10, 5, 1].includes(min) && !announced.has(min)) { announced.add(min); setAnnounce(`Sisa waktu ${min} menit`); }
      if (ms <= 0) { clearInterval(t); submitRef.current(); }
    };
    const t = setInterval(tick, 500);
    tick();
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.attempt.deadline]);

  if (loadError) return <div className="mx-auto max-w-lg card mt-10"><p role="alert" className="text-tinta">{loadError}</p><button className="btn-secondary mt-4" onClick={() => location.reload()}>Muat ulang</button></div>;
  if (!state) return <p className="mt-10 text-center text-slate-500">Memuat ruang ujian…</p>;

  const qs = state.questions;
  const q = qs[current];
  const lq = local[q.id];
  const answered = qs.filter((x) => local[x.id]?.optionId).length;
  const flagged = qs.filter((x) => local[x.id]?.flagged).length;
  const anyFailed = Object.values(local).some((x) => x.status === "failed");
  const saveLabel = !online || Object.values(local).some((x) => x.status === "offline")
    ? { t: `Menunggu koneksi — ${unsaved} jawaban belum tersimpan`, c: "bg-amber-100 text-amber-900" }
    : anyFailed ? { t: "Ada jawaban gagal disimpan — pilih ulang jawabannya", c: "bg-red-50 text-red-700" }
    : unsaved > 0 ? { t: "Menyimpan…", c: "bg-brand-50 text-brand-700" }
    : { t: "Semua jawaban tersimpan", c: "bg-emerald-50 text-emerald-700" };
  const fmt = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const ss = s % 60; return `${h ? h + ":" : ""}${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`; };

  return (
    <div className="mx-auto max-w-6xl">
      <div aria-live="polite" className="sr-only">{announce}</div>
      <header className="sticky top-0 z-20 -mx-4 mb-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-bold">{state.attempt.title}</p>
            <p className="text-xs text-slate-500">{state.attempt.profileName}</p>
          </div>
          <div className="flex items-center gap-3">
            <span role="status" className={cn("badge px-3 py-1", saveLabel.c)}>{saveLabel.t}</span>
            {remaining !== null && (
              <span className={cn("rounded-xl px-3 py-1 text-xl font-extrabold tabular-nums", remaining < 5 * 60000 ? "bg-tinta text-white" : "bg-slate-900 text-white")} aria-label="Sisa waktu">
                {fmt(remaining)}
              </span>
            )}
          </div>
        </div>
        {leaseLost && (
          <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-900">
            <span>Ujian ini sedang dibuka di tab/perangkat lain. Tampilan ini baca-saja.</span>
            <button className="btn-secondary btn-sm" onClick={() => acquire(true)}>Ambil alih di sini</button>
          </div>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <section aria-labelledby="judul-soal" className="card">
          <div className="flex items-center justify-between">
            <h2 id="judul-soal" className="text-sm font-semibold text-slate-500">Soal {q.position} dari {qs.length} · {q.subtest}</h2>
            <button
              className={cn("btn-sm btn", lq?.flagged ? "border border-amber-300 bg-amber-100 text-amber-900" : "border border-slate-400 bg-white text-slate-800")}
              disabled={!writable}
              aria-pressed={lq?.flagged ?? false}
              onClick={() => enqueue(q.id, { flagged: !lq?.flagged })}
            >
              <svg aria-hidden width="12" height="14" viewBox="0 0 12 14"><path d="M1.5 13V1.5h8l-2 3 2 3h-8" fill={lq?.flagged ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>{lq?.flagged ? "Ragu-ragu" : "Tandai ragu"}
            </button>
          </div>
          <fieldset className="mt-4">
            <legend className="whitespace-pre-line font-serif text-lg leading-8 text-slate-950">{q.stem}</legend>
            <div className="mt-5 space-y-2">
              {q.options.map((o) => {
                const checked = lq?.optionId === o.id;
                return (
                  <label key={o.id} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-3 font-serif text-[1.0625rem] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 has-[:focus-visible]:ring-offset-2", checked ? "border-brand-700 bg-brand-50 text-brand-900" : "border-slate-300 hover:border-slate-500 hover:bg-slate-50", !writable && "cursor-not-allowed opacity-70")}>
                    <input type="radio" name={`q-${q.id}`} className="sr-only" checked={checked} disabled={!writable} onChange={() => enqueue(q.id, { optionId: o.id })} />
                    <span aria-hidden className={cn("bubble h-7 w-7 text-xs", checked && "bubble-filled")}>{o.label}</span>
                    <span><span className="sr-only">{o.label}. </span>{o.text}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          {lq?.optionId && writable && (
            <button className="mt-3 text-sm text-slate-500 underline" onClick={() => enqueue(q.id, { optionId: null })}>Kosongkan jawaban</button>
          )}
          <div className="mt-6 flex justify-between gap-2">
            <button className="btn-secondary" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}><svg aria-hidden width="14" height="10" viewBox="0 0 14 10"><path d="M13 5H1m4-4L1 5l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Sebelumnya</button>
            {current < qs.length - 1
              ? <button className="btn-primary" onClick={() => setCurrent((c) => c + 1)}>Berikutnya<svg aria-hidden width="14" height="10" viewBox="0 0 14 10"><path d="M1 5h12M9 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
              : <button className="btn-primary" disabled={!writable} onClick={() => setShowSubmit(true)}>Selesai & kumpulkan</button>}
          </div>
        </section>

        <aside className="card h-fit">
          <p className="text-sm"><b>{answered}</b>/{qs.length} dijawab · <b>{flagged}</b> ragu</p>
          {state.attempt.subtests.map((st) => (
            <div key={st.code} className="mt-4">
              <p className="mb-2 text-xs font-bold uppercase text-slate-500">{st.code}</p>
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 lg:grid-cols-5">
                {qs.map((x, i) => x.subtest !== st.code ? null : (
                  <button
                    key={x.id}
                    onClick={() => setCurrent(i)}
                    aria-label={`Soal ${x.position}${local[x.id]?.optionId ? ", dijawab" : ", belum dijawab"}${local[x.id]?.flagged ? ", ragu" : ""}`}
                    aria-current={i === current ? "true" : undefined}
                    className={cn(
                      "mx-auto grid h-11 w-11 place-items-center rounded-full border-[1.5px] font-serif text-sm font-bold tabular-nums lg:h-9 lg:w-9",
                      local[x.id]?.flagged ? "border-amber-300 bg-amber-100 text-amber-900" : local[x.id]?.optionId ? "pen-ring" : "border-slate-400 bg-white text-slate-700",
                      i === current && "ring-2 ring-brand-600 ring-offset-2",
                      local[x.id] && local[x.id].rev > local[x.id].acked && "outline outline-2 outline-dashed outline-tinta",
                    )}
                  >
                    {x.position}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="mt-4 space-y-1 text-xs text-slate-500">
            <p><span className="mr-1 inline-block h-3 w-3 rounded-full pen-ring align-middle" /> dijawab <span className="ml-2 mr-1 inline-block h-3 w-3 rounded-full border border-amber-300 bg-amber-100 align-middle" /> ragu <span className="ml-2 mr-1 inline-block h-3 w-3 rounded-full outline outline-2 outline-dashed outline-tinta align-middle" /> belum tersimpan</p>
          </div>
          <button className="btn-primary mt-4 w-full" disabled={!writable || submitting} onClick={() => setShowSubmit(true)}>Selesai & kumpulkan</button>
        </aside>
      </div>

      {showSubmit && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="judul-submit">
          <div className="card w-full max-w-md">
            <h2 id="judul-submit" className="text-lg font-bold">Kumpulkan jawaban?</h2>
            <ul className="mt-3 space-y-1 text-sm">
              <li>Dijawab: <b>{answered}</b> dari {qs.length}</li>
              <li>Belum dijawab: <b>{qs.length - answered}</b> (bernilai 0)</li>
              <li>Ditandai ragu: <b>{flagged}</b></li>
            </ul>
            {unsaved > 0 && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-2 text-sm text-slate-900">{unsaved} jawaban belum diakui server. Kami akan mencoba menyimpannya dulu; jawaban yang gagal tersimpan tidak ikut dinilai.</p>}
            <p className="mt-3 text-sm text-slate-600">Setelah dikumpulkan, jawaban tidak dapat diubah.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-secondary" disabled={submitting} onClick={() => setShowSubmit(false)}>Kembali</button>
              <button className="btn-primary" disabled={submitting} onClick={submit} autoFocus>{submitting ? "Mengumpulkan…" : "Ya, kumpulkan"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
