# 📘 React Boilerplate — Complete Code Notes

These notes explain **every folder, every file, and every important line** in the
boilerplate — what it does, why it exists, and how it connects to the rest of
the app. Structured to match the exact VS Code folder tree so you can follow
along side-by-side.

---

## 🗂️ Full Folder Structure

```
react-boilerplate/
├── public/
│   └── vite.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Loader.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   └── layout/
│   │       ├── Header.tsx
│   │       ├── Footer.tsx
│   │       └── Layout.tsx
│   ├── constants/
│   │   └── index.ts
│   ├── context/
│   │   └── AppContext.tsx
│   ├── hooks/
│   │   └── useFetch.ts
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── About.tsx
│   │   └── NotFound.tsx
│   ├── routes/
│   │   └── AppRoutes.tsx
│   ├── services/
│   │   └── api.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   └── helpers.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── .env.example
├── .eslintrc.cjs
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

---

## 🔁 THE BIG PICTURE — App Startup Flow (read this first)

This is the order things actually execute when you run `npm run dev`:

```
1. index.html          → loads <div id="root"> and <script src="main.tsx">
2. src/main.tsx         → finds #root, wraps app in Router + Context, renders <App />
3. src/App.tsx          → wraps everything in <Layout>, renders <AppRoutes />
4. src/routes/AppRoutes.tsx → decides WHICH page to show based on URL
5. src/pages/*.tsx      → the actual page content shown to the user
6. src/components/*     → reusable pieces used inside pages/layout
```

Keep this chain in your head — every file below fits into one of these 6 steps.

---

# 🧾 ROOT-LEVEL CONFIG FILES

These files are NOT React code — they configure the *tools* (Vite, TypeScript,
Tailwind, ESLint) that build and run your React code.

## 📄 `package.json`
**Purpose:** The identity card of the project — lists the project name, the
commands (`scripts`) you can run, and every external library (`dependencies`)
the project needs.

| Line/Section | Meaning |
|---|---|
| `"name"`, `"version"` | Project metadata (not functionally important) |
| `"type": "module"` | Tells Node to treat `.js` files as ES Modules (`import/export` syntax) instead of old CommonJS (`require`) |
| `"scripts"` | Shortcuts you run via `npm run <name>` |
| → `"dev": "vite"` | Starts the local dev server with hot-reload |
| → `"build": "tsc -b && vite build"` | First type-checks with TypeScript (`tsc -b`), then bundles the app for production into `dist/` |
| → `"lint": "eslint ..."` | Scans your code for style/quality issues |
| → `"preview": "vite preview"` | Serves the already-built `dist/` folder locally, to test production build |
| `"dependencies"` | Libraries needed at **runtime** (ship to the browser): `react`, `react-dom`, `react-router-dom`, `bootstrap` |
| `"devDependencies"` | Libraries only needed **while developing/building** (never shipped to browser): TypeScript, Vite, Tailwind, ESLint, type definitions (`@types/...`) |

**Use case:** Every time you run `npm install`, npm reads this file and
downloads everything listed into `node_modules/`.

---

## 📄 `vite.config.ts`
**Purpose:** Configures **Vite**, the build tool/dev server that compiles
your TypeScript+JSX into browser-readable JavaScript, instantly.

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
```
- Imports Vite's config helper, the official React plugin (enables JSX + Fast Refresh), and Node's built-in `path` module (used to resolve folder paths).

```ts
export default defineConfig({
  plugins: [react()],
```
- `defineConfig` just gives you autocomplete/type-checking for the config object.
- `plugins: [react()]` — activates JSX support and React Fast Refresh (instant UI updates without losing component state while coding).

```ts
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
```
- **This creates the `@/` shortcut.** Anywhere in your code, `@/components/...` now means `src/components/...` instead of writing `../../../components/...`. `path.resolve(__dirname, "./src")` converts that into an absolute file path Vite understands.

```ts
  server: {
    port: 5173,
    open: true,
  },
});
```
- `port: 5173` — the dev server always runs on this port (`localhost:5173`).
- `open: true` — automatically opens your default browser when you run `npm run dev`.

---

## 📄 `tsconfig.json`
**Purpose:** Configures the **TypeScript compiler** — how strict it is, which
JS features it targets, and how it resolves imports/paths.

| Key | Meaning |
|---|---|
| `"target": "ES2020"` | Compile down to ES2020-level JavaScript (modern browsers support this natively) |
| `"lib": [...]` | Which built-in type definitions to include — DOM APIs + ES2020 features |
| `"module": "ESNext"` | Use the newest `import/export` module syntax |
| `"moduleResolution": "bundler"` | Tells TS to resolve imports the way modern bundlers (like Vite) do |
| `"jsx": "react-jsx"` | Enables JSX syntax (`<div>...</div>` inside `.tsx` files) without needing to `import React` in every file |
| `"strict": true` | Turns on **all** strict type-checking rules — biggest one for catching bugs early |
| `"noUnusedLocals"` / `"noUnusedParameters"` | Errors if you declare a variable/parameter and never use it — keeps code clean |
| `"noEmit": true` | TypeScript only **checks** types here; it does NOT output compiled files (Vite handles the actual compiling) |
| `"baseUrl"` + `"paths"` | Mirrors the `@/` alias from `vite.config.ts` so TypeScript also understands `@/components/...` imports and gives correct autocomplete |
| `"include": ["src"]` | Only type-check files inside `src/` |

**Use case:** If you write `const x: number = "hello"`, this config is why VS
Code immediately underlines it red.

---

## 📄 `tsconfig.node.json`
**Purpose:** A **separate**, smaller TypeScript config that applies only to
`vite.config.ts` itself (since that file runs in Node.js, not the browser, it
needs slightly different settings).

- `"composite": true` — allows this config to be referenced by the main `tsconfig.json`.
- `"module": "ESNext"` / `"moduleResolution": "bundler"` — same module system as the main config, kept consistent.

**Use case:** You'll basically never touch this file. It just exists so
TypeScript doesn't complain about `vite.config.ts` using Node-only imports like `path`.

---

## 📄 `tailwind.config.js`
**Purpose:** Configures **Tailwind CSS** — tells it which files to scan for
class names, and lets you extend the default design system (colors, spacing, fonts).

```js
content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
```
- Tailwind scans these files for class names like `bg-blue-500`. **Only classes it finds here get included in the final CSS** — this keeps your shipped CSS file tiny (unused styles are stripped out automatically).

```js
important: true,
```
- Makes every Tailwind utility class use `!important` under the hood. This is specifically set here so **Tailwind classes always override Bootstrap's default styles** when both libraries are loaded together.

```js
theme: {
  extend: {
    colors: {
      primary: { 50: "...", 100: "...", 500: "...", 600: "...", 700: "..." },
    },
  },
},
```
- `extend` **adds to** Tailwind's default palette rather than replacing it.
- This defines a custom `primary` color scale, so you can write `bg-primary-600`, `text-primary-700`, etc. throughout the app (used in `Header.tsx`, `Button.tsx`).

```js
plugins: [],
```
- Empty for now — this is where you'd add official Tailwind plugins (`@tailwindcss/forms`, `@tailwindcss/typography`) if a project needs them later.

---

## 📄 `postcss.config.js`
**Purpose:** PostCSS is the engine that actually **processes** your CSS —
Tailwind is a PostCSS plugin, and this file wires it up.

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```
- `tailwindcss: {}` — runs Tailwind, turning `@tailwind base/components/utilities` (in `index.css`) into real CSS.
- `autoprefixer: {}` — automatically adds vendor prefixes (`-webkit-`, `-moz-`) to CSS properties so styles work consistently across older browsers, without you writing them manually.

**Use case:** You never call this file directly — Vite runs it automatically whenever it processes your CSS.

---

## 📄 `.eslintrc.cjs`
**Purpose:** Configures **ESLint**, which scans your code for bugs, bad
patterns, and style issues (separate from TypeScript's type errors).

| Line | Meaning |
|---|---|
| `root: true` | Stop ESLint from looking for config files in parent folders outside this project |
| `env: { browser: true, es2020: true }` | Tells ESLint your code runs in a browser and can use ES2020 syntax (so it doesn't flag `fetch`, `window`, etc. as undefined) |
| `extends: [...]` | Inherits pre-built rule sets: general JS best practices, TypeScript-specific rules, and React Hooks rules (e.g., catches missing dependencies in `useEffect`) |
| `ignorePatterns: ["dist", ".eslintrc.cjs"]` | Don't lint the build output folder or this config file itself |
| `plugins: ["react-refresh"]` | Adds a rule ensuring Fast Refresh (instant reload) keeps working correctly |
| `rules: { "react-refresh/only-export-components": "warn" }` | Warns (doesn't error) if a file exports something other than a component — a common cause of Fast Refresh breaking |

---

## 📄 `.gitignore`
**Purpose:** Tells **Git** which files/folders to never track or commit.

| Entry | Why it's ignored |
|---|---|
| `node_modules` | Hundreds of MB of downloaded packages — regenerated anytime via `npm install`, never committed |
| `dist`, `dist-ssr` | Build output — regenerated via `npm run build`, not source code |
| `.env`, `.env.local` | Contains secrets/environment-specific values — must never be pushed to GitHub |
| `*.log` | Debug logs from npm/yarn — noise, not code |
| `.vscode/*` (except `extensions.json`) | Personal editor settings shouldn't be forced on teammates |
| `.DS_Store` | macOS-generated junk file, irrelevant to the project |

---

## 📄 `.env.example`
**Purpose:** A **template** showing what environment variables the project
expects, without exposing real secret values (since `.env` itself is gitignored).

```
VITE_API_BASE_URL=http://localhost:5000/api/
```
- Any Vite env variable **must** start with `VITE_` to be accessible in browser code (this is a Vite security rule — prevents accidentally leaking server secrets to the client).
- **Use case:** Copy this file to `.env`, then change the value per environment (local backend vs. production API URL). Read in code via `import.meta.env.VITE_API_BASE_URL` (see `constants/index.ts`).

---

## 📄 `index.html`
**Purpose:** The **single real HTML file** of the whole app (React apps are
"Single Page Applications" — only one HTML page ever loads).

```html
<div id="root"></div>
```
- An empty container. This is the DOM node where **all** your React content gets injected/rendered by JavaScript. Everything you see on screen is built dynamically inside this one `<div>`.

```html
<script type="module" src="/src/main.tsx"></script>
```
- `type="module"` — loads the script as an ES Module (enables `import/export`).
- This is the **entry point** — the very first piece of your app's JavaScript that runs, kicking off the whole render chain described in the "Big Picture" section above.

---

# ⚛️ `src/` — ENTRY FILES

## 📄 `src/main.tsx`
**Purpose:** The **true starting point** of your React app — the first React
code that executes. Its job: find the `#root` div and mount the entire app inside it.

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
```
- `React` — core library.
- `ReactDOM` — the piece that actually talks to the browser DOM (React itself is platform-agnostic; ReactDOM is the web-specific renderer).
- `BrowserRouter` — enables client-side routing (changing pages without full browser reloads), using the browser's URL/history.
- `App` — your root component (defined in `App.tsx`).

```tsx
import "./index.css";
// import "bootstrap/dist/css/bootstrap.min.css";
```
- Imports global Tailwind styles. **Every** component in the app gets these styles automatically because this is the top of the import chain.
- Bootstrap's CSS is imported here too, but **commented out by default** — uncomment this single line any time you want Bootstrap components/grid available project-wide.

```tsx
import { AppProvider } from "./context/AppContext";
```
- Imports the global state provider (explained fully in the Context section below).

```tsx
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
```
- `document.getElementById("root")` — grabs the exact `<div id="root">` from `index.html`.
- `as HTMLElement` — a TypeScript-only instruction ("trust me, this exists and is an HTMLElement") since `getElementById` could technically return `null`.
- `.createRoot(...)` — creates a React 18 "root" (the modern rendering API, enables concurrent features).
- `.render(...)` — tells React what to actually draw inside that root.

```tsx
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```
This is a chain of **wrappers**, each adding a capability to everything inside it:
- `<React.StrictMode>` — a development-only helper that intentionally double-invokes some functions to help you catch bugs (side effects, impure rendering). It does nothing in production and renders no actual HTML.
- `<BrowserRouter>` — gives every component inside it access to routing (URLs, navigation, `<Link>`, etc.).
- `<AppProvider>` — gives every component inside it access to the global context (theme, etc.).
- `<App />` — your actual application content, sitting at the center of all these wrappers.

**Use case:** You will almost never edit this file after setup — it's plumbing, not features.

---

## 📄 `src/App.tsx`
**Purpose:** The root **component** (as opposed to `main.tsx`, which is just
the mounting logic). This is where the page "shell" (Layout) meets the actual routed content.

```tsx
import Layout from "@/components/layout/Layout";
import AppRoutes from "@/routes/AppRoutes";

function App() {
  return (
    <Layout>
      <AppRoutes />
    </Layout>
  );
}

export default App;
```
- Imports the `Layout` wrapper (Header + Footer + content area) and `AppRoutes` (the page-switching logic).
- `<Layout><AppRoutes /></Layout>` — means: **always** show the Header/Footer (Layout), and **inside** that shell, show whichever page matches the current URL (AppRoutes decides that).
- `export default App` — makes this component importable elsewhere (used in `main.tsx`).

**Use case:** This is the natural place to add anything that should wrap the *entire* app regardless of route — e.g., a global modal, a toast notification system, an auth check.

---

## 📄 `src/index.css`
**Purpose:** The single global stylesheet — where Tailwind gets activated and
where you'd add any truly global/base CSS.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
- These three lines are replaced by PostCSS/Tailwind at build time with actual CSS:
  - `base` — CSS resets/defaults (normalize browser inconsistencies).
  - `components` — reusable class patterns (mostly used if you define custom Tailwind components).
  - `utilities` — the actual utility classes you use everywhere (`flex`, `p-4`, `text-red-500`, etc.).

```css
html, body, #root {
  height: 100%;
}
```
- Ensures the app can fill the full viewport height (needed for sticky footers, full-height layouts).

```css
body {
  margin: 0;
  font-family: "Inter", system-ui, ...;
  -webkit-font-smoothing: antialiased;
  ...
}
```
- Removes the browser's default body margin (an old default that creates unwanted white edges).
- Sets a sensible default font stack.
- Font smoothing rules make text render more cleanly on Mac/WebKit browsers.

```css
.container-app {
  @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
}
```
- A **custom reusable class** built out of Tailwind utilities via `@apply`.
- `max-w-7xl` — caps content width so it doesn't stretch edge-to-edge on large screens.
- `mx-auto` — horizontally centers it.
- `px-4 sm:px-6 lg:px-8` — responsive left/right padding (more padding as screen gets bigger).
- **Use case:** Used in `Header.tsx`, `Footer.tsx`, and `Layout.tsx` so every section of the page shares the same consistent max-width and side padding.

---

## 📄 `src/vite-env.d.ts`
**Purpose:** A TypeScript **declaration file** (not real code) that tells
TypeScript about Vite-specific globals.

```ts
/// <reference types="vite/client" />
```
- This single "triple-slash directive" pulls in Vite's type definitions — this is what makes `import.meta.env.VITE_API_BASE_URL` type-safe and autocomplete-able, and lets TypeScript understand importing non-code files (like `.svg` or `.css`) without errors.

**Use case:** Never edit this file. It just exists so TypeScript and Vite agree on what's available.

---

# 🧭 `src/routes/` — ROUTING FLOW

## 📄 `src/routes/AppRoutes.tsx`
**Purpose:** The **map** of your entire site — decides which page component
renders for which URL. This is the single source of truth for navigation.

```tsx
import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import About from "@/pages/About";
import NotFound from "@/pages/NotFound";
```
- `Routes` — a container that looks at the current URL and renders **only** the one matching `<Route>` inside it.
- `Route` — defines a single URL-to-component mapping.
- Imports the actual page components that get shown.

```tsx
const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
```
- `path="/"` + `element={<Home />}` — when the URL is exactly `/`, render the `Home` page.
- `path="/about"` — when URL is `/about`, render `About`.
- `path="*"` — a **wildcard**; matches any URL that didn't match the routes above it (must always be listed last). This is your 404 handler.

**Use case:** Adding a new page to your project is always a 2-step process:
1. Create the component in `src/pages/NewPage.tsx`
2. Add one line here: `<Route path="/new-page" element={<NewPage />} />`

---

# 🏗️ `src/components/layout/` — PAGE SHELL

These three files define the parts of the page that stay the same across
**every** route — header, footer, and the wrapper that arranges them.

## 📄 `src/components/layout/Header.tsx`
**Purpose:** The top navigation bar, shown on every page.

```tsx
import { Link, NavLink } from "react-router-dom";
```
- `Link` — renders an `<a>` tag that navigates **without a full page reload** (unlike a normal `<a href>`).
- `NavLink` — same as `Link`, but it knows whether it's currently "active" (matches the current URL) so you can style it differently.

```tsx
const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    isActive
      ? "bg-primary-600 text-white"
      : "text-gray-700 hover:bg-gray-100"
  }`;
```
- `NavLink`'s `className` prop can accept a **function** instead of a string. React Router calls this function and passes it `{ isActive }` automatically.
- If the link matches the current URL (`isActive === true`) → solid blue background + white text.
- Otherwise → gray text with a light hover background.
- This is how the current page gets visually highlighted in the nav bar.

```tsx
const Header = () => {
  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="text-lg font-bold text-primary-700">
          MyApp
        </Link>
```
- `sticky top-0 z-50` — keeps the header pinned to the top of the viewport while scrolling, always above other content (`z-50` = high stacking order).
- `flex h-16 items-center justify-between` — a flexbox row, fixed 4rem height, vertically centered content, with the logo pushed left and nav pushed right (`justify-between`).
- The `<Link to="/">` here acts as your clickable logo/brand — clicking it always navigates home.

```tsx
        <nav className="flex items-center gap-1">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
```
- `end` prop on the Home link — **important**: without `end`, `/` would be considered "active" for every route (since every path starts with `/`). `end` forces exact matching.
- Each `NavLink` corresponds 1:1 with a `Route` in `AppRoutes.tsx`.

**Use case:** Add a new `NavLink` here every time you add a new page you want visible in the nav bar.

---

## 📄 `src/components/layout/Footer.tsx`
**Purpose:** The bottom footer, shown on every page.

```tsx
const Footer = () => {
  const year = new Date().getFullYear();
```
- Computes the current year **dynamically** at render time — so the copyright year auto-updates every year without code changes.

```tsx
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="container-app py-6 text-center text-sm text-gray-500">
        © {year} MyApp. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
```
- `border-t` — a top border line, visually separating footer from page content.
- Reuses the same `container-app` class as the Header for consistent width/padding.
- `{year}` — JSX curly braces inject the JavaScript variable directly into the rendered HTML.

**Use case:** Add social links, sitemap links, or legal links here later — it only needs to be edited in one place to update across the whole app.

---

## 📄 `src/components/layout/Layout.tsx`
**Purpose:** The **wrapper component** that combines Header + page content +
Footer into one consistent full-page structure. This is what makes "every
page automatically has a header and footer" true, without repeating that code
in every page file.

```tsx
import { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";

interface LayoutProps {
  children: ReactNode;
}
```
- `ReactNode` — TypeScript's type for "anything React can render" (JSX, strings, numbers, arrays of elements, etc.).
- `children` — a special React prop representing whatever is nested **between** the component's opening/closing tags. Here, that's `<AppRoutes />` (see `App.tsx`).

```tsx
const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container-app py-8">{children}</div>
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
```
- `flex min-h-screen flex-col` — a vertical flexbox that's **at least** the full screen height. This is the classic "sticky footer" trick.
- `<main className="flex-1">` — `flex-1` makes the main content area **grow to fill remaining space**, pushing the Footer to the bottom even on short pages (instead of the footer floating in the middle of the screen).
- `{children}` — this is where the actual page (Home, About, etc.) gets rendered, wrapped in the same `container-app` spacing used by Header/Footer for visual consistency.

**Use case:** This is the ONE place to add anything that should appear on every single page — e.g. a global sidebar, a cookie-consent banner, a chat widget.

---

# 🧩 `src/components/common/` — REUSABLE UI PIECES

These are small, generic building blocks — not tied to any specific page —
used wherever needed across the app.

## 📄 `src/components/common/Button.tsx`
**Purpose:** A single reusable button component instead of writing raw
`<button>` tags (with repeated styling) everywhere.

```tsx
import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline";
  isLoading?: boolean;
}
```
- `ButtonHTMLAttributes<HTMLButtonElement>` — a built-in React type containing **every native HTML button attribute** (`onClick`, `disabled`, `type`, etc.). By `extend`-ing it, this component accepts all normal button props automatically, plus the custom ones below.
- `children` — the button's label/content (text, icons, etc.).
- `variant?` — an **optional** prop (`?`) restricted to exactly 3 string values (a TypeScript "union type") — prevents typos like `variant="primry"`.
- `isLoading?` — optional flag to show a loading state.

```tsx
const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-primary-600 text-white hover:bg-primary-700",
  secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300",
  outline: "border border-gray-300 text-gray-700 hover:bg-gray-50",
};
```
- A lookup object mapping each `variant` value to its Tailwind classes.
- `Record<NonNullable<ButtonProps["variant"]>, string>` — a TypeScript type meaning "an object whose keys are exactly `primary` | `secondary` | `outline`, and values are strings." This guarantees you can never forget to style a variant — TypeScript would error if one were missing.

```tsx
const Button = ({
  children,
  variant = "primary",
  isLoading = false,
  disabled,
  className = "",
  ...rest
}: ButtonProps) => {
```
- **Destructuring with defaults**: if `variant` isn't passed, it defaults to `"primary"`; `isLoading` defaults to `false`; `className` defaults to an empty string.
- `...rest` — collects every *other* prop passed in (like `onClick`, `type="submit"`) that isn't explicitly named, so they can be spread onto the real `<button>` below. This is what lets `<Button onClick={...}>` from `Home.tsx` work.

```tsx
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading ? "Loading..." : children}
    </button>
  );
};

export default Button;
```
- Combines: base button styles + the variant-specific classes + any extra `className` passed in by the parent.
- `disabled:opacity-50 disabled:cursor-not-allowed` — Tailwind's built-in state variant: automatically applies these styles ONLY when the native `disabled` attribute is true.
- `disabled={disabled || isLoading}` — the button is disabled if either explicitly disabled OR currently loading (prevents double-submits).
- `{isLoading ? "Loading..." : children}` — swaps the label to "Loading..." while a request is in progress.

**Use case:** `<Button variant="outline" onClick={handleSave} isLoading={saving}>Save</Button>` — one component handles every button style/state in the app.

---

## 📄 `src/components/common/Loader.tsx`
**Purpose:** A visual spinner shown while data is loading (e.g. during an API call).

```tsx
const Loader = () => {
  return (
    <div className="flex items-center justify-center py-10">
      <div
        className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary-600"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
};

export default Loader;
```
- The **spinner effect** is pure CSS: a circle (`rounded-full`) with a gray border all around, except the top border (`border-t-primary-600`) is colored differently. `animate-spin` (built into Tailwind) rotates it continuously — creating the classic spinning-loader illusion without any JavaScript or image.
- `role="status"` and `aria-label="Loading"` — accessibility attributes so screen readers announce "Loading" to visually impaired users.

**Use case:** `{loading && <Loader />}` — conditionally show this while `useFetch`'s `loading` state is `true`.

---

## 📄 `src/components/common/ErrorBoundary.tsx`
**Purpose:** Catches JavaScript errors **anywhere in its child component
tree**, and shows a fallback UI instead of crashing the entire white screen.

```tsx
import { Component, ErrorInfo, ReactNode } from "react";
```
- Note: this uses `Component` (class-based), not `useState`/hooks. **This is intentional** — as of React 18, error boundaries can *only* be built as class components; there's no hook equivalent yet.

```tsx
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
```
- Standard class component setup — `this.state` starts as `{ hasError: false }` (no error yet).

```tsx
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
```
- A special React lifecycle method: React automatically calls this the moment **any** error is thrown by a child component during rendering. Returning `{ hasError: true }` tells React to re-render with the fallback UI.

```tsx
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }
```
- Another lifecycle method, called right after the error is caught — used here just to log details to the console (in a real project, you might send this to an error-tracking service like Sentry).

```tsx
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
          <h2 className="text-xl font-semibold text-gray-900">Something went wrong.</h2>
          <p className="text-sm text-gray-500">Please refresh the page or try again later.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
```
- If an error was caught → show the friendly fallback message.
- Otherwise → render `children` completely normally, as if this component weren't there at all.

**Use case:** Wrap risky sections of your app: `<ErrorBoundary><SomeComplexWidget /></ErrorBoundary>`. If `SomeComplexWidget` throws an error, only that section shows the fallback — the rest of the app (header, footer, nav) keeps working.

---

# 📄 `src/pages/` — ROUTE-LEVEL PAGES

## 📄 `src/pages/Home.tsx`
```tsx
import Button from "@/components/common/Button";

const Home = () => {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
        React + TypeScript + Tailwind Boilerplate
      </h1>
      <p className="mt-4 text-gray-600">
        Edit <code className="rounded bg-gray-100 px-1.5 py-0.5">src/pages/Home.tsx</code> and save to get started.
      </p>
      <div className="mt-6">
        <Button onClick={() => alert("It works!")}>Click me</Button>
      </div>
    </div>
  );
};

export default Home;
```
- This is the **placeholder landing page**, rendered when the URL is `/` (see `AppRoutes.tsx`).
- `sm:text-4xl` — responsive text: larger font size once the screen is at least "small" breakpoint (≥640px).
- `<Button onClick={() => alert("It works!")}>` — demonstrates the reusable `Button` component in action; the `...rest` spread in `Button.tsx` is what allows `onClick` to pass through to the real `<button>` element.

**Use case:** Replace this entire file's contents with your actual homepage. Nothing here is required — it's just a working demo.

---

## 📄 `src/pages/About.tsx`
```tsx
const About = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">About</h1>
      <p className="mt-2 text-gray-600">
        This is a sample About page. Replace this with real content.
      </p>
    </div>
  );
};

export default About;
```
- The simplest possible page component — shown when URL is `/about`.
- Demonstrates the minimum shape every page needs: a function component that returns JSX and is exported as default.

---

## 📄 `src/pages/NotFound.tsx`
```tsx
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <h1 className="text-5xl font-bold text-gray-900">404</h1>
      <p className="text-gray-600">The page you're looking for doesn't exist.</p>
      <Link to="/" className="text-primary-600 hover:underline">
        Go back home
      </Link>
    </div>
  );
};

export default NotFound;
```
- Rendered when the URL doesn't match `/` or `/about` (the `path="*"` catch-all route in `AppRoutes.tsx`).
- `<Link to="/">` gives the user an easy way back to a working page.

---

# 🌐 `src/context/` — GLOBAL STATE

## 📄 `src/context/AppContext.tsx`
**Purpose:** Share state (data) across **many** components without manually
passing props down through every level ("prop drilling"). Here it's used for
a simple app-wide theme, but the pattern applies to auth state, user info,
cart contents, etc.

```tsx
import { createContext, useContext, useState, ReactNode } from "react";

interface AppContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
}
```
- Defines the **shape** of whatever data this context will provide: a `theme` string (only 2 allowed values) and a function to flip it.

```tsx
const AppContext = createContext<AppContextType | undefined>(undefined);
```
- Creates the actual Context object. Starts as `undefined` because at this point (outside any component), there's no real value yet — it only gets a real value once wrapped by the Provider below. The `| undefined` in the type plus a runtime check later (in `useAppContext`) is what prevents using this context by accident outside its Provider.

```tsx
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };
```
- `AppProvider` is a component that **wraps** part (or all) of your app and supplies the actual context value.
- `useState("light")` — theme starts as `"light"`.
- `toggleTheme` — flips between `"light"` and `"dark"`. Using the **updater function** form (`prev => ...`) instead of `setTheme(theme === "light" ? "dark" : "light")` is the safer React pattern — it always works off the latest state, avoiding stale-state bugs.

```tsx
  return (
    <AppContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </AppContext.Provider>
  );
};
```
- `.Provider` is the component that actually **broadcasts** the value (`{ theme, toggleTheme }`) to every descendant component, no matter how deeply nested.
- Remember: in `main.tsx`, `<AppProvider>` wraps `<App />` — meaning literally **every** component in your app can access `theme`/`toggleTheme` if it wants to.

```tsx
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
```
- A **custom hook** — the recommended way to consume this context (instead of every component calling `useContext(AppContext)` directly).
- `useContext(AppContext)` — reads the current value provided by the nearest `<AppContext.Provider>` above in the tree.
- The `if (!context) throw ...` check exists because context defaults to `undefined` outside a Provider — this converts a silent bug (crashing later with a confusing error) into an immediate, clear error message if someone forgets to wrap their component tree in `<AppProvider>`.

**Use case (in any component):**
```tsx
import { useAppContext } from "@/context/AppContext";

const SomeComponent = () => {
  const { theme, toggleTheme } = useAppContext();
  return <button onClick={toggleTheme}>Current: {theme}</button>;
};
```

---

# 🪝 `src/hooks/` — CUSTOM HOOKS

## 📄 `src/hooks/useFetch.ts`
**Purpose:** A reusable hook that handles the repetitive parts of fetching
data from an API — loading state, error state, and cleanup — so you don't
rewrite this logic in every component that needs data.

```tsx
interface UseFetchState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}
```
- `<T>` — a **generic type**: this hook works with *any* data shape. If you call `useFetch<User>(url)`, `data` will be typed as `User | null` automatically.

```tsx
export function useFetch<T>(url: string | null): UseFetchState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
```
- Three independent pieces of state: the actual result, whether a request is currently in-flight, and any error message.
- `url: string | null` — accepting `null` lets you conditionally skip fetching (e.g. `useFetch(userId ? '/api/user' : null)`).

```tsx
  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();
```
- `useEffect` — runs this logic whenever `url` changes (see the dependency array at the bottom).
- If `url` is `null`, skip fetching entirely.
- `AbortController` — a browser API that lets you **cancel** an in-progress fetch request. Important because if the component unmounts (or `url` changes again) before the request finishes, you don't want to update state on a component that's no longer there.

```tsx
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const json = (await response.json()) as T;
        setData(json);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}
```
- `setLoading(true)` before the request; `setLoading(false)` in `finally` (guaranteed to run whether it succeeded or failed).
- `signal: controller.signal` — links the fetch to the AbortController, so `controller.abort()` can actually cancel it.
- `response.ok` — `false` for HTTP error statuses (404, 500, etc.) — `fetch` does NOT reject on these by default, so this manual check is necessary.
- `err.name !== "AbortError"` — if the request was cancelled on purpose (component unmounted), don't show that as a real error to the user.
- **The cleanup function** `return () => controller.abort();` — React automatically runs this before the effect re-runs (new `url`) or when the component unmounts. This is the piece most people forget, and it's what prevents memory leaks and "can't update state on unmounted component" warnings.
- `[url]` — the dependency array. The effect re-runs **only** when `url` changes.

**Use case:**
```tsx
const { data, loading, error } = useFetch<User[]>("https://api.example.com/users");
if (loading) return <Loader />;
if (error) return <p>{error}</p>;
return <ul>{data?.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
```

---

# 🔌 `src/services/` — API LAYER

## 📄 `src/services/api.ts`
**Purpose:** A single, centralized wrapper around `fetch` so every API call
in the app shares the same base URL, headers, and error handling — instead of
repeating `fetch(...)` boilerplate everywhere.

```tsx
import { API_BASE_URL } from "@/constants";

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}
```
- `RequestInit` — the built-in TypeScript type for native `fetch` options (method, headers, body, etc.). Extending it adds a custom `params` option for query-string parameters.

```tsx
async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...rest } = options;

  const url = new URL(endpoint, API_BASE_URL);
  if (params) {
    Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value));
  }
```
- `new URL(endpoint, API_BASE_URL)` — combines a relative endpoint (e.g. `"users"`) with the base URL from `constants/index.ts` into one full URL (e.g. `http://localhost:5000/api/users`).
- If `params` were passed (e.g. `{ page: "2" }`), they get appended as `?page=2` automatically using the built-in `URLSearchParams` API — no manual string concatenation.

```tsx
  const response = await fetch(url.toString(), {
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...rest,
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}
```
- Sets a default `Content-Type: application/json` header, but lets you override it via `...headers` if a specific call needs something different.
- `...rest` — spreads any other native fetch options (method, body, etc.) through untouched.
- Throws a real JS `Error` on any non-2xx response, so calling code can use normal `try/catch`.
- `as Promise<T>` — tells TypeScript what shape to expect back (matches the generic `<T>` the caller specifies).

```tsx
export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "POST", body: JSON.stringify(body) }),

  put: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "PUT", body: JSON.stringify(body) }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
};
```
- Four convenience methods, one per common HTTP verb, all built on top of the same internal `request` function.
- `post`/`put` automatically `JSON.stringify` the body you pass in, so callers just pass a plain object.

**Use case:**
```tsx
import { api } from "@/services/api";
import type { User } from "@/types";

const newUser = await api.post<User>("users", { name: "Harshal", email: "h@example.com" });
const users = await api.get<User[]>("users", { params: { page: "1" } });
```

---

# 🧰 `src/utils/` — HELPER FUNCTIONS

## 📄 `src/utils/helpers.ts`
Small, pure, reusable functions — no React, no side effects, just logic you'd
otherwise rewrite in multiple components.

```tsx
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
```
- `cn` = "class names". Accepts any number of arguments, some of which might be `false`/`undefined`/`null` (from conditional logic).
- `.filter(Boolean)` — removes all falsy values from the array (this is a common JS trick: `Boolean` used as a filter function keeps only truthy items).
- `.join(" ")` — combines the remaining valid class name strings into one space-separated string.
- **Use case:** `className={cn("btn", isActive && "btn-active", isDisabled && "btn-disabled")}` — cleanly builds conditional class strings without messy template literals.

```tsx
export function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}
```
- Guards against empty strings first (`""` has no `.charAt(0)` to safely uppercase meaningfully — returning it as-is avoids errors).
- `value.charAt(0).toUpperCase()` — uppercases just the first character.
- `+ value.slice(1)` — appends the rest of the string unchanged.
- **Use case:** `capitalize("harshal")` → `"Harshal"`.

```tsx
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
```
- Accepts either a real `Date` object or a date string (e.g. from an API response) — `typeof date === "string"` checks which one, and converts strings into a `Date` if needed.
- `.toLocaleDateString` — a built-in browser API for locale-aware date formatting; the options object here produces output like `"13 Jul 2026"`.

```tsx
export function debounce<T extends (...args: never[]) => void>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
```
- **Debouncing** = delaying a function call until the user has *stopped* triggering it for a bit (classic use case: search-as-you-type, so you don't fire an API call on every keystroke).
- `<T extends (...args: never[]) => void>` — a generic constrained to "any function that returns nothing," so `debounce` works with any function signature while staying type-safe.
- Each call to the debounced function **cancels** the previous pending timer (`clearTimeout`) and starts a new one. Only if `delay` ms pass with no new calls does `fn` actually run.
- **Use case:** `const debouncedSearch = debounce((query: string) => api.get("search", { params: { q: query } }), 400);` — call `debouncedSearch(inputValue)` on every keystroke; the real API call only fires 400ms after the user stops typing.

---

# 🏷️ `src/types/` — SHARED TYPESCRIPT TYPES

## 📄 `src/types/index.ts`
**Purpose:** Central place for TypeScript interfaces/types used in more than
one file — avoids duplicating the same shape definition in multiple places.

```tsx
export interface User {
  id: string;
  name: string;
  email: string;
}
```
- Describes the shape of a "User" object anywhere it's used in the app (API responses, form state, props, etc.) — this is just an example/placeholder to replace with your real data models.

```tsx
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
```
- A **generic wrapper type** modeling a typical API response envelope. `<T>` lets you reuse this for any endpoint: `ApiResponse<User>`, `ApiResponse<User[]>`, etc., rather than writing a new interface per endpoint.

**Use case:** `const res = await api.get<ApiResponse<User>>("users/1"); console.log(res.data.name);` — full autocomplete and type-checking on the response shape.

---

# ⚙️ `src/constants/` — APP-WIDE CONSTANTS

## 📄 `src/constants/index.ts`
**Purpose:** Single source of truth for fixed values used across the app —
avoids "magic strings" scattered through the codebase.

```tsx
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/";
```
- `import.meta.env.VITE_API_BASE_URL` — reads the environment variable defined in your `.env` file (see `.env.example`). This is Vite's built-in way of exposing env vars to browser code.
- `|| "http://localhost:5000/api/"` — a fallback value used if the env variable isn't set at all (e.g. you forgot to create `.env`), so the app doesn't crash with `undefined`.
- This is the exact value consumed by `src/services/api.ts`.

```tsx
export const APP_NAME = "MyApp";
```
- A single place to change your app's display name — update once here instead of hunting through every file that shows a title.

```tsx
export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
} as const;
```
- `as const` — tells TypeScript to treat these as **literal, unchangeable string values** (not just `string` type) — enables strict autocomplete and prevents typos like `ROUTES.HOME2`.
- **Use case:** Instead of hardcoding `<Link to="/about">` everywhere, you could write `<Link to={ROUTES.ABOUT}>` — if the URL ever needs to change, you update it in exactly one place.

---

# 🖼️ `src/assets/` and `public/`

## 📁 `src/assets/`
**Purpose:** Empty by default — this is where you put images, fonts, icons,
or other static files that you **import directly into components** (e.g.
`import logo from "@/assets/logo.png"`). Files here get processed/optimized by
Vite's build pipeline.

## 📄 `public/vite.svg`
**Purpose:** Files in `public/` are copied **as-is** to the final build,
completely untouched — used for the favicon, `robots.txt`, or any file that
needs a fixed, predictable URL (`/vite.svg`) rather than an imported one.

**Difference between the two:**
| `src/assets/` | `public/` |
|---|---|
| Imported in code (`import img from ...`) | Referenced by direct URL path (`/vite.svg`) |
| Processed/bundled/optimized by Vite | Copied unchanged |
| Use for images used *inside* components | Use for favicons, manifest files, robots.txt |

---

# 📖 `README.md`
**Purpose:** Human-facing documentation — setup instructions, folder
structure overview, and notes on customizing the project for a new use case.
Not executed as code; read by developers (including future-you) when opening
the project for the first time.

---

# ✅ Quick Reference — "Where do I put X?"

| I want to... | Go to... |
|---|---|
| Add a new page | `src/pages/NewPage.tsx` + register it in `src/routes/AppRoutes.tsx` |
| Add a new nav link | `src/components/layout/Header.tsx` |
| Add a reusable UI piece (card, modal, input) | `src/components/common/` |
| Add global state (auth, theme, cart) | `src/context/` |
| Add an API call | `src/services/api.ts` (or a new file in `services/`) |
| Add a reusable data-fetching pattern | `src/hooks/` |
| Add a shared TypeScript type | `src/types/index.ts` |
| Add a fixed value/URL/name | `src/constants/index.ts` |
| Add a small pure helper function | `src/utils/helpers.ts` |
| Add an image used inside a component | `src/assets/` |
| Add a favicon or static public file | `public/` |
| Change theme colors, spacing | `tailwind.config.js` |
| Change environment values (API URL, keys) | `.env` (never commit this file) |

---

**End of notes.** Keep this file at the root of your project — it'll make
sense of the whole boilerplate any time you (or a teammate) needs a refresher.
