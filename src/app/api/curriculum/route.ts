import { NextRequest } from "next/server";
import { languageTutorAgent } from "@/agents";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { LanguageCode } from "@/lib/countries";
import { LANGUAGE_BANKS } from "@/lib/curriculum/fallback-bank";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const code = (req.nextUrl.searchParams.get("language") ||
    user.languages[0]?.language?.code ||
    "fr") as LanguageCode;

  const lang = await prisma.language.findUnique({ where: { code } });
  if (!lang) return jsonError("Language not found", 404);

  const [units, topics, progress] = await Promise.all([
    prisma.unit.findMany({
      where: { languageId: lang.id },
      orderBy: { orderIndex: "asc" },
      include: { lessons: { orderBy: { orderIndex: "asc" }, include: { topic: true } } },
    }),
    prisma.topic.findMany({ where: { languageId: lang.id } }),
    prisma.learningProgress.findMany({ where: { userId: user.id } }),
  ]);

  const progressMap = new Map(progress.map((p) => [p.topicId, p]));
  const bank = LANGUAGE_BANKS[code] ?? LANGUAGE_BANKS.fr;

  return jsonOk({
    language: lang,
    units,
    topics: topics.map((t) => ({
      ...t,
      masteryLevel: progressMap.get(t.id)?.masteryLevel ?? "NEW",
      masteryScore: progressMap.get(t.id)?.masteryScore ?? 0,
    })),
    grammarGuides: bank.grammar,
  });
}

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = (await req.json()) as { concept?: string; languageCode?: LanguageCode };
  if (!body.concept) return jsonError("Concept is required", 400);

  const languageCode = (body.languageCode ||
    user.languages[0]?.language?.code ||
    "fr") as LanguageCode;
  const nativeLanguage = user.languages[0]?.nativeLanguage || "English";

  const result = await languageTutorAgent({
    userId: user.id,
    languageCode,
    nativeLanguage,
    concept: body.concept,
  });

  return jsonOk(result);
}
