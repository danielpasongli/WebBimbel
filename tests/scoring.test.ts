import { describe, expect, it } from "vitest";
import { scoreAttempt, CPNS_2024_SUBTESTS as RULES, CPNS_2024_THRESHOLD as TH, type ScoringItem } from "@/lib/scoring";

// Membangun form fixture CPNS 2024: TWK30, TIU35, TKP45.
function keyItem(sub: string, i: number): ScoringItem {
  return { subtest: sub, chosenOptionId: null, options: ["a", "b", "c", "d", "e"].map((l, k) => ({ id: `${sub}${i}${l}`, weight: k === 0 ? 5 : 0 })) };
}
function tkpItem(i: number): ScoringItem {
  return { subtest: "TKP", chosenOptionId: null, options: [1, 2, 3, 4, 5].map((w) => ({ id: `TKP${i}w${w}`, weight: w })) };
}
function form() {
  return [
    ...Array.from({ length: 30 }, (_, i) => keyItem("TWK", i)),
    ...Array.from({ length: 35 }, (_, i) => keyItem("TIU", i)),
    ...Array.from({ length: 45 }, (_, i) => tkpItem(i)),
  ];
}
const best = (it: ScoringItem) => it.options.reduce((a, b) => (b.weight > a.weight ? b : a)).id;
const worst = (it: ScoringItem) => it.options.reduce((a, b) => (b.weight < a.weight ? b : a)).id;

/** Isi jawaban agar skor subtes tepat sesuai target. */
function withScores(twk: number, tiu: number, tkp: number) {
  const items = form();
  const fillKey = (sub: string, target: number) => {
    let n = target / 5;
    for (const it of items.filter((x) => x.subtest === sub)) it.chosenOptionId = n-- > 0 ? best(it) : worst(it);
  };
  fillKey("TWK", twk);
  fillKey("TIU", tiu);
  // TKP: mulai semua bobot 1 (45), tambah sampai target
  const tkps = items.filter((x) => x.subtest === "TKP");
  let extra = tkp - 45;
  for (const it of tkps) {
    const add = Math.min(4, Math.max(0, extra));
    extra -= add;
    it.chosenOptionId = it.options.find((o) => o.weight === 1 + add)!.id;
  }
  return items;
}

describe("AC-15 fixture CPNS 2024", () => {
  it("semua maksimum = 550", () => {
    const items = form().map((it) => ({ ...it, chosenOptionId: best(it) }));
    const r = scoreAttempt(RULES, TH, items);
    expect(r.total).toBe(550);
    expect(r.maxTotal).toBe(550);
    expect(r.subtests.map((s) => s.score)).toEqual([150, 175, 225]);
  });
  it("semua kosong = 0", () => {
    const r = scoreAttempt(RULES, TH, form());
    expect(r.total).toBe(0);
    expect(r.thresholdStatus).toBe("not_met");
  });
  it("TKP 45 opsi bobot 1, TWK/TIU kosong = 45", () => {
    const items = form().map((it) => (it.subtest === "TKP" ? { ...it, chosenOptionId: worst(it) } : it));
    expect(scoreAttempt(RULES, TH, items).total).toBe(45);
  });
});

describe("AC-16 ambang per subtes", () => {
  it("65/80/166 memenuhi", () => {
    const r = scoreAttempt(RULES, TH, withScores(65, 80, 166));
    expect(r.subtests.map((s) => s.score)).toEqual([65, 80, 166]);
    expect(r.thresholdStatus).toBe("met");
  });
  it("60/175/225 tidak memenuhi walau total 460", () => {
    const r = scoreAttempt(RULES, TH, withScores(60, 175, 225));
    expect(r.total).toBe(460);
    expect(r.thresholdStatus).toBe("not_met");
  });
  it("urutan opsi diacak tidak mengubah bobot", () => {
    const a = withScores(65, 80, 166);
    const b = a.map((it) => ({ ...it, options: [...it.options].reverse() }));
    expect(scoreAttempt(RULES, TH, b).total).toBe(scoreAttempt(RULES, TH, a).total);
  });
});

describe("AC-19 item dibatalkan", () => {
  it("kontribusi & maksimum dikeluarkan, ambang tidak dievaluasi", () => {
    const items = form().map((it) => ({ ...it, chosenOptionId: best(it) }));
    items[0].cancelled = true;
    const r = scoreAttempt(RULES, TH, items);
    expect(r.total).toBe(545);
    expect(r.maxTotal).toBe(545);
    expect(r.thresholdStatus).toBe("not_evaluated");
  });
});
