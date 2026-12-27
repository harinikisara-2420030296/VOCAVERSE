# VocaVerse — Learn. Speak. Explore.

A full-stack, AI-powered, gamified language-learning platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Prisma ORM**, and **PostgreSQL**.

---

## Core Features

- **Real Authentication & Account Security**: Email/password signup & login (`bcryptjs`), HTTP-only signed JWT sessions (`jose`) stored in PostgreSQL (`AuthSession`), email verification tokens, password reset flow, Google OAuth 2.0, and account deletion.
- **12-Step Interactive Onboarding**: Target language, native language, proficiency, daily goal, purpose, difficulty, country room, seasonal theme, companion outfit/headphones, live preview, and PostgreSQL persistence.
- **Living Animated Companion (`CompanionCharacter`)**: Consistent female companion with 16 animation states (`IDLE`, `STUDYING`, `THINKING`, `LISTENING`, `SPEAKING`, `CORRECT`, `INCORRECT`, `LESSON_COMPLETED`, `BREAK`, `SLEEPING`, `SPEAKING_PRACTICE`, `ACHIEVEMENT`, `TRAVEL`, `SHOPPING`, `CAFE`, `PRONUNCIATION`) and country-adaptive outfits.
- **10 Country Worlds × 5 Seasonal Themes**: Distinct interactive environments for French (Paris), Hindi (Jaipur), Japanese (Kyoto/Fuji), Korean (Seoul), Spanish (Barcelona), German (Munich/Alps), Italian (Rome), Portuguese (Lisbon), English (London), and Mandarin Chinese (Suzhou/Beijing), combined with Christmas Wonderland, Garden Paradise, Ocean Adventure, Space Explorer, and Classic VocaVerse.
- **7 Server-Side AI Agents + Provider Adapter**: Switch seamlessly between `gemini`, `anthropic`, and `openai` via `AI_PROVIDER` (`src/lib/ai/provider.ts`), validated with Zod schemas and backed by a curated multi-language fallback bank (`src/lib/curriculum/fallback-bank.ts`).
- **16 Exercise Types & Unlimited Custom Practice**: Multiple choice, translation, word arrangement, fill in the blank, listening (normal & 0.65x slow), speaking, matching, image vocabulary, conversation, reading comprehension, spelling, missing letters, sentence correction, word pronunciation, grammar identification, and conversation completion. Users can pick Quick (5), Standard (10), Extended (15), Intensive (20), or Custom quantities and click **More Practice** anytime.
- **Talk to the World & Speaking Studio**: Roleplay scenarios (Ordering Coffee, Boutique Shopping, Directions, Restaurant, Hotel, Airport) with Web Speech API `SpeechSynthesis` + `SpeechRecognition` and manual fallback.
- **Personal Vocabulary Notebook & SM-2 Spaced Repetition**: Automatic word capture, search/filters/favourites, flashcards, and CSV export.
- **Full Gamification**: Server-verified XP & Coin transactions, Hearts, Streaks & Freezes, Virtual Shop, Achievements, Leaderboards (Global, Friends, Weekly, Monthly), Web Audio music & SFX, and In-App/Browser Notifications.

---

## Local Setup

### 1. Place the Brand Logo
Save your exact VocaVerse logo image to:
```text
public/images/vocaverse-logo.webp
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` — PostgreSQL connection string (Supabase, Neon, or local PostgreSQL)
- `AUTH_SECRET` — 32+ character random string (`openssl rand -base64 32`)
- `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000`

Optional integrations:
- **AI Provider**: Set `AI_PROVIDER=gemini|anthropic|openai` and the matching `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`. When omitted, VocaVerse runs using its curated fallback bank and labels sessions as `fallback`.
- **Google OAuth**: Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` with callback URL `${NEXT_PUBLIC_APP_URL}/api/auth/google/callback`.
- **Transactional Email (Resend)**: Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`. When omitted, verification/reset links are logged on the server as `fallback_logged`.

### 4. Push Schema & Seed Database
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

### 5. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Testing & Verification
```bash
npm run typecheck
npm run test
npm run build
```

---

## Production Deployment (Vercel + Supabase/Neon)
1. Provision a PostgreSQL database (Supabase PostgreSQL or Neon).
2. Set all production environment variables (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `AI_PROVIDER`, API keys, `GOOGLE_CLIENT_ID`/`SECRET`, `RESEND_API_KEY`) in your Vercel project settings.
3. Run migrations & seed against production DB:
   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   ```
4. Deploy with `vercel --prod` or Git integration (`npm run build`).
