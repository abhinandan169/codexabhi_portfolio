# Personal Portfolio & Admin CMS

A full-stack personal developer portfolio and built-in content management system built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Features

- Responsive public portfolio with project case studies (`/projects/:slug`) and Markdown blog articles (`/blog`, `/blog/:slug`)
- Day/night theme switcher with 15 preset accents, custom hex support, and visitor preferences
- Optional lightweight 3D hero scene (React Three Fiber) and animated card border glow effects
- Protected Admin CMS (`/admin`) backed by Supabase Auth, Row Level Security (RLS), and Supabase Storage
- JSON backup export/import, live system health check, contact inbox, and activity log

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons, Sonner
- **3D & Effects:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Backend:** Supabase (PostgreSQL, Auth, Storage, RLS)
- **Tooling:** ESLint, TypeScript, Vitest, React Testing Library

## Folder Structure

```text
├── public/                 # Static assets (favicon.svg, og-image.svg, robots.txt, sitemap.xml)
├── src/
│   ├── components/
│   │   ├── admin/          # Reusable admin UI controls (upload field, confirm dialog)
│   │   ├── common/         # Shared components (ErrorBoundary, SEO, MarkdownRenderer, MotionPrimitives)
│   │   └── public/         # Public portfolio sections
│   ├── context/            # ThemeProvider and theme state
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Admin dashboard layout
│   ├── lib/                # Supabase client, storage helpers, color tokens
│   ├── pages/              # Public pages and admin tabs
│   ├── services/           # Unified Supabase API layer
│   ├── test/               # Automated Vitest test suite
│   └── types/              # Shared TypeScript interfaces
├── schema.sql              # Idempotent Supabase schema, RLS policies, and seed data
├── vercel.json             # SPA rewrite rules for Vercel
└── vite.config.ts          # Vite configuration
```

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file based on `.env.example`:
   ```env
   VITE_SUPABASE_URL="https://your-project-id.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-supabase-anon-public-key"
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Supabase Setup

1. Open your Supabase project and go to **SQL Editor**.
2. Paste and run the entire contents of `schema.sql`. It is idempotent and sets up tables, storage bucket policies, RLS policies, and starter content.
3. Go to **Authentication -> Users** and create an administrator user (email + password) for `/admin/login`.
4. Go to **Authentication -> Providers / Sign In** and **disable public sign-ups** so only your admin account can sign in.

## Scripts

- `npm run dev` — Start local dev server on port 3000
- `npm run typecheck` — Run TypeScript type checks
- `npm run lint` — Run ESLint across the codebase
- `npm test` — Run automated Vitest tests
- `npm run build` — Build production bundle into `dist/`

## Deploy on Vercel

1. Push the repository to GitHub.
2. Import the repository into Vercel (Vite preset, build command `npm run build`, output directory `dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings -> Environment Variables.
4. Deploy. `vercel.json` is preconfigured for client-side routing.
