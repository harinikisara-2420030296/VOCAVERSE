import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { getSystemDiagnostics } from "@/lib/env";

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  return jsonOk({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      emailVerified: Boolean(user.emailVerified),
      onboardingCompleted: user.onboardingCompleted,
      profile: user.profile,
      settings: user.settings,
      streak: user.streak,
      heartBalance: user.heartBalance,
      characterCustomization: user.characterCustomization,
      roomCustomization: user.roomCustomization,
      onboardingPreference: user.onboardingPreference,
      currentLanguage: user.languages[0]?.language ?? null,
      userLanguage: user.languages[0] ?? null,
      activeTheme: user.userThemes[0]?.theme ?? null,
    },
    diagnostics: getSystemDiagnostics(),
  });
}
