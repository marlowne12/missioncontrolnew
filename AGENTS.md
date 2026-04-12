# AGENTS.md

## Purpose

- This file is the repo-specific operating guide for coding agents working in `mission-control`.
- Follow existing code patterns before introducing new ones.
- Keep changes small, typed, and resilient to missing local data files.

## Repository Overview

- App type: Next.js 14 dashboard using the App Router.
- Language: TypeScript with `strict: true` in `tsconfig.json`.
- Styling: Tailwind CSS with an existing dark dashboard theme.
- Runtime model: UI and API routes read local Windows files and convert them into dashboard data.

## Commands

- Install deps: `npm install`
- Dev server: `npm run dev`
- Production build: `npm run build`
- Production start: `npm run start`
- Lint: `npm run lint`

## Validation Notes

- There is currently **no test framework configured** in `package.json`.
- There is currently **no supported single-test command** in this repo.
- README mentions `npm run type-check`, but `package.json` does **not** define that script.
- If a manual type check is needed, use `npx tsc --noEmit`.

## Single-test Guidance

- Do not invent Jest, Vitest, Playwright, or other single-test commands.
- Do not claim support for `npm test`, `npm run test`, `vitest`, or `jest` unless the repo is updated to include them.
- Until a test runner is added, validate changes with:
  - `npm run build`
  - `npm run lint`
- Use `npx tsc --noEmit` only when you specifically need a manual type check.

## Repository Architecture

- `src/app` contains App Router pages, layouts, globals, and API routes.
- `src/app/api` contains route handlers such as `dashboard` and `approve`.
- `src/components` contains dashboard UI panels, cards, and client-side controls.
- `src/lib/parsers` contains parsers for tasks, heartbeat, context, cron, pipeline, content pipeline, and OpenClaw config.
- `src/lib/types.ts` is the shared contract surface for dashboard data, API payloads, and parser outputs.
- `src/lib/constants.ts` contains file path defaults, thresholds, and time-window constants.
- `src/lib/utils/file.ts` contains safe file helpers used by parsers and routes.

## Current File/Path Defaults

- The app assumes a Windows environment and reads local files directly.
- Default workspace path in `src/lib/constants.ts`: `C:\Users\marlo\clawd`
- Default tasks path: `C:\Users\marlo\clawd\tasks.md`
- Default heartbeat path: `C:\Users\marlo\clawd\HEARTBEAT.md`
- Default context path: `C:\Users\marlo\clawd\CONTEXT.md`
- Default cron jobs path: `C:\Users\marlo\.openclaw\cron\jobs.json`
- Default cron runs dir: `C:\Users\marlo\.openclaw\cron\runs`
- Default pipeline path: `C:\Users\marlo\clawd\digital-helper-lead-agent\pipeline.json`
- Default content pipeline path: `C:\Users\marlo\clawd\tools\content-pipeline\pipeline.json`
- Default OpenClaw config path: `C:\Users\marlo\.openclaw\openclaw.json`
- Environment overrides are supported through `.env.local` for the path constants defined in `src/lib/constants.ts`.

## Data Source Assumptions

- This app reads local files from Windows paths, not remote services.
- Missing files should not crash the dashboard.
- Avoid hard-failing on absent OpenClaw files or workspace files.
- Prefer graceful degradation: return empty arrays, empty stats, `null`, or fallback structures where the app already expects them.
- Keep the API usable even when one or more local files are unavailable.

## Code Style

- Keep TypeScript strict-mode clean; avoid `any` unless the input shape is truly dynamic and tightly contained.
- Match Next.js 14 App Router conventions: route handlers in `src/app/api/.../route.ts`, page components in `src/app/.../page.tsx`, layout in `src/app/layout.tsx`.
- Use `@/` imports when crossing directories, especially from components/pages into `lib`.
- Relative imports are acceptable within the same folder subtree if already consistent, but avoid introducing deep `../../..` paths.
- Prefer functional React components.
- For component props, use typed interfaces named `Props` when creating the main component interface.
- In this repo, component files commonly use `export default function ComponentName(...)`.
- In this repo, parser and utility modules commonly use named exports for functions like `parseTasks`, `parseCronJobs`, `safeReadFile`, and `getActionTasks`.

## Naming Conventions

- Files for components use PascalCase, e.g. `ActionItemsPanel.tsx`, `QuickStatsPanel.tsx`.
- App Router convention files remain framework-standard lowercase names such as `page.tsx`, `layout.tsx`, and `route.ts`.
- Shared interfaces and types use PascalCase, e.g. `DashboardData`, `ActionItem`, `InfrastructureData`.
- Parser functions use clear verb-based names such as `parseTasks`, `parseHeartbeat`, `parseOpenClawConfig`, `calculateCronHealth`.
- Constants use `UPPER_SNAKE_CASE`, e.g. `WORKSPACE_PATH`, `CRON_RUNS_DIR`, `PRIORITY_THRESHOLDS`.
- Local helper functions use descriptive camelCase.

## Imports and Exports

- Prefer `@/lib/...` and `@/components/...` imports when moving across top-level folders.
- Keep relative imports shallow and local.
- Do not introduce inconsistent mixed import styles within the same file unless there is a clear reason.
- Default-export React components unless the local file pattern clearly differs.
- Use named exports for parser helpers, utility helpers, and reusable non-component functions.

## Error Handling Patterns

- Reuse `safeReadFile` for local file access when possible.
- Treat missing files as expected operational states, not exceptional app-breaking failures.
- Log operational problems with `console.warn` for missing files and `console.error` for parse/read failures, matching current patterns.
- In API routes, return structured `NextResponse.json(...)` payloads with:
  - `success: false`
  - `error.message`
  - `error.code`
  - `timestamp`
- Prefer partial/fallback data over throwing if a single source is missing.
- If a route truly cannot complete, return a clear status code and stable error payload shape.

## UI and Tailwind Conventions

- Preserve the existing dark theme aesthetic.
- Existing UI uses slate/gray backgrounds such as `bg-gray-950`, `bg-gray-900`, `bg-slate-900`, and muted text like `text-slate-400`.
- Cards commonly use rounded borders with low-contrast dark outlines, e.g. `border-slate-800` or `border-gray-800`.
- Maintain mobile-first layout patterns with responsive grid classes like `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- Prefer Tailwind utility classes inline rather than introducing new CSS unless the pattern is repeated enough to justify it.
- Keep the dark theme visually consistent across new panels, cards, alerts, and empty states.

## Comments

- Keep comments short and sectional, matching existing files.
- Use comments mainly to separate logical blocks such as `Header`, `Parse tasks`, `Platform Selection`, or `Infrastructure Section`.
- Avoid redundant comments that restate obvious code.

## Working in Parsers and Shared Types

- Update `src/lib/types.ts` first when changing shared data contracts.
- Keep parser outputs aligned with those shared interfaces.
- Prefer small pure parsing helpers when logic expands.
- Preserve tolerant parsing behavior for markdown, JSON, and local config files.
- When dealing with external file shapes, narrow unknown data carefully before trusting fields.

## API Route Guidance

- Keep route logic deterministic and side effects explicit.
- `src/app/api/dashboard/route.ts` is aggregation code: favor fallback objects over crashes.
- `src/app/api/approve/route.ts` mutates a local JSON file: validate request body fields before reading or writing.
- Maintain the repo's current JSON response shape so the client page can rely on `success`, `data`, `error`, and `timestamp`.

## Environment and Platform Expectations

- Assume local development on Windows.
- Use Windows path strings exactly when touching path-related code.
- Be careful with backslashes in string literals and environment variable documentation.
- Do not assume POSIX-only paths or shell conventions in app logic.

## Instruction Files Present or Absent

- There are currently **no** `.cursor/rules` files in this repo.
- There is currently **no** `.cursorrules` file in this repo.
- There is currently **no** `.github/copilot-instructions.md` file in this repo.
- This `AGENTS.md` is the repo-specific instruction source for agent behavior inside this codebase.

## Practical Agent Rules

- Read the touched file and nearby files before editing.
- Keep edits aligned with the existing architecture instead of introducing new abstractions too early.
- Do not add a testing stack just to validate a small change.
- Do not add new path assumptions without checking `src/lib/constants.ts` first.
- Do not convert resilient file reads into hard failures.
- Do not introduce deep relative import chains when `@/` works cleanly.
- Validate non-trivial changes with `npm run build` and `npm run lint`.
