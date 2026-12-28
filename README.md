# Grand Baccarat

A responsive, offline-ready **Baccarat card table simulation** built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

> **Simulation Notice**: This application contains **zero real money, wagering, betting, or prize redemption**. It deals standard Punto Banco hands purely for card-rule exploration, roadmap study, and simulation.

---

## Features

- **Authentic Punto Banco Rules**
  - Standard card scoring (`A = 1`, `2–9 = face value`, `10/J/Q/K = 0`, modulo 10).
  - Automatic Natural 8 / 9 check and complete Player / Banker Third Card tableau.
  - Plain-language rule trace explaining every draw or stand decision (English & ไทย).
- **Game Integrity & Architecture**
  - Decoupled RNG (`crypto.getRandomValues` in runtime, seeded Mulberry32 PRNG for deterministic tests).
  - Unbiased Fisher-Yates shuffle with 6-deck (312) and 8-deck (416) card shoe simulation.
  - Unique per-instance card IDs prevent duplicate deals inside a shoe; opening burn cards & cut-card reshuffle included.
  - Authoritative state machine determines hand outcome *before* animations play.
- **Scoreboards (Roadmaps)**
  - **Big Road** (dragon-tail bending after row 6, green tie slash counts, pair corner dots).
  - **Big Eye Boy**, **Small Road**, and **Cockroach Road** derived roads.
  - **Bead Plate** and analytical *Next Derived Mark* indicator.
- **Analytics, History & Replay**
  - Real-time win percentages (with & without ties), Naturals, Pairs, streaks, shoe penetration, and final score distribution (`0–9`).
  - Filterable round history table with one-click **Replay Round** animation directly on the felt table.
- **Premium Craft & Accessibility**
  - Bespoke inline SVG playing cards (ivory linen stock, ornate court emblems, guilloché burgundy card back) — zero hotlinked external card assets.
  - Synthesized Web Audio API sound effects (deal slide, flip snap, riffle shuffle, subtle chimes) — works 100% offline.
  - Mobile-first portrait & landscape layout, iPhone safe-area padding, `≥ 44px` touch targets, `prefers-reduced-motion` support, and keyboard shortcuts (`Space` to deal, `R` to replay).
- **PWA & Offline Support**
  - Installable via `vite-plugin-pwa` with Web App Manifest, standalone display, PNG icons (192×192, 512×512, maskable 512×512, iOS 180×180), Workbox precaching, and `localStorage` shoe persistence.

---

## Project Structure

```text
src/
├── assets/          # Bundled generated felt, walnut rail, and salon textures
├── components/
│   ├── cards/       # Bespoke SVG card faces, back, and 3D flip animation
│   ├── layout/      # Responsive AppShell (3-zone desktop header, mobile tabs)
│   ├── modals/      # SettingsModal & interactive TutorialModal
│   ├── pwa/         # PWAInstallButton & OfflineIndicator
│   ├── roadmaps/    # SVG RoadmapBoard (Big Road, Derived Roads, Bead Plate)
│   └── table/       # Dimensional BaccaratTable with shoe & discard tray
├── game/
│   ├── engine/      # RNG, Fisher-Yates shuffle, Shoe, State Machine, Audio, Storage
│   ├── logic/       # Pure card utils, Punto Banco rules, Roadmaps, Statistics
│   ├── i18n.ts      # English / Thai copy dictionary
│   └── types.ts     # Shared TypeScript definitions
├── hooks/           # useBaccaratGame, usePWAInstall, useOnlineStatus
├── pages/           # TablePage + lazy-loaded Roadmaps, Analytics, History pages
└── tests/           # Unit test suite (node:test + tsx)
public/
├── icon.svg
├── apple-touch-icon.png
├── pwa-192x192.png
├── pwa-512x512.png
├── pwa-maskable-512x512.png
├── _headers         # Cloudflare Pages security & cache headers
└── _redirects       # Cloudflare Pages SPA routing fallback
```

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Testing & Verification

```bash
# Run Baccarat rules, shuffle, shoe integrity, state machine, roadmap & stats tests
npm test

# Type check
npm run lint

# Build for production
npm run build
```

---

## Deploy to Cloudflare Pages

1. Push this repository to GitHub or GitLab.
2. In the **Cloudflare Dashboard**, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Configure the build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables**: None required (fully client-side static simulation).
4. Deploy. `public/_redirects` handles SPA routing and `public/_headers` sets caching for `/assets/*` and revalidation for `/sw.js`.

---

## Asset Provenance & Credits

- **Table Felt, Walnut Rail & Salon Backdrop**: Project-local generated textures bundled inside `src/assets/images/` (zero third-party hotlinks).
- **Playing Card Artwork & App Icon**: Original inline SVG vector graphics created specifically for this project.
- **Sound Effects**: Real-time synthesized Web Audio API audio graphs (`src/game/engine/audioEngine.ts`).
- **Fonts**: `Cormorant Garamond`, `DM Sans`, and `JetBrains Mono` via Google Fonts (cached offline by Workbox).
- **Icons**: [Lucide](https://lucide.dev/) (ISC License).
