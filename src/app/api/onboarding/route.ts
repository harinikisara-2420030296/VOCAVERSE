import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { getCountryConfig } from "@/lib/countries";
import { prisma } from "@/lib/prisma";

const OnboardingSchema = z.object({
  targetLanguageCode: z.string().min(2).max(5),
  nativeLanguage: z.string().min(2).max(40).default("English"),
  proficiency: z.enum(["beginner", "basic", "intermediate", "advanced"]),
  dailyTargetMinutes: z.number().int().min(5).max(120),
  learningPurpose: z.string().min(2).max(40),
  preferredDifficulty: z.enum(["gentle", "standard", "challenging"]).default("standard"),
  countryEnvironment: z.string().min(2).max(20),
  seasonalTheme: z.enum(["classic", "christmas", "garden", "ocean", "space"]).default("classic"),
  companionOutfit: z.string().min(2).max(50).optional(),
  companionHeadphones: z.string().min(2).max(50).optional(),
  completedSteps: z.number().int().min(1).max(12).default(12),
  finalize: z.boolean().default(true),
});

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const pref = await prisma.onboardingPreference.findUnique({
    where: { userId: user.id },
  });
  return jsonOk({ preference: pref });
}

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = OnboardingSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid onboarding preferences", 400);
    }

    const data = parsed.data;
    const country = getCountryConfig(data.targetLanguageCode);
    const outfitSlug = data.companionOutfit || country.defaultOutfit;

    await prisma.$transaction(async (tx) => {
      await tx.onboardingPreference.upsert({
        where: { userId: user.id },
        update: {
          ...data,
          companionOutfit: outfitSlug,
          completedAt: data.finalize ? new Date() : null,
        },
        create: {
          userId: user.id,
          ...data,
          companionOutfit: outfitSlug,
          companionHeadphones: data.companionHeadphones || "sky-blue",
          completedAt: data.finalize ? new Date() : null,
        },
      });

      const language = await tx.language.findUnique({
        where: { code: country.code },
      });

      if (language) {
        await tx.userLanguage.updateMany({
          where: { userId: user.id },
          data: { isCurrent: false },
        });
        await tx.userLanguage.upsert({
          where: { userId_languageId: { userId: user.id, languageId: language.id } },
          update: {
            isCurrent: true,
            proficiency: data.proficiency,
            nativeLanguage: data.nativeLanguage,
            dailyTargetMins: data.dailyTargetMinutes,
            learningPurpose: data.learningPurpose,
            difficulty: data.preferredDifficulty,
          },
          create: {
            userId: user.id,
            languageId: language.id,
            isCurrent: true,
            proficiency: data.proficiency,
            nativeLanguage: data.nativeLanguage,
            dailyTargetMins: data.dailyTargetMinutes,
            learningPurpose: data.learningPurpose,
            difficulty: data.preferredDifficulty,
          },
        });

        const starterLocs = await tx.learningLocation.findMany({
          where: { languageId: language.id, orderIndex: { lte: 2 } },
        });
        for (const loc of starterLocs) {
          await tx.userLocationProgress.upsert({
            where: { userId_locationId: { userId: user.id, locationId: loc.id } },
            update: {},
            create: {
              userId: user.id,
              locationId: loc.id,
              status: "UNLOCKED",
            },
          });
        }
      }

      await tx.characterCustomization.upsert({
        where: { userId: user.id },
        update: {
          outfitSlug,
          headphonesSlug: data.companionHeadphones || "sky-blue",
        },
        create: {
          userId: user.id,
          outfitSlug,
          headphonesSlug: data.companionHeadphones || "sky-blue",
        },
      });

      const theme = await tx.theme.findUnique({
        where: { slug: data.seasonalTheme },
      });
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

      if (data.finalize) {
        await tx.user.update({
          where: { id: user.id },
          data: { onboardingCompleted: true },
        });
      }
    });

    return jsonOk({ saved: true, redirectTo: "/dashboard" });
  } catch (err) {
    console.error("[Onboarding Error]", err);
    return jsonError("Could not save onboarding preferences.", 500);
  }
}
