import { z } from "zod";

export const QUESTION_TYPES = [
  "multiple_choice",
  "translation",
  "word_arrangement",
  "fill_in_blank",
  "listening",
  "speaking",
  "matching",
  "image_vocabulary",
  "conversation",
  "reading_comprehension",
  "spelling",
  "missing_letters",
  "sentence_correction",
  "word_pronunciation",
  "grammar_identification",
  "conversation_completion",
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];

export const GeneratedExerciseSchema = z.object({
  language: z.string().min(2),
  nativeLanguage: z.string().min(2),
  topic: z.string().min(2),
  difficulty: z.enum(["beginner", "elementary", "intermediate", "advanced"]),
  questionType: z.enum(QUESTION_TYPES),
  question: z.string().min(3),
  promptData: z
    .object({
      audioText: z.string().optional(),
      passage: z.string().optional(),
      dialogueLines: z
        .array(z.object({ speaker: z.string(), text: z.string() }))
        .optional(),
      scrambledWords: z.array(z.string()).optional(),
      pairs: z
        .array(z.object({ left: z.string(), right: z.string() }))
        .optional(),
      imageEmoji: z.string().optional(),
      imageLabel: z.string().optional(),
      maskedWord: z.string().optional(),
      brokenSentence: z.string().optional(),
      targetWord: z.string().optional(),
    })
    .optional(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().min(1),
  acceptedAnswers: z.array(z.string()).min(1),
  translation: z.string().min(1),
  explanation: z.string().min(4),
  pronunciation: z.string().optional(),
  xpReward: z.number().int().min(5).max(30).default(10),
});

export type GeneratedExercise = z.infer<typeof GeneratedExerciseSchema>;

export const GeneratedExerciseBatchSchema = z.object({
  exercises: z.array(GeneratedExerciseSchema).min(1),
});

export const TutorExplanationSchema = z.object({
  wordOrConcept: z.string(),
  meaning: z.string(),
  whenToUse: z.string(),
  sentencePlacement: z.string(),
  pronunciation: z.string(),
  spelling: z.string(),
  examples: z
    .array(
      z.object({
        target: z.string(),
        translation: z.string(),
        pronunciation: z.string().optional(),
      })
    )
    .min(3),
  commonMistakes: z.array(z.string()).min(1),
  realLifeUsage: z.string(),
});

export type TutorExplanation = z.infer<typeof TutorExplanationSchema>;

export const ConversationReplySchema = z.object({
  reply: z.string().min(1),
  translation: z.string().min(1),
  correction: z.string().nullable().optional(),
  grammarTip: z.string().nullable().optional(),
  newVocabulary: z
    .array(
      z.object({
        word: z.string(),
        translation: z.string(),
        pronunciation: z.string().optional(),
      })
    )
    .optional(),
  hint: z.string().optional(),
});

export type ConversationReply = z.infer<typeof ConversationReplySchema>;

export const SpeakingFeedbackSchema = z.object({
  isAcceptable: z.boolean(),
  score: z.number().min(0).max(100),
  feedback: z.string(),
  pronunciationTip: z.string(),
  missingWords: z.array(z.string()),
});
