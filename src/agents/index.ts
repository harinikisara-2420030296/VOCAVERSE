import { invokeStructuredAI } from "../lib/ai/provider";
import {
  ConversationReply,
  ConversationReplySchema,
  GeneratedExercise,
  GeneratedExerciseBatchSchema,
  SpeakingFeedbackSchema,
  TutorExplanation,
  TutorExplanationSchema,
} from "../lib/ai/schemas";
import { getCountryConfig, LanguageCode } from "../lib/countries";
import {
  buildCuratedExercises,
  LANGUAGE_BANKS,
} from "../lib/curriculum/fallback-bank";
import { prisma } from "../lib/prisma";
import {
  computeMasteryLevel,
  computeWordSimilarity,
  recommendDifficulty,
} from "../lib/sm2";

// ============================================================
// AGENT 1: LESSON GENERATOR
// ============================================================
export async function lessonGeneratorAgent(params: {
  userId: string;
  languageCode: LanguageCode;
  nativeLanguage: string;
  proficiency: string;
  difficulty: "beginner" | "elementary" | "intermediate" | "advanced";
  topicSlug: string;
  count: number;
  excludeQuestions?: string[];
  preferredTypes?: string[];
}): Promise<{
  exercises: GeneratedExercise[];
  source: "ai" | "fallback";
  provider: string;
}> {
  const country = getCountryConfig(params.languageCode);
  const batchSize = Math.min(params.count, 10);

  const aiResult = await invokeStructuredAI({
    userId: params.userId,
    agentName: "lesson_generator",
    schema: GeneratedExerciseBatchSchema,
    systemPrompt: `You are VocaVerse's Lesson Generator AI Agent. Generate original, pedagogically accurate ${country.name} exercises for a ${params.proficiency} learner whose native language is ${params.nativeLanguage}. Never copy proprietary Duolingo content. Always output valid JSON matching { "exercises": [...] }.`,
    userPrompt: JSON.stringify({
      language: country.name,
      nativeLanguage: params.nativeLanguage,
      proficiency: params.proficiency,
      difficulty: params.difficulty,
      topic: params.topicSlug,
      quantity: batchSize,
      avoidRepeatingQuestions: (params.excludeQuestions ?? []).slice(-12),
      preferredExerciseTypes: params.preferredTypes ?? [
        "multiple_choice",
        "translation",
        "word_arrangement",
        "fill_in_blank",
        "listening",
        "speaking",
        "missing_letters",
        "sentence_correction",
        "conversation_completion",
      ],
    }),
  });

  if (aiResult.ok && aiResult.data) {
    const aiExercises: GeneratedExercise[] = aiResult.data.exercises.map((e) => ({
      ...e,
      xpReward: e.xpReward ?? 10,
    }));
    if (aiExercises.length < params.count) {
      const topUp = buildCuratedExercises({
        languageCode: params.languageCode,
        nativeLanguage: params.nativeLanguage,
        topicSlug: params.topicSlug,
        difficulty: params.difficulty,
        count: params.count - aiExercises.length,
        excludeQuestions: [
          ...(params.excludeQuestions ?? []),
          ...aiExercises.map((e) => e.question),
        ],
        preferredTypes: params.preferredTypes,
      });
      return {
        exercises: [...aiExercises, ...topUp],
        source: "ai",
        provider: aiResult.provider,
      };
    }
    return {
      exercises: aiExercises.slice(0, params.count),
      source: "ai",
      provider: aiResult.provider,
    };
  }

  const fallback = buildCuratedExercises({
    languageCode: params.languageCode,
    nativeLanguage: params.nativeLanguage,
    topicSlug: params.topicSlug,
    difficulty: params.difficulty,
    count: params.count,
    excludeQuestions: params.excludeQuestions,
    preferredTypes: params.preferredTypes,
  });

  return {
    exercises: fallback,
    source: "fallback",
    provider: aiResult.provider,
  };
}

// ============================================================
// AGENT 2: LANGUAGE TUTOR (Step-by-Step Grammar & Explanations)
// ============================================================
export async function languageTutorAgent(params: {
  userId: string;
  languageCode: LanguageCode;
  nativeLanguage: string;
  concept: string;
}): Promise<{ guide: TutorExplanation; source: "ai" | "fallback" }> {
  const country = getCountryConfig(params.languageCode);
  const bank = LANGUAGE_BANKS[params.languageCode] ?? LANGUAGE_BANKS.fr;

  const aiResult = await invokeStructuredAI({
    userId: params.userId,
    agentName: "language_tutor",
    schema: TutorExplanationSchema,
    systemPrompt: `You are VocaVerse's Language Tutor Agent. Explain ${country.name} grammar and words clearly to a beginner in ${params.nativeLanguage}. Include meaning, when to use it, sentence placement, pronunciation, spelling, at least 3 examples, common mistakes, and real-life usage.`,
    userPrompt: `Explain "${params.concept}" in ${country.name} for a ${params.nativeLanguage} speaker.`,
  });

  if (aiResult.ok && aiResult.data) {
    return { guide: aiResult.data, source: "ai" };
  }

  const matchedGrammar = bank.grammar.find(
    (g) =>
      g.conceptKey.toLowerCase().includes(params.concept.toLowerCase()) ||
      g.topicSlug.toLowerCase().includes(params.concept.toLowerCase()) ||
      g.title.toLowerCase().includes(params.concept.toLowerCase())
  );

  if (matchedGrammar) {
    return { guide: matchedGrammar.guide, source: "fallback" };
  }

  const matchedVocab = bank.vocabulary.find((v) =>
    v.word.toLowerCase().includes(params.concept.toLowerCase()) ||
    v.translation.toLowerCase().includes(params.concept.toLowerCase())
  );

  return {
    guide: {
      wordOrConcept: matchedVocab?.word ?? params.concept,
      meaning:
        matchedVocab?.translation ??
        `Key ${country.name} expression used in everyday conversation.`,
      whenToUse: `Use "${matchedVocab?.word ?? params.concept}" during polite ${country.name} interactions.`,
      sentencePlacement:
        "Can stand on its own as a phrase or appear naturally inside a polite sentence.",
      pronunciation: matchedVocab?.phonetic ?? "Use the audio button to hear native cadence",
      spelling: matchedVocab?.word ?? params.concept,
      examples: [
        {
          target: matchedVocab?.exampleSentence ?? bank.vocabulary[0].exampleSentence,
          translation:
            matchedVocab?.exampleTranslation ?? bank.vocabulary[0].exampleTranslation,
          pronunciation: matchedVocab?.phonetic,
        },
        {
          target: bank.vocabulary[1]?.exampleSentence ?? bank.vocabulary[0].exampleSentence,
          translation:
            bank.vocabulary[1]?.exampleTranslation ?? bank.vocabulary[0].exampleTranslation,
        },
        {
          target: bank.vocabulary[2]?.exampleSentence ?? bank.vocabulary[0].exampleSentence,
          translation:
            bank.vocabulary[2]?.exampleTranslation ?? bank.vocabulary[0].exampleTranslation,
        },
      ],
      commonMistakes: [
        "Skipping polite framing words like 'please' or 'thank you' in shops and cafés.",
      ],
      realLifeUsage: `Commonly heard in ${country.cityName} cafés, bakeries, and everyday greetings.`,
    },
    source: "fallback",
  };
}

// ============================================================
// AGENT 3: SPEAKING COACH
// ============================================================
export async function speakingCoachAgent(params: {
  userId: string;
  languageCode: LanguageCode;
  expectedText: string;
  recognizedText: string;
}) {
  const country = getCountryConfig(params.languageCode);
  const sim = computeWordSimilarity(params.expectedText, params.recognizedText);

  const aiResult = await invokeStructuredAI({
    userId: params.userId,
    agentName: "speaking_coach",
    schema: SpeakingFeedbackSchema,
    systemPrompt: `You are VocaVerse's Speaking Coach Agent for ${country.name}. Give encouraging, honest feedback based only on the recognized text vs expected phrase. Do not claim phoneme-level acoustic precision if only transcript text is provided.`,
    userPrompt: JSON.stringify({
      expectedText: params.expectedText,
      recognizedText: params.recognizedText,
      wordMatchPercent: sim.score,
      missingWords: sim.missingWords,
    }),
  });

  if (aiResult.ok && aiResult.data) {
    return { ...aiResult.data, source: "ai" as const };
  }

  const isAcceptable = sim.score >= 70;
  return {
    isAcceptable,
    score: sim.score,
    missingWords: sim.missingWords,
    feedback: isAcceptable
      ? `Great job! Your speech matched "${params.expectedText}" (${sim.score}% word match).`
      : params.recognizedText.trim().length === 0
        ? "We didn't catch clear words yet—try speaking closer to the microphone or use slow playback first."
        : `Almost there! You said "${params.recognizedText}". Try focusing on: ${
            sim.missingWords.join(", ") || params.expectedText
          }.`,
    pronunciationTip:
      "Listen at slow speed once, break the phrase into syllables, and repeat steadily.",
    source: "fallback" as const,
  };
}

// ============================================================
// AGENT 4: ADAPTIVE LEARNING AGENT
// ============================================================
export async function adaptiveLearningAgent(userId: string, languageCode: LanguageCode) {
  const lang = await prisma.language.findUnique({ where: { code: languageCode } });
  if (!lang) {
    return {
      recommendedDifficulty: "beginner" as const,
      weakTopics: [] as Array<{ topicSlug: string; topicName: string; accuracy: number; masteryLevel: string }>,
      recommendedFocus: "greetings",
      speakingAccuracy: 0,
      listeningAccuracy: 0,
    };
  }

  const [topicProgress, speakingAttempts, listeningAttempts] = await Promise.all([
    prisma.learningProgress.findMany({
      where: { userId, topic: { languageId: lang.id } },
      include: { topic: true },
    }),
    prisma.speakingAttempt.findMany({
      where: { userId, languageCode },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.listeningAttempt.findMany({
      where: { userId, languageCode },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  let totalAttempts = 0;
  let totalCorrect = 0;
  const weakTopics: Array<{
    topicSlug: string;
    topicName: string;
    accuracy: number;
    masteryLevel: string;
  }> = [];

  for (const tp of topicProgress) {
    totalAttempts += tp.attemptsCount;
    totalCorrect += tp.correctCount;
    const acc =
      tp.attemptsCount > 0 ? Math.round((tp.correctCount / tp.attemptsCount) * 100) : 0;
    if (tp.attemptsCount > 0 && acc < 75) {
      weakTopics.push({
        topicSlug: tp.topic.slug,
        topicName: tp.topic.name,
        accuracy: acc,
        masteryLevel: computeMasteryLevel(tp.attemptsCount, tp.correctCount),
      });
    }
  }

  weakTopics.sort((a, b) => a.accuracy - b.accuracy);

  const recentAccuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0.7;
  const currentDiff = topicProgress[0]?.currentDifficulty ?? "beginner";
  const recommendedDifficulty = recommendDifficulty(
    recentAccuracy,
    totalAttempts,
    currentDiff
  );

  const speakingAccuracy =
    speakingAttempts.length > 0
      ? Math.round(
          speakingAttempts.reduce((acc, s) => acc + s.similarityScore, 0) /
            speakingAttempts.length
        )
      : 0;

  const listeningAccuracy =
    listeningAttempts.length > 0
      ? Math.round(
          (listeningAttempts.filter((l) => l.isCorrect).length /
            listeningAttempts.length) *
            100
        )
      : 0;

  return {
    recommendedDifficulty,
    weakTopics,
    recommendedFocus: weakTopics[0]?.topicSlug ?? "ordering-coffee",
    speakingAccuracy,
    listeningAccuracy,
  };
}

// ============================================================
// AGENT 5: CONVERSATION AGENT ("Talk to the World")
// ============================================================
const SCENARIO_SCRIPTS: Record<
  string,
  {
    roleName: string;
    turns: Array<{
      replyByLang: Partial<Record<LanguageCode, string>>;
      translation: string;
      hint: string;
    }>;
  }
> = {
  "ordering-coffee": {
    roleName: "Café Waiter",
    turns: [
      {
        replyByLang: {
          fr: "Très bien ! Vous voulez du sucre ou un croissant avec votre café ?",
          hi: "बहुत बढ़िया! क्या आपको चाय के साथ समोसा या चीनी चाहिए?",
          es: "¡Muy bien! ¿Quiere azúcar o un croissant con su café?",
          de: "Sehr gut! Möchten Sie Zucker oder ein Croissant zu Ihrem Kaffee?",
          ja: "かしこまりました！お砂糖やクロワッサンはいかがですか？",
          ko: "네, 알겠습니다! 설탕이나 크루아상도 드릴까요?",
          it: "Perfetto! Vuole dello zucchero o un cornetto con il caffè?",
          pt: "Muito bem! Quer açúcar ou um pastel de nata com o café?",
          en: "Wonderful! Would you like milk, sugar, or a pastry with your coffee?",
          zh: "好的！您的咖啡要加糖吗，还是再来一个牛角包？",
        },
        translation: "Very well! Would you like sugar or a pastry with your coffee?",
        hint: "Say yes or no politely, e.g. 'Yes, please' or 'No, thank you'.",
      },
      {
        replyByLang: {
          fr: "Parfait ! Ça fait quatre euros, s'il vous plaît. Bonne journée !",
          hi: "ठीक है! इसके चालीस रुपये हुए। आपका दिन शुभ हो!",
          es: "¡Perfecto! Son cuatro euros, por favor. ¡Que tenga un buen día!",
          de: "Perfekt! Das macht vier Euro, bitte. Schönen Tag noch!",
          ja: "ありがとうございます！四百円になります。良い一日を！",
          ko: "좋아요! 사천 원입니다. 좋은 하루 보내세요!",
          it: "Perfetto! Sono quattro euro, per favore. Buona giornata!",
          pt: "Perfeito! São quatro euros, por favor. Tenha um ótimo dia!",
          en: "Perfect! That will be four pounds, please. Have a lovely day!",
          zh: "太好了！一共三十元。祝您今天愉快！",
        },
        translation: "Perfect! That will be four euros/units, please. Have a great day!",
        hint: "Say 'Thank you very much! Goodbye!'",
      },
    ],
  },
};

export async function conversationAgent(params: {
  userId: string;
  languageCode: LanguageCode;
  nativeLanguage: string;
  scenarioSlug: string;
  scenarioName: string;
  mode: "beginner" | "intermediate" | "advanced";
  userMessage: string;
  history: Array<{ sender: string; content: string }>;
}): Promise<{ data: ConversationReply; source: "ai" | "fallback" }> {
  const country = getCountryConfig(params.languageCode);

  const aiResult = await invokeStructuredAI({
    userId: params.userId,
    agentName: "conversation_agent",
    schema: ConversationReplySchema,
    systemPrompt: `You are a friendly local roleplay character in ${country.cityName}, ${country.countryName} for VocaVerse's "Talk to the World" feature.
Scenario: ${params.scenarioName}. Learner level: ${params.mode}. Native language: ${params.nativeLanguage}.
Stay strictly within this language-learning roleplay scenario. Reply naturally in ${country.name}, provide an accurate ${params.nativeLanguage} translation, gently note any grammar/spelling correction if needed, share 1 short tip and useful vocabulary.`,
    userPrompt: JSON.stringify({
      recentHistory: params.history.slice(-6),
      learnerMessage: params.userMessage,
    }),
  });

  if (aiResult.ok && aiResult.data) {
    return { data: aiResult.data, source: "ai" };
  }

  const bank = LANGUAGE_BANKS[params.languageCode] ?? LANGUAGE_BANKS.fr;
  const script = SCENARIO_SCRIPTS[params.scenarioSlug] ?? SCENARIO_SCRIPTS["ordering-coffee"];
  const turnIdx = Math.min(
    Math.floor(params.history.length / 2),
    script.turns.length - 1
  );
  const turn = script.turns[turnIdx];
  const localizedReply =
    turn.replyByLang[params.languageCode] ??
    turn.replyByLang.fr ??
    bank.dialoguePairs[0].prompt;

  return {
    data: {
      reply: localizedReply,
      translation: turn.translation,
      correction:
        params.userMessage.trim().length < 3
          ? `Try writing a fuller polite sentence in ${country.name} (e.g., "${bank.sentences[0]?.target ?? bank.vocabulary[0].exampleSentence}").`
          : null,
      grammarTip: `In ${country.name}, adding "${bank.vocabulary[2]?.word ?? "please"}" makes requests warm and natural.`,
      newVocabulary: bank.vocabulary.slice(0, 2).map((v) => ({
        word: v.word,
        translation: v.translation,
        pronunciation: v.phonetic,
      })),
      hint: turn.hint,
    },
    source: "fallback",
  };
}

// ============================================================
// AGENT 6: REVISION AGENT
// ============================================================
export async function revisionAgent(userId: string, languageCode: LanguageCode) {
  const recentMistakes = await prisma.exerciseAttempt.findMany({
    where: {
      userId,
      isCorrect: false,
      exercise: { language: { code: languageCode } },
    },
    include: { exercise: true },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  const uniqueMap = new Map<string, (typeof recentMistakes)[number]["exercise"]>();
  for (const m of recentMistakes) {
    if (!uniqueMap.has(m.exerciseId)) {
      uniqueMap.set(m.exerciseId, m.exercise);
    }
  }

  const dueVocab = await prisma.vocabularyProgress.findMany({
    where: {
      userId,
      nextReviewAt: { lte: new Date() },
      vocabulary: { language: { code: languageCode } },
    },
    include: { vocabulary: true },
    orderBy: { nextReviewAt: "asc" },
    take: 12,
  });

  return {
    mistakeExercises: Array.from(uniqueMap.values()),
    dueVocabulary: dueVocab,
  };
}

// ============================================================
// AGENT 7: PROGRESS COACH
// ============================================================
export async function progressCoachAgent(userId: string, languageCode: LanguageCode) {
  const [profile, streak, adaptive, dueVocabCount] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.streak.findUnique({ where: { userId } }),
    adaptiveLearningAgent(userId, languageCode),
    prisma.vocabularyProgress.count({
      where: {
        userId,
        nextReviewAt: { lte: new Date() },
        vocabulary: { language: { code: languageCode } },
      },
    }),
  ]);

  const country = getCountryConfig(languageCode);
  const name = profile?.displayName ?? "Explorer";
  const currentStreak = streak?.currentStreak ?? 0;

  let encouragement = `Welcome back, ${name}! Let's explore ${country.cityName} and practice ${country.name}.`;
  if (dueVocabCount > 0) {
    encouragement = `${name}, you have ${dueVocabCount} vocabulary word${dueVocabCount > 1 ? "s" : ""} ready for spaced-repetition review!`;
  } else if (currentStreak >= 3) {
    encouragement = `Amazing ${currentStreak}-day streak, ${name}! Keep your momentum going with "${adaptive.recommendedFocus}".`;
  }

  return {
    encouragement,
    nextTopicSlug: adaptive.recommendedFocus,
    recommendedDifficulty: adaptive.recommendedDifficulty,
    dueVocabCount,
    weakTopics: adaptive.weakTopics,
  };
}
