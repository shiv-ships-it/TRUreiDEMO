# TRUrei, a REPS hours tracker (demo)

A clickable front-end demo of TRUrei: a log for real estate investors working toward Real Estate Professional Status (REPS). It has a marketing page, login and signup, onboarding, and an app with Overview, Properties, Entries, Documents and Settings.

**This is a demo, not tax advice.** There is no backend and no real sign-in. All sample data is made up.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Click **Try the demo** on the home page to open the app with a sample portfolio.

## What is stored where

- Account, properties, entries and document records: your browser's `localStorage`.
- Attached files (up to 5 MB each, a demo limit): your browser's IndexedDB.
- Nothing is sent to a server we run. Clearing site data removes everything.

## Outside services the demo calls from the browser

| Purpose | Service | Key needed |
|---|---|---|
| Address suggestions | [Photon](https://photon.komoot.io) (OpenStreetMap) | No |
| Map pin | OpenStreetMap embed | No |
| Aerial photo | USGS National Map | No |
| Nearby street-level photo | Panoramax; Mapillary if a token is set | Mapillary only |
| Voice input | The browser's speech recognition (in Chrome the audio is processed by Google) | No |

To use Mapillary, copy `.env.example` to `.env.local` and set `VITE_MAPILLARY_TOKEN`. Because it is bundled into the page, use a restricted token.

## Project notes

- `PRODUCT.md`: what the product is for, users, open decisions.
- `DESIGN.md`: the visual system (colours, type, components, rules).
- Stack: React, TypeScript, Vite, React Router, plain CSS.

## Hosting

It is a static single-page app. `vercel.json` sends every path to `index.html`; other hosts need the same rule.
