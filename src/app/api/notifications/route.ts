import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const [notifications, preference] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.notificationPreference.findUnique({ where: { userId: user.id } }),
  ]);

  return jsonOk({ notifications, preference });
}

const PatchNotifSchema = z.object({
  markAllRead: z.boolean().optional(),
  notificationId: z.string().optional(),
  preferences: z
    .object({
      dailyReminder: z.boolean().optional(),
      streakReminder: z.boolean().optional(),
      weeklySummary: z.boolean().optional(),
      achievementPush: z.boolean().optional(),
      browserPush: z.boolean().optional(),
      emailEnabled: z.boolean().optional(),
    })
    .optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const parsed = PatchNotifSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid notification update", 400);

  if (parsed.data.markAllRead) {
    await prisma.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() },
    });
  } else if (parsed.data.notificationId) {
    await prisma.notification.updateMany({
      where: { id: parsed.data.notificationId, userId: user.id },
      data: { readAt: new Date() },
    });
  }

  if (parsed.data.preferences) {
    await prisma.notificationPreference.upsert({
      where: { userId: user.id },
      update: parsed.data.preferences,
      create: { userId: user.id, ...parsed.data.preferences },
    });
  }

  return jsonOk({ updated: true });
}
