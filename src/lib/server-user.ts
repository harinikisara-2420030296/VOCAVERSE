import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "./auth";
import type { AppUserSummary } from "@/components/AppShell";

export async function requirePageUser(options?: {
  allowIncompleteOnboarding?: boolean;
}): Promise<AppUserSummary> {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }
  if (!options?.allowIncompleteOnboarding && !user.onboardingCompleted) {
    redirect("/onboarding");
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    profile: user.profile
      ? {
          fullName: user.profile.fullName,
          displayName: user.profile.displayName,
          totalXp: user.profile.totalXp,
          coins: user.profile.coins,
          lessonsDone: user.profile.lessonsDone,
          wordsLearned: user.profile.wordsLearned,
          accuracyAvg: user.profile.accuracyAvg,
          learningMinutes: user.profile.learningMinutes,
          avatarUrl: user.profile.avatarUrl,
        }
      : null,
    streak: user.streak
      ? {
          currentStreak: user.streak.currentStreak,
          longestStreak: user.streak.longestStreak,
          freezeCount: user.streak.freezeCount,
        }
      : null,
    heartBalance: user.heartBalance
      ? {
          currentHearts: user.heartBalance.currentHearts,
          maxHearts: user.heartBalance.maxHearts,
        }
      : null,
    settings: user.settings
      ? {
          musicEnabled: user.settings.musicEnabled,
          soundEffectsEnabled: user.settings.soundEffectsEnabled,
          musicVolume: user.settings.musicVolume,
          selectedTrack: user.settings.selectedTrack,
          reducedMotion: user.settings.reducedMotion,
          companionVisible: user.settings.companionVisible,
          heartSystemEnabled: user.settings.heartSystemEnabled,
          leaderboardVisible: user.settings.leaderboardVisible,
        }
      : null,
    characterCustomization: user.characterCustomization
      ? {
          outfitSlug: user.characterCustomization.outfitSlug,
          headphonesSlug: user.characterCustomization.headphonesSlug,
        }
      : null,
    roomCustomization: user.roomCustomization
      ? {
          lightingSlug: user.roomCustomization.lightingSlug,
          plantSlug: user.roomCustomization.plantSlug,
          deskObjectSlug: user.roomCustomization.deskObjectSlug,
        }
      : null,
    currentLanguage: user.languages[0]?.language
      ? {
          code: user.languages[0].language.code,
          name: user.languages[0].language.name,
          speechLang: user.languages[0].language.speechLang,
        }
      : null,
    activeTheme: user.userThemes[0]?.theme
      ? {
          slug: user.userThemes[0].theme.slug,
          name: user.userThemes[0].theme.name,
        }
      : null,
  };
}
