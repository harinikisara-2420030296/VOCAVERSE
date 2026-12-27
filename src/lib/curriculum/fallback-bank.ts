import { GeneratedExercise, TutorExplanation } from "../ai/schemas";
import { LanguageCode } from "../countries";

export interface VocabSeedItem {
  word: string;
  translation: string;
  phonetic: string;
  partOfSpeech: string;
  topicSlug: string;
  exampleSentence: string;
  exampleTranslation: string;
  emoji: string;
}

export interface GrammarSeedItem {
  conceptKey: string;
  topicSlug: string;
  title: string;
  guide: TutorExplanation;
}

interface LanguageBank {
  languageName: string;
  vocabulary: VocabSeedItem[];
  grammar: GrammarSeedItem[];
  dialoguePairs: Array<{
    topicSlug: string;
    prompt: string;
    promptTranslation: string;
    reply: string;
    replyTranslation: string;
    distractors: string[];
    pronunciation: string;
    explanation: string;
  }>;
  sentences: Array<{
    topicSlug: string;
    target: string;
    translation: string;
    pronunciation: string;
    blankSentence: string;
    blankAnswer: string;
    wrongSentence: string;
    grammarNote: string;
  }>;
}

const FRENCH_BANK: LanguageBank = {
  languageName: "French",
  vocabulary: [
    { word: "Bonjour", translation: "Hello", phonetic: "bohn-zhoor", partOfSpeech: "greeting", topicSlug: "greetings", exampleSentence: "Bonjour ! Comment allez-vous ?", exampleTranslation: "Hello! How are you?", emoji: "👋" },
    { word: "Merci", translation: "Thank you", phonetic: "mehr-see", partOfSpeech: "expression", topicSlug: "greetings", exampleSentence: "Merci beaucoup pour le café.", exampleTranslation: "Thank you very much for the coffee.", emoji: "🙏" },
    { word: "S'il vous plaît", translation: "Please", phonetic: "seel voo pleh", partOfSpeech: "expression", topicSlug: "ordering-coffee", exampleSentence: "Un café, s'il vous plaît.", exampleTranslation: "A coffee, please.", emoji: "✨" },
    { word: "Un café", translation: "A coffee", phonetic: "uhn kah-fay", partOfSpeech: "noun", topicSlug: "ordering-coffee", exampleSentence: "Je voudrais un café chaud.", exampleTranslation: "I would like a hot coffee.", emoji: "☕" },
    { word: "Un croissant", translation: "A croissant", phonetic: "uhn krwah-sahn", partOfSpeech: "noun", topicSlug: "ordering-coffee", exampleSentence: "Je prends un croissant frais.", exampleTranslation: "I am having a fresh croissant.", emoji: "🥐" },
    { word: "Je voudrais", translation: "I would like", phonetic: "zhuh voo-dreh", partOfSpeech: "phrase", topicSlug: "ordering-coffee", exampleSentence: "Je voudrais un thé vert.", exampleTranslation: "I would like a green tea.", emoji: "💬" },
    { word: "Combien ça coûte ?", translation: "How much does it cost?", phonetic: "kohn-byahn sah koot", partOfSpeech: "question", topicSlug: "shopping", exampleSentence: "Excusez-moi, combien ça coûte ?", exampleTranslation: "Excuse me, how much does it cost?", emoji: "💶" },
    { word: "L'addition", translation: "The bill", phonetic: "lah-dee-syohn", partOfSpeech: "noun", topicSlug: "restaurant", exampleSentence: "L'addition, s'il vous plaît.", exampleTranslation: "The bill, please.", emoji: "🧾" },
    { word: "Et", translation: "And", phonetic: "ay", partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: "J'aime le café et le thé.", exampleTranslation: "I like coffee and tea.", emoji: "🔗" },
    { word: "Mais", translation: "But", phonetic: "meh", partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: "J'aime le café, mais je préfère le thé.", exampleTranslation: "I like coffee, but I prefer tea.", emoji: "⚖️" },
    { word: "Parce que", translation: "Because", phonetic: "pahrs-kuh", partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: "Je reste ici parce que je suis fatigué.", exampleTranslation: "I am staying here because I am tired.", emoji: "💡" },
    { word: "À gauche", translation: "To the left", phonetic: "ah gohsh", partOfSpeech: "direction", topicSlug: "directions", exampleSentence: "Tournez à gauche après le café.", exampleTranslation: "Turn left after the café.", emoji: "⬅️" },
    { word: "Le train", translation: "The train", phonetic: "luh trahn", partOfSpeech: "noun", topicSlug: "travel", exampleSentence: "Le train arrive à huit heures.", exampleTranslation: "The train arrives at eight o'clock.", emoji: "🚆" },
    { word: "Un", translation: "One", phonetic: "uhn", partOfSpeech: "number", topicSlug: "numbers", exampleSentence: "Je veux un billet pour Paris.", exampleTranslation: "I want one ticket to Paris.", emoji: "1️⃣" },
  ],
  grammar: [
    {
      conceptKey: "fr-connectors",
      topicSlug: "connectors",
      title: "French Connectors: ET, OU, MAIS, PARCE QUE",
      guide: {
        wordOrConcept: "et / ou / mais / parce que",
        meaning: "Linking words meaning 'and', 'or', 'but', and 'because'.",
        whenToUse: "Use 'et' to add ideas, 'ou' for choices, 'mais' for contrast, and 'parce que' to give a reason.",
        sentencePlacement: "Placed directly between two nouns, phrases, or full clauses.",
        pronunciation: "ay (et) · oo (ou) · meh (mais) · pahrs-kuh (parce que)",
        spelling: "et | ou | mais | parce que",
        examples: [
          { target: "J'aime le café et le thé.", translation: "I like coffee and tea.", pronunciation: "zhem luh kah-fay ay luh tay" },
          { target: "Tu veux du café ou du thé ?", translation: "Do you want coffee or tea?", pronunciation: "tew vuh dew kah-fay oo dew tay" },
          { target: "J'aime le café, mais je préfère le thé.", translation: "I like coffee, but I prefer tea.", pronunciation: "zhem luh kah-fay meh zhuh pray-fehr luh tay" },
          { target: "Je reste ici parce que je suis fatigué.", translation: "I am staying here because I am tired.", pronunciation: "zhuh rehst ee-see pahrs-kuh zhuh swee fah-tee-gay" },
        ],
        commonMistakes: [
          "Pronouncing the silent 't' in 'et' — remember 'et' sounds like 'ay'!",
          "Confusing 'ou' (or) with 'où' (where).",
        ],
        realLifeUsage: "Used constantly in cafés when choosing drinks or explaining dietary preferences.",
      },
    },
    {
      conceptKey: "fr-polite-request",
      topicSlug: "ordering-coffee",
      title: "Polite Requests with 'Je voudrais'",
      guide: {
        wordOrConcept: "Je voudrais + [noun]",
        meaning: "I would like...",
        whenToUse: "Use whenever ordering at a café, bakery, restaurant, or shop instead of 'Je veux' (I want), which sounds too blunt.",
        sentencePlacement: "Starts the polite request, followed by an article (un/une/du) and the item, ending with 's'il vous plaît'.",
        pronunciation: "zhuh voo-dreh",
        spelling: "J-e v-o-u-d-r-a-i-s",
        examples: [
          { target: "Je voudrais un café, s'il vous plaît.", translation: "I would like a coffee, please.", pronunciation: "zhuh voo-dreh uhn kah-fay seel voo pleh" },
          { target: "Je voudrais deux croissants.", translation: "I would like two croissants.", pronunciation: "zhuh voo-dreh duh krwah-sahn" },
          { target: "Je voudrais de l'eau, merci.", translation: "I would like some water, thank you.", pronunciation: "zhuh voo-dreh duh loh mehr-see" },
        ],
        commonMistakes: [
          "Forgetting 'un' or 'une' before singular countable items like 'café' or 'croissant'.",
          "Saying 'Je veux' to a waiter without 's'il vous plaît'.",
        ],
        realLifeUsage: "Your #1 go-to phrase across every French bakery, café, and boutique.",
      },
    },
  ],
  dialoguePairs: [
    {
      topicSlug: "ordering-coffee",
      prompt: "Bonjour ! Que voulez-vous boire ?",
      promptTranslation: "Hello! What would you like to drink?",
      reply: "Je voudrais un café, s'il vous plaît.",
      replyTranslation: "I would like a coffee, please.",
      distractors: ["Je suis une gare.", "À gauche, merci.", "Parce que la table."],
      pronunciation: "zhuh voo-dreh uhn kah-fay seel voo pleh",
      explanation: "'Je voudrais un café, s'il vous plaît' is the polite way to order coffee.",
    },
    {
      topicSlug: "greetings",
      prompt: "Bonjour ! Comment allez-vous aujourd'hui ?",
      promptTranslation: "Hello! How are you today?",
      reply: "Très bien, merci ! Et vous ?",
      replyTranslation: "Very well, thank you! And you?",
      distractors: ["Un croissant chaud.", "Combien ça coûte ?", "Je voudrais l'addition."],
      pronunciation: "treh byahn mehr-see ay voo",
      explanation: "'Très bien, merci ! Et vous ?' politely answers and returns the greeting.",
    },
  ],
  sentences: [
    {
      topicSlug: "ordering-coffee",
      target: "Je voudrais un café et un croissant",
      translation: "I would like a coffee and a croissant",
      pronunciation: "zhuh voo-dreh uhn kah-fay ay uhn krwah-sahn",
      blankSentence: "Je _____ un café, s'il vous plaît.",
      blankAnswer: "voudrais",
      wrongSentence: "Je voudrais café s'il vous plaît.",
      grammarNote: "French singular nouns almost always require an article such as 'un' or 'une'.",
    },
    {
      topicSlug: "connectors",
      target: "J'aime le café mais je préfère le thé",
      translation: "I like coffee but I prefer tea",
      pronunciation: "zhem luh kah-fay meh zhuh pray-fehr luh tay",
      blankSentence: "J'aime le café, _____ je préfère le thé.",
      blankAnswer: "mais",
      wrongSentence: "J'aime le café, et je préfère pas le thé.",
      grammarNote: "Use 'mais' (but) to show contrast between two preferences.",
    },
    {
      topicSlug: "greetings",
      target: "Bonjour comment allez vous",
      translation: "Hello how are you",
      pronunciation: "bohn-zhoor koh-mahn tah-lay voo",
      blankSentence: "_____, comment allez-vous ?",
      blankAnswer: "Bonjour",
      wrongSentence: "Merci, comment allez-vous ?",
      grammarNote: "'Bonjour' is the standard polite daytime greeting in French.",
    },
  ],
};

const HINDI_BANK: LanguageBank = {
  languageName: "Hindi",
  vocabulary: [
    { word: "नमस्ते", translation: "Hello", phonetic: "na-mas-te", partOfSpeech: "greeting", topicSlug: "greetings", exampleSentence: "नमस्ते! आप कैसे हैं?", exampleTranslation: "Hello! How are you?", emoji: "🙏" },
    { word: "धन्यवाद", translation: "Thank you", phonetic: "dhan-ya-vaad", partOfSpeech: "expression", topicSlug: "greetings", exampleSentence: "मदद के लिए धन्यवाद।", exampleTranslation: "Thank you for the help.", emoji: "💛" },
    { word: "कृपया", translation: "Please", phonetic: "kri-pa-yaa", partOfSpeech: "expression", topicSlug: "ordering-coffee", exampleSentence: "कृपया एक कप चाय दीजिए।", exampleTranslation: "Please give me one cup of tea.", emoji: "✨" },
    { word: "चाय", translation: "Tea", phonetic: "chaay", partOfSpeech: "noun", topicSlug: "ordering-coffee", exampleSentence: "मुझे मसाला चाय पसंद है।", exampleTranslation: "I like masala chai.", emoji: "🍵" },
    { word: "पानी", translation: "Water", phonetic: "paa-nee", partOfSpeech: "noun", topicSlug: "restaurant", exampleSentence: "कृपया थोड़ा पानी दीजिए।", exampleTranslation: "Please give me some water.", emoji: "💧" },
    { word: "कितने का है", translation: "How much is it", phonetic: "kit-ne kaa hai", partOfSpeech: "question", topicSlug: "shopping", exampleSentence: "यह कुर्ता कितने का है?", exampleTranslation: "How much is this kurta?", emoji: "🛍️" },
    { word: "और", translation: "And", phonetic: "aur", partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: "मुझे चाय और समोसा चाहिए।", exampleTranslation: "I want tea and a samosa.", emoji: "🔗" },
    { word: "लेकिन", translation: "But", phonetic: "le-kin", partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: "चाय गरम है, लेकिन बहुत स्वादिष्ट है।", exampleTranslation: "The tea is hot, but very delicious.", emoji: "⚖️" },
    { word: "क्योंकि", translation: "Because", phonetic: "kyon-ki", partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: "मैं खुश हूँ क्योंकि आज छुट्टी है।", exampleTranslation: "I am happy because today is a holiday.", emoji: "💡" },
    { word: "एक", translation: "One", phonetic: "ek", partOfSpeech: "number", topicSlug: "numbers", exampleSentence: "मुझे एक टिकट चाहिए।", exampleTranslation: "I need one ticket.", emoji: "1️⃣" },
  ],
  grammar: [
    {
      conceptKey: "hi-connectors",
      topicSlug: "connectors",
      title: "Hindi Connectors: और (and), या (or), लेकिन (but), क्योंकि (because)",
      guide: {
        wordOrConcept: "और / या / लेकिन / क्योंकि",
        meaning: "Linking words meaning 'and', 'or', 'but', and 'because'.",
        whenToUse: "Use और (aur) to join items, या (yaa) for options, लेकिन (lekin) for contrast, and क्योंकि (kyonki) to give a reason.",
        sentencePlacement: "Placed between nouns or clauses just like in English, while verbs stay at the end of each Hindi clause.",
        pronunciation: "aur · yaa · le-kin · kyon-ki",
        spelling: "और | या | लेकिन | क्योंकि",
        examples: [
          { target: "मुझे चाय और कॉफ़ी पसंद है।", translation: "I like tea and coffee.", pronunciation: "mujhe chaay aur kaufee pasand hai" },
          { target: "आपको चाय या पानी चाहिए?", translation: "Do you want tea or water?", pronunciation: "aapko chaay yaa paanee chaahiye" },
          { target: "मैं बाहर जाना चाहता हूँ, लेकिन बारिश हो रही है।", translation: "I want to go outside, but it is raining.", pronunciation: "main baahar jaanaa chaahtaa hoon lekin baarish ho rahee hai" },
        ],
        commonMistakes: [
          "Placing the Hindi verb in the middle of the clause instead of at the end.",
          "Confusing और (and) with या (or).",
        ],
        realLifeUsage: "Essential for ordering food at markets and sharing preferences with friends.",
      },
    },
  ],
  dialoguePairs: [
    {
      topicSlug: "ordering-coffee",
      prompt: "नमस्ते! आपको क्या चाहिए?",
      promptTranslation: "Hello! What would you like?",
      reply: "कृपया एक कप मसाला चाय दीजिए।",
      replyTranslation: "Please give me one cup of masala chai.",
      distractors: ["रेलवे स्टेशन बाईं ओर है।", "यह कितने बजे है?", "मैं ठीक हूँ।"],
      pronunciation: "kripayaa ek kap masaalaa chaay deejiye",
      explanation: "'कृपया ... दीजिए' is a polite and natural way to request tea or food.",
    },
  ],
  sentences: [
    {
      topicSlug: "greetings",
      target: "नमस्ते आप कैसे हैं",
      translation: "Hello how are you",
      pronunciation: "namaste aap kaise hain",
      blankSentence: "_____, आप कैसे हैं?",
      blankAnswer: "नमस्ते",
      wrongSentence: "धन्यवाद, आप कैसे हैं?",
      grammarNote: "'नमस्ते' (Namaste) is the respectful and warm Hindi greeting.",
    },
    {
      topicSlug: "ordering-coffee",
      target: "मुझे एक चाय चाहिए",
      translation: "I would like one tea",
      pronunciation: "mujhe ek chaay chaahiye",
      blankSentence: "मुझे एक चाय _____।",
      blankAnswer: "चाहिए",
      wrongSentence: "चाहिए एक चाय मुझे।",
      grammarNote: "In Hindi, the verb/request word 'चाहिए' comes at the end of the sentence.",
    },
  ],
};

function makeStandardLanguageBank(opts: {
  languageName: string;
  hello: [string, string];
  thanks: [string, string];
  please: [string, string];
  coffee: [string, string];
  water: [string, string];
  howMuch: [string, string];
  andWord: [string, string];
  butWord: [string, string];
  becauseWord: [string, string];
  oneWord: [string, string];
  orderSentence: [string, string, string];
  waiterPrompt: [string, string];
}): LanguageBank {
  return {
    languageName: opts.languageName,
    vocabulary: [
      { word: opts.hello[0], translation: "Hello", phonetic: opts.hello[1], partOfSpeech: "greeting", topicSlug: "greetings", exampleSentence: `${opts.hello[0]}!`, exampleTranslation: "Hello!", emoji: "👋" },
      { word: opts.thanks[0], translation: "Thank you", phonetic: opts.thanks[1], partOfSpeech: "expression", topicSlug: "greetings", exampleSentence: `${opts.thanks[0]}!`, exampleTranslation: "Thank you!", emoji: "🙏" },
      { word: opts.please[0], translation: "Please", phonetic: opts.please[1], partOfSpeech: "expression", topicSlug: "ordering-coffee", exampleSentence: `${opts.coffee[0]}, ${opts.please[0]}.`, exampleTranslation: "Coffee, please.", emoji: "✨" },
      { word: opts.coffee[0], translation: "Coffee", phonetic: opts.coffee[1], partOfSpeech: "noun", topicSlug: "ordering-coffee", exampleSentence: opts.orderSentence[0], exampleTranslation: opts.orderSentence[1], emoji: "☕" },
      { word: opts.water[0], translation: "Water", phonetic: opts.water[1], partOfSpeech: "noun", topicSlug: "restaurant", exampleSentence: `${opts.water[0]}, ${opts.please[0]}.`, exampleTranslation: "Water, please.", emoji: "💧" },
      { word: opts.howMuch[0], translation: "How much is it?", phonetic: opts.howMuch[1], partOfSpeech: "question", topicSlug: "shopping", exampleSentence: opts.howMuch[0], exampleTranslation: "How much is it?", emoji: "🛍️" },
      { word: opts.andWord[0], translation: "And", phonetic: opts.andWord[1], partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: `${opts.coffee[0]} ${opts.andWord[0]} ${opts.water[0]}`, exampleTranslation: "Coffee and water", emoji: "🔗" },
      { word: opts.butWord[0], translation: "But", phonetic: opts.butWord[1], partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: `${opts.coffee[0]} ${opts.butWord[0]} ${opts.water[0]}`, exampleTranslation: "Coffee, but water", emoji: "⚖️" },
      { word: opts.becauseWord[0], translation: "Because", phonetic: opts.becauseWord[1], partOfSpeech: "connector", topicSlug: "connectors", exampleSentence: `${opts.becauseWord[0]}...`, exampleTranslation: "Because...", emoji: "💡" },
      { word: opts.oneWord[0], translation: "One", phonetic: opts.oneWord[1], partOfSpeech: "number", topicSlug: "numbers", exampleSentence: `${opts.oneWord[0]} ${opts.coffee[0]}`, exampleTranslation: "One coffee", emoji: "1️⃣" },
    ],
    grammar: [
      {
        conceptKey: `${opts.languageName.toLowerCase()}-connectors`,
        topicSlug: "connectors",
        title: `${opts.languageName} Connectors: ${opts.andWord[0]}, ${opts.butWord[0]}, ${opts.becauseWord[0]}`,
        guide: {
          wordOrConcept: `${opts.andWord[0]} / ${opts.butWord[0]} / ${opts.becauseWord[0]}`,
          meaning: `Core ${opts.languageName} connectors meaning 'and', 'but', and 'because'.`,
          whenToUse: `Use ${opts.andWord[0]} to join ideas, ${opts.butWord[0]} for contrast, and ${opts.becauseWord[0]} to explain a reason.`,
          sentencePlacement: "Placed between the two connected ideas or clauses.",
          pronunciation: `${opts.andWord[1]} · ${opts.butWord[1]} · ${opts.becauseWord[1]}`,
          spelling: `${opts.andWord[0]} | ${opts.butWord[0]} | ${opts.becauseWord[0]}`,
          examples: [
            { target: `${opts.coffee[0]} ${opts.andWord[0]} ${opts.water[0]}`, translation: "Coffee and water", pronunciation: `${opts.coffee[1]} ${opts.andWord[1]} ${opts.water[1]}` },
            { target: `${opts.orderSentence[0]}`, translation: opts.orderSentence[1], pronunciation: opts.orderSentence[2] },
            { target: `${opts.thanks[0]}!`, translation: "Thank you!", pronunciation: opts.thanks[1] },
          ],
          commonMistakes: [
            `Mixing up '${opts.andWord[0]}' (and) with '${opts.butWord[0]}' (but).`,
          ],
          realLifeUsage: `Essential in daily ${opts.languageName} conversations at cafés, shops, and stations.`,
        },
      },
    ],
    dialoguePairs: [
      {
        topicSlug: "ordering-coffee",
        prompt: opts.waiterPrompt[0],
        promptTranslation: opts.waiterPrompt[1],
        reply: opts.orderSentence[0],
        replyTranslation: opts.orderSentence[1],
        distractors: [opts.howMuch[0], opts.water[0], opts.thanks[0]],
        pronunciation: opts.orderSentence[2],
        explanation: `'${opts.orderSentence[0]}' is a natural, polite way to order coffee.`,
      },
    ],
    sentences: [
      {
        topicSlug: "ordering-coffee",
        target: opts.orderSentence[0],
        translation: opts.orderSentence[1],
        pronunciation: opts.orderSentence[2],
        blankSentence: `_____, ${opts.please[0]}.`,
        blankAnswer: opts.coffee[0],
        wrongSentence: `${opts.coffee[0]} ${opts.hello[0]}`,
        grammarNote: `Include '${opts.please[0]}' for a polite tone in ${opts.languageName}.`,
      },
    ],
  };
}

export const LANGUAGE_BANKS: Record<LanguageCode, LanguageBank> = {
  fr: FRENCH_BANK,
  hi: HINDI_BANK,
  es: makeStandardLanguageBank({
    languageName: "Spanish",
    hello: ["Hola", "oh-lah"],
    thanks: ["Gracias", "grah-syahs"],
    please: ["Por favor", "por fah-vor"],
    coffee: ["Un café", "oon kah-feh"],
    water: ["Agua", "ah-gwah"],
    howMuch: ["¿Cuánto cuesta?", "kwahn-toh kwehs-tah"],
    andWord: ["y", "ee"],
    butWord: ["pero", "peh-roh"],
    becauseWord: ["porque", "por-keh"],
    oneWord: ["Uno", "oo-noh"],
    orderSentence: ["Quisiera un café por favor", "I would like a coffee please", "kee-syeh-rah oon kah-feh por fah-vor"],
    waiterPrompt: ["¡Hola! ¿Qué desea tomar?", "Hello! What would you like to drink?"],
  }),
  de: makeStandardLanguageBank({
    languageName: "German",
    hello: ["Hallo", "hah-loh"],
    thanks: ["Danke", "dahn-kuh"],
    please: ["Bitte", "bi-tuh"],
    coffee: ["Ein Kaffee", "ayn kah-feh"],
    water: ["Wasser", "vah-ser"],
    howMuch: ["Wie viel kostet das?", "vee feel kos-tet dahs"],
    andWord: ["und", "oont"],
    butWord: ["aber", "ah-ber"],
    becauseWord: ["weil", "vyl"],
    oneWord: ["Eins", "ayns"],
    orderSentence: ["Ich möchte einen Kaffee bitte", "I would like a coffee please", "ikh mukh-tuh ay-nen kah-feh bi-tuh"],
    waiterPrompt: ["Hallo! Was möchten Sie trinken?", "Hello! What would you like to drink?"],
  }),
  ja: makeStandardLanguageBank({
    languageName: "Japanese",
    hello: ["こんにちは", "kon-ni-chi-wa"],
    thanks: ["ありがとうございます", "a-ri-ga-tou go-zai-masu"],
    please: ["お願いします", "o-ne-gai shi-masu"],
    coffee: ["コーヒー", "koo-hee"],
    water: ["お水", "o-mi-zu"],
    howMuch: ["いくらですか", "i-ku-ra de-su ka"],
    andWord: ["と", "to"],
    butWord: ["でも", "de-mo"],
    becauseWord: ["から", "ka-ra"],
    oneWord: ["一つ", "hi-to-tsu"],
    orderSentence: ["コーヒーをお願いします", "A coffee please", "koo-hee o o-ne-gai shi-masu"],
    waiterPrompt: ["いらっしゃいませ！ご注文は？", "Welcome! What is your order?"],
  }),
  ko: makeStandardLanguageBank({
    languageName: "Korean",
    hello: ["안녕하세요", "an-nyeong-ha-se-yo"],
    thanks: ["감사합니다", "gam-sa-ham-ni-da"],
    please: ["주세요", "ju-se-yo"],
    coffee: ["커피", "keo-pi"],
    water: ["물", "mul"],
    howMuch: ["얼마예요?", "eol-ma-ye-yo"],
    andWord: ["하고", "ha-go"],
    butWord: ["하지만", "ha-ji-man"],
    becauseWord: ["왜냐하면", "wae-nya-ha-myeon"],
    oneWord: ["하나", "ha-na"],
    orderSentence: ["커피 한 잔 주세요", "One cup of coffee please", "keo-pi han jan ju-se-yo"],
    waiterPrompt: ["어서 오세요! 무엇을 드릴까요?", "Welcome! What can I get you?"],
  }),
  it: makeStandardLanguageBank({
    languageName: "Italian",
    hello: ["Ciao", "chow"],
    thanks: ["Grazie", "graht-syeh"],
    please: ["Per favore", "per fah-voh-reh"],
    coffee: ["Un caffè", "oon kahf-feh"],
    water: ["Acqua", "ahk-wah"],
    howMuch: ["Quanto costa?", "kwahn-toh koh-stah"],
    andWord: ["e", "eh"],
    butWord: ["ma", "mah"],
    becauseWord: ["perché", "per-keh"],
    oneWord: ["Uno", "oo-noh"],
    orderSentence: ["Vorrei un caffè per favore", "I would like a coffee please", "vor-ray oon kahf-feh per fah-voh-reh"],
    waiterPrompt: ["Buongiorno! Cosa desidera?", "Good morning! What would you like?"],
  }),
  pt: makeStandardLanguageBank({
    languageName: "Portuguese",
    hello: ["Olá", "oh-lah"],
    thanks: ["Obrigado", "oh-bree-gah-doo"],
    please: ["Por favor", "por fah-vor"],
    coffee: ["Um café", "oom kah-feh"],
    water: ["Água", "ah-gwah"],
    howMuch: ["Quanto custa?", "kwahn-too koosh-tah"],
    andWord: ["e", "ee"],
    butWord: ["mas", "mahsh"],
    becauseWord: ["porque", "por-keh"],
    oneWord: ["Um", "oom"],
    orderSentence: ["Queria um café por favor", "I would like a coffee please", "keh-ree-ah oom kah-feh por fah-vor"],
    waiterPrompt: ["Olá! O que deseja beber?", "Hello! What would you like to drink?"],
  }),
  en: makeStandardLanguageBank({
    languageName: "English",
    hello: ["Hello", "heh-loh"],
    thanks: ["Thank you", "thangk yoo"],
    please: ["Please", "pleez"],
    coffee: ["A cup of coffee", "uh kup uv kaw-fee"],
    water: ["Water", "waw-ter"],
    howMuch: ["How much is this?", "how much iz this"],
    andWord: ["and", "and"],
    butWord: ["but", "but"],
    becauseWord: ["because", "bi-kawz"],
    oneWord: ["One", "wun"],
    orderSentence: ["I would like a coffee please", "I would like a coffee please", "ai wud laik uh kaw-fee pleez"],
    waiterPrompt: ["Good morning! What can I get for you?", "Good morning! What can I get for you?"],
  }),
  zh: makeStandardLanguageBank({
    languageName: "Mandarin Chinese",
    hello: ["你好", "nǐ hǎo"],
    thanks: ["谢谢", "xiè xie"],
    please: ["请", "qǐng"],
    coffee: ["咖啡", "kā fēi"],
    water: ["水", "shuǐ"],
    howMuch: ["多少钱？", "duō shǎo qián"],
    andWord: ["和", "hé"],
    butWord: ["但是", "dàn shì"],
    becauseWord: ["因为", "yīn wèi"],
    oneWord: ["一", "yī"],
    orderSentence: ["请给我一杯咖啡", "Please give me a cup of coffee", "qǐng gěi wǒ yì bēi kā fēi"],
    waiterPrompt: ["你好！你想喝什么？", "Hello! What would you like to drink?"],
  }),
};

export const CURRICULUM_TOPICS = [
  { slug: "greetings", name: "Greetings & Introductions", category: "Foundation", cefrLevel: "A1", isGrammar: false },
  { slug: "ordering-coffee", name: "Ordering Coffee & Café", category: "Real-Life", cefrLevel: "A1", isGrammar: false },
  { slug: "numbers", name: "Numbers & Quantities", category: "Foundation", cefrLevel: "A1", isGrammar: false },
  { slug: "connectors", name: "Connectors (And, Or, But, Because)", category: "Grammar", cefrLevel: "A1", isGrammar: true },
  { slug: "restaurant", name: "Restaurant & Ordering Food", category: "Real-Life", cefrLevel: "A2", isGrammar: false },
  { slug: "shopping", name: "Shopping & Prices", category: "Real-Life", cefrLevel: "A2", isGrammar: false },
  { slug: "directions", name: "Asking Directions", category: "Travel", cefrLevel: "A2", isGrammar: false },
  { slug: "travel", name: "Train Station & Travel", category: "Travel", cefrLevel: "B1", isGrammar: false },
  { slug: "conversations", name: "Natural Everyday Conversations", category: "Fluency", cefrLevel: "B1", isGrammar: false },
];

export const UNITS_TEMPLATE = [
  {
    orderIndex: 1,
    title: "Unit 1 — The First Words",
    description: "Warm greetings, polite expressions, numbers, and your first café words.",
    cefrLevel: "A1",
    proficiency: "beginner",
    lessons: [
      { orderIndex: 1, title: "Warm Greetings", topicSlug: "greetings", difficulty: "beginner", estimatedMins: 5, xpReward: 25, coinReward: 10, locationSlug: "bedroom" },
      { orderIndex: 2, title: "Numbers & First Requests", topicSlug: "numbers", difficulty: "beginner", estimatedMins: 5, xpReward: 25, coinReward: 10, locationSlug: "bakery" },
    ],
  },
  {
    orderIndex: 2,
    title: "Unit 2 — Building Sentences",
    description: "Master essential connectors like and, but, and because to express real thoughts.",
    cefrLevel: "A1",
    proficiency: "beginner",
    lessons: [
      { orderIndex: 1, title: "Essential Connectors", topicSlug: "connectors", difficulty: "beginner", estimatedMins: 7, xpReward: 35, coinReward: 15, locationSlug: "bedroom" },
    ],
  },
  {
    orderIndex: 3,
    title: "Unit 3 — Real-World Café & Market",
    description: "Step into the local café, order drinks, ask prices, and dine like a local.",
    cefrLevel: "A2",
    proficiency: "elementary",
    lessons: [
      { orderIndex: 1, title: "Ordering at the Café", topicSlug: "ordering-coffee", difficulty: "beginner", estimatedMins: 6, xpReward: 35, coinReward: 15, locationSlug: "cafe" },
      { orderIndex: 2, title: "Shopping & Prices", topicSlug: "shopping", difficulty: "elementary", estimatedMins: 7, xpReward: 40, coinReward: 15, locationSlug: "shopping" },
      { orderIndex: 3, title: "At the Restaurant", topicSlug: "restaurant", difficulty: "elementary", estimatedMins: 8, xpReward: 40, coinReward: 20, locationSlug: "restaurant" },
    ],
  },
  {
    orderIndex: 4,
    title: "Unit 4 — Exploring the City",
    description: "Navigate streets, train stations, and natural conversations on your travels.",
    cefrLevel: "B1",
    proficiency: "intermediate",
    lessons: [
      { orderIndex: 1, title: "Asking Directions", topicSlug: "directions", difficulty: "intermediate", estimatedMins: 7, xpReward: 45, coinReward: 20, locationSlug: "street" },
      { orderIndex: 2, title: "Train Station & Tickets", topicSlug: "travel", difficulty: "intermediate", estimatedMins: 8, xpReward: 50, coinReward: 25, locationSlug: "station" },
      { orderIndex: 3, title: "Speak Naturally", topicSlug: "conversations", difficulty: "intermediate", estimatedMins: 10, xpReward: 60, coinReward: 30, locationSlug: "landmark" },
    ],
  },
];

export function buildCuratedExercises(params: {
  languageCode: LanguageCode;
  nativeLanguage: string;
  topicSlug: string;
  difficulty: "beginner" | "elementary" | "intermediate" | "advanced";
  count: number;
  excludeQuestions?: string[];
  preferredTypes?: string[];
}): GeneratedExercise[] {
  const bank = LANGUAGE_BANKS[params.languageCode] ?? LANGUAGE_BANKS.fr;
  const exclude = new Set((params.excludeQuestions ?? []).map((q) => q.toLowerCase()));

  const topicVocab = bank.vocabulary.filter((v) => v.topicSlug === params.topicSlug);
  const vocabPool = topicVocab.length >= 2 ? topicVocab : bank.vocabulary;
  const allVocab = bank.vocabulary;

  const pool: GeneratedExercise[] = [];

  for (let i = 0; i < vocabPool.length; i++) {
    const item = vocabPool[i];
    const distractors = allVocab
      .filter((v) => v.word !== item.word)
      .slice(0, 3)
      .map((v) => v.word);
    while (distractors.length < 3) distractors.push(`Option ${distractors.length + 1}`);

    // 1. Multiple choice
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "multiple_choice",
      question: `How do you say "${item.translation}" in ${bank.languageName}?`,
      options: shuffleDeterministic([item.word, ...distractors], i + 1),
      correctAnswer: item.word,
      acceptedAnswers: [item.word],
      translation: item.translation,
      explanation: `"${item.word}" (${item.phonetic}) means "${item.translation}". Example: ${item.exampleSentence}`,
      pronunciation: item.phonetic,
      xpReward: 10,
    });

    // 2. Translation (Target -> Native)
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "translation",
      question: `Translate into ${params.nativeLanguage}: "${item.word}"`,
      correctAnswer: item.translation,
      acceptedAnswers: [item.translation],
      translation: item.translation,
      explanation: `"${item.word}" translates to "${item.translation}".`,
      pronunciation: item.phonetic,
      xpReward: 10,
    });

    // 3. Listening
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "listening",
      question: `Listen carefully and select the phrase you hear in ${bank.languageName}.`,
      promptData: { audioText: item.word },
      options: shuffleDeterministic([item.word, ...distractors], i + 7),
      correctAnswer: item.word,
      acceptedAnswers: [item.word],
      translation: item.translation,
      explanation: `The spoken phrase was "${item.word}" (${item.phonetic}), meaning "${item.translation}".`,
      pronunciation: item.phonetic,
      xpReward: 12,
    });

    // 4. Image vocabulary
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "image_vocabulary",
      question: `Match the illustration (${item.emoji}) with the correct ${bank.languageName} word.`,
      promptData: { imageEmoji: item.emoji, imageLabel: item.translation },
      options: shuffleDeterministic([item.word, ...distractors], i + 11),
      correctAnswer: item.word,
      acceptedAnswers: [item.word],
      translation: item.translation,
      explanation: `${item.emoji} corresponds to "${item.word}" (${item.translation}).`,
      pronunciation: item.phonetic,
      xpReward: 10,
    });

    // 5. Missing letters (for Latin-script or multi-char words)
    if (item.word.length >= 4) {
      const chars = [...item.word];
      const maskIdx = Math.min(chars.length - 2, 2);
      const masked = chars
        .map((c, idx) => (idx === maskIdx && c !== " " ? "_" : c))
        .join(" ");
      pool.push({
        language: bank.languageName,
        nativeLanguage: params.nativeLanguage,
        topic: params.topicSlug,
        difficulty: params.difficulty,
        questionType: "missing_letters",
        question: `Complete the missing letter for "${item.translation}": ${masked}`,
        promptData: { maskedWord: masked, targetWord: item.word },
        correctAnswer: item.word,
        acceptedAnswers: [item.word],
        translation: item.translation,
        explanation: `The complete word is "${item.word}" (${item.phonetic}).`,
        pronunciation: item.phonetic,
        xpReward: 12,
      });
    }

    // 6. Spelling
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "spelling",
      question: `Listen and spell the ${bank.languageName} word for "${item.translation}".`,
      promptData: { audioText: item.word, targetWord: item.word },
      correctAnswer: item.word,
      acceptedAnswers: [item.word],
      translation: item.translation,
      explanation: `Spelled "${item.word}" — pronounced "${item.phonetic}".`,
      pronunciation: item.phonetic,
      xpReward: 12,
    });

    // 7. Speaking / Pronunciation
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: i % 2 === 0 ? "speaking" : "word_pronunciation",
      question: `Speak this ${bank.languageName} phrase out loud: "${item.word}"`,
      promptData: { audioText: item.word, targetWord: item.word },
      correctAnswer: item.word,
      acceptedAnswers: [item.word],
      translation: item.translation,
      explanation: `Say "${item.word}" (${item.phonetic}) clearly — meaning "${item.translation}".`,
      pronunciation: item.phonetic,
      xpReward: 15,
    });
  }

  // Matching exercise
  if (allVocab.length >= 4) {
    const sample = vocabPool.length >= 4 ? vocabPool.slice(0, 4) : allVocab.slice(0, 4);
    const pairs = sample.map((v) => ({ left: v.word, right: v.translation }));
    const canonical = pairs.map((p) => `${p.left}=${p.right}`).join("|");
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "matching",
      question: `Match each ${bank.languageName} word to its ${params.nativeLanguage} meaning.`,
      promptData: { pairs },
      correctAnswer: canonical,
      acceptedAnswers: [canonical],
      translation: sample.map((v) => `${v.word} = ${v.translation}`).join(", "),
      explanation: "Matching builds instant recall between script, sound, and meaning.",
      xpReward: 15,
    });
  }

  // Sentence-based exercises: word_arrangement, fill_in_blank, sentence_correction, grammar_identification
  const sentencePool = bank.sentences.filter((s) => s.topicSlug === params.topicSlug);
  const sentences = sentencePool.length > 0 ? sentencePool : bank.sentences;

  for (const s of sentences) {
    const words = s.target.split(/\s+/).filter(Boolean);
    if (words.length >= 3) {
      pool.push({
        language: bank.languageName,
        nativeLanguage: params.nativeLanguage,
        topic: params.topicSlug,
        difficulty: params.difficulty,
        questionType: "word_arrangement",
        question: `Arrange the words to say: "${s.translation}"`,
        promptData: { scrambledWords: shuffleDeterministic(words, 3) },
        correctAnswer: s.target,
        acceptedAnswers: [s.target],
        translation: s.translation,
        explanation: s.grammarNote,
        pronunciation: s.pronunciation,
        xpReward: 15,
      });
    }

    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "fill_in_blank",
      question: `Fill in the blank: ${s.blankSentence}`,
      options: shuffleDeterministic(
        [
          s.blankAnswer,
          ...allVocab.filter((v) => v.word !== s.blankAnswer).slice(0, 3).map((v) => v.word),
        ],
        5
      ),
      correctAnswer: s.blankAnswer,
      acceptedAnswers: [s.blankAnswer],
      translation: s.translation,
      explanation: s.grammarNote,
      pronunciation: s.pronunciation,
      xpReward: 12,
    });

    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "sentence_correction",
      question: `Fix the error in this sentence: "${s.wrongSentence}"`,
      promptData: { brokenSentence: s.wrongSentence },
      options: shuffleDeterministic([s.target, s.wrongSentence], 2),
      correctAnswer: s.target,
      acceptedAnswers: [s.target],
      translation: s.translation,
      explanation: s.grammarNote,
      pronunciation: s.pronunciation,
      xpReward: 15,
    });

    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "grammar_identification",
      question: `Which sentence is grammatically natural in ${bank.languageName}?`,
      options: shuffleDeterministic([s.target, s.wrongSentence], 4),
      correctAnswer: s.target,
      acceptedAnswers: [s.target],
      translation: s.translation,
      explanation: s.grammarNote,
      pronunciation: s.pronunciation,
      xpReward: 12,
    });

    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "reading_comprehension",
      question: `Read the passage and answer: What does "${s.target}" mean?`,
      promptData: { passage: `${s.target}. (${s.pronunciation})` },
      options: shuffleDeterministic(
        [
          s.translation,
          "Where is the train station?",
          "I would like the hotel key.",
          "Turn right at the corner.",
        ],
        6
      ),
      correctAnswer: s.translation,
      acceptedAnswers: [s.translation],
      translation: s.translation,
      explanation: `"${s.target}" means "${s.translation}". ${s.grammarNote}`,
      pronunciation: s.pronunciation,
      xpReward: 12,
    });
  }

  // Dialogue & Conversation completion
  for (const d of bank.dialoguePairs) {
    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "conversation_completion",
      question: `Complete the dialogue naturally:`,
      promptData: {
        dialogueLines: [
          { speaker: "Local", text: d.prompt },
          { speaker: "You", text: "___" },
        ],
      },
      options: shuffleDeterministic([d.reply, ...d.distractors], 9),
      correctAnswer: d.reply,
      acceptedAnswers: [d.reply],
      translation: d.replyTranslation,
      explanation: d.explanation,
      pronunciation: d.pronunciation,
      xpReward: 15,
    });

    pool.push({
      language: bank.languageName,
      nativeLanguage: params.nativeLanguage,
      topic: params.topicSlug,
      difficulty: params.difficulty,
      questionType: "conversation",
      question: `Respond politely to: "${d.prompt}" (${d.promptTranslation})`,
      promptData: {
        dialogueLines: [{ speaker: "Café Host", text: d.prompt }],
      },
      options: shuffleDeterministic([d.reply, ...d.distractors], 13),
      correctAnswer: d.reply,
      acceptedAnswers: [d.reply],
      translation: d.replyTranslation,
      explanation: d.explanation,
      pronunciation: d.pronunciation,
      xpReward: 15,
    });
  }

  let filtered = pool.filter((q) => !exclude.has(q.question.toLowerCase()));
  if (params.preferredTypes && params.preferredTypes.length > 0) {
    const typeSet = new Set(params.preferredTypes);
    const byType = filtered.filter((q) => typeSet.has(q.questionType));
    if (byType.length > 0) filtered = byType;
  }

  if (filtered.length === 0) filtered = pool;

  const result: GeneratedExercise[] = [];
  for (let i = 0; i < params.count; i++) {
    const base = filtered[i % filtered.length];
    result.push({
      ...base,
      xpReward: params.difficulty === "intermediate" || params.difficulty === "advanced" ? 15 : base.xpReward,
    });
  }
  return result;
}

function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (seed * 31 + i * 17) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
