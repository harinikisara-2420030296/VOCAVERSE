import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { getCountryConfig } from "@/lib/countries";
import { prisma } from "@/lib/prisma";

const SettingsPatchSchema = z.object({
  languageCode: z.string().min(2).max(5).optional(),
  seasonalTheme: z.enum(["classic", "christmas", "garden", "ocean", "space"]).optional(),
  proficiency: z.enum(["beginner", "basic", "intermediate", "advanced"]).optional(),
  nativeLanguage: z.string().min(2).max(40).optional(),
  dailyTargetMinutes: z.number().int().min(5).max(120).optional(),
  musicEnabled: z.boolean().optional(),
  soundEffectsEnabled: z.boolean().optional(),
  musicVolume: z.number().min(0).max(1).optional(),
  selectedTrack: z.string().optional(),
  reducedMotion: z.boolean().optional(),
  companionVisible: z.boolean().optional(),
  heartSystemEnabled: z.boolean().optional(),
  leaderboardVisible: z.boolean().optional(),
  autoPlayAudio: z.boolean().optional(),
  speechSpeed: z.number().min(0.5).max(1.5).optional(),
  outfitSlug: z.string().optional(),
  headphonesSlug: z.string().optional(),
  hairAccessory: z.string().optional(),
  lightingSlug: z.string().optional(),
  plantSlug: z.string().optional(),
  deskObjectSlug: z.string().optional(),
});

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  return jsonOk({
    settings: user.settings,
    characterCustomization: user.characterCustomization,
    roomCustomization: user.roomCustomization,
    activeTheme: user.userThemes[0]?.theme?.slug ?? "classic",
    currentLanguage: user.languages[0]?.language?.code ?? "fr",
  });
}

export async function PATCH(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = SettingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid settings payload", 400);
    }

    const d = parsed.data;

    await prisma.$transaction(async (tx) => {
      // Switch active language + adapt character outfit & unlock starter locations
      if (d.languageCode) {
        const lang = await tx.language.findUnique({ where: { code: d.languageCode } });
        if (lang) {
          await tx.userLanguage.updateMany({
            where: { userId: user.id },
            data: { isCurrent: false },
          });
          await tx.userLanguage.upsert({
            where: { userId_languageId: { userId: user.id, languageId: lang.id } },
            update: { isCurrent: true },
            create: { userId: user.id, languageId: lang.id, isCurrent: true },
          });

          const country = getCountryConfig(lang.code);
          await tx.characterCustomization.upsert({
            where: { userId: user.id },
            update: { outfitSlug: country.defaultOutfit },
            create: { userId: user.id, outfitSlug: country.defaultOutfit },
          });

          const starterLocs = await tx.learningLocation.findMany({
            where: { languageId: lang.id, orderIndex: { lte: 2 } },
          });
          for (const loc of starterLocs) {
            await tx.userLocationProgress.upsert({
              where: { userId_locationId: { userId: user.id, locationId: loc.id } },
              update: {},
              create: { userId: user.id, locationId: loc.id, status: "UNLOCKED" },
            });
          }
        }
      }

      if (d.proficiency || d.nativeLanguage || d.dailyTargetMinutes) {
        const activeUserLang = await tx.userLanguage.findFirst({
          where: { userId: user.id, isCurrent: true },
        });
        if (activeUserLang) {
          await tx.userLanguage.update({
            where: { id: activeUserLang.id },
            data: {
              ...(d.proficiency ? { proficiency: d.proficiency } : {}),
              ...(d.nativeLanguage ? { nativeLanguage: d.nativeLanguage } : {}),
              ...(d.dailyTargetMinutes ? { dailyTargetMins: d.dailyTargetMinutes } : {}),
            },
          });
        }
        if (d.dailyTargetMinutes) {
          await tx.onboardingPreference.updateMany({
            where: { userId: user.id },
            data: { dailyTargetMinutes: d.dailyTargetMinutes },
          });
        }
      }

      if (d.seasonalTheme) {
        const theme = await tx.theme.findUnique({ where: { slug: d.seasonalTheme } });
        if (theme) {
          await tx.userTheme.updateMany({
            where: { userId: user.id },
            data: { isActive: false },
          });
          await tx.userTheme.upsert({
            where: { userId_themeId: { userId: user.id, themeId: theme.id } },
            update: { isActive: true },
            create: { userId: user.id, themeId: theme.id, isActive: true },
          });
        }
      }

      const settingsFields = {
        ...(d.musicEnabled !== undefined ? { musicEnabled: d.musicEnabled } : {}),
        ...(d.soundEffectsEnabled !== undefined
          ? { soundEffectsEnabled: d.soundEffectsEnabled }
          : {}),
        ...(d.musicVolume !== undefined ? { musicVolume: d.musicVolume } : {}),
        ...(d.selectedTrack !== undefined ? { selectedTrack: d.selectedTrack } : {}),
        ...(d.reducedMotion !== undefined ? { reducedMotion: d.reducedMotion } : {}),
        ...(d.companionVisible !== undefined ? { companionVisible: d.companionVisible } : {}),
        ...(d.heartSystemEnabled !== undefined
          ? { heartSystemEnabled: d.heartSystemEnabled }
          : {}),
        ...(d.leaderboardVisible !== undefined
          ? { leaderboardVisible: d.leaderboardVisible }
          : {}),
        ...(d.autoPlayAudio !== undefined ? { autoPlayAudio: d.autoPlayAudio } : {}),
        ...(d.speechSpeed !== undefined ? { speechSpeed: d.speechSpeed } : {}),
      };

      if (Object.keys(settingsFields).length > 0) {
        await tx.userSettings.upsert({
          where: { userId: user.id },
          update: settingsFields,
          create: { userId: user.id, ...settingsFields },
        });
      }

      if (d.outfitSlug || d.headphonesSlug || d.hairAccessory) {
        await tx.characterCustomization.upsert({
          where: { userId: user.id },
          update: {
            ...(d.outfitSlug ? { outfitSlug: d.outfitSlug } : {}),
            ...(d.headphonesSlug ? { headphonesSlug: d.headphonesSlug } : {}),
            ...(d.hairAccessory ? { hairAccessory: d.hairAccessory } : {}),
          },
          create: {
            userId: user.id,
            outfitSlug: d.outfitSlug || "paris-beret",
            headphonesSlug: d.headphonesSlug || "sky-blue",
            hairAccessory: d.hairAccessory || "none",
          },
        });
      }

      if (d.lightingSlug || d.plantSlug || d.deskObjectSlug) {
        await tx.roomCustomization.upsert({
          where: { userId: user.id },
          update: {
            ...(d.lightingSlug ? { lightingSlug: d.lightingSlug } : {}),
            ...(d.plantSlug ? { plantSlug: d.plantSlug } : {}),
            ...(d.deskObjectSlug ? { deskObjectSlug: d.deskObjectSlug } : {}),
          },
          create: {
            userId: user.id,
            lightingSlug: d.lightingSlug || "warm-lamp",
            plantSlug: d.plantSlug || "lavender-pot",
            deskObjectSlug: d.deskObjectSlug || "notebook-coffee",
          },
        });
      }
    });

    return jsonOk({ updated: true });
  } catch (err) {
    console.error("[Settings PATCH Error]", err);
    return jsonError("Could not update settings.", 500);
  }
}
