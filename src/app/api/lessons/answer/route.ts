import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { awardXpAndCoins } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";
import {
  calculateSM2,
  compareAnswers,
  computeMasteryLevel,
  computeWordSimilarity,
} from "@/lib/sm2";

const AnswerSchema = z.object({
  sessionId: z.string().min(4),
  exerciseId: z.string().min(4),
  submittedAnswer: z.string(),
  responseTimeMs: z.number().int().min(0).max(600000).default(2500),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = AnswerSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid answer payload", 400);

    const { sessionId, exerciseId, submittedAnswer, responseTimeMs } = parsed.data;

    const session = await prisma.learningSession.findFirst({
      where: { id: sessionId, userId: user.id },
    });
    if (!session) return jsonError("Learning session not found", 404);

    const exerciseIds = Array.isArray(session.exerciseIdsJson)
      ? (session.exerciseIdsJson as string[])
      : [];
    if (!exerciseIds.includes(exerciseId)) {
      return jsonError("Exercise does not belong to this session", 403);
    }

    const exercise = await prisma.exercise.findUnique({ where: { id: exerciseId } });
    if (!exercise) return jsonError("Exercise not found", 404);

    const accepted = Array.isArray(exercise.acceptedAnswers)
      ? (exercise.acceptedAnswers as string[])
      : [exercise.correctAnswer];

    let isCorrect = false;
    let nearMatch = false;

    if (
      exercise.questionType === "speaking" ||
      exercise.questionType === "word_pronunciation"
    ) {
      const sim = computeWordSimilarity(exercise.correctAnswer, submittedAnswer);
      isCorrect = sim.score >= 70;
    } else {
      const cmp = compareAnswers(submittedAnswer, exercise.correctAnswer, accepted);
      isCorrect = cmp.isCorrect;
      nearMatch = cmp.nearMatch;
    }

    const xpEarned = isCorrect ? exercise.xpReward : 0;

    const result = await prisma.$transaction(async (tx) => {
      await tx.exerciseAttempt.create({
        data: {
          userId: user.id,
          sessionId: session.id,
          exerciseId: exercise.id,
          submittedAnswer,
          isCorrect,
          responseTimeMs,
          xpAwarded: xpEarned,
          feedback: isCorrect ? "Correct" : `Expected: ${exercise.correctAnswer}`,
        },
      });

      await tx.learningSession.update({
        where: { id: session.id },
        data: {
          correctCount: isCorrect ? { increment: 1 } : undefined,
          incorrectCount: !isCorrect ? { increment: 1 } : undefined,
          xpEarned: xpEarned > 0 ? { increment: xpEarned } : undefined,
          currentIndex: { increment: 1 },
        },
      });

      if (xpEarned > 0) {
        await awardXpAndCoins(tx, {
          userId: user.id,
          xp: xpEarned,
          coins: 0,
          reason: `Correct answer (${exercise.questionType})`,
          referenceId: exercise.id,
          languageCode: session.languageCode,
        });
      }

      // Update topic learning progress
      const topic = await tx.topic.findFirst({
        where: { languageId: exercise.languageId, slug: exercise.topicSlug },
      });
      if (topic) {
        const existingProgress = await tx.learningProgress.findUnique({
          where: { userId_topicId: { userId: user.id, topicId: topic.id } },
        });
        const attempts = (existingProgress?.attemptsCount ?? 0) + 1;
        const correct = (existingProgress?.correctCount ?? 0) + (isCorrect ? 1 : 0);
        const masteryScore = Math.round((correct / attempts) * 100);
        const masteryLevel = computeMasteryLevel(attempts, correct);

        await tx.learningProgress.upsert({
          where: { userId_topicId: { userId: user.id, topicId: topic.id } },
          update: {
            attemptsCount: attempts,
            correctCount: correct,
            masteryScore,
            masteryLevel,
            lastPracticedAt: new Date(),
          },
          create: {
            userId: user.id,
            topicId: topic.id,
            attemptsCount: attempts,
            correctCount: correct,
            masteryScore,
            masteryLevel,
          },
        });
      }

      // Auto-save matching vocabulary & update SM-2
      const matchingVocab = await tx.vocabulary.findFirst({
        where: {
          languageId: exercise.languageId,
          OR: [
            { word: exercise.correctAnswer },
            { translation: exercise.translation },
          ],
        },
      });
      if (matchingVocab) {
        const vp = await tx.vocabularyProgress.findUnique({
          where: { userId_vocabularyId: { userId: user.id, vocabularyId: matchingVocab.id } },
        });
        const sm2 = calculateSM2({
          quality: isCorrect ? (responseTimeMs < 5000 ? 5 : 4) : 1,
          repetitions: vp?.repetitions ?? 0,
          intervalDays: vp?.intervalDays ?? 1,
          easeFactor: vp?.easeFactor ?? 2.5,
        });
        await tx.vocabularyProgress.upsert({
          where: { userId_vocabularyId: { userId: user.id, vocabularyId: matchingVocab.id } },
          update: {
            ...sm2,
            wrongCount: !isCorrect ? { increment: 1 } : undefined,
            lastReviewedAt: new Date(),
          },
          create: {
            userId: user.id,
            vocabularyId: matchingVocab.id,
            ...sm2,
            wrongCount: isCorrect ? 0 : 1,
            lastReviewedAt: new Date(),
          },
        });
      }

      // Heart deduction when heart system is enabled & wrong answer in non-review mode
      let heartsRemaining = user.heartBalance?.currentHearts ?? 5;
      if (!isCorrect && user.settings?.heartSystemEnabled !== false) {
        const hb = await tx.heartBalance.findUnique({ where: { userId: user.id } });
        if (hb && hb.currentHearts > 0) {
          const updatedHb = await tx.heartBalance.update({
            where: { userId: user.id },
            data: { currentHearts: hb.currentHearts - 1 },
          });
          heartsRemaining = updatedHb.currentHearts;
        }
      }

      return { heartsRemaining };
    });

    return jsonOk({
      isCorrect,
      nearMatch,
      correctAnswer: exercise.correctAnswer,
      translation: exercise.translation,
      explanation: exercise.explanation,
      pronunciation: exercise.pronunciation,
      xpAwarded: xpEarned,
      heartsRemaining: result.heartsRemaining,
    });
  } catch (err) {
    console.error("[Answer Submit Error]", err);
    return jsonError("Could not validate answer.", 500);
  }
}
