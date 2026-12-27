import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "./auth";
import { getCountryConfig } from "./countries";
import { prisma } from "./prisma";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status });
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export async function requireAuthUser() {
  const user = await getAuthenticatedUser();
  if (!user) return null;
  return user;
}

export async function bootstrapUserDefaults(params: {
  userId: string;
  fullName: string;
  username: string;
  languageCode?: string;
}) {
  const langCode = params.languageCode || "fr";
  const country = getCountryConfig(langCode);

  await prisma.$transaction(async (tx) => {
    await tx.userProfile.upsert({
      where: { userId: params.userId },
      update: {},
      create: {
        userId: params.userId,
        fullName: params.fullName,
        displayName: params.fullName.split(" ")[0] || params.username,
        coins: 120,
        totalXp: 0,
      },
    });

    await tx.userSettings.upsert({
      where: { userId: params.userId },
      update: {},
      create: { userId: params.userId },
    });

    await tx.streak.upsert({
      where: { userId: params.userId },
      update: {},
      create: { userId: params.userId, currentStreak: 1, longestStreak: 1, historyDates: [] },
    });

    await tx.heartBalance.upsert({
      where: { userId: params.userId },
      update: {},
      create: { userId: params.userId, currentHearts: 5, maxHearts: 5 },
    });

    await tx.characterCustomization.upsert({
      where: { userId: params.userId },
      update: {},
      create: {
        userId: params.userId,
        outfitSlug: country.defaultOutfit,
        headphonesSlug: "sky-blue",
      },
    });

    await tx.roomCustomization.upsert({
      where: { userId: params.userId },
      update: {},
      create: { userId: params.userId },
    });

    await tx.notificationPreference.upsert({
      where: { userId: params.userId },
      update: {},
      create: { userId: params.userId },
    });

    const classicTheme = await tx.theme.findUnique({ where: { slug: "classic" } });
    if (classicTheme) {
      await tx.userTheme.upsert({
        where: { userId_themeId: { userId: params.userId, themeId: classicTheme.id } },
        update: { isActive: true },
        create: { userId: params.userId, themeId: classicTheme.id, isActive: true },
      });
    }

    const lang = await tx.language.findUnique({ where: { code: langCode } });
    if (lang) {
      await tx.userLanguage.upsert({
        where: { userId_languageId: { userId: params.userId, languageId: lang.id } },
        update: { isCurrent: true },
        create: { userId: params.userId, languageId: lang.id, isCurrent: true },
      });

      const firstLocations = await tx.learningLocation.findMany({
        where: { languageId: lang.id, orderIndex: { lte: 2 } },
      });
      for (const loc of firstLocations) {
        await tx.userLocationProgress.upsert({
          where: { userId_locationId: { userId: params.userId, locationId: loc.id } },
          update: {},
          create: {
            userId: params.userId,
            locationId: loc.id,
            status: "UNLOCKED",
          },
        });
      }
    }

    await tx.notification.create({
      data: {
        userId: params.userId,
        type: "WELCOME",
        title: "Welcome to VocaVerse!",
        message: "Your interactive learning room is ready. Complete your first lesson to earn XP & coins!",
        actionUrl: "/dashboard",
      },
    });
  });
}
