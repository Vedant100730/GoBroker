# GoBroker frontend

Frontend-only pnpm monorepo for the GoBroker website, admin panel, and Expo mobile app. All services use dummy data. There is no backend or production authentication.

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

## Start the web and admin apps

Run each command in its own terminal from the repository root:

```sh
pnpm --filter @gobroker/web dev
pnpm --filter @gobroker/admin dev
```

The web app runs at `http://localhost:5173`; the admin panel runs at `http://localhost:5174`.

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

`pnpm build` exports web/admin production bundles and Expo Android/iOS JavaScript bundles. It does not create an installable APK or IPA.

## Project rules and scope

Read [AGENTS.md](AGENTS.md) and [the frontend spec](docs/GOBROKER_FRONTEND_SPEC.md) before changing the project. The source handoffs and Figma exports are in `docs/requirements/` and `docs/design/`. Design approvals and unresolved product decisions are tracked in [OPEN_QUESTIONS.md](docs/OPEN_QUESTIONS.md); screens without exports are listed in [DERIVED_SCREENS.md](docs/DERIVED_SCREENS.md).

The apps use mock services from `packages/shared`. Data is kept in memory as specified; web/admin store only non-sensitive demo session details. Google, OTP, uploads, notifications, moderation and account actions are simulated. Never put real credentials or secrets in this repository.

In mobile, choose **Browse properties as guest** to search and open property details. Save, enquiry and visit actions open demo sign-in and return to the property you were viewing.
