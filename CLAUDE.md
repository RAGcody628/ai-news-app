# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@ui.md

## Project

AI News Collector: fetches overseas AI news via RSS, has Claude translate/summarize/classify each new article into Korean, shows them as cards filtered by category, and saves chosen articles to Notion. **`PRD.md` is the source of truth** for features, data model, routes, env vars, seed categories, and the implementation order (PRD §9) — read it before starting a step. UI text is Korean.

**`ui.md` is the UI guide** (layout, Tailwind class conventions, dashboard/category bar/news card components, states, copy rules) — read it before building or restyling any screen.

Current state: only the `create-next-app` scaffold plus installed dependencies; no app code yet.

## Commands

```bash
npm run dev      # local dev server (the only target environment; deployment is out of scope)
npm run build    # production build — use this to type-check
npm run lint     # ESLint (flat config, eslint-config-next)
```

No test runner is configured. Drizzle (`drizzle-kit`) and the seed script (`tsx db/seed.ts`, env via `dotenv`) are installed but not yet wired into scripts or a `drizzle.config.ts`.

Windows note: Node lives in `C:\Program Files\nodejs`; if `node`/`npm` aren't found in the shell, prepend that to PATH for the command.

## Slash commands

- **`/news-workflow [branch-name]`** (`.claude/commands/news-workflow.md`): feature-development flow. Checks the current branch (warns and offers to switch if not on `main`) → creates the branch (if no name is given, asks what the feature is and suggests lowercase-hyphen names) → says '이제 개발을 시작하세요!' and recaps the stack and conventions from this file → when the user types '완료' or 'done', shows changed files, proposes a Korean one-line commit message, commits after confirmation, merges into `main` (no push), and summarizes the work.

## Next.js 16 specifics that differ from the PRD / older habits

- **`middleware.ts` is deprecated → use `proxy.ts`** (export `proxy`). PRD §6 says `middleware.ts`; implement Clerk route protection in `proxy.ts` instead. See `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`.
- `next.config.ts` enables `cacheComponents` (and `partialPrefetching`). Uncached dynamic data (DB queries, `auth()`) must be read inside `<Suspense>` or opted into caching with `"use cache"`; check the bundled docs before writing data-fetching Server Components.
- Tailwind CSS v4 is loaded through a Turbopack CSS loader rule in `next.config.ts` (`@tailwindcss/turbopack`), not PostCSS.

## Architecture (planned, per PRD)

- **Shared data, auth only as a gate:** every signed-in user sees the same articles and categories; there is no per-user data. Clerk protects all pages and API routes.
- **Fetch pipeline (`/api/fetch-news`)** runs only on button click: RSS from the two sources (`lib/rss.ts`) → skip URLs already in DB (`articles.url` is unique) → one Claude call per new article (`lib/claude.ts`, model `claude-sonnet-5-5`, structured JSON output validated with `zod`) → insert. Category choices and their descriptions are read from the DB at call time; fall back to '기타'. One failing source must not stop the other.
- **Categories:** deleting one sets `articles.categoryId` to null (FK `on delete set null`), shown as '미분류'.
- **Notion save** goes through MCP, not the Notion REST SDK: the Next.js server spawns `@notionhq/notion-mcp-server` (installed locally) over stdio using `@modelcontextprotocol/sdk` client (`lib/notion-mcp.ts`), authenticated by `NOTION_TOKEN`, writing to `NOTION_DATABASE_ID`. On success store `notionPageId` on the article to show '저장됨' and block duplicate saves. This requires the Node.js runtime (not Edge).
- **DB:** Neon Postgres via `@neondatabase/serverless` + Drizzle ORM; schema in `db/schema.ts`, client in `db/index.ts`, seed in `db/seed.ts`.
