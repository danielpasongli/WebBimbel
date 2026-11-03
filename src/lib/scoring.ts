import type { SubtestRule, ThresholdRule, SubtestScore } from "@/db/schema";

/**
 * Mesin scoring murni (tanpa I/O) — PRD §8.4.
 * Skor dijumlahkan dari bobot opsi yang stabil; urutan tampilan/huruf tidak berpengaruh.
 * Kosong bernilai 0. Item yang dibatalkan dikeluarkan dari skor dan maksimum,
 * dan status ambang menjadi "not_evaluated".
 */
export type ScoringItem = {
  subtest: string;
  cancelled?: boolean;
  options: { id: string; weight: number }[];
  chosenOptionId: string | null;
};

export type ScoreResult = {
  total: number;
  maxTotal: number;
  subtests: SubtestScore[];
  thresholdStatus: "met" | "not_met" | "not_evaluated";
};

export function scoreAttempt(rules: SubtestRule[], thresholds: ThresholdRule, items: ScoringItem[]): ScoreResult {
  const bySub = new Map<string, SubtestScore>();
  for (const r of rules) bySub.set(r.code, { code: r.code, score: 0, max: 0, correct: 0, answered: 0, total: 0 });

  let anyCancelled = false;
  for (const item of items) {
    const s = bySub.get(item.subtest);
    if (!s) throw new Error(`Subtes ${item.subtest} tidak ada di profil`);
    if (item.cancelled) {
      anyCancelled = true;
      continue;
    }
    const maxWeight = Math.max(0, ...item.options.map((o) => o.weight));
    s.max += maxWeight;
    s.total += 1;
    if (item.chosenOptionId) {
      const opt = item.options.find((o) => o.id === item.chosenOptionId);
      if (!opt) throw new Error("Opsi jawaban tidak termasuk versi soal");
      s.answered += 1;
      s.score += opt.weight;
      if (opt.weight === maxWeight && maxWeight > 0) s.correct += 1;
    }
  }

  const subtests = rules.map((r) => bySub.get(r.code)!);
  const total = subtests.reduce((a, b) => a + b.score, 0);
  const maxTotal = subtests.reduce((a, b) => a + b.max, 0);

  let thresholdStatus: ScoreResult["thresholdStatus"];
  if (anyCancelled) {
    // Jangan diam-diam menormalkan ambang pada form yang dikoreksi.
    thresholdStatus = "not_evaluated";
  } else {
    thresholdStatus = evaluateThreshold(thresholds, subtests, total) ? "met" : "not_met";
  }
  return { total, maxTotal, subtests, thresholdStatus };
}

export function evaluateThreshold(t: ThresholdRule, subtests: SubtestScore[], total: number): boolean {
  const subOk = Object.entries(t.min).every(([code, min]) => (subtests.find((s) => s.code === code)?.score ?? 0) >= min);
  if (t.type === "per_subtest") return subOk;
  return subOk && total >= t.total;
}

export const THRESHOLD_LABEL: Record<ScoreResult["thresholdStatus"], string> = {
  met: "Memenuhi nilai ambang batas simulasi",
  not_met: "Belum memenuhi nilai ambang batas simulasi",
  not_evaluated: "Ambang tidak dievaluasi pada form yang dikoreksi",
};

/** Fixture historis CPNS 2024 umum (PRD §8.1) — bukan otomatis aturan 2026. */
export const CPNS_2024_SUBTESTS: SubtestRule[] = [
  { code: "TWK", name: "Tes Wawasan Kebangsaan", count: 30, max: 150, mode: "key", correctWeight: 5 },
  { code: "TIU", name: "Tes Intelegensia Umum", count: 35, max: 175, mode: "key", correctWeight: 5 },
  { code: "TKP", name: "Tes Karakteristik Pribadi", count: 45, max: 225, mode: "weighted" },
];
export const CPNS_2024_THRESHOLD: ThresholdRule = { type: "per_subtest", min: { TWK: 65, TIU: 80, TKP: 166 } };
