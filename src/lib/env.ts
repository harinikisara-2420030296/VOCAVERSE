export type AIProviderName = "gemini" | "anthropic" | "openai";

export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export function getAuthSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    "vocaverse-dev-only-secret-change-in-production-32chars";
  return new TextEncoder().encode(secret);
}

export function getConfiguredAIProvider(): AIProviderName {
  const raw = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  if (raw === "anthropic" || raw === "claude") return "anthropic";
  if (raw === "openai") return "openai";
  return "gemini";
}

export function isProviderKeyConfigured(provider: AIProviderName): boolean {
  if (provider === "gemini") return Boolean(process.env.GEMINI_API_KEY?.trim());
  if (provider === "anthropic") return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  if (provider === "openai") return Boolean(process.env.OPENAI_API_KEY?.trim());
  return false;
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getSystemDiagnostics() {
  const aiProvider = getConfiguredAIProvider();
  return {
    aiProvider,
    aiConfigured: isProviderKeyConfigured(aiProvider),
    googleOAuthConfigured: isGoogleOAuthConfigured(),
    emailConfigured: isEmailConfigured(),
    supabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
    speechScoringConfigured: Boolean(process.env.SPEECH_SCORING_API_URL?.trim()),
  };
}
