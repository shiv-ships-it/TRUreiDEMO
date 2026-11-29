# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite, React Router, plain CSS. Front-end-only demo: no backend, no real sign-in.

- Account, properties, entries and document records live in the browser's localStorage. Attached files (up to 5 MB each, a demo limit) live in the browser's IndexedDB. Both stay on one device and are lost if site data is cleared.
- Outside services used by the demo, all free and keyless: Photon (OpenStreetMap) for address suggestions, the OpenStreetMap embed for the map pin, the USGS National Map for aerial photos, Panoramax for nearby street-level photos where they exist. Mapillary is supported as an optional first choice when a free token is set in `.env.local` as `VITE_MAPILLARY_TOKEN`. The browser's own speech recognition powers the mic buttons; in Chrome the audio is processed by Google.
- `fflate` builds the "download all as zip" file.
- Web only for the demo; a native or installable app is a later decision.
- Deferred: AI document Q&A (Nugen), smart search, calendar integration, a real backend.
- Open claim: the login and signup panel badge says "AI-powered REPS tracking" at the owner's choice, but no AI feature ships yet (only the browser's voice dictation). Revisit before any public launch: either ship an AI feature or soften the wording.

## Demo Purpose

(Assumed, confirm.) A clickable walkthrough shown to prospective users, investors in the product, and CPAs. A viewer should leave understanding three things: logging takes seconds, the product shows which hours count toward the 750-hour and "more than half" tests, and the record exports cleanly for a CPA.

## Users

- Part-time investors with W-2 jobs, often with a spouse who also works in the rentals. Primary user.
- Full-time real estate investors with long-term (LTR) and/or short-term (STR) rentals.
- CPAs and tax advisors, invited as read-only reviewers.

Defining moment: two minutes after a hardware-store run, on a phone, logging what was done before it is forgotten.

## Product Purpose

Help investors track the hours and activities that support Real Estate Professional Status (REPS) and material participation, and prove them to a CPA or the IRS. Success: a user sees progress toward the 750-hour test and the "more than half of working time" test at a glance, and can export a defensible record with its documents.

## Positioning

(Proposed, unconfirmed.) A neighboring log could copy "track your hours". What it would not copy easily is the combination of: both REPS tests shown together against the user's own other-work hours, hours tagged by who did the work with a clear "counts / does not count" signal, a tax-year view, documents tied to entries, and a CPA-ready export. Positioning to be confirmed with the owner.

## Operating Context

- Logging is a recurring habit, often right after an activity (quick capture).
- An entry has: title, optional notes, activity type, date, time (a duration, or start and end), property or "General", who performed it, optional REPS category, attachments, and the time it was logged. Late entries are allowed and noted.
- Hours by a spouse or by others may not count toward the user's own REPS hours. (Short-term rental material participation treats spouse hours differently; the demo does not model that yet.)
- Properties are tagged long-term or short-term and carry an address (with coordinates when picked from suggestions), optional details (beds, baths, size, year acquired, annual goal, average guest stay for short-term) and an aerial photo or map.
- Hours are counted per tax year.
- Documents (receipts, leases, closing papers, insurance, tax forms, photos) are kept per property and tax year, can be linked to an entry, and can be marked as shared with the user's CPA.
- Invited users get read-only or full access (display-only in the demo).

## Tax Rules and Copy (open)

Exact rule wording is not confirmed. Until the owner or a CPA supplies wording, the UI uses cautious phrasing ("may not count toward your REPS hours", "estimate") and states that it is not tax advice. Working model for the estimate: target = the greater of 751 hours and the user's other-work hours for the year plus one; other-work hours = weekly hours x weeks worked (default 50). Short-term rentals are tracked with an optional annual hour goal per property. These are estimates for display, not rulings.

## Capabilities and Constraints

- Surfaces: marketing page, login and signup, four-step onboarding, Overview, Properties, Entries, Documents, Settings.
- Onboarding: rental type (with examples) -> goals -> first property address -> property details. "Add another property" and "Skip details" are available. The other-work hours question was removed from onboarding and lives in Settings; until it is set, the Overview says so instead of reporting the "more than half" test as met.
- Overview: progress toward the 750-hour minimum and the "more than half of work time" test, pace, a tax-year switcher, a setup checklist for new accounts, quick-log chips, hours by property and category, property goals, recent entries, an LTR/STR filter.
- Properties: list with goal bars and aerial thumbnails, add and edit in a centred modal, archive and restore.
- Entries: list grouped by day with search and filters, add and edit in a centred modal with voice input and quick fill, CSV export, delete with undo.
- Documents: card grid with filters, upload and detail modals, CPA-sharing flag, link to an entry, download all as zip.
- Settings: other-work hours and weeks, load the sample portfolio or start a fresh account, log out.
- Navigation: Overview, Properties, Entries, Documents, Settings; top bar with Add entry, Invite, notifications and help; a feedback control on every app screen.
- Auth UI: email and password, Google and Apple buttons (display-only), a demo account reached only from the marketing page.
- Responsive: mobile (bottom tabs, bottom-sheet modals), tablet (icon rail), desktop (sidebar).
- Undecided: pricing, a real backend, who the spouse-hours rules apply to, a property-data provider for beds, baths, year built and parcel, a Google or Mapillary key for better address matching and street photos, exact tax wording.

## Data and Privacy

State plainly what is stored and where it goes. In the demo, entries, properties and files stay in the browser. The address a user types, and the coordinates of a picked address, are sent to OpenStreetMap, USGS and (optionally) Panoramax or Mapillary to get suggestions, maps and photos. Dictated speech goes to the browser's speech service. Nothing else leaves the device. The marketing FAQ and the in-form notes say so.

## Glossary

REPS: Real Estate Professional Status. LTR/STR: long-term / short-term rental. Entry: one logged activity. Counted hours: hours the user did that count toward the user's own tests. Tax year: calendar year in which hours are tallied. Activity type: the kind of work (maintenance, communication...). Category: the REPS category (optional).

## Brand Commitments

Name: TRUrei REPS Tracker, shown as the wordmark "TRUrei". REPSLog screens are functional reference only. No logo file exists yet.
Pinned by the owner: forest teal accent on warm paper, minimal, calm.
Tone: plain-language, user-friendly, honest about what it does not know.
Must not present itself as legal, tax or financial advice.

## Evidence on Hand

- Reference screenshots: REPSLog app, Stessa onboarding, a layout wireframe.
- No testimonials, customer logos, press, usage numbers or pricing exist. Do not fabricate them. All property, address and entry data in the sample portfolio is synthetic and labeled as sample.
- Addresses a user picks are real places from open data; photos and maps carry their sources and licences.

## Product Principles

1. Capture first: logging an activity takes seconds.
2. Explain the rule where the confusion happens.
3. Color and emphasis mean status, not decoration.
4. Records must be defensible: activity date, logged-on time, categories, evidence, export.
5. Plain language over tax jargon, and honest about uncertainty and about where data goes.
6. Never present estimates, sample data or nearby photos as verified facts.

## Accessibility & Inclusion

WCAG AA contrast, touch-friendly targets on mobile (44px), status never conveyed by color alone, keyboard operable, reduced motion respected, dictation announced to screen readers.
