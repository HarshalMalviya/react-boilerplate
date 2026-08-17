# React Boilerplate (Vite + TypeScript + Tailwind + Bootstrap)

A reusable starting point for React frontend projects. Comes pre-wired with
routing, a global context, a typed API layer, and a clean folder structure so
you can start building features immediately instead of setting up scaffolding
every time.

## Stack

- **React 18** + **TypeScript**
- **Vite** — dev server & build tool
- **Tailwind CSS** — utility-first styling (primary styling approach)
- **Bootstrap 5** — installed and ready if you need its components/grid
  (import is commented out in `src/main.tsx` by default to avoid style
  conflicts with Tailwind — uncomment when needed)
- **React Router v6** — client-side routing

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and adjust values
cp .env.example .env

# 3. Start dev server
npm run dev

# 4. Build for production
npm run build

# 5. Preview production build
npm run preview
```

## Folder Structure

```
src/
├── assets/            Images, fonts, static files
├── components/
│   ├── common/         Reusable, generic UI pieces (Button, Loader, ErrorBoundary)
│   └── layout/          Header, Footer, Layout wrapper
├── pages/              Route-level components (Home, About, NotFound)
├── routes/             Centralized route definitions (AppRoutes.tsx)
├── hooks/               Custom hooks (useFetch, etc.)
├── context/             React Context providers (global state)
├── services/            API/service layer (fetch wrapper)
├── utils/               Helper/utility functions
├── types/                Shared TypeScript types & interfaces
├── constants/            App-wide constants (routes, API base URL, etc.)
├── App.tsx
├── main.tsx
└── index.css
```

## Using Tailwind + Bootstrap together

Both are installed. To avoid Bootstrap's default styles fighting with
Tailwind's utility classes:

1. Tailwind is set to `important: true` in `tailwind.config.js`, so Tailwind
   utility classes win when both are applied to the same element.
2. Bootstrap's CSS import is commented out in `src/main.tsx`. Uncomment it
   only if/when a project actually needs Bootstrap components; otherwise
   leave it off and rely on Tailwind alone for a smaller CSS bundle.

## Path Aliases

`@/` maps to `src/`, e.g.:

```ts
import Button from "@/components/common/Button";
```

Configured in both `tsconfig.json` and `vite.config.ts`.

## What to customize per project

- `src/constants/index.ts` — app name, API base URL, route constants
- `src/pages/` — replace Home/About with real pages
- `src/routes/AppRoutes.tsx` — add new routes here
- `tailwind.config.js` — theme colors, fonts, breakpoints
- `.env` — environment-specific values (never commit this file)
