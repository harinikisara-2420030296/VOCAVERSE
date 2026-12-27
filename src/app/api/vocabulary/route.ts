import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";
import { calculateSM2 } from "@/lib/sm2";

export async function GET(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const code =
    req.nextUrl.searchParams.get("language") ||
    user.languages[0]?.language?.code ||
    "fr";
  const filter = req.nextUrl.searchParams.get("filter") || "all";
  const search = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();

  const lang = await prisma.language.findUnique({ where: { code } });
  if (!lang) return jsonError("Language not found", 404);

  const [allVocab, userProg] = await Promise.all([
    prisma.vocabulary.findMany({
      where: { languageId: lang.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.vocabularyProgress.findMany({
      where: { userId: user.id, vocabulary: { languageId: lang.id } },
    }),
  ]);

  const progMap = new Map(userProg.map((p) => [p.vocabularyId, p]));
  const now = new Date();

  let items = allVocab.map((v) => {
    const p = progMap.get(v.id);
    return {
      id: v.id,
      word: v.word,
      translation: v.translation,
      phonetic: v.phonetic,
      partOfSpeech: v.partOfSpeech,
      topicSlug: v.topicSlug,
      exampleSentence: v.exampleSentence,
      exampleTranslation: v.exampleTranslation,
      saved: Boolean(p),
      isFavourite: p?.isFavourite ?? false,
      masteryScore: p?.masteryScore ?? 0,
      wrongCount: p?.wrongCount ?? 0,
      nextReviewAt: p?.nextReviewAt ?? null,
      isDue: p ? p.nextReviewAt <= now : false,
      learnedAt: p?.learnedAt ?? null,
    };
  });

  if (filter === "saved") items = items.filter((i) => i.saved);
  if (filter === "favourites") items = items.filter((i) => i.isFavourite);
  if (filter === "due") items = items.filter((i) => i.isDue);
  if (search) {
    items = items.filter(
      (i) =>
        i.word.toLowerCase().includes(search) ||
        i.translation.toLowerCase().includes(search) ||
        i.topicSlug.toLowerCase().includes(search)
    );
  }

  return jsonOk({ languageCode: code, items });
}

const VocabActionSchema = z.object({
  vocabularyId: z.string().min(4),
  action: z.enum(["save", "toggle_favourite", "review"]),
  quality: z.number().int().min(0).max(5).optional(),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const parsed = VocabActionSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid vocabulary action", 400);

  const existing = await prisma.vocabularyProgress.findUnique({
    where: {
      userId_vocabularyId: {
        userId: user.id,
        vocabularyId: parsed.data.vocabularyId,
      },
    },
  });

  if (parsed.data.action === "save") {
    const vp = await prisma.vocabularyProgress.upsert({
      where: {
        userId_vocabularyId: {
          userId: user.id,
          vocabularyId: parsed.data.vocabularyId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        vocabularyId: parsed.data.vocabularyId,
      },
    });
    return jsonOk({ progress: vp });
  }

  if (parsed.data.action === "toggle_favourite") {
    const vp = await prisma.vocabularyProgress.upsert({
      where: {
        userId_vocabularyId: {
          userId: user.id,
          vocabularyId: parsed.data.vocabularyId,
        },
      },
      update: { isFavourite: !(existing?.isFavourite ?? false) },
      create: {
        userId: user.id,
        vocabularyId: parsed.data.vocabularyId,
        isFavourite: true,
      },
    });
    return jsonOk({ progress: vp });
  }

  const quality = parsed.data.quality ?? 4;
  const sm2 = calculateSM2({
    quality,
    repetitions: existing?.repetitions ?? 0,
    intervalDays: existing?.intervalDays ?? 1,
    easeFactor: existing?.easeFactor ?? 2.5,
  });

  const vp = await prisma.vocabularyProgress.upsert({
    where: {
      userId_vocabularyId: {
        userId: user.id,
        vocabularyId: parsed.data.vocabularyId,
      },
    },
    update: {
      ...sm2,
      wrongCount: quality < 3 ? { increment: 1 } : undefined,
      lastReviewedAt: new Date(),
    },
    create: {
      userId: user.id,
      vocabularyId: parsed.data.vocabularyId,
      ...sm2,
      wrongCount: quality < 3 ? 1 : 0,
      lastReviewedAt: new Date(),
    },
  });

  return jsonOk({ progress: vp });
}
