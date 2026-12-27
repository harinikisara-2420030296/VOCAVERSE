import { NextRequest } from "next/server";
import { z } from "zod";
import { conversationAgent } from "@/agents";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { getCountryConfig, LanguageCode } from "@/lib/countries";
import { LANGUAGE_BANKS } from "@/lib/curriculum/fallback-bank";
import { awardXpAndCoins } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

const CONVERSATION_SCENARIOS = [
  { slug: "ordering-coffee", name: "Ordering Coffee at a Café", character: "Café Waiter", icon: "☕" },
  { slug: "buying-clothes", name: "Buying Clothes at a Boutique", character: "Shop Assistant", icon: "👗" },
  { slug: "asking-directions", name: "Asking Directions in the City", character: "Friendly Local", icon: "🗺️" },
  { slug: "restaurant", name: "Ordering Dinner at a Restaurant", character: "Restaurant Server", icon: "🍽️" },
  { slug: "hotel", name: "Checking into a Hotel", character: "Hotel Receptionist", icon: "🏨" },
  { slug: "airport", name: "At the Airport Check-in", character: "Airport Agent", icon: "✈️" },
  { slug: "meeting-friends", name: "Meeting & Introducing Yourself", character: "New Friend", icon: "👋" },
];

export async function GET(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const sessionId = req.nextUrl.searchParams.get("sessionId");
  const languageCode = (user.languages[0]?.language?.code || "fr") as LanguageCode;

  if (sessionId) {
    const session = await prisma.conversationSession.findFirst({
      where: { id: sessionId, userId: user.id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!session) return jsonError("Conversation not found", 404);
    return jsonOk({ session, scenarios: CONVERSATION_SCENARIOS });
  }

  const sessions = await prisma.conversationSession.findMany({
    where: { userId: user.id, languageCode },
    orderBy: { updatedAt: "desc" },
    take: 10,
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  return jsonOk({
    languageCode,
    scenarios: CONVERSATION_SCENARIOS,
    sessions,
  });
}

const ConversationPostSchema = z.object({
  action: z.enum(["start", "message"]),
  sessionId: z.string().optional(),
  scenarioSlug: z.string().optional(),
  mode: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  message: z.string().min(1).max(600).optional(),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const rl = checkRateLimit(`conv:${user.id}`, 25, 60_000);
  if (!rl.allowed) return jsonError("Please wait a moment before sending another message.", 429);

  const body = await req.json();
  const parsed = ConversationPostSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid conversation request", 400);

  const languageCode = (user.languages[0]?.language?.code || "fr") as LanguageCode;
  const nativeLanguage = user.languages[0]?.nativeLanguage || "English";
  const country = getCountryConfig(languageCode);
  const bank = LANGUAGE_BANKS[languageCode] ?? LANGUAGE_BANKS.fr;

  if (parsed.data.action === "start") {
    const scenario =
      CONVERSATION_SCENARIOS.find((s) => s.slug === parsed.data.scenarioSlug) ??
      CONVERSATION_SCENARIOS[0];

    const openingText =
      scenario.slug === "ordering-coffee"
        ? bank.dialoguePairs[0].prompt
        : `${country.greeting} Welcome to ${country.cityName}! (${scenario.name})`;
    const openingTranslation =
      scenario.slug === "ordering-coffee"
        ? bank.dialoguePairs[0].promptTranslation
        : `Hello! Welcome to ${country.cityName}!`;

    const session = await prisma.conversationSession.create({
      data: {
        userId: user.id,
        languageCode,
        scenarioSlug: scenario.slug,
        scenarioName: scenario.name,
        mode: parsed.data.mode,
        character: scenario.character,
        messages: {
          create: {
            sender: "AI",
            content: openingText,
            translation: openingTranslation,
            source: "scenario_opening",
          },
        },
      },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    return jsonOk({ session });
  }

  // action === "message"
  if (!parsed.data.sessionId || !parsed.data.message) {
    return jsonError("sessionId and message are required", 400);
  }

  const session = await prisma.conversationSession.findFirst({
    where: { id: parsed.data.sessionId, userId: user.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) return jsonError("Conversation session not found", 404);

  const userMsg = await prisma.conversationMessage.create({
    data: {
      sessionId: session.id,
      sender: "USER",
      content: parsed.data.message,
      source: "user",
    },
  });

  const replyResult = await conversationAgent({
    userId: user.id,
    languageCode,
    nativeLanguage,
    scenarioSlug: session.scenarioSlug,
    scenarioName: session.scenarioName,
    mode: session.mode as "beginner" | "intermediate" | "advanced",
    userMessage: parsed.data.message,
    history: session.messages.map((m) => ({
      sender: m.sender,
      content: m.content,
    })),
  });

  const aiMsg = await prisma.conversationMessage.create({
    data: {
      sessionId: session.id,
      sender: "AI",
      content: replyResult.data.reply,
      translation: replyResult.data.translation,
      correction: replyResult.data.correction ?? null,
      grammarTip: replyResult.data.grammarTip ?? null,
      vocabulary: replyResult.data.newVocabulary ?? undefined,
      source: replyResult.source,
    },
  });

  await prisma.$transaction(async (tx) => {
    await tx.conversationSession.update({
      where: { id: session.id },
      data: { turnsCount: { increment: 1 } },
    });

    await awardXpAndCoins(tx, {
      userId: user.id,
      xp: 8,
      coins: 2,
      reason: `Conversation turn (${session.scenarioName})`,
      referenceId: session.id,
      languageCode,
    });
  });

  return jsonOk({
    userMessage: userMsg,
    aiMessage: aiMsg,
    hint: replyResult.data.hint,
    source: replyResult.source,
  });
}
