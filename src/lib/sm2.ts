export function normalizeAnswer(input: string): string {
  return input
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’'`´]/g, "'")
    .replace(/[.,!?;:"¿¡()[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripDiacritics(input: string): string {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function compareAnswers(
  submitted: string,
  correctAnswer: string,
  acceptedAnswers: string[] = []
): { isCorrect: boolean; nearMatch: boolean } {
  const normSubmitted = normalizeAnswer(submitted);
  if (!normSubmitted) return { isCorrect: false, nearMatch: false };

  const candidates = [correctAnswer, ...acceptedAnswers].filter(Boolean);
  for (const candidate of candidates) {
    const normCand = normalizeAnswer(candidate);
    if (normSubmitted === normCand) {
      return { isCorrect: true, nearMatch: false };
    }
    if (
      stripDiacritics(normSubmitted) === stripDiacritics(normCand) &&
      normCand.length >= 2
    ) {
      return { isCorrect: true, nearMatch: true };
    }
  }

  return { isCorrect: false, nearMatch: false };
}

export function computeWordSimilarity(expected: string, recognized: string): {
  score: number;
  missingWords: string[];
  matchedWords: string[];
} {
  const expWords = normalizeAnswer(expected).split(" ").filter(Boolean);
  const recWords = normalizeAnswer(recognized).split(" ").filter(Boolean);

  if (expWords.length === 0) {
    return { score: 0, missingWords: [], matchedWords: [] };
  }

  const recSet = new Set(recWords.map((w) => stripDiacritics(w)));
  const matchedWords: string[] = [];
  const missingWords: string[] = [];

  for (const word of expWords) {
    if (recSet.has(stripDiacritics(word))) {
      matchedWords.push(word);
    } else {
      missingWords.push(word);
    }
  }

  const score = Math.round((matchedWords.length / expWords.length) * 100);
  return { score, missingWords, matchedWords };
}

// SM-2 Spaced Repetition Algorithm
export function calculateSM2(params: {
  quality: number; // 0..5 (5 = fast perfect, 3 = hesitant correct, 1 = wrong)
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
}) {
  const quality = Math.max(0, Math.min(5, Math.round(params.quality)));
  let { repetitions, intervalDays, easeFactor } = params;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  const masteryScore = Math.min(
    100,
    Math.round(repetitions * 22 + (quality >= 4 ? 12 : 0))
  );

  return {
    repetitions,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewAt,
    masteryScore,
  };
}

export function computeMasteryLevel(
  attempts: number,
  correct: number
): "NEW" | "LEARNING" | "PRACTISING" | "STRONG" | "MASTERED" {
  if (attempts === 0) return "NEW";
  const ratio = correct / attempts;
  if (attempts >= 12 && ratio >= 0.88) return "MASTERED";
  if (attempts >= 8 && ratio >= 0.78) return "STRONG";
  if (attempts >= 4 && ratio >= 0.6) return "PRACTISING";
  return "LEARNING";
}

export function recommendDifficulty(
  recentAccuracy: number,
  attemptsCount: number,
  currentDifficulty: string
): "beginner" | "elementary" | "intermediate" | "advanced" {
  const order = ["beginner", "elementary", "intermediate", "advanced"] as const;
  const idx = Math.max(
    0,
    order.indexOf(currentDifficulty as (typeof order)[number])
  );

  // Never increase difficulty based on one attempt
  if (attemptsCount < 5) {
    return order[idx];
  }
  if (recentAccuracy >= 0.88 && idx < order.length - 1) {
    return order[idx + 1];
  }
  if (recentAccuracy <= 0.45 && idx > 0) {
    return order[idx - 1];
  }
  return order[idx];
}
