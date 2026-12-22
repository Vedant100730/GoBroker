# Derived screens awaiting approval

The following screens have no design export in `docs/design/`. Their layouts should reuse the approved tokens and components. Each screen requires design approval before its feature phase is considered complete.

## Website

- Public home, Buy and Rent search, results, filters, property detail, and static information pages.
- Seeker saved properties, enquiry list/detail, visit requests, notification centre, and account settings.
- Owner listing wizard, media management, preview, listing detail/manage, enquiries, visit calendar, and edit listing.
- Responsive layouts outside the supplied desktop frames and W1-m mobile login.

## Admin

These screens follow the admin shell established by A2 and are ready for design approval:

- Users list and user detail, including account suspension/reactivation with a required reason.
- Listing moderation queue and listing review, including approve, reject, request edits, pause and remove actions.
- Report review and resolution, taxonomy/configuration, content management, and the audit log.

Destructive or state-changing actions open a confirmation dialog. Actions that require reasons collect one before they can run. Successful actions append an entry to the mock audit log. The demo role split (moderators review listings and reports; admins also manage users, taxonomy and content) is recorded in `OPEN_QUESTIONS.md` for approval.

## Mobile

- Splash, OTP, email login, registration, role selection, home, search, filters, results, property detail, favourites, enquiries, visits, notifications, profile, post-property wizard, photo management, preview, owner dashboard, listing status/edit.
- The proposed bottom tab navigation is unapproved and tracked separately in `OPEN_QUESTIONS.md`.
