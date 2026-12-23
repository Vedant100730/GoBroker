# Open questions and pending approvals

Items below are deliberately unresolved. Do not infer business rules from the UI or mock data.

## Brand and assets

- Approve the supplied `docs/design/assets/logo-mark.svg` as the official logo mark. It is temporary and must remain unchanged until approval.
- Supply or approve Google's official sign-in branding asset. The current Phase 0 baseline uses a text-only “Continue with Google” button.
- Confirm the auth hero claims (“Zero Brokerage”, “Verified Listings”, and “Faster & Easier”) in writing before they appear in a customer-facing screen.

## Roles and account behaviour

- Are Broker / Agent and Builder accounts enabled, self-registered, or subject to admin approval?
- Can one account hold multiple roles, and what are the permitted role-switching rules?
- What are Admin versus Moderator permissions?
- The Phase 4 demo permission split lets Moderators review listings and resolve reports. Admins can also manage users, taxonomy, and content. Confirm this demonstration policy before production.
- The derived admin panel includes `moderator@example.com` with the demo password `Demo@1234` to exercise the Moderator view. Confirm whether a moderator demo account should be retained.

## Marketplace policies

- Which launch cities and property categories are supported? Is commercial property excluded?
- What is the public phone-number reveal and contact policy?
- What verification claims, if any, can the product make, and what process supports them?
- What listing photo limits, file rules, expiry, renewal, and listing-count rules apply?
- Which exact address and location details may be shown publicly?
- What are account recovery/reset-password behaviours and endpoints?
- What OTP resend cooldown duration and attempt limits should the UI show? Phase 2 currently uses a 30-second demo cooldown pending approval.
- What are the cancellation and status-transition rules for enquiries and visits?
- Are paid plans, services, maps, saved alerts, or chat excluded from MVP? The spec lists several as out of scope or TBD; approval is needed before inclusion.
- What is the SEO strategy for public listing pages given the approved Vite/React stack and no Next.js?

## Mobile navigation

- Approve the proposed bottom tabs: Home, Search, Saved, Activity, Profile. They remain unapproved; the mobile prototype keeps buyer and owner tab lists in a separate navigation configuration so the structure can be replaced after a decision.
