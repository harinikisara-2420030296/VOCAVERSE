import { describe, expect, it } from "vitest";
import {
  calculateSM2,
  compareAnswers,
  computeMasteryLevel,
  computeWordSimilarity,
  normalizeAnswer,
  recommendDifficulty,
} from "@/lib/sm2";

describe("Answer Normalization & Comparison", () => {
  it("normalizes punctuation, case, and whitespace", () => {
    expect(normalizeAnswer("  Bonjour ! Comment allez-vous ? ")).toBe(
      "bonjour comment allez-vous"
    );
  });

  it("matches exact and diacritic-tolerant accepted answers", () => {
    expect(
      compareAnswers("Je voudrais un cafe", "Je voudrais un café.", [
        "Je voudrais un café.",
      ])
    ).toEqual({ isCorrect: true, nearMatch: true });

    expect(
      compareAnswers("Je suis une table", "Je voudrais un café.")
    ).toEqual({ isCorrect: false, nearMatch: false });
  });

  it("computes word similarity accurately for speaking practice", () => {
    const sim = computeWordSimilarity(
      "Je voudrais un café",
      "je voudrais café"
    );
    expect(sim.score).toBe(75);
    expect(sim.missingWords).toEqual(["un"]);
  });
});

describe("SM-2 Spaced Repetition & Adaptive Difficulty", () => {
  it("increases interval on good reviews and resets on failure", () => {
    const r1 = calculateSM2({
      quality: 5,
      repetitions: 0,
      intervalDays: 1,
      easeFactor: 2.5,
    });
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);

    const r2 = calculateSM2({
      quality: 5,
      repetitions: r1.repetitions,
      intervalDays: r1.intervalDays,
      easeFactor: r1.easeFactor,
    });
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);

    const fail = calculateSM2({
      quality: 1,
      repetitions: r2.repetitions,
      intervalDays: r2.intervalDays,
      easeFactor: r2.easeFactor,
    });
    expect(fail.repetitions).toBe(0);
    expect(fail.intervalDays).toBe(1);
  });

  it("never increases difficulty on a single correct answer", () => {
    expect(recommendDifficulty(1.0, 1, "beginner")).toBe("beginner");
    expect(recommendDifficulty(0.95, 8, "beginner")).toBe("elementary");
    expect(recommendDifficulty(0.3, 8, "intermediate")).toBe("elementary");
  });

  it("computes topic mastery tiers properly", () => {
    expect(computeMasteryLevel(0, 0)).toBe("NEW");
    expect(computeMasteryLevel(2, 1)).toBe("LEARNING");
    expect(computeMasteryLevel(5, 3)).toBe("PRACTISING");
    expect(computeMasteryLevel(9, 8)).toBe("STRONG");
    expect(computeMasteryLevel(14, 13)).toBe("MASTERED");
  });
});
