# GoBroker Frontend Specification

Indian real-estate marketplace: Buy, Rent, Sell (Sell = owner listing flow). Tagline: "Find. Connect. Move."

## 1. Scope and source of truth

Build the frontend only: website, admin panel, mobile app (Android and iOS), all on dummy data.
No backend, database or real authentication in this stage.

Order of precedence:

1. Approved Figma frames (PNG exports in `docs/design/`) for appearance.
2. This file for behaviour and structure.
3. The two original handoff documents in `docs/requirements/`.

Figma: https://www.figma.com/design/GnumQIdNN5Csw47Q4OYGz7

If something is missing or marked TBD, do not invent business rules. Add it to `docs/OPEN_QUESTIONS.md`.
Screens without a Figma frame are **derived**: reuse the same components and list them in `docs/DERIVED_SCREENS.md` for approval.

## 2. Stack

- Monorepo with pnpm workspaces: `apps/web`, `apps/admin`, `apps/mobile`, `packages/shared`.
- Web and admin: React, TypeScript (strict), Vite, React Router, Tailwind CSS, TanStack Query, React Hook Form, Zod.
- Mobile: React Native with Expo, TypeScript, React Navigation, TanStack Query, React Hook Form, Zod.
- Tests: Vitest + Testing Library (web/admin), Jest + React Native Testing Library (mobile), Playwright (web journeys).
- ESLint, Prettier, `.env.example`, no secrets in the repository.
- `packages/shared`: types, design tokens, Zod schemas, mock data, service interfaces. No DOM or React Native code.
- Next.js is NOT approved. Public pages will need SEO; record this as an open question.

```
apps/web/src/{app,routes,features/{auth,search,property,owner,seeker},components,assets}
apps/admin/src/{app,routes,features,components}
apps/mobile/src/{navigation,screens,features,components,assets}
packages/shared/src/{types,tokens,schemas,mocks,services}
```

## 3. Design tokens

| Token                     | Value                       |
| ------------------------- | --------------------------- |
| primary                   | #155EEF                     |
| secondary                 | #12B886                     |
| navy                      | #102A56                     |
| background                | #F3F5F9                     |
| surface                   | #FFFFFF                     |
| text                      | #101828                     |
| muted                     | #667085                     |
| border                    | #D0D5DD                     |
| divider                   | #EAECF0                     |
| warning / purple / danger | #F79009 / #7A5AF8 / #F04438 |

Font: Inter (400, 500, 600, 700). Radius: buttons and inputs 8, small cards 14, auth card 20.
Heights: buttons and inputs 48, headers 72.
Shadows: auth card `0 16px 40px rgba(16,42,86,.14)`; dashboard card `0 6px 20px rgba(16,42,86,.07)`.
Type sizes: hero 52 bold; page title 28 bold; auth title 26 bold; section 16-18 semibold; body 14; labels 13; captions 12.

## 4. Assets

- `logo-mark.svg`: placeholder; replace with the official logo. Wordmark "GoBroker" bold in primary.
- `hero.png`: apartment photo (web auth background, admin login, placeholder property photo).
- `house-illustration.png`: mobile login illustration.
- Google button: use Google's official sign-in branding asset. Never draw your own.
- Icons: one outline icon library (Lucide).

## 5. Website layouts (frames are 1440x900)

### 5.1 Auth shell (W1-W7)

- Header: white, 72 high, 64 side padding. Logo mark + wordmark left. Right: Buy, Rent, Sell, Services (dropdown), outlined "+ Post Property", filled "Login / Sign Up".
- Body: photo cover background with left-to-right gradient: navy 92% at 0, primary 55% at 45%, transparent at 80%.
- Hero and card centred as a row, 180 gap.
- Hero (white): "Find Your / Next Home / with GoBroker"; "Buy • Rent • Sell • Without a Broker"; three rows with a 48px white icon tile (radius 12):
  - Zero Brokerage / Deal directly with owners (rupee)
  - Verified Listings / Genuine & trusted properties (shield)
  - Faster & Easier / Search, connect and move in faster (bolt)
- Card: 424 wide, padding 28 vertical / 32 horizontal, gap 14, centred. Logo mark, wordmark (28), "FIND. CONNECT. MOVE." (10, muted), title, subtitle, content.
- Tabs: two 180x42 tabs. Active: primary text, #F5F8FF fill, 2px primary bottom border. Inactive: muted text, 1px border.
- Keep the hero claims in one constants file: they still need written confirmation.

| Frame          | Title / subtitle                                               | Content                                                    | Actions                                                                                                                                                                  |
| -------------- | -------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| W1 Login OTP   | Welcome Back! / Sign in to continue to GoBroker                | tabs; phone field (India flag, +91, "Enter mobile number") | Send OTP → W2; OR; Continue with Google; "Don't have an account? Sign Up" → W6                                                                                           |
| W2 Verify OTP  | Verify your number / Enter the code sent to your mobile        | One-time password                                          | Verify and continue → W7 (new user) or dashboard; resend with cooldown; Change mobile number → W1                                                                        |
| W3 Login email | as W1                                                          | tabs; Email; Password with Show/Hide on the right          | Forgot Password? → W4; Sign In → buyer dashboard; OR; Google; Sign Up                                                                                                    |
| W4 Forgot      | Reset your password / We will email you a reset link           | Email                                                      | Send reset link → W5; Back to sign in                                                                                                                                    |
| W5 Sent        | Check your email / If an account exists, a link has been sent. | -                                                          | Back to sign in                                                                                                                                                          |
| W6 Register    | Create your account / Tell us about yourself                   | Full name; Email; Password                                 | Continue → W7; "Already have an account? Sign In"                                                                                                                        |
| W7 Role        | How will you use GoBroker? / Choose one to start               | 4 secondary buttons                                        | Buyer / Tenant → U1; Owner → U2; Broker / Agent and Builder are enabled for self-registration in the current frontend demo; backend permissions remain to be implemented |

The Figma password placeholder shows spacing before "Show"; implement it as a proper toggle button.

### 5.2 Buyer / Tenant and Owner dashboards (U1, U2)

- Header: 72 high, 40 side padding: wordmark, Buy, Rent, Sell; right: role switch button, Log out.
- Body: 28 padding, 24 gap. Left menu card 220 wide; active item #EFF4FF with primary text.
- Heading with subtitle and primary button; four stat cards (32x4 colour bar, value 28, label 13).
- U1: menu Overview, Saved properties, My enquiries, Visit requests, Notifications, Account settings. "Welcome back"; button "Search properties"; stats 3 saved, 2 enquiries, 1 visit, 4 unread; three property cards (140 photo, price 18 bold, title, locality, status pill); "Enquiries and visits" list with status pills.
- U2: menu Overview, My listings, Enquiries received, Visit calendar, Notifications, Account settings. "Owner dashboard"; button "+ Post Property"; stats 2 active, 148 views, 3 new enquiries, 1 visit; "My listings" rows (72x52 thumbnail, title, details, status pill, Edit): Published, Published, Pending review, Rejected with reason; "Visit request to answer" with Accept, Propose new time, Decline.

### 5.3 Responsive rules (derived; only mobile login is designed)

- > =1200: as designed. 768-1199: hero above or hidden, card centred; side menu collapses; stats 2 per row.
- <768: follow W1-m: white page, logo, illustration (160 high), title 24, pill tabs (radius 24, track #F3F5F9, active primary with white text), full-width 48px controls. Header becomes a menu button. No horizontal scrolling.

## 6. Admin panel

### A1 Login

Photo background with navy 75% overlay; centred auth card: logo (no tagline), "GoBroker Admin" (navy), "Authorised staff only", Work email, Password, Sign In.

### A2 Dashboard

- Sidebar 248, navy, 20 padding: "GoBroker" / "ADMIN PANEL"; Dashboard, Users, Listing moderation, Reports, Taxonomy, Content, Audit log; Log out at bottom. Items: 18px icon, radius 10, padding 12, active primary fill.
- Top bar 72, white, 32 padding: search (360) "Search users, listings or reports"; avatar "AD", "Admin user".
- Content 28 padding, 20 gap: title "Dashboard" / "Overview of platform activity"; amber "Sample data for design review" badge.
- Five stat cards: Users 1,240; Active listings 386; Pending listings 18; Enquiries 668; Open reports 5.
- "Enquiries in the last 7 days" bar chart, Mon-Sun: 60, 88, 72, 110, 96, 130, 112 (total 668); Saturday solid, others 35%.
- "Recent reports" (360 wide): Duplicate listing, Incorrect details, Suspected scam.
- Table "Listings waiting for review (3 of 18)": Listing, Owner, Submitted, Status; columns 360/200/200/140.

### Derived admin screens

Users + user detail (suspend/reactivate with reason), moderation queue + listing review (approve, reject with reason, request edits, pause, remove), reports, taxonomy, content, audit log. Destructive actions need confirmation and a reason. Every action appends to the mock audit log. Admin and moderator have different permissions.

## 7. Mobile app

Only W1-m is designed (390x844): safe area, logo, tagline, illustration, "Welcome Back!", pill tabs, phone field, Send OTP, OR, Google, Sign Up. Do not draw a fake status bar; use the device's. Forgot Password appears on the email tab.

All other screens are derived with the same tokens: splash, OTP, email login, registration, role selection, home, search, filters, results, property detail, favourites, enquiries, visits, notifications, profile, post-property wizard, photo management, preview, owner dashboard, listing status/edit.
Bottom tabs (proposed, needs approval): Home, Search, Saved, Activity, Profile.
Keyboard-aware forms, touch targets >=44, safe areas, Android back behaviour.
Tokens go in secure storage once real auth exists.

## 8. Marketplace features (derived web + mobile)

- **Home:** search by city/locality/landmark, Buy and Rent entry points, recent listings, popular localities; footer: About, Contact, FAQ, Terms, Privacy, Listing Policy, grievance.
- **Search:** location, purpose, property type (apartment, house/villa, plot), budget (min <= max), BHK, furnishing, area with unit, amenities; sort newest, price low-high, price high-low; pagination; filters kept in the URL.
- **Result card:** purpose, price, locality, type, BHK, area, furnishing, photo count, posted date, status. Hide missing values.
- **Detail:** gallery with full screen, attributes, amenities, owner profile, enquiry, visit request, save, share, report. No phone number reveal (TBD).
- **Post property wizard:** (1) purpose/category (2) location and privacy (3) details (4) price and terms (5) amenities and description (6) photos: upload, reorder, cover, remove (7) contact and consent (8) preview and submit. Draft save, per-step validation, reference ID after submit.
- **Listing status:** Draft, Pending Review, Published, Rejected (reason + resubmit), Paused, Expired, Sold/Rented.
- **Enquiry status:** New, Viewed, Responded, Visit Requested, Closed, Spam. Prevent duplicates.
- **Visits:** not confirmed until the owner accepts; show local time.
- Guests can browse; save, enquire, visit and report require login and return the user afterwards.
- Out of scope: chat, maps, payments, home services, commercial categories.

## 9. Dummy data and services

Define interfaces in `packages/shared/services` (AuthService, PropertyService, EnquiryService, VisitService, FavouriteService, NotificationService, AdminService) with mock implementations. UI code never imports mock arrays directly. A real API must be swappable without changing screens.

- Simulated latency 300-800 ms; switches to force empty, server-error and offline.
- At least 24 properties, sample localities, prices in INR (lakh/crore formatting), no real people or addresses.
- Label demo builds "Sample data".
- Demo logins: any valid 10-digit mobile with OTP 123456 (new numbers go to role selection); buyer@example.com, owner@example.com, admin@example.com with password Demo@1234. These exist only in mocks.
- Google button signs in a mock user.
- Keep data in memory; persist only a non-sensitive demo session.

API shape to mirror: base `/api/v1`; success `{success:true,data,meta:{requestId}}`; error `{success:false,error:{code,message,fieldErrors},meta}`.
Auth: POST /auth/{google,otp/send,otp/verify,login,register,refresh,logout}.
Properties: GET/POST /properties, GET/PATCH /properties/{id}, POST {id}/submit, media upload-url.
Others: favourites, enquiries, visits, reports, admin moderation, audit logs.
Forgot/reset password endpoints are not defined: open question.

## 10. Quality bar

- States: default, focused, loading, success, empty, validation error, server error with retry, offline, disabled.
- Block duplicate submissions. Generic authentication errors.
- Accessibility: labels, keyboard use, visible focus, screen-reader names, contrast, scalable text.
- Never log passwords, OTPs or tokens.
- Current Chrome, Safari and Edge; Android and iOS.

## 11. Phases

| Phase | Work                                                                    | Done when                                   |
| ----- | ----------------------------------------------------------------------- | ------------------------------------------- |
| 0     | Repo, tooling, AGENTS.md                                                | install, lint, typecheck, test, build pass  |
| 1     | Tokens, shared types, mocks, UI components                              | component gallery shows all states          |
| 2     | Web auth W1-W7                                                          | matches exports; every link and state works |
| 3     | Web buyer and owner dashboards                                          | U1, U2 match; role guards work              |
| 4     | Admin A1, A2, then derived screens                                      | moderation approve/reject works on mocks    |
| 5     | Web marketplace: home, search, detail, post property, enquiries, visits | full buyer and owner journeys work          |
| 6     | Mobile app                                                              | same journeys run on Android and iOS        |
| 7     | Responsive, accessibility, tests, handover docs                         | checks pass, demo instructions written      |

Stop after each phase for review.
