# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is Bun (`bun.lock`).

- `bun install` — install dependencies
- `bun run dev` — dev server (Astro)
- `bun run build` — production build (Vercel adapter output)
- `bun run preview` — preview the build
- `bunx astro check` — type-check `.astro`/`.ts` files

There is no test suite, linter, or formatter configured.

## Architecture

Personal CV/portfolio site built with Astro and deployed on Vercel (`@astrojs/vercel` adapter with Vercel Web Analytics enabled in `astro.config.mjs`).

**Content lives in JSON, not in components.** All CV data (basics, work, education) is in `messages/en.json` and `messages/es.json`, which follow the same JSON-Resume-like shape described in `src/cv.d.ts`. Any content change must be made in both files to keep the two languages in sync.

**Two pages, one per language.** `src/pages/index.astro` (English, `/`) and `src/pages/spanish.astro` (Spanish, `/spanish`) are near-identical: each imports its JSON file and passes data plus translated section titles as props to the shared section components in `src/components/sections/`. There is no i18n library — UI strings are passed as props from the page or kept in a small per-language `text` map inside the component (see `GithubActivity.astro`). The `Hero` gets an `href` pointing to the other language's page.

**`src/layouts/Layout.astro`** holds SEO/Open Graph meta (canonical URL derived from `basics.url` + `lang`) and an inline pre-paint script that sets `data-theme` on `<html>` from `localStorage` or `prefers-color-scheme` (dark mode). Theming is driven by that `data-theme` attribute.

**GitHub activity** is the only dynamic part:
- `src/pages/api/github-contributions.ts` is an on-demand (`prerender = false`) Vercel function that queries the GitHub GraphQL API for the contribution calendar of the GitHub username in `messages/en.json` profiles, normalizes it to `{ total, weeks: [[{date, count, level}]] }`, and sets a 1-day CDN cache.
- It requires the `GITHUB_TOKEN` secret (read via `getSecret` from `astro:env/server`; locally from `.env`).
- `GithubActivity.astro` renders a skeleton server-side and its client `<script>` fetches `/api/github-contributions` and builds the heatmap in the browser.

**Path aliases** (`tsconfig.json`): `@/*` → `src/*`. JSON is imported as `messages/en.json` via `baseUrl: "."`.
