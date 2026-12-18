# FitQuest — Track. Train. Level Up.

A futuristic, responsive 3D fitness, personal training, nutrition, habit, recovery, and gamified progress web application built with Next.js, TypeScript, Tailwind CSS, Motion, Recharts, Three.js / React Three Fiber / Drei, and Prisma.

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment**
   Copy `.env.example` to `.env` and set `AUTH_SECRET`.
3. **Initialize database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Optional External Credentials

- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Enables Google OAuth sign-in.
- `USDA_API_KEY`: Enables live USDA FoodData Central food search alongside the built-in food library.
- `GEMINI_API_KEY`: Enables Google Gemini responses in FitQuest AI Coach (falls back to the built-in data-grounded coach when not set).
- `DATABASE_URL`: Defaults to SQLite (`file:./dev.db`) for zero-config local development. For production (Vercel/Supabase), update `datasource db { provider = "postgresql" }` in `prisma/schema.prisma` and set a PostgreSQL connection string.

## 3D Assets & Integrations

- **3D Athlete, Muscle Anatomy & Rank Emblems**: Procedurally constructed in Three.js / React Three Fiber (`src/components/three/`) with WebGL fallback and `reduced-motion` support, requiring no external proprietary GLB licenses.
- **Wearable Integrations**: External wearable OAuth connectors (Apple Health, Google Fit, Garmin) are not configured in local mode; manual activity & step logging and Live Workout Mode are active and clearly labeled as MET-based estimates.
