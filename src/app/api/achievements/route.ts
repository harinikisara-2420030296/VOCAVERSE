import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { evaluateAchievements } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  await evaluateAchievements(user.id);

  const [all, mine] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { targetValue: "asc" } }),
    prisma.userAchievement.findMany({ where: { userId: user.id } }),
  ]);

  const myMap = new Map(mine.map((m) => [m.achievementId, m]));

  return jsonOk({
    achievements: all.map((a) => {
      const m = myMap.get(a.id);
      return {
        ...a,
        progressValue: m?.progressValue ?? 0,
        unlocked: Boolean(m?.unlockedAt),
        unlockedAt: m?.unlockedAt ?? null,
      };
    }),
  });
}
