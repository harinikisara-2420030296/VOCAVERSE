import { NextRequest } from "next/server";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { getMonthPeriodKey, getWeekPeriodKey } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const scope = req.nextUrl.searchParams.get("scope") || "weekly"; // weekly | monthly | alltime | friends
  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") || "1"));
  const limit = 20;
  const skip = (page - 1) * limit;

  const periodKey =
    scope === "monthly"
      ? getMonthPeriodKey()
      : scope === "alltime"
        ? "ALL"
        : getWeekPeriodKey();

  const dbScope = scope === "friends" ? "weekly" : scope;

  let friendIds: string[] | undefined;
  if (scope === "friends") {
    const connections = await prisma.friendConnection.findMany({
      where: {
        OR: [{ initiatorId: user.id }, { receiverId: user.id }],
        status: "ACCEPTED",
      },
    });
    friendIds = Array.from(
      new Set([
        user.id,
        ...connections.map((c) =>
          c.initiatorId === user.id ? c.receiverId : c.initiatorId
        ),
      ])
    );
  }

  const entries = await prisma.leaderboardEntry.findMany({
    where: {
      scope: dbScope,
      periodKey,
      ...(friendIds ? { userId: { in: friendIds } } : {}),
      user: {
        isActive: true,
        settings: { leaderboardVisible: true },
      },
    },
    orderBy: { xpScore: "desc" },
    skip,
    take: limit,
    include: {
      user: {
        select: {
          id: true,
          username: true,
          profile: { select: { displayName: true, avatarUrl: true } },
        },
      },
    },
  });

  return jsonOk({
    scope,
    page,
    entries: entries.map((e, idx) => ({
      rank: skip + idx + 1,
      userId: e.userId,
      username: e.user.username,
      displayName: e.user.profile?.displayName ?? e.user.username,
      avatarUrl: e.user.profile?.avatarUrl ?? null,
      xp: e.xpScore,
      streak: e.streak,
      isCurrentUser: e.userId === user.id,
    })),
  });
}
