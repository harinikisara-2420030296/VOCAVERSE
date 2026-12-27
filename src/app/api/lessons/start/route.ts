import { NextRequest } from "next/server";
import { z } from "zod";
import { lessonGeneratorAgent, revisionAgent } from "@/agents";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { LanguageCode } from "@/lib/countries";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

const StartLessonSchema = z.object({
  lessonId: z.string().optional(),
  topicSlug: z.string().min(2).optional(),
  difficulty: z.enum(["beginner", "elementary", "intermediate", "advanced"]).optional(),
  questionCount: z.number().int().min(1).max(50).default(10),
  mode: z
    .enum(["standard", "more_practice", "mistakes", "vocabulary", "speaking", "listening", "spelling"])
    .default("standard"),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const rl = checkRateLimit(`lesson-start:${user.id}`, 30, 60_000);
  if (!rl.allowed) return jsonError("Too many lesson requests. Please slow down.", 429);

  try {
    const body = await req.json();
    const parsed = StartLessonSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid lesson request", 400);
    }

    const activeLang = user.languages[0]?.language;
    const languageCode = (activeLang?.code || "fr") as LanguageCode;
    const nativeLanguage = user.languages[0]?.nativeLanguage || "English";
    const proficiency = user.languages[0]?.proficiency || "beginner";

    let lesson = null;
    if (parsed.data.lessonId) {
      lesson = await prisma.lesson.findUnique({
        where: { id: parsed.data.lessonId },
        include: { topic: true },
      });
    }

    const topicSlug = parsed.data.topicSlug || lesson?.topic.slug || "greetings";
    const difficulty =
      parsed.data.difficulty ||
      (lesson?.difficulty as "beginner" | "elementary" | "intermediate" | "advanced") ||
      "beginner";

    const languageRecord =
      activeLang ??
      (await prisma.language.findUnique({ where: { code: languageCode } }));
    if (!languageRecord) return jsonError("Language configuration missing", 500);

    // Avoid repeating recent questions seen by this user
    const recentAttempts = await prisma.exerciseAttempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { exercise: { select: { question: true } } },
    });
    const excludeQuestions = recentAttempts.map((a) => a.exercise.question);

    let preferredTypes: string[] | undefined;
    if (parsed.data.mode === "speaking") preferredTypes = ["speaking", "word_pronunciation"];
    if (parsed.data.mode === "listening") preferredTypes = ["listening"];
    if (parsed.data.mode === "spelling") preferredTypes = ["spelling", "missing_letters"];

    let savedExercises: Awaited<ReturnType<typeof prisma.exercise.findMany>> = [];

    if (parsed.data.mode === "mistakes") {
      const rev = await revisionAgent(user.id, languageCode);
      if (rev.mistakeExercises.length > 0) {
        savedExercises = rev.mistakeExercises.slice(0, parsed.data.questionCount);
      }
    }

    let sourceMode = "curated";

    if (savedExercises.length < parsed.data.questionCount) {
      const needed = parsed.data.questionCount - savedExercises.length;
      const gen = await lessonGeneratorAgent({
        userId: user.id,
        languageCode,
        nativeLanguage,
        proficiency,
        difficulty,
        topicSlug,
        count: needed,
        excludeQuestions,
        preferredTypes,
      });

      sourceMode = gen.source === "ai" ? `ai:${gen.provider}` : "fallback";

      for (const ex of gen.exercises) {
        const created = await prisma.exercise.create({
          data: {
            languageId: languageRecord.id,
            lessonId: lesson?.id,
            topicSlug,
            difficulty: ex.difficulty,
            questionType: ex.questionType,
            question: ex.question,
            promptData: ex.promptData ?? undefined,
            optionsJson: ex.options ?? undefined,
            correctAnswer: ex.correctAnswer,
            acceptedAnswers: ex.acceptedAnswers,
            translation: ex.translation,
            explanation: ex.explanation,
            pronunciation: ex.pronunciation,
            xpReward: ex.xpReward,
            source: sourceMode,
          },
        });
        savedExercises.push(created);
      }
    }

    const session = await prisma.learningSession.create({
      data: {
        userId: user.id,
        lessonId: lesson?.id,
        languageCode,
        topicSlug,
        difficulty,
        requestedCount: savedExercises.length,
        exerciseIdsJson: savedExercises.map((e) => e.id),
        sourceMode,
        status: "ACTIVE",
      },
    });

    // Never return answer key in initial payload except for client-side matching/word tiles layout (server still validates!)
    const clientExercises = savedExercises.map((e) => ({
      id: e.id,
      questionType: e.questionType,
      question: e.question,
      topicSlug: e.topicSlug,
      difficulty: e.difficulty,
      promptData: e.promptData,
      options: e.optionsJson,
      pronunciation: e.pronunciation,
      xpReward: e.xpReward,
    }));

    return jsonOk({
      sessionId: session.id,
      lessonTitle: lesson?.title ?? `Practice: ${topicSlug.replace(/-/g, " ")}`,
      topicSlug,
      difficulty,
      languageCode,
      speechLang: languageRecord.speechLang,
      grammarGuide: lesson?.grammarGuide ?? null,
      sourceMode,
      exercises: clientExercises,
    });
  } catch (err) {
    console.error("[Start Lesson Error]", err);
    return jsonError("Failed to start lesson session.", 500);
  }
}
