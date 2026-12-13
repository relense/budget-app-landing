# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing landing page for **Otterbond** (on-page product name; repo/package name stays
`budget-app-landing`). "Otterbond" is the app name; "Project" is a separate parent/umbrella brand
meant to eventually host multiple apps, not part of this app's own name, don't reintroduce
"Project Otterbond". A shared, multi-currency budget and savings tracker. Nothing is public yet:
the web app is still in staging and the mobile apps aren't published, so the page's primary CTA is
a waitlist email signup, not a link to the app. Hosts the product's real `/privacy` and `/terms`
pages. No GitHub/source links on the page (removed on request). No auth, no data fetching, no
backend of its own besides the (not-yet-built) waitlist API it POSTs to.

Sibling repos in the parent `ai-projects/` directory (same product, separate deploys):
`budget-app-web` (React/Vite web app), `budget-app-api` (Fastify/GraphQL backend),
`budget-app-mobile` (Expo/React Native app, not yet published to app stores).

See `docs/PLAN.md` for the original scaffolding plan and rationale.

## Rules (apply every session, not just the first)

- **Claims must match the app.** Before writing or changing any marketing claim, check it against the app's code; `docs/claims-audit.md` lists what was wrong, what is true, and what must not be promised (no automatic set-asides, no morning notification, no colour-coded number, one currency per workspace, no imports).

- **Never invent details.** If something isn't decided in `docs/PLAN.md`, ask before writing code, don't fill the gap with a "reasonable" default.
- **Interview before coding ("grill me").** Before starting a new module or feature, ask about edge cases, data shapes, and error behavior until there's a shared understanding, don't jump from a one-line request straight to code.
- **TDD, small steps.** Failing test, then minimal code to pass, then refactor. Don't generate a whole module in one shot.
- **Money is always integer cents** (`amountCents` etc.), never float. The ×100/÷100 conversion happens only in the frontend.
- **Multi-tenancy is non-negotiable.** Every resolver reads `userId` from the authenticated context and scopes its query by it, no exceptions, not even in early dev.
- **Interface changes get flagged explicitly.** Before changing a GraphQL type, a service function signature, or the Prisma schema, say so up front, don't let it happen as a side effect of unrelated work.
- **Frontend work: ask, don't assume.** For every screen/component, ask for layout, states, copy, colors, and edge-case behavior first. Before starting the mobile app specifically, ask for the design references (mockups + Excel structure) rather than relying on memory of past conversations.
- **No new dependencies without asking first.**
- **Production hardening isn't a later step.** Graceful shutdown, crash handlers, env var validation, security headers, and GraphQL introspection/depth limits belong in the code as it's written, not retrofitted right before deploy.

## Stack

Astro 5 + Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config.js`), static output
(`output: 'static'`). No React, no client state. The only client JS is small inline `<script>`
blocks: the nav's mobile menu toggle, `Waitlist.astro`'s form submit handler (client-side `fetch()`
POST to `WAITLIST_API_URL`), and a shared IntersectionObserver-based scroll-reveal (`[data-reveal]`
in `src/styles/global.css`, wired up once in `src/layouts/BaseLayout.astro`).

**Hosting:** a Render static site behind Cloudflare (responses carry `rndr-id`; checked
2026-12-13), not Cloudflare Pages. Render ignores `public/_redirects` (it serves it as a plain
file) and kept an old `/pricing/` page after that page was deleted, so redirect a removed page
with Astro's `redirects` option in `astro.config.mjs`, which builds a page over the old path.

## Commands

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check && astro build -> dist/
npm run preview   # serve the production build locally
```

## Structure

- `src/components/` — one section per file, assembled in `src/pages/index.astro`. The homepage order
  is `Hero` → `PersonaWorlds` (first 5 personas, `id="features"`) → `HowItWorks` →
  `FreeToolsStrip` → `Faq` → `ClosingCta` (`id="get-the-app"`) → `Waitlist`. `TrustStrip`,
  `GetTheApp`, `Problem`, `FeatureGrid`, `ScreenshotGallery`, `FreeTools` and `Community` are no
  longer rendered on the homepage but the files are kept.
- `src/components/PersonaWorlds.astro` — scrolling persona section. Copy lives in `ui.ts`
  (`worlds.items`, `worlds.chips`, `screens.*`, both locales); pastel/icon per persona live in the
  component. Desktop: a sticky stage cross-fades colour + a live phone as each panel crosses the
  viewport middle (IntersectionObserver), floating cards and the phone tilt follow the pointer
  (`src/lib/tilt.ts`), quotes reveal word by word, a progress rail links the personas. Below `lg`
  or with JS off each panel carries its own inline stage (each phone shows its final frame). Also
  rendered in full (8) on `/who-its-for` and `/pt-pt/para-quem` (Portuguese slug on purpose; pair
  mapped in `getAlternatePath`). Persona names, quotes and all screen numbers are illustrative
  (the page says so), written by Claude, not real customers.
- `src/components/LiveScreen.astro` — the phone screens are **code-drawn replicas of the real mobile
  app's screens** (Home, Overview, Safe to Spend, Fund details, both tax calculators, the Add Expense
  keypad, the Month Wrap story), not screenshots and not stylised interpretations. Source of truth is
  `../budget-app-mobile` (theme/colors.ts `darkColors`, typography.ts, the screen/component files, and
  the en / pt-PT i18n resources): same layout in the app's 390pt units (`--u` = 1pt), same colours,
  Fredoka Regular only (nav labels Light), the app's own strings in both languages. **Do not add UI the
  app doesn't have**; when the app changes, update the mock from the app's code, not from memory.
  Icons are the app's own MaterialCommunityIcons, subset into `src/assets/fonts/mdi-subset.woff2` +
  `src/styles/mdi.css` (regenerate with `pyftsubset` from the app's `MaterialCommunityIcons.ttf` when a
  mock needs a new glyph). Numbers are sample data (some come from the app's own screenshots or the
  calculators' real output). The app itself barely animates, so each animation replays a user action
  (typing on the keypad, tapping a bill group, dragging the what-if slider, tapping through the wrap) or
  the data change it causes; CSS keyframes, only under an `.is-live` ancestor (without it a screen
  shows its final frame: the JS-off / reduced-motion state). `src/lib/countUp.ts` counts
  `[data-count-to]` numbers up. The root is `inert` + `aria-hidden` (decorative). The wrap story is
  tap-navigated in the app; here it auto-advances with a tap indicator, and the page says so.
- `src/components/PersonaScene.astro` — the flat, faceless vector "set" behind the phone in each persona's
  stage card (a bus, a wall calendar, a jar filling with coins, a desk, a café, a Lisbon tram, a night
  window). Drawn in code on a 560x780 canvas; colours are white/ink overlays on the persona's own pastel
  so each set inherits its palette; the phone sits left and the person right. Ambient motion (steam,
  scrolling skyline, coins, crossed-off days) runs only on the active persona and honours reduced
  motion. `uid` keeps SVG ids unique because each scene renders twice (desktop stage + mobile card).
- **Home page scroll sequence.** `PersonaWorlds` with `withHero` makes the hero the first panel of the same
  sticky stage (`<Hero slot="hero" />` supplies only the copy; the hero set is `HeroScene.astro`), so the
  card morphs into the first persona exactly like persona to persona, with no second card. Panels carry
  `data-stage` (stage index); the intro heading is its own observed panel mapped to persona 0.
- `src/components/FaqWorlds.astro` — `/faq` and `/pt-pt/faq`: the same sticky-stage treatment, one panel per
  question in `faq.items` (plain server-rendered text, plus a FAQPage JSON-LD block), each paired with a
  live app screen and an illustrated set. `HowItWorks.astro` has four looping mini-demos;
  `CtaScene.astro` puts waving figures in the closing card (figure rig shared via `src/lib/figures.ts`).
- `src/components/ToolBanner.astro` — the illustrated header under the intro on every tool page (all 18
  calculators in EN and PT, plus both hubs): a themed flat set with a person doing something (payslip,
  tax stamp, growing plant, house, car...). `scene` / `variant` / `tone` are set per page. The figure
  and prop animations live in `src/styles/figures.css` (shared by every illustrated set). It plays
  while on screen and the person cheers when `lib/liveNumbers.ts` dispatches `tool:result` (a
  calculator's numbers changed). A new calculator page just needs a `<ToolBanner ... />` after its intro.
- Tool hub cards (`/tools`, `/ferramentas`): each icon circle takes the tone of its calculator's banner and a small looping motion keyed by icon name (`data-ico`), all in `global.css` ("Tool hub cards"). Add a new tool's icon there too.
- `src/components/Icon.astro` — inline SVGs, path data copied verbatim from
  `@phosphor-icons/core`'s regular set (never hand-drawn; add new icons the same way)
- `src/layouts/BaseLayout.astro` — `<head>`, SEO/OG meta, the reveal-on-scroll script
- `src/layouts/LegalLayout.astro` — shared shell for `/privacy` and `/terms`
- `src/assets/brand/`, `src/assets/screenshots/` — copied from `budget-app-web`'s `public/` and
  `design/` folders, optimized at build time via `astro:assets` (`<Image />`)
- `src/lib/constants.ts` — `WAITLIST_API_URL`, sourced from the `WAITLIST_API_URL` env var (see
  `.env.example` and `src/env.d.ts`), not hardcoded; differs per environment (local/prod)
- `src/env.d.ts` — `ImportMetaEnv` augmentation for `WAITLIST_API_URL`, needed since it's a
  non-`PUBLIC_`-prefixed custom env var (fine here: it's only ever read in `.astro` frontmatter, a
  build-time context, then explicitly passed into `Waitlist.astro`'s inline script via
  `define:vars` — never referenced directly inside client-bundled JS, so the `PUBLIC_` prefix
  Vite/Astro requires for that case doesn't apply)

## SEO

`@astrojs/sitemap` generates `sitemap-index.xml` at build from `site` in `astro.config.mjs`,
referenced from `public/robots.txt`. `BaseLayout.astro` emits a sitewide `WebSite` JSON-LD block;
`Faq.astro` emits its own `FAQPage` JSON-LD generated from the same array that renders its visible
`<details>` accordion, so the structured data can't drift from the visible content. Keep it that
way, don't hand-maintain a separate copy of the FAQ text for the schema.

## i18n (English + pt-PT)

English is the default locale, unprefixed (`/`, `/privacy`, `/terms`); Portuguese lives under
`/pt-pt/` (`/pt-pt/`, `/pt-pt/privacy`, `/pt-pt/terms`). Configured via Astro's built-in `i18n`
routing in `astro.config.mjs` (`defaultLocale: 'en'`, `locales: ['en', { path: 'pt-pt', codes:
['pt-PT'] }]`, `prefixDefaultLocale: false`) — Astro doesn't auto-generate translated pages from
this, it's routing/URL convention plus `Astro.currentLocale` only; the actual page files under
`src/pages/pt-pt/` are hand-duplicated. No visible language switcher, purely system-based: an
inline `<head>` script in `BaseLayout.astro` (runs before first paint, on every English landing, no
once-only flag) sends English-page visitors whose preferred (first) browser language is Portuguese to the
`/pt-pt/` equivalent, one-directional only (never redirects
someone away from a `/pt-pt/` page they navigated to directly, e.g. a shared link).

- `src/i18n/ui.ts` — the single translation dictionary, keyed by section (`hero.title`,
  `faq.items`, etc.), one object per locale. **The `'pt-pt'` values are European Portuguese
  (not pt-BR) written by Claude, informal "tu" register, not reviewed by a native speaker** — worth
  a proofread pass before treating as final. Any new UI string goes in both locale objects.
- `src/i18n/utils.ts` — `getLangFromUrl(url)` (derives `'en' | 'pt-pt'` from the path prefix),
  `useTranslations(lang)` (returns a `t(key)` getter), `getAlternatePath()` (maps a path to its
  other-locale equivalent, used for hreflang and the redirect), `htmlLang` (maps `'pt-pt'` →
  `pt-PT` for the `<html lang>` attribute).
- Every component that renders copy calls `getLangFromUrl(Astro.url)` + `useTranslations(lang)`
  itself (not threaded via props) and pulls its strings from `t()`. `BaseLayout.astro` also emits
  `hreflang` alternate `<link>` tags (self + the other locale + `x-default` pointing at English)
  for every page; `@astrojs/sitemap`'s `i18n` option in `astro.config.mjs` mirrors this into
  `sitemap-index.xml` automatically.
- `src/pages/privacy.astro` / `terms.astro` and their `src/pages/pt-pt/` counterparts: both the
  page chrome (title/description/heading, from `t('privacyPage.*')` / `t('termsPage.*')`) and the
  legal body copy are translated. The `pt-pt/privacy.astro` and `pt-pt/terms.astro` bodies carry a
  comment at the top of each file noting the translation is Claude's, not lawyer- or
  native-speaker-reviewed — legal text carries real risk if loosely translated, so have it
  proofread before treating it as final.
- `404.astro` stays English-only, deliberately not duplicated under `/pt-pt/`: static hosts only
  ever serve one root-level `404.html` as the catch-all for unmatched routes, so a locale-prefixed
  404 page wouldn't be reachable through that fallback anyway.
- `public/og-image.png` (see the TODO below) is still English-only; no pt-PT variant exists yet.

## Brand tokens & theme

Dark mode is this page's single locked theme, no light variant, no toggle (see Page Theme Lock in
the design-taste-frontend skill). Every color in `src/styles/global.css`'s `@theme` block is copied
verbatim from `budget-app-mobile/src/theme/colors.ts`'s `darkColors` export (comments in
`global.css` note which token each one mirrors), not from the web app's light theme and not
invented. Two things to know before touching colors:

- Pastel category surfaces (mint/pink/purple/blue/peach/teal) are identical between mobile's light
  and dark mode by mobile's own design, so they're used directly as backgrounds for cards/chips/
  banners, same as mobile does. Don't tint them for "dark mode" — they're already right.
- `--color-on-surface` / `--color-placeholder` exist for text drawn on a *fixed light* surface
  embedded in the dark page (currently: the waitlist email input). This mirrors mobile's own
  `text.onSurface` pattern, which is identical in both of its modes for exactly this reason. Any
  new white/light input or chip needs this treatment, not `--color-ink` (which is light-on-dark
  text and will go invisible on a light fill).

Fredoka font, 20px card radius, pill-shaped buttons carried over as before. Keep `global.css` as
the single source of tokens; don't reintroduce a `tailwind.config.js`.

## Known TODOs

- Waitlist end-to-end verified working (2026-09-03) against a local `budget-app-api` dev server
  on port 4400: real 201 on signup, real 409 on a repeat submission, correct message for each.
  As of 2026-09-17, production is confirmed live and working too, but at a different URL than
  `.env.example` still documents: `https://staging.api.otterbond.app/waitlist` (not
  `https://budget-app-api-6hrz.onrender.com/waitlist`, which `.env.example`'s comment references
  as the target — that Render URL was the original plan before `budget-app-api` moved to a custom
  domain). Confirmed via a direct `curl -X POST` (201) and by checking what the
  production build actually serves (`WAITLIST_API_URL` is already correctly set there to the
  `staging.api.otterbond.app` URL). No frontend work left here. `.env.example`'s comment is stale
  and should be updated to the real URL next time that file is touched.
- `astro.config.mjs`'s `site` and `public/robots.txt`'s sitemap line are set to the real domain
  (`https://otterbond.app`) as of 2026-09-17. `@astrojs/sitemap` generates `sitemap-index.xml`
  from that `site` value, no further sitemap work needed. `budget-app-api`'s CORS still needs
  locking down to this domain, see the `WAITLIST_API_URL` TODO above — that's a change in that
  sibling repo, not this one.
- `public/og-image.png` was composed locally with Pillow (logo + Fredoka + brand palette). Not
  screenshotted from a live design tool, regenerate the same way (script isn't checked in, rebuild
  it from `og-image.png`'s own content if it needs to change again) if the hero copy, palette, or
  name changes.
