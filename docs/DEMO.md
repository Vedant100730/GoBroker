# GoBroker demo guide

This is a frontend prototype. All listed accounts, sign-in, property updates, enquiries, visits, moderation, notifications and audit entries are sample data. There is no real account service or backend.

## Demo accounts

| Area       | Login                                   | Password or code |
| ---------- | --------------------------------------- | ---------------- |
| Web buyer  | `buyer@example.com`                     | `Demo@1234`      |
| Web owner  | `owner@example.com`                     | `Demo@1234`      |
| Admin      | `admin@example.com`                     | `Demo@1234`      |
| Moderator  | `moderator@example.com`                 | `Demo@1234`      |
| Mobile OTP | Any valid 10-digit Indian mobile number | `123456`         |

The Google button signs in a mock user. It does not open Google OAuth. A new mobile number uses the role-selection step. Buyer/Tenant, Owner, Broker/Agent, and Builder can select their role directly in this demo without an approval step. Broker/Agent and Builder currently use the listing-provider workspace. Production policies and backend permissions still need implementation.

## Start the apps

From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --filter @gobroker/web dev
```

Open `http://localhost:5174` for the website; the admin panel is under `/admin` on that site and redirects to `/admin/login`. Start the mobile app in a separate terminal with `pnpm --filter @gobroker/mobile exec expo start`, then scan its QR code using Expo Go. A computer and physical phone should be on the same Wi-Fi; use `--tunnel` if local discovery is blocked.

## Buyer journey

1. Open the web home page and search for a city or locality. Open any sample property.
2. Save, enquire, or request a visit. When prompted, sign in as `buyer@example.com` / `Demo@1234`.
3. Confirm that the property returns after sign-in. Saved properties, enquiries and visits appear in the buyer dashboard.
4. Send an enquiry and request a visit. The visit remains a request until an owner accepts it.

## Owner journey

1. Sign in as `owner@example.com` / `Demo@1234`.
2. Open the owner dashboard. Find the buyer enquiry or visit request in the owner workspace.
3. Reply to the enquiry. For a visit, accept, decline or propose another time.
4. Return to the buyer account to see the reply or visit update. Demo data stays in memory for the running app session; reloading or restarting may reset it.
5. Start **Post Property**, complete the eight steps, add a sample photo, confirm contact consent, and submit. The listing appears as **Pending Review** with a sample reference ID.

## Admin and moderation journey

1. Open `http://localhost:5174/admin` and sign in as `admin@example.com` / `Demo@1234`.
2. Open **Listing moderation**, choose a pending listing, then approve it or choose another action.
3. Destructive or status-changing actions require confirmation. Actions that require a reason cannot be submitted with an empty reason.
4. Open **Audit log** to see the sample action entry. Reports can be reviewed and resolved there as well.
5. To check the Moderator role, sign in as `moderator@example.com` / `Demo@1234`. The Moderator menu has fewer options than the Admin menu.

## Mobile journey

1. Start Expo and open the app in Expo Go on an Android phone or iPhone. Choose **Browse properties as guest** to enter the public buyer home and search screens without an account.
2. Open a property. Press **Save property**, **Send enquiry**, or **Request a visit** to open sign-in. Complete sign-in with `buyer@example.com` / `Demo@1234` (or mobile OTP `123456`) and the app returns to the same property. Press the action again to complete it.
3. Explore the buyer saved and activity screens, or sign in as the owner to see connected enquiries and visit requests.
4. The current bottom tab choices are provisional and isolated in `apps/mobile/src/navigation/tabConfig.ts` pending approval.

## Mock failure states

`packages/shared` has developer switches for normal, empty, server-error and offline responses. These are for local UI review and tests, not end-user settings. The web search, mobile search, and admin data screens expose loading, empty/error states and retry controls.

## Not represented by this demo

- Real login, Google OAuth, OTP delivery/expiry/rate limits, password reset, token refresh or secure session storage.
- Persistent database records, ownership enforcement, moderation permissions, audit integrity or API retry/idempotency guarantees.
- Real photo uploads, validation/scanning, notifications or delivery receipts.
- Production privacy/security checks, analytics, SEO indexing, deployment, backup/restore, performance, supported OS compatibility, or device accessibility testing.
- Approved maps, exact location/contact policy, role policies, listing limits, cancellation rules, and approved official Google/logo assets.

These need backend services, production configuration, product decisions, or real supported devices before they can be accepted as production behavior.
