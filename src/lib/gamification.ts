import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export function getDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getWeekPeriodKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function getMonthPeriodKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export async function awardXpAndCoins(
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    xp: number;
    coins: number;
    reason: string;
    referenceId?: string;
    idempotencyKey?: string;
    languageCode?: string;
  }
) {
  if (params.idempotencyKey) {
    const existing = await tx.xPTransaction.findUnique({
      where: { idempotencyKey: `${params.idempotencyKey}:xp` },
    });
    if (existing) return { alreadyAwarded: true };
  }

  if (params.xp > 0) {
    await tx.xPTransaction.create({
      data: {
        userId: params.userId,
        amount: params.xp,
        reason: params.reason,
        referenceId: params.referenceId,
        idempotencyKey: params.idempotencyKey
          ? `${params.idempotencyKey}:xp`
          : undefined,
      },
    });
  }

  if (params.coins !== 0) {
    await tx.coinTransaction.create({
      data: {
        userId: params.userId,
        amount: params.coins,
        reason: params.reason,
        referenceId: params.referenceId,
        idempotencyKey: params.idempotencyKey
          ? `${params.idempotencyKey}:coin`
          : undefined,
      },
    });
  }

  await tx.userProfile.update({
    where: { userId: params.userId },
    data: {
      totalXp: { increment: Math.max(0, params.xp) },
      coins: { increment: params.coins },
    },
  });

  if (params.languageCode && params.xp > 0) {
    const lang = await tx.language.findUnique({
      where: { code: params.languageCode },
    });
    if (lang) {
      await tx.userLanguage.updateMany({
        where: { userId: params.userId, languageId: lang.id },
        data: { xpEarned: { increment: params.xp } },
      });
    }
  }

  if (params.xp > 0) {
    const streak = await tx.streak.findUnique({
      where: { userId: params.userId },
    });
    const currentStreak = streak?.currentStreak ?? 0;

    for (const scope of [
      { scope: "weekly", periodKey: getWeekPeriodKey() },
      { scope: "monthly", periodKey: getMonthPeriodKey() },
      { scope: "alltime", periodKey: "ALL" },
    ]) {
      await tx.leaderboardEntry.upsert({
        where: {
          userId_periodKey_scope: {
            userId: params.userId,
            periodKey: scope.periodKey,
            scope: scope.scope,
          },
        },
        update: {
          xpScore: { increment: params.xp },
          streak: currentStreak,
        },
        create: {
          userId: params.userId,
          periodKey: scope.periodKey,
          scope: scope.scope,
          xpScore: params.xp,
          streak: currentStreak,
        },
      });
    }
  }

  return { alreadyAwarded: false };
}

export async function updateDailyGoalAndStreak(
  tx: Prisma.TransactionClient,
  userId: string,
  xpDelta: number,
  minutesDelta: number
) {
  const todayKey = getDateKey();
  const settings = await tx.userSettings.findUnique({ where: { userId } });
  const onboarding = await tx.onboardingPreference.findUnique({
    where: { userId },
  });
  const targetMinutes = onboarding?.dailyTargetMinutes ?? 10;

  const existingGoal = await tx.dailyGoal.findUnique({
    where: { userId_dateKey: { userId, dateKey: todayKey } },
  });

  const newMinutes = (existingGoal?.minutesDone ?? 0) + minutesDelta;
  const reachedNow = newMinutes >= targetMinutes;
  const wasReachedBefore = existingGoal?.goalReached ?? false;

  await tx.dailyGoal.upsert({
    where: { userId_dateKey: { userId, dateKey: todayKey } },
    update: {
      minutesDone: newMinutes,
      xpEarned: { increment: xpDelta },
      goalReached: reachedNow || wasReachedBefore,
    },
    create: {
      userId,
      dateKey: todayKey,
      targetMinutes,
      minutesDone: newMinutes,
      xpEarned: xpDelta,
      goalReached: reachedNow,
    },
  });

  // Update streak
  const streak = await tx.streak.findUnique({ where: { userId } });
  const history = Array.isArray(streak?.historyDates)
    ? (streak.historyDates as string[])
    : [];

  let currentStreak = streak?.currentStreak ?? 0;
  let longestStreak = streak?.longestStreak ?? 0;
  let freezeCount = streak?.freezeCount ?? 1;

  if (!history.includes(todayKey)) {
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayKey = getDateKey(yesterday);

    const twoDaysAgo = new Date();
    twoDaysAgo.setUTCDate(twoDaysAgo.getUTCDate() - 2);
    const twoDaysAgoKey = getDateKey(twoDaysAgo);

    if (history.includes(yesterdayKey)) {
      currentStreak += 1;
    } else if (history.includes(twoDaysAgoKey) && freezeCount > 0) {
      currentStreak += 1;
      freezeCount -= 1;
    } else {
      currentStreak = 1;
    }

    if (currentStreak > longestStreak) longestStreak = currentStreak;
    const nextHistory = [...history.slice(-60), todayKey];

    await tx.streak.upsert({
      where: { userId },
      update: {
        currentStreak,
        longestStreak,
        freezeCount,
        lastActiveDate: new Date(),
        historyDates: nextHistory,
      },
      create: {
        userId,
        currentStreak,
        longestStreak,
        freezeCount,
        lastActiveDate: new Date(),
        historyDates: nextHistory,
      },
    });
  }

  // Daily Goal bonus (+30 XP once per day)
  if (reachedNow && !wasReachedBefore) {
    await awardXpAndCoins(tx, {
      userId,
      xp: 30,
      coins: 10,
      reason: "Daily learning goal reached",
      idempotencyKey: `daily-goal:${userId}:${todayKey}`,
    });

    await tx.notification.create({
      data: {
        userId,
        type: "REWARD",
        title: "Daily Goal Complete!",
        message: `You hit your ${targetMinutes}-minute goal today and earned +30 bonus XP!`,
        actionUrl: "/dashboard",
      },
    });
  }

  void settings;
  return { currentStreak, longestStreak };
}

export async function evaluateAchievements(userId: string) {
  const [
    profile,
    streak,
    wordsCount,
    speakingCount,
    grammarCount,
    listeningCount,
    unlockedLocations,
    userLanguagesCount,
    allAchievements,
    existingUserAchievements,
  ] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.vocabularyProgress.count({ where: { userId } }),
    prisma.speakingAttempt.count({ where: { userId } }),
    prisma.grammarProgress.count({ where: { userId } }),
    prisma.listeningAttempt.count({ where: { userId, isCorrect: true } }),
    prisma.userLocationProgress.count({
      where: { userId, status: { in: ["UNLOCKED", "COMPLETED"] } },
    }),
    prisma.userLanguage.count({ where: { userId } }),
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({ where: { userId } }),
  ]);

  const unlockedMap = new Map(
    existingUserAchievements.map((ua) => [ua.achievementId, ua])
  );

  const newlyUnlocked: Array<{ name: string; xpReward: number; coinReward: number }> = [];

  for (const ach of allAchievements) {
    let progress = 0;
    switch (ach.slug) {
      case "first-steps":
        progress = profile?.lessonsDone ?? 0;
        break;
      case "word-explorer":
        progress = wordsCount;
        break;
      case "seven-day-star":
        progress = streak?.currentStreak ?? 0;
        break;
      case "conversation-hero":
        progress = speakingCount;
        break;
      case "language-explorer":
        progress = userLanguagesCount;
        break;
      case "grammar-master":
        progress = grammarCount;
        break;
      case "listening-star":
        progress = listeningCount;
        break;
      case "travel-explorer":
        progress = unlockedLocations;
        break;
      default:
        progress = unlockedMap.get(ach.id)?.progressValue ?? 0;
        break;
    }

    const existing = unlockedMap.get(ach.id);
    const isNowUnlocked = progress >= ach.targetValue;
    const wasUnlocked = Boolean(existing?.unlockedAt);

    await prisma.userAchievement.upsert({
      where: { userId_achievementId: { userId, achievementId: ach.id } },
      update: {
        progressValue: progress,
        unlockedAt: wasUnlocked
          ? existing?.unlockedAt
          : isNowUnlocked
            ? new Date()
            : null,
      },
      create: {
        userId,
        achievementId: ach.id,
        progressValue: progress,
        unlockedAt: isNowUnlocked ? new Date() : null,
      },
    });

    if (isNowUnlocked && !wasUnlocked) {
      newlyUnlocked.push({
        name: ach.name,
        xpReward: ach.xpReward,
        coinReward: ach.coinReward,
      });

      await prisma.$transaction(async (tx) => {
        await awardXpAndCoins(tx, {
          userId,
          xp: ach.xpReward,
          coins: ach.coinReward,
          reason: `Achievement unlocked: ${ach.name}`,
          referenceId: ach.id,
          idempotencyKey: `ach:${userId}:${ach.id}`,
        });
        await tx.notification.create({
          data: {
            userId,
            type: "ACHIEVEMENT",
            title: `Achievement Unlocked: ${ach.name}`,
            message: `${ach.description} (+${ach.xpReward} XP, +${ach.coinReward} Coins)`,
            actionUrl: "/achievements",
          },
        });
      });
    }
  }

  return newlyUnlocked;
}
