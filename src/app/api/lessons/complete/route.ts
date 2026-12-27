import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import {
  awardXpAndCoins,
  evaluateAchievements,
  updateDailyGoalAndStreak,
} from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

const CompleteSchema = z.object({
  sessionId: z.string().min(4),
  durationSeconds: z.number().int().min(1).max(7200).default(120),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = CompleteSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid completion payload", 400);

    const session = await prisma.learningSession.findFirst({
      where: { id: parsed.data.sessionId, userId: user.id },
      include: { lesson: true },
    });

    if (!session) return jsonError("Session not found", 404);
    if (session.status === "COMPLETED") {
      return jsonOk({
        alreadyCompleted: true,
        xpEarned: session.xpEarned,
        coinsEarned: session.coinsEarned,
        correctCount: session.correctCount,
        incorrectCount: session.incorrectCount,
      });
    }

    const totalAnswered = session.correctCount + session.incorrectCount;
    const accuracy =
      totalAnswered > 0 ? Math.round((session.correctCount / totalAnswered) * 100) : 0;
    const isPerfect = totalAnswered > 0 && session.incorrectCount === 0;

    const bonusXp = isPerfect ? 25 : 0;
    const baseCoins = session.lesson?.coinReward ?? 10;
    const bonusCoins = isPerfect ? 15 : 0;
    const totalCoins = baseCoins + bonusCoins;

    const minutesDelta = Math.max(1, Math.round(parsed.data.durationSeconds / 60));

    const completion = await prisma.$transaction(async (tx) => {
      await tx.learningSession.update({
        where: { id: session.id },
        data: {
          status: "COMPLETED",
          durationSeconds: parsed.data.durationSeconds,
          xpEarned: { increment: bonusXp },
          coinsEarned: totalCoins,
          completedAt: new Date(),
        },
      });

      await awardXpAndCoins(tx, {
        userId: user.id,
        xp: bonusXp,
        coins: totalCoins,
        reason: isPerfect
          ? "Lesson complete + Perfect round bonus"
          : "Lesson complete reward",
        referenceId: session.id,
        idempotencyKey: `complete:${session.id}`,
        languageCode: session.languageCode,
      });

      const wordsLearned = await tx.vocabularyProgress.count({
        where: { userId: user.id },
      });

      const allAttempts = await tx.exerciseAttempt.findMany({
        where: { userId: user.id },
        select: { isCorrect: true },
      });
      const avgAcc =
        allAttempts.length > 0
          ? Math.round(
              (allAttempts.filter((a) => a.isCorrect).length / allAttempts.length) *
                100
            )
          : accuracy;

      await tx.userProfile.update({
        where: { userId: user.id },
        data: {
          lessonsDone: { increment: 1 },
          learningMinutes: { increment: minutesDelta },
          wordsLearned,
          accuracyAvg: avgAcc,
        },
      });

      const streakInfo = await updateDailyGoalAndStreak(
        tx,
        user.id,
        session.xpEarned + bonusXp,
        minutesDelta
      );

      // Unlock matching or next travel location
      const lang = await tx.language.findUnique({
        where: { code: session.languageCode },
      });
      let unlockedLocationName: string | null = null;
      if (lang) {
        const profile = await tx.userProfile.findUnique({
          where: { userId: user.id },
        });
        const totalXp = profile?.totalXp ?? 0;
        const locations = await tx.learningLocation.findMany({
          where: { languageId: lang.id },
          orderBy: { orderIndex: "asc" },
        });

        for (const loc of locations) {
          if (loc.slug === session.lesson?.locationSlug) {
            await tx.userLocationProgress.upsert({
              where: {
                userId_locationId: { userId: user.id, locationId: loc.id },
              },
              update: {
                status: "COMPLETED",
                starsEarned: isPerfect ? 3 : 2,
                completedAt: new Date(),
                timesVisited: { increment: 1 },
              },
              create: {
                userId: user.id,
                locationId: loc.id,
                status: "COMPLETED",
                starsEarned: isPerfect ? 3 : 2,
                completedAt: new Date(),
                timesVisited: 1,
              },
            });
          } else if (totalXp >= loc.requiredXp) {
            const existingLoc = await tx.userLocationProgress.findUnique({
              where: {
                userId_locationId: { userId: user.id, locationId: loc.id },
              },
            });
            if (!existingLoc) {
              await tx.userLocationProgress.create({
                data: {
                  userId: user.id,
                  locationId: loc.id,
                  status: "UNLOCKED",
                },
              });
              unlockedLocationName = loc.name;
            }
          }
        }
      }

      if (isPerfect) {
        const perfAch = await tx.achievement.findUnique({
          where: { slug: "perfect-mind" },
        });
        if (perfAch) {
          await tx.userAchievement.upsert({
            where: {
              userId_achievementId: { userId: user.id, achievementId: perfAch.id },
            },
            update: { progressValue: 1, unlockedAt: new Date() },
            create: {
              userId: user.id,
              achievementId: perfAch.id,
              progressValue: 1,
              unlockedAt: new Date(),
            },
          });
        }
      }

      return { streakInfo, unlockedLocationName };
    });

    const newlyUnlocked = await evaluateAchievements(user.id);

    return jsonOk({
      completed: true,
      accuracy,
      isPerfect,
      xpEarned: session.xpEarned + bonusXp,
      bonusXp,
      coinsEarned: totalCoins,
      correctCount: session.correctCount,
      incorrectCount: session.incorrectCount,
      streak: completion.streakInfo.currentStreak,
      unlockedLocationName: completion.unlockedLocationName,
      newlyUnlockedAchievements: newlyUnlocked,
    });
  } catch (err) {
    console.error("[Complete Lesson Error]", err);
    return jsonError("Could not complete lesson.", 500);
  }
}
