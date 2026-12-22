# GoBroker Frontend

Frontend-only pnpm monorepo for the GoBroker website, admin panel, and Expo mobile app. The apps start with placeholder screens and use no backend or real authentication.

## Requirements

- Node.js 22 or newer
- pnpm 11

## Setup

```sh
pnpm install
```

## Run apps

```sh
pnpm --filter @gobroker/web dev
pnpm --filter @gobroker/admin dev
pnpm --filter @gobroker/mobile dev
```

The web app runs on port 5173 and admin on port 5174. Expo starts the mobile development server; use its prompts to open Android or iOS.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

See `docs/GOBROKER_FRONTEND_SPEC.md` for scope, design, behaviour, and phase boundaries. Demo-only values belong in local configuration; never commit secrets.
"# GoBroker" 
