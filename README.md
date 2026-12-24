# GoBroker frontend

Frontend-only pnpm workspace for the GoBroker website and admin panel in one React frontend, plus an Expo mobile app. All services use dummy data. There is no backend or production authentication.

## Requirements

- Node.js 22 or newer
- pnpm 11
- Expo Go for running the mobile app on a physical device
- Android Studio and an Android emulator for Android emulator runs
- macOS and Xcode for the iOS simulator

## Install

```sh
pnpm install --frozen-lockfile
```

## Start the web and admin frontend

Run each command in its own terminal from the repository root:

```sh
pnpm --filter @gobroker/web dev
```

Open the website at `http://localhost:5174`. The admin panel is available at `/admin` (redirects to `/admin/login`).

Admin screens live in `apps/web/src/features/admin` and use the website router and shared bundle. The small `apps/admin` workspace is retained as a compatibility entry that points to the same admin component; the root `pnpm dev` command starts only the combined website/admin frontend (plus the separate mobile app).

Buyer/Tenant, Owner, Broker/Agent, and Builder can all choose a role during demo registration. Broker/Agent and Builder do not require an approval step in this prototype. Their workspace currently uses the listing-provider flows. Production role rules and permissions still need backend implementation.

## Start the mobile app

From `C:\GoBroker`, start Expo without a platform flag to use Expo Go on a physical Android phone or iPhone:

```sh
pnpm --filter @gobroker/mobile exec expo start
```

Scan the QR code in Expo Go. Put the computer and phone on the same Wi-Fi. If local network discovery is blocked, try:

```sh
pnpm --filter @gobroker/mobile exec expo start --tunnel
```

For an Android emulator, start the emulator first, then run:

```sh
pnpm --filter @gobroker/mobile exec expo start --android
```

For an iOS simulator, run on a Mac with Xcode installed:

```sh
pnpm --filter @gobroker/mobile exec expo start --ios
```

The iOS simulator cannot run on Windows. See [the demo guide](docs/DEMO.md) for credentials and a walkthrough.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
```

`pnpm build` exports the combined website/admin production bundle and Expo Android/iOS JavaScript bundles. It does not create an installable APK or IPA.

## Project rules and scope

Read [AGENTS.md](AGENTS.md) and [the frontend spec](docs/GOBROKER_FRONTEND_SPEC.md) before changing the project. The source handoffs and Figma exports are in `docs/requirements/` and `docs/design/`. Design approvals and unresolved product decisions are tracked in [OPEN_QUESTIONS.md](docs/OPEN_QUESTIONS.md); screens without exports are listed in [DERIVED_SCREENS.md](docs/DERIVED_SCREENS.md).

The apps use mock services from `packages/shared`. Data is kept in memory as specified; web/admin store only non-sensitive demo session details. Google, OTP, uploads, notifications, moderation and account actions are simulated. Never put real credentials or secrets in this repository.

In mobile, choose **Browse properties as guest** to search and open property details. Save, enquiry and visit actions open demo sign-in and return to the property you were viewing.
