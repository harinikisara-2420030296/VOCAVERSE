import { NextRequest } from "next/server";
import { z } from "zod";
import { speakingCoachAgent } from "@/agents";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { LanguageCode } from "@/lib/countries";
import { LANGUAGE_BANKS } from "@/lib/curriculum/fallback-bank";
import { awardXpAndCoins, evaluateAchievements } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const code = (user.languages[0]?.language?.code || "fr") as LanguageCode;
  const bank = LANGUAGE_BANKS[code] ?? LANGUAGE_BANKS.fr;

  const attempts = await prisma.speakingAttempt.findMany({
    where: { userId: user.id, languageCode: code },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  return jsonOk({
    languageCode: code,
    speechLang: user.languages[0]?.language?.speechLang || "fr-FR",
    prompts: [
      ...bank.vocabulary.slice(0, 6).map((v) => ({
        phrase: v.word,
        translation: v.translation,
        phonetic: v.phonetic,
        type: "word",
      })),
      ...bank.sentences.map((s) => ({
        phrase: s.target,
        translation: s.translation,
        phonetic: s.pronunciation,
        type: "sentence",
      })),
    ],
    recentAttempts: attempts,
  });
}

const SpeakingSubmitSchema = z.object({
  expectedText: z.string().min(1).max(300),
  recognizedText: z.string().max(300),
  provider: z.string().default("web-speech-api"),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const rl = checkRateLimit(`speaking:${user.id}`, 30, 60_000);
  if (!rl.allowed) return jsonError("Too many speaking requests.", 429);

  const body = await req.json();
  const parsed = SpeakingSubmitSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid speaking submission", 400);

  const languageCode = (user.languages[0]?.language?.code || "fr") as LanguageCode;

  const evaluation = await speakingCoachAgent({
    userId: user.id,
    languageCode,
    expectedText: parsed.data.expectedText,
    recognizedText: parsed.data.recognizedText,
  });

  const xp = evaluation.isAcceptable ? 15 : 5;

  await prisma.$transaction(async (tx) => {
    await tx.speakingAttempt.create({
      data: {
        userId: user.id,
        languageCode,
        expectedText: parsed.data.expectedText,
        recognizedText: parsed.data.recognizedText,
        similarityScore: evaluation.score,
        feedback: evaluation.feedback,
        provider: parsed.data.provider,
      },
    });

    await awardXpAndCoins(tx, {
      userId: user.id,
      xp,
      coins: evaluation.isAcceptable ? 3 : 0,
      reason: "Speaking practice attempt",
      languageCode,
    });
  });

  await evaluateAchievements(user.id);

  return jsonOk({ ...evaluation, xpAwarded: xp });
}
