import { describe, expect, it } from "vitest";
import { GeneratedExerciseSchema, QUESTION_TYPES } from "@/lib/ai/schemas";
import { LANGUAGES, SEASONAL_THEMES, getCountryConfig } from "@/lib/countries";
import { buildCuratedExercises } from "@/lib/curriculum/fallback-bank";

describe("Countries, Seasonal Themes & Curated Exercises", () => {
  it("supports all 10 distinct languages and 5 seasonal themes", () => {
    expect(LANGUAGES).toHaveLength(10);
    expect(SEASONAL_THEMES).toHaveLength(5);
    expect(getCountryConfig("fr").landmarkName).toContain("Eiffel");
    expect(getCountryConfig("hi").cityName).toBe("Jaipur");
    expect(getCountryConfig("ja").landmarkName).toContain("Fuji");
    expect(getCountryConfig("ko").cityName).toBe("Seoul");
  });

  it("generates schema-valid exercises for every requested quantity", () => {
    const batch = buildCuratedExercises({
      languageCode: "fr",
      nativeLanguage: "English",
      topicSlug: "ordering-coffee",
      difficulty: "beginner",
      count: 15,
    });
    expect(batch).toHaveLength(15);
    for (const ex of batch) {
      const parsed = GeneratedExerciseSchema.safeParse(ex);
      expect(parsed.success).toBe(true);
    }
  });

  it("avoids repeating excluded questions first", () => {
    const first = buildCuratedExercises({
      languageCode: "fr",
      nativeLanguage: "English",
      topicSlug: "greetings",
      difficulty: "beginner",
      count: 3,
    });
    const second = buildCuratedExercises({
      languageCode: "fr",
      nativeLanguage: "English",
      topicSlug: "greetings",
      difficulty: "beginner",
      count: 3,
      excludeQuestions: first.map((q) => q.question),
    });
    expect(second[0].question).not.toBe(first[0].question);
  });

  it("supports all 16 exercise types in schema", () => {
    expect(QUESTION_TYPES).toHaveLength(16);
  });
});
