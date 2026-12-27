import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { awardXpAndCoins, evaluateAchievements } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const code =
    req.nextUrl.searchParams.get("language") ||
    user.languages[0]?.language?.code ||
    "fr";

  const lang = await prisma.language.findUnique({ where: { code } });
  if (!lang) return jsonError("Language not found", 404);

  const [locations, progress] = await Promise.all([
    prisma.learningLocation.findMany({
      where: { languageId: lang.id },
      orderBy: { orderIndex: "asc" },
    }),
    prisma.userLocationProgress.findMany({
      where: { userId: user.id, location: { languageId: lang.id } },
    }),
  ]);

  const progressMap = new Map(progress.map((p) => [p.locationId, p]));
  const totalXp = user.profile?.totalXp ?? 0;

  return jsonOk({
    languageCode: code,
    locations: locations.map((loc, idx) => {
      const p = progressMap.get(loc.id);
      const unlockedByXp = idx < 2 || totalXp >= loc.requiredXp;
      const status = p?.status || (unlockedByXp ? "UNLOCKED" : "LOCKED");
      return {
        ...loc,
        status,
        starsEarned: p?.starsEarned ?? 0,
        timesVisited: p?.timesVisited ?? 0,
      };
    }),
  });
}

const VisitLocationSchema = z.object({
  locationId: z.string().min(4),
  completedChallenge: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const parsed = VisitLocationSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid location request", 400);

  const loc = await prisma.learningLocation.findUnique({
    where: { id: parsed.data.locationId },
    include: { language: true },
  });
  if (!loc) return jsonError("Location not found", 404);

  const existing = await prisma.userLocationProgress.findUnique({
    where: { userId_locationId: { userId: user.id, locationId: loc.id } },
  });

  const totalXp = user.profile?.totalXp ?? 0;
  if (!existing && totalXp < loc.requiredXp && loc.orderIndex > 2) {
    return jsonError(`Earn ${loc.requiredXp} XP to unlock ${loc.name}.`, 403);
  }

  const alreadyCompleted = existing?.status === "COMPLETED";

  await prisma.$transaction(async (tx) => {
    await tx.userLocationProgress.upsert({
      where: { userId_locationId: { userId: user.id, locationId: loc.id } },
      update: {
        timesVisited: { increment: 1 },
        lastVisitedAt: new Date(),
        ...(parsed.data.completedChallenge
          ? {
              status: "COMPLETED",
              starsEarned: 3,
              completedAt: existing?.completedAt ?? new Date(),
            }
          : {}),
      },
      create: {
        userId: user.id,
        locationId: loc.id,
        status: parsed.data.completedChallenge ? "COMPLETED" : "UNLOCKED",
        starsEarned: parsed.data.completedChallenge ? 3 : 0,
        timesVisited: 1,
        lastVisitedAt: new Date(),
        completedAt: parsed.data.completedChallenge ? new Date() : null,
      },
    });

    if (parsed.data.completedChallenge && !alreadyCompleted) {
      await awardXpAndCoins(tx, {
        userId: user.id,
        xp: loc.rewardXp,
        coins: loc.rewardCoins,
        reason: `Completed location challenge: ${loc.name}`,
        referenceId: loc.id,
        idempotencyKey: `loc:${user.id}:${loc.id}`,
        languageCode: loc.language.code,
      });

      await tx.notification.create({
        data: {
          userId: user.id,
          type: "LOCATION",
          title: `Location Completed: ${loc.name}`,
          message: `You explored ${loc.name} and earned +${loc.rewardXp} XP and +${loc.rewardCoins} Coins!`,
          actionUrl: "/explore",
        },
      });
    }
  });

  await evaluateAchievements(user.id);
  return jsonOk({ updated: true, rewardGranted: parsed.data.completedChallenge && !alreadyCompleted });
}
