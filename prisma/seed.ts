import { PrismaClient } from "@prisma/client";
import {
  LANGUAGES,
  OUTFIT_CATALOG,
  SEASONAL_THEMES,
  TRAVEL_LOCATIONS_TEMPLATE,
} from "../src/lib/countries";
import {
  CURRICULUM_TOPICS,
  LANGUAGE_BANKS,
  UNITS_TEMPLATE,
} from "../src/lib/curriculum/fallback-bank";

const prisma = new PrismaClient();

export async function seedDatabase() {
  console.log("Seeding VocaVerse database...");

  // 1. Themes
  for (const theme of SEASONAL_THEMES) {
    await prisma.theme.upsert({
      where: { slug: theme.slug },
      update: {
        name: theme.name,
        description: theme.description,
        accentColor: theme.accentColor,
        ambienceTrack: theme.ambienceTrack,
        priceCoins: theme.priceCoins,
      },
      create: {
        slug: theme.slug,
        name: theme.name,
        description: theme.description,
        accentColor: theme.accentColor,
        ambienceTrack: theme.ambienceTrack,
        isPremium: theme.priceCoins > 0,
        priceCoins: theme.priceCoins,
      },
    });
  }

  // 2. Character Outfits
  for (const outfit of OUTFIT_CATALOG) {
    await prisma.characterOutfit.upsert({
      where: { slug: outfit.slug },
      update: {
        name: outfit.name,
        category: outfit.category,
        countryCode: outfit.country,
        priceCoins: outfit.price,
        paletteJson: { top: outfit.topColor, accent: outfit.accentColor },
        previewConfig: { hat: outfit.hat },
      },
      create: {
        slug: outfit.slug,
        name: outfit.name,
        category: outfit.category,
        countryCode: outfit.country,
        priceCoins: outfit.price,
        isDefault: outfit.price === 0,
        paletteJson: { top: outfit.topColor, accent: outfit.accentColor },
        previewConfig: { hat: outfit.hat },
      },
    });
  }

  // 3. Languages, Country Environments, Locations, Topics, Units, Lessons & Vocabulary
  for (const langConfig of LANGUAGES) {
    const lang = await prisma.language.upsert({
      where: { code: langConfig.code },
      update: {
        name: langConfig.name,
        nativeName: langConfig.nativeName,
        countryName: langConfig.countryName,
        countryCode: langConfig.countryCode,
        speechLang: langConfig.speechLang,
      },
      create: {
        code: langConfig.code,
        name: langConfig.name,
        nativeName: langConfig.nativeName,
        countryName: langConfig.countryName,
        countryCode: langConfig.countryCode,
        speechLang: langConfig.speechLang,
      },
    });

    await prisma.countryEnvironment.upsert({
      where: { languageId: lang.id },
      update: {
        slug: langConfig.code,
        title: langConfig.roomTitle,
        cityName: langConfig.cityName,
        landmarkName: langConfig.landmarkName,
        paletteJson: langConfig.palette,
        ambienceTrack: langConfig.ambienceName,
        propsJson: langConfig.props,
      },
      create: {
        languageId: lang.id,
        slug: langConfig.code,
        title: langConfig.roomTitle,
        cityName: langConfig.cityName,
        landmarkName: langConfig.landmarkName,
        paletteJson: langConfig.palette,
        ambienceTrack: langConfig.ambienceName,
        propsJson: langConfig.props,
      },
    });

    // Locations
    for (const loc of TRAVEL_LOCATIONS_TEMPLATE) {
      const locName =
        loc.nameByLang[langConfig.code as keyof typeof loc.nameByLang] ??
        loc.nameByLang.fr;
      await prisma.learningLocation.upsert({
        where: { languageId_slug: { languageId: lang.id, slug: loc.slug } },
        update: {
          orderIndex: loc.orderIndex,
          name: locName,
          subtitle: loc.subtitle,
          sceneType: loc.sceneType,
          requiredXp: loc.requiredXp,
          rewardXp: loc.rewardXp,
          rewardCoins: loc.rewardCoins,
        },
        create: {
          languageId: lang.id,
          slug: loc.slug,
          orderIndex: loc.orderIndex,
          name: locName,
          subtitle: loc.subtitle,
          sceneType: loc.sceneType,
          description: `Explore ${locName} in ${langConfig.cityName} and practice real ${langConfig.name} conversations.`,
          objectivesJson: [loc.subtitle, `Master ${langConfig.name} phrases for ${locName}`],
          vocabularyJson: [],
          requiredXp: loc.requiredXp,
          rewardXp: loc.rewardXp,
          rewardCoins: loc.rewardCoins,
          interactiveObjects: [
            { id: "menu", label: "Interactive Menu" },
            { id: "host", label: "Local Host" },
          ],
        },
      });
    }

    // Topics
    const topicMap = new Map<string, string>();
    for (const t of CURRICULUM_TOPICS) {
      const topic = await prisma.topic.upsert({
        where: { languageId_slug: { languageId: lang.id, slug: t.slug } },
        update: {
          name: t.name,
          category: t.category,
          cefrLevel: t.cefrLevel,
          isGrammar: t.isGrammar,
        },
        create: {
          languageId: lang.id,
          slug: t.slug,
          name: t.name,
          category: t.category,
          description: `${langConfig.name} ${t.name.toLowerCase()}`,
          cefrLevel: t.cefrLevel,
          isGrammar: t.isGrammar,
        },
      });
      topicMap.set(t.slug, topic.id);
    }

    const bank = LANGUAGE_BANKS[langConfig.code];

    // Units & Lessons
    for (const u of UNITS_TEMPLATE) {
      const unit = await prisma.unit.upsert({
        where: {
          languageId_orderIndex: { languageId: lang.id, orderIndex: u.orderIndex },
        },
        update: {
          title: u.title,
          description: u.description,
          cefrLevel: u.cefrLevel,
          proficiency: u.proficiency,
        },
        create: {
          languageId: lang.id,
          orderIndex: u.orderIndex,
          title: u.title,
          description: u.description,
          cefrLevel: u.cefrLevel,
          proficiency: u.proficiency,
        },
      });

      for (const l of u.lessons) {
        const topicId = topicMap.get(l.topicSlug);
        if (!topicId) continue;
        const grammarMatch = bank.grammar.find((g) => g.topicSlug === l.topicSlug);

        await prisma.lesson.upsert({
          where: {
            unitId_orderIndex: { unitId: unit.id, orderIndex: l.orderIndex },
          },
          update: {
            title: l.title,
            difficulty: l.difficulty,
            estimatedMins: l.estimatedMins,
            xpReward: l.xpReward,
            coinReward: l.coinReward,
            locationSlug: l.locationSlug,
            grammarGuide: grammarMatch ? (grammarMatch.guide as object) : undefined,
          },
          create: {
            unitId: unit.id,
            topicId,
            orderIndex: l.orderIndex,
            title: l.title,
            description: `Practice ${l.title} in ${langConfig.name}`,
            difficulty: l.difficulty,
            estimatedMins: l.estimatedMins,
            xpReward: l.xpReward,
            coinReward: l.coinReward,
            locationSlug: l.locationSlug,
            grammarGuide: grammarMatch ? (grammarMatch.guide as object) : undefined,
          },
        });
      }
    }

    // Vocabulary
    for (const v of bank.vocabulary) {
      await prisma.vocabulary.upsert({
        where: { languageId_word: { languageId: lang.id, word: v.word } },
        update: {
          translation: v.translation,
          phonetic: v.phonetic,
          partOfSpeech: v.partOfSpeech,
          topicSlug: v.topicSlug,
          exampleSentence: v.exampleSentence,
          exampleTranslation: v.exampleTranslation,
        },
        create: {
          languageId: lang.id,
          topicSlug: v.topicSlug,
          word: v.word,
          translation: v.translation,
          phonetic: v.phonetic,
          partOfSpeech: v.partOfSpeech,
          exampleSentence: v.exampleSentence,
          exampleTranslation: v.exampleTranslation,
        },
      });
    }
  }

  // 4. Shop Items
  const shopItems = [
    {
      slug: "streak-freeze",
      name: "Streak Freeze",
      description: "Protects your daily learning streak for 1 missed day.",
      category: "powerup",
      priceCoins: 30,
      imageSlug: "shield-ice",
      isConsumable: true,
    },
    {
      slug: "heart-refill",
      name: "Full Heart Refill",
      description: "Restore your heart balance back to 5/5 immediately.",
      category: "powerup",
      priceCoins: 25,
      imageSlug: "heart-ruby",
      isConsumable: true,
    },
    {
      slug: "xp-boost",
      name: "Double XP Potion",
      description: "Celebratory boost granting +25 instant bonus XP.",
      category: "powerup",
      priceCoins: 40,
      imageSlug: "xp-spark",
      isConsumable: true,
    },
    {
      slug: "rose-pink-headphones",
      name: "Blush Pink Cat-Ear Headphones",
      description: "Cute pastel pink headphones for your learning companion.",
      category: "headphones",
      priceCoins: 40,
      imageSlug: "rose-pink",
      isConsumable: false,
      metadata: { headphonesSlug: "rose-pink" },
    },
    {
      slug: "gold-pro-headphones",
      name: "Golden Studio Headphones",
      description: "Luminous golden studio headphones for your companion.",
      category: "headphones",
      priceCoins: 75,
      imageSlug: "gold-pro",
      isConsumable: false,
      metadata: { headphonesSlug: "gold-pro" },
    },
    {
      slug: "winter-santa-outfit",
      name: "Snowflake Cozy Sweater",
      description: "Festive red & gold winter sweater with cozy holiday hat.",
      category: "outfit",
      priceCoins: 60,
      imageSlug: "winter-santa",
      isConsumable: false,
      metadata: { outfitSlug: "winter-santa" },
    },
    {
      slug: "galaxy-jacket-outfit",
      name: "Cosmic Explorer Jacket",
      description: "Starlit cosmic jacket & star hairpin for Space Explorer theme.",
      category: "outfit",
      priceCoins: 90,
      imageSlug: "galaxy-jacket",
      isConsumable: false,
      metadata: { outfitSlug: "galaxy-jacket" },
    },
    {
      slug: "bonsai-mini-plant",
      name: "Miniature Bonsai Tree",
      description: "Serene handcrafted bonsai tree for your room desk.",
      category: "room",
      priceCoins: 35,
      imageSlug: "bonsai-mini",
      isConsumable: false,
      metadata: { plantSlug: "bonsai-mini" },
    },
    {
      slug: "neon-cloud-light",
      name: "Pastel Neon Cloud Light",
      description: "Soft glowing cloud sign for cozy evening study sessions.",
      category: "room",
      priceCoins: 50,
      imageSlug: "neon-cloud",
      isConsumable: false,
      metadata: { lightingSlug: "neon-cloud" },
    },
    {
      slug: "gold-frame",
      name: "Golden Explorer Frame",
      description: "Premium golden profile frame shown on leaderboards.",
      category: "frame",
      priceCoins: 80,
      imageSlug: "gold-frame",
      isConsumable: false,
    },
  ];

  for (const item of shopItems) {
    await prisma.shopItem.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        category: item.category,
        priceCoins: item.priceCoins,
        imageSlug: item.imageSlug,
        isConsumable: item.isConsumable,
        metadata: item.metadata ?? undefined,
      },
      create: {
        slug: item.slug,
        name: item.name,
        description: item.description,
        category: item.category,
        priceCoins: item.priceCoins,
        imageSlug: item.imageSlug,
        isConsumable: item.isConsumable,
        metadata: item.metadata ?? undefined,
      },
    });
  }

  // 5. Achievements
  const achievements = [
    { slug: "first-steps", name: "First Steps", description: "Complete your very first VocaVerse lesson.", category: "Milestone", icon: "sparkles", targetValue: 1, xpReward: 30, coinReward: 15 },
    { slug: "word-explorer", name: "Word Explorer", description: "Save and practice 25 vocabulary words.", category: "Vocabulary", icon: "book", targetValue: 25, xpReward: 60, coinReward: 30 },
    { slug: "perfect-mind", name: "Perfect Mind", description: "Finish a lesson round with 100% accuracy.", category: "Accuracy", icon: "award", targetValue: 1, xpReward: 50, coinReward: 25 },
    { slug: "seven-day-star", name: "Seven-Day Star", description: "Maintain a 7-day learning streak.", category: "Streak", icon: "flame", targetValue: 7, xpReward: 100, coinReward: 50 },
    { slug: "conversation-hero", name: "Conversation Hero", description: "Complete 10 speaking exercises.", category: "Speaking", icon: "mic", targetValue: 10, xpReward: 70, coinReward: 35 },
    { slug: "language-explorer", name: "Language Explorer", description: "Start learning at least 2 languages.", category: "World", icon: "globe", targetValue: 2, xpReward: 60, coinReward: 30 },
    { slug: "grammar-master", name: "Grammar Master", description: "Study 10 grammar concepts step by step.", category: "Grammar", icon: "layers", targetValue: 10, xpReward: 75, coinReward: 35 },
    { slug: "listening-star", name: "Listening Star", description: "Complete 15 listening exercises accurately.", category: "Listening", icon: "headphones", targetValue: 15, xpReward: 65, coinReward: 30 },
    { slug: "travel-explorer", name: "Travel Explorer", description: "Unlock 3 or more country locations.", category: "Explore", icon: "map", targetValue: 3, xpReward: 80, coinReward: 40 },
  ];

  for (const a of achievements) {
    await prisma.achievement.upsert({
      where: { slug: a.slug },
      update: a,
      create: a,
    });
  }

  console.log("VocaVerse seed complete.");
}

if (require.main === module) {
  seedDatabase()
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
