# Smart Study Planner

A productivity dashboard for students to plan goals, focus with Pomodoro, organize materials, review flashcards, and track study analytics. Built with React, Vite, and Supabase.

## Screenshots
Add screenshots or GIFs of the dashboard, flashcards, and analytics views.

## Project Goal
Centralize fragmented study habits into a single system that supports planning, focus, review, and reflection.

## Features
- Email/password authentication via Supabase
- Daily study goals with completion tracking
- Pomodoro focus timer with session logging
- Study materials library with notes and links
- Flashcard decks and study sessions
- Learning insights journal
- Analytics dashboard for focus sessions
- Profile management

## Tech Stack (Why)
- React 19: composable UI with predictable state
- Vite 6: fast dev server and optimized builds
- TypeScript: safer data models and service boundaries
- Supabase: Auth + Postgres with built-in Row Level Security
- Tailwind CSS: utility-first styling for consistent UI
- Zustand: minimal global state for auth and profile
- Recharts, Motion, Lucide: charts, animation, and icons

## Architecture
- `src/components`: feature views and UI composition
- `src/services`: data access layer for Supabase tables
- `src/store`: Zustand state containers
- `src/hooks`: reusable auth and UI hooks
- `src/lib`: shared utilities and Supabase client
- `supabase_schema.sql`: database schema and policies

## Database and Security
- Schema is defined in `supabase_schema.sql` and includes tables for goals, decks, flashcards, sessions, insights, materials, and profiles.
- Row Level Security is enabled on every table with policies that restrict access to the authenticated user via `auth.uid()`.

## Key Learnings
- Kept auth and profile state isolated with Zustand for cleaner UI logic.
- Built a service layer to keep Supabase calls consistent and testable.
- Designed a minimal utility interface to reduce distraction during study.

## Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project

### Setup
1. Install dependencies:
   ```sh
   npm install
   ```
2. Create a local env file:
   ```sh
   cp .env.example .env
   ```
3. Set these variables in `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

`GEMINI_API_KEY` and `APP_URL` are included for AI Studio compatibility and are not required by the client unless you wire them into new features.

4. Create the database schema:
   - Run the SQL in `supabase_schema.sql` inside the Supabase SQL editor.
5. Start the dev server:
   ```sh
   npm run dev
   ```

### Scripts
- `npm run dev` - start local dev server
- `npm run build` - build production assets
- `npm run preview` - preview production build
- `npm run lint` - typecheck with TypeScript

## Roadmap
- Gemini AI integration for adaptive study schedules
- Collaborative study rooms with Supabase Realtime
- Mobile app (React Native or PWA)

## Deployment
Build the app and deploy the `dist` folder to any static hosting (Vercel, Netlify, Cloudflare Pages). Set the same `VITE_` environment variables in your hosting platform.

## License
MIT. See LICENSE.
# smart-study-planner
