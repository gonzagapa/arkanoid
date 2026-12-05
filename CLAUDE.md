# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Arcade Vault": online arcade platform to play and compete for highest score (this repo = Arkanoid game). Per README, follows Spec Driven Design (`/spec`, `/spec-impl`) using skills from `Klerith/fernando-skills` (`npx skills@latest add Klerith/fernando-skills`). No `spec/` dir exists yet. Currently still the unmodified create-next-app starter (`app/page.tsx`).

## Skills
- Usa siempre la skill frontend-design cuando requiras hacer interfaces de usuarios.

## Commands

- `npm run dev` — dev server (Turbopack)
- `npm run build` / `npm start`
- `npm run lint` — ESLint 10 (flat config, `eslint.config.mjs`)
- No test runner configured.

## Stack / gotchas

- Next.js 16.5, React 19, TypeScript, Tailwind 4 (App Router, `app/`). Path alias `@/*` → repo root.
- AGENTS.md warns: this Next.js has breaking changes vs. training data. Read relevant guide in `node_modules/next/dist/docs/` before writing Next code.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `experimental.agentFeedback`. Tailwind wired via Turbopack rule (`@tailwindcss/turbopack` loader for `*.css`), not PostCSS.
- AGENTS.md is auto-rewritten by `next dev`; commit it with changes. It also requires a feedback-reporting pass before the final response (see AGENTS.md).
