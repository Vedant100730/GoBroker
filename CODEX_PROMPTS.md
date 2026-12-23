# Codex prompts

Run one prompt at a time. Check the result and commit before the next.

## Start (Phase 0)

```
Read docs/GOBROKER_FRONTEND_SPEC.md completely, then the files in docs/requirements/ and docs/design/.

You are building the GoBroker FRONTEND only: React website, React admin panel and React Native (Expo) app, all on dummy data. No backend or real authentication.

First, do not write code. Reply with:
1. your plan for Phase 0,
2. any conflicts between the spec, requirements and design images,
3. any missing files or assets.

After I say "go", do Phase 0 only: the pnpm monorepo, TypeScript strict, linting, tests, empty apps that start, .env.example, README, and an AGENTS.md that summarises the rules and tells future sessions to read the spec.

Run install, lint, typecheck, test and build. Report the real results, including failures. Then stop.
```

## Phase 1

```
Read AGENTS.md and the spec. Do Phase 1 only: design tokens, shared types and Zod schemas, mock services and data (section 9), and reusable web components (button, input, phone field, tabs, card, status pill, header, sidebar, empty/error/loading states). Add a dev-only component gallery route. Run all checks, report results, stop.
```

## Phase 2

```
Do Phase 2 only: web auth screens W1-W7 (section 5.1). Match the PNGs in docs/design/ at 1440x900: layout, spacing, colours, text. Include validation and all states, plus the <768px layout based on W1-m. Start the app, screenshot each screen, compare with the export, fix differences, and list any that remain. Run all checks, stop.
```

## Phase 3

```
Do Phase 3 only: dashboards U1 and U2 (section 5.2) with role guards, role switching and logout, using mock services. Compare screenshots with docs/design/. Unbuilt menu items open a clear "Coming soon" page. Run all checks, stop.
```

## Phase 4

```
Do Phase 4 only: apps/admin. Build A1 and A2 to match the exports, then the derived admin screens (section 6). Record derived screens in docs/DERIVED_SCREENS.md. Run all checks, stop.
```

## Phase 5

```
Do Phase 5 only: web marketplace features (section 8). Work in this order, checking each: home, search and results, property detail, post-property wizard, enquiries and visits, saved and notifications. Add Playwright tests for the buyer and owner journeys. Run all checks, stop.
```

## Phase 6

```
Do Phase 6 only: apps/mobile (section 7). Start with login matching W1-m, then auth, then buyer journey, then owner journey. Reuse packages/shared. Tell me exactly how to run on Android and iOS and what you could not verify. Run all checks, stop.
```

## Phase 7

```
Do Phase 7 only: audit against section 10 and both acceptance checklists. Fix accessibility, responsive and state problems. Update README, docs/OPEN_QUESTIONS.md and docs/DERIVED_SCREENS.md, and write docs/DEMO.md with demo steps. Report what passed, failed and was not tested.
```

## When a screen does not match

```
Compare <screen> with docs/design/<file>.png. List every visible difference first, then fix only those. Do not change other screens.
```
