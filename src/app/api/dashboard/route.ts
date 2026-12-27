import { progressCoachAgent } from "@/agents";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { LanguageCode } from "@/lib/countries";
import { getDateKey } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const currentLang = user.languages[0]?.language;
  const languageCode = (currentLang?.code || "fr") as LanguageCode;
  const todayKey = getDateKey();

  const [
    units,
    topicProgress,
    dailyGoal,
    recentSessions,
    unreadNotifications,
    coach,
    weeklyGoals,
  ] = await Promise.all([
    currentLang
      ? prisma.unit.findMany({
          where: { languageId: currentLang.id },
          orderBy: { orderIndex: "asc" },
          include: {
            lessons: {
              orderBy: { orderIndex: "asc" },
              include: { topic: true },
            },
          },
        })
      : Promise.resolve([]),
    prisma.learningProgress.findMany({
      where: { userId: user.id },
      include: { topic: true },
    }),
    prisma.dailyGoal.findUnique({
      where: { userId_dateKey: { userId: user.id, dateKey: todayKey } },
    }),
    prisma.learningSession.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      orderBy: { completedAt: "desc" },
      take: 10,
    }),
    prisma.notification.count({
      where: { userId: user.id, readAt: null },
    }),
    progressCoachAgent(user.id, languageCode),
    prisma.dailyGoal.findMany({
      where: { userId: user.id },
      orderBy: { dateKey: "desc" },
      take: 7,
    }),
  ]);

  const progressByTopic = new Map(topicProgress.map((tp) => [tp.topicId, tp]));

  const completedSessionLessonIds = new Set(
    recentSessions.map((s) => s.lessonId).filter(Boolean)
  );

  const totalXp = user.profile?.totalXp ?? 0;

  const formattedUnits = units.map((u, unitIdx) => ({
    id: u.id,
    title: u.title,
    description: u.description,
    cefrLevel: u.cefrLevel,
    lessons: u.lessons.map((l, lessonIdx) => {
      const tp = progressByTopic.get(l.topicId);
      const isCompleted =
        completedSessionLessonIds.has(l.id) || (tp?.correctCount ?? 0) >= 3;
      const isUnlocked =
        unitIdx === 0 ||
        lessonIdx === 0 ||
        totalXp >= unitIdx * 40 ||
        isCompleted;

      return {
        id: l.id,
        title: l.title,
        topicSlug: l.topic.slug,
        topicName: l.topic.name,
        difficulty: l.difficulty,
        estimatedMins: l.estimatedMins,
        xpReward: l.xpReward,
        coinReward: l.coinReward,
        locationSlug: l.locationSlug,
        completed: isCompleted,
        unlocked: isUnlocked,
        masteryLevel: tp?.masteryLevel ?? "NEW",
        masteryScore: tp?.masteryScore ?? 0,
      };
    }),
  }));

  return jsonOk({
    languageCode,
    units: formattedUnits,
    dailyGoal: {
      targetMinutes:
        dailyGoal?.targetMinutes ??
        user.onboardingPreference?.dailyTargetMinutes ??
        10,
      minutesDone: dailyGoal?.minutesDone ?? 0,
      xpEarned: dailyGoal?.xpEarned ?? 0,
      goalReached: dailyGoal?.goalReached ?? false,
    },
    weeklyActivity: weeklyGoals.reverse(),
    unreadNotifications,
    coach,
    recentAccuracy: user.profile?.accuracyAvg ?? 0,
  });
}
