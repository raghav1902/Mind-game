# Mindfinity

**Mindfinity** is an offline-first, all-ages brain training and cognitive puzzle app featuring a **1,200-level campaign** across **12 themed worlds**, **84 distinct puzzle mechanics**, a personalized 6-axis **Mind DNA** skill profile, **Learn From Mistakes** targeted practice, **Five-Minute Mind** daily brain workouts, multiple local profiles, a complete **8-section Android Settings** experience, and a Capacitor Android wrapper (`com.hyperbytestudios.mindfinity`).

Designed for **Kids (<13)**, **Teens (13–17)**, **Adults (18–49)**, and **Seniors (50+)**, Mindfinity operates **100% offline** with **zero ads**, **zero analytics/tracking SDKs**, **zero accounts**, and **zero backend dependencies**.

---

## Table of Contents

1. [Core Highlights & Play Modes](#core-highlights--play-modes)
2. [12 Worlds, Brain Skills & 84 Mechanics](#12-worlds-brain-skills--84-mechanics)
3. [Mind DNA & Learn From Mistakes](#mind-dna--learn-from-mistakes)
4. [Android Settings Architecture (8 Sections)](#android-settings-architecture-8-sections)
5. [Data Storage, Multi-Profile Schema & Safe Migration](#data-storage-multi-profile-schema--safe-migration)
6. [Permissions, Privacy & Release Config Audit](#permissions-privacy--release-config-audit)
7. [Playing Locally & Testing on Mobile (LAN)](#playing-locally--testing-on-mobile-lan)
8. [Automated Verification & Test Suite](#automated-verification--test-suite)
9. [Android & Google Play Build Guide](#android--google-play-build-guide)
10. [Project Structure](#project-structure)

---

## Core Highlights & Play Modes

- **Adventure Campaign (`1,200` Levels / `3,600 ★`):** 12 themed worlds of 100 levels each, deterministically seeded and solver-verified (`dist/campaign.json`). Filter world levels by mechanic, star rating, or clean no-hint clears.
- **Daily Brain Workout (Five-Minute Mind):** A crisp 3-stage daily routine (**Memory → Words → Logic**) designed for quick 5-minute sessions, awarding `+30` bonus coins on daily completion.
- **Daily Challenge & Monthly Calendar:** One deterministic seeded puzzle per calendar date (`+25` coins), streak calculation (`dist/streak.js`), 7-day activity tracker, and interactive calendar history.
- **Practice Mode:** Pick any world category and specific mechanic in **Guided** mode (rule explanations + smart hints) or **Independent** mode. Includes **Learn From Mistakes**, an automated review queue built from mechanics where the player needed extra moves, mistakes, or hints.
- **Endless & Expert Sums:** Mixed or category-focused endless runs (**Relaxed** or **Timed**), plus Expert **Cross Sums** and **Constraint Lineup** generators (`dist/expert.js`).
- **5 Unlockable Board Themes + Adaptive Dark Mode:**
  - **Classic Light** (free)
  - **Pastel Mint** (`25` coins)
  - **Warm Paper** (`25` coins)
  - **Midnight Dark** (`40` coins)
  - **Neon Arcade** (`60` coins)
  - Preferences also support **Light**, **Dark**, and **System** (`prefers-color-scheme`) theme switching with native Android Status Bar sync (`@capacitor/status-bar`).
- **Mobile-First Smooth Gameplay, Premium Typography & Rich Board Visuals:**
  - Self-hosted **Outfit** (display) and **Plus Jakarta Sans** (UI) `.woff2` fonts (`dist/fonts/`) with proportional mobile heading spacing so puzzle titles stay crisp on every screen size.
  - Top-aligned non-shifting game stage with docked bottom controls (`Check`, `Notes`, `Undo`, `Hint`, `Restart`) and bottom-sheet modal dialogs on narrow phones.
  - Zero-flicker incremental tile/SVG updates during drag and tap moves (no jarring board flashes or layout shakes).
  - Custom inline SVG analog clocks (`Clock & Time`), layered color tube visuals (`Water Sort` / `Tower Sort`), tactile audio chimes (`AudioContext`), native Capacitor haptics (`@capacitor/haptics`), keyboard shortcuts, and offline challenge links (`#c=...`).
- **Streak Shield, Streak Recovery & Shareable Result Cards (`dist/streak.js`, `dist/app.js`):**
  - **Streak Shield (`50` coins, max `3`):** Automatically protects missed gap days when enough shields are held without wasting shields on unrecoverable gaps.
  - **1-Day Streak Recovery:** Watch a short rewarded ad on Home to recover a streak broken by a single missed day.
  - **Unique Shareable Result Card:** Win modal renders a dark-indigo gradient summary card with Wordle-style blocks, stars, and streak count — supporting 1-tap **Share Result** (text) and **Save Card** (`900×500` PNG download/share).
- **Monetization, Combined Hint Pool & Mindfinity Store (`dist/ads.js`, `dist/controller.js`):**
  - **Combined 3 Free Hints Pool:** Players start with `3` free hints total across non-practice modes; refilling unlocks `+2` hints via Rewarded Ad.
  - **2× Coins on Win:** Optional Rewarded Ad button on the win screen doubles coins earned for that puzzle.
  - **Controlled Interstitials:** Skippable interstitials appear only in Campaign mode after Level 5 every 3 levels (never in Daily Challenge, Practice, Workout, Endless, or mid-puzzle).
  - **Mindfinity Store:** Starter Bundle (`₹99`), Remove Ads Pack (`₹149`), 25 Hints Bundle (`₹49`), and 500 Coins Pack (`₹49`) accessible from the top-bar coin pill or hint prompt.
- **Validated 4-Step Onboarding Wizard:** Enforces valid Display Name, Profession/Stage selection, and Skill Level calibration before advancing.

---

## 12 Worlds, Brain Skills & 84 Mechanics

| World | Category | Mind DNA Pillar | Mechanics (`dist/early.js`, `dist/late.js`) |
| :--- | :--- | :--- | :--- |
| **1. Number Kingdom** | Number logic | Math & Numbers | Missing Numbers, Number Sequences, Target Trail, Number Lattice, Number Arrangement, Arithmetic Logic, Magic Square |
| **2. Pattern Valley** | Pattern recognition | Visual & Patterns | Shape Sequence, Colour Rhythm, Missing Tiles, Quarter Turns, Mirror Garden, Pattern Matrix, Visual Analogies |
| **3. Sudoku Universe** | Sudoku & grids | Math & Numbers | Pocket Sudoku, Six-Square Sudoku, Classic Sudoku, Binary Garden, Latin Square, Number Placement, Arithmetic Cages |
| **4. Logic Island** | Logical reasoning | Logic & Reasoning | Deduction, Object Arrangement, Logic Grid, Rule Filter, Conditional Trail, Ordering Challenge, Constraint Chain |
| **5. Memory Forest** | Memory challenges | Memory & Strategy | Matching Pairs, Sequence Recall, Grid Memory, Position Memory, Colour Memory, Object Recognition |
| **6. Shape City** | Spatial reasoning | Visual & Patterns | Mirror Studio, Quarter Turns, Silhouette Pairs, Mosaic Tiles, Compass Rose, Folded Paper, Shape Workshop, Tangram Atelier |
| **7. Connection World** | Connection puzzles | Memory & Strategy | Domino Trail, Circuit Tracing, Pipe Workshop, Waypoint Network, Signal Chain, One-Way Links, Paired Trails, Flow Circuit, Single Stroke |
| **8. Mind Maze** | Maze & pathfinding | Memory & Strategy | Garden Maze, Move Budget, Portal Crossing, Key Keeper, Ice Passage, Arrow Alley |
| **9. Puzzle Galaxy** | Sorting & sliding | Memory & Strategy | Sliding Mosaic, Number Line, Stack Unwind, Colour Shelves, Tile Exchange, Rack Sort, Water Sort, Tower Sort, Block Escape |
| **10. Mastermind** | Advanced mixed puzzles | Memory & Strategy | Mirror Cipher, Locked Passage, Alternating Signal, Twisted Mosaic, Portal Relay, Compass Cipher |
| **11. Word Meadow** | Words & language | Words & Language | Missing Letter, Word Scramble, Opposite Match, Synonym Pairs, Word Chain, Alphabet Order |
| **12. Focus Peak** | Attention & everyday math | Focus & Speed | Odd One Out, Clock & Time, Fraction Match, Stroop Focus, Quick Count, Change Maker |

---

## Mind DNA & Learn From Mistakes

Implemented in `dist/dna.js` and rendered inside the **Progress** tab (`achievements`):

- **6-Axis Hexagon Radar (`svg`):** Evaluates real gameplay signals across **Math & Numbers**, **Words & Language**, **Focus & Speed**, **Visual & Patterns**, **Logic & Reasoning**, and **Memory & Strategy**.
- **Balanced Scoring Factors:** Combines puzzle solve accuracy, clean solves (zero hints used), star rating earned, difficulty scaling, and completion pacing.
- **Actionable Insights:** Displays **Top Strength**, **Next Focus** (with one-tap Practice launch for that domain), and saved baseline **Compare Trend** snapshots over time.
- **Learn From Mistakes:** Automatically tracks mechanics with hints, resets, or multiple attempts so players can jump straight into a focused practice session on tricky mechanics.
- **Learning Disclaimer:** Mind DNA is strictly a personal reflection and practice guide built from in-game performance—never a medical diagnosis or standardized IQ score.

---

## Android Settings Architecture (8 Sections)

Implemented in `dist/settings-ui.js` and wired into `dist/app.js` and `dist/style.css` using a grouped Android hub with dedicated subpages, bottom navigation hiding inside subpages cleanly, full non-truncated headers, sticky-free comfortable spacing, and native safe-area support:

1. **Player Profile (`sub: 'profile'`)**
   - Edit Display Name, Avatar icon (`6` choices), Age Group (`Kids (<13)`, `Teen (13–17)`, `Adult (18–49)`, `Senior (50+)`), Skill Level (`Beginner`, `Intermediate`, `Pro`, `Skip`), and Daily Goal (`1 / 3 / 5` puzzles per day).
   - Displays earned Brain Rank (from *Curious Beginner* up to *Mindfinity Grandmaster*), campaign level progress, star count, and joining date (`joinedAt`).
   - **Multiple Local Profiles (`dist/profiles.js`):** Create family/guest profiles, switch active profiles instantly (persisting full independent progress, Mind DNA, themes, settings, and coins), or delete extra profiles with confirmation dialogs.
2. **Preferences (`sub: 'preferences'`)**
   - **Theme Mode:** Light, Dark (`theme-midnight`), or System (follows device OS dark/light preference live).
   - **Board Theme Shop:** Preview and unlock/equip any of the 5 board themes using in-game coins.
   - **Typography & Motion:** Font Scale (`0.9×` Small, `1.0×` Normal, `1.15×` Large, `1.3×` XL) via CSS `--fontScale`, plus **Reduced animations** (`body.reduced`).
   - **Audio & Haptics:** Master Mute, Sound Effects toggle + `0–100%` volume slider, Background Music toggle + `0–100%` volume slider, and Tactile Haptics (`@capacitor/haptics` + Web Vibration API fallback).
3. **Gameplay (`sub: 'gameplay'`)**
   - **Adaptive difficulty** (automatically tunes endless/practice scaling from Mind DNA & streaks).
   - **Auto-save & resume** (restores interrupted board state via `state.resume`, honoring toggle immediately).
   - **Show timer**, **Smart hints** (free starter hints + explanatory guidance), **Highlight mistakes** (`wrongFlash` pulse feedback), **Auto-clear notes** (removes pencil marks cleanly when placing final digit/letter), **Confirm before restart**, **Keep screen awake** (Web Screen Wake Lock API while playing), and **Relaxed mode** (removes time pressure).
   - Quick button to **Reset tutorials** so guided rule prompts show again cleanly.
4. **Notifications (`sub: 'notifications'`)**
   - Optional **Daily Challenge reminder** and **Brain Workout reminder** powered natively via `@capacitor/local-notifications` (`schedule`, `cancel`, `requestPermissions`) with zero remote push server.
   - Custom **Reminder time** picker (`<input type="time">`) and **Quiet Hours** window (default `22:00`–`07:00`) that automatically shifts reminders scheduled inside quiet hours to the end of quiet hours (`effectiveReminderTime()`).
   - Includes a live **Send test notification** action.
5. **Accessibility (`sub: 'accessibility'`)**
   - **Large text** (`body.largeText`), **High contrast** (`body.high`), **Larger touch targets** (`body.largeTargets`, `≥50px` controls), and **Colour Vision Support** (`Standard`, `Deuteranopia / Protanopia (Red-Green)` `cv-deut`, `Tritanopia (Blue-Yellow)` `cv-trit`, plus `Symbol coding` `body.symbols` pattern labels).
   - **Text-to-Speech (`SpeechSynthesis`):** Voice read-aloud toggle + adjustable **Reading speed** slider (`0.75×`–`1.35×`).
   - One-tap comfort mode presets: **Kids Mode** (`kids`), **Learner / Standard** (`adult`), and **Senior Comfort Mode** (`elder`).
6. **Privacy & Data (`sub: 'privacy'`)**
   - Live local storage overview (KB used, profile count, cached Service Worker files).
   - Export/Restore JSON backups (`mindfinity-backup.json`) supporting both v1 single-profile and v2 multi-profile saves.
   - Expandable **Legal & Transparency** accordions covering Privacy Policy (links to standalone `dist/privacy.html`), Children's Privacy, Terms of Use, Learning Disclaimer, Audited Android Permissions, and Open Source Licences.
   - Confirmation-guarded actions to clear offline cache, reset settings to defaults, reset current profile progress, or wipe all local data & profiles.
7. **Help & Support (`sub: 'help'`)**
   - **Replay onboarding** launcher, **Gameplay controls & shortcuts** modal, and **Help Centre & FAQ** accordion.
   - **Feedback & Developer Support (`Contact developer`, `Report a bug`, `Report a puzzle`, `Suggest a feature`):** Opens an interactive composer that generates an optional diagnostic report (app version, active board theme, viewport dimensions, and level count—excluding personal names) which is previewed and attached **only** after explicit user opt-in checkbox approval.
8. **About (`sub: 'about'`)**
   - Live Android package metadata via Capacitor `App.getInfo()` (`dist/config.js` `readRuntimeAppInfo()`) with graceful Web/PWA fallback (`v1.0.0`, Build `1`).
   - Changelog history, Release Config completeness check (highlighting unconfigured `supportEmail`, `websiteUrl`, `playStoreUrl` cleanly without inventing fake links), and actions for Rate, Share, Check Updates, and Fullscreen toggle.

---

## Data Storage, Multi-Profile Schema & Safe Migration

- **Primary Local Storage Key:** `mindfinity.v1` in `localStorage` (managed safely in `dist/profiles.js`).
- **v2 Multi-Profile Structure:**
  ```json
  {
    "version": 2,
    "activeId": "p1",
    "order": ["p1", "p2"],
    "list": {
      "p1": { "player": { ... }, "stars": { ... }, "coins": 50, "settings": { ... }, "dna": { ... } }
    }
  }
  ```
- **Safe Legacy Migration (`migrateStore()` & `migrateLoadedData()`):**
  - Existing v1 single-profile saves (`stars`, `coins`, `settings`, `unlockedThemes`, `dna`) are automatically upgraded in-place into `profiles.list.p1` without losing a single star, coin, unlocked theme, or streak day.
  - Restoring an older v1 JSON export into a multi-profile v2 installation imports/restores cleanly into the active profile while validating JSON structure and sanitizing numeric/boolean settings fields.

---

## Permissions, Privacy & Release Config Audit

Mindfinity's manifest (`android/app/src/main/AndroidManifest.xml`), Capacitor plugins (`package.json`), and legal disclosures (`dist/privacy.html`, `dist/config.js`) match 1:1:

| Permission | Source | Purpose & Privacy Behavior |
| :--- | :--- | :--- |
| `INTERNET` | Capacitor WebView default | Present for Capacitor bridge asset loading; Mindfinity initiates **zero** analytics, ads, or remote API calls. |
| `VIBRATE` | Android Manifest + `@capacitor/haptics` | Powers optional tactile haptics on puzzle moves and completions when enabled in Settings. |
| `POST_NOTIFICATIONS` | `@capacitor/local-notifications` | Optional Android 13+ runtime permission requested **only** if the player toggles Daily/Workout reminders on. |
| `RECEIVE_BOOT_COMPLETED` / `WAKE_LOCK` | `@capacitor/local-notifications` | Re-registers local reminders after reboot without exact alarms (`SCHEDULE_EXACT_ALARM` explicitly removed via `tools:node="remove"`). |

- **Android Auto-Backup Note:** `android:allowBackup="true"` is declared in `AndroidManifest.xml` (standard Android OS device backup behavior if enabled by the user at OS level); documented transparently in both **Privacy & Data** and `dist/privacy.html`.
- **Pre-Launch Play Store Placeholders (`dist/config.js`):** `supportEmail`, `websiteUrl`, and `playStoreUrl` remain intentionally blank (`''`) rather than fabricated. Update `dist/config.js` and `dist/privacy.html` before public store submission (see [PLAY_STORE_CHECKLIST.md](./PLAY_STORE_CHECKLIST.md)).

---

## Playing Locally & Testing on Mobile (LAN)

Requires **Node.js 20+**. Zero external npm build step is needed for the web bundle (`dist/` serves native ES modules directly).

### 1. Local Desktop Browser (`127.0.0.1:4173`)

```sh
cd mindfinity
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

### 2. Mobile Device over Local Wi-Fi (LAN)

```sh
cd mindfinity
node serve.mjs 0.0.0.0 4174
```

`serve.mjs` binds to all network interfaces and prints your machine's `http://<lan-ip>:4174` URLs so you can test touch gestures, layouts, and PWA behavior directly on Android/iOS phones over the same Wi-Fi.

---

## Automated Verification & Test Suite

Run the core test suite from `mindfinity/`:

```sh
npm test
```

Runs 3 checks sequentially:
1. `node validate.mjs` — Regenerates all 1,200 seeded puzzles, verifies solver solvability and uniqueness across 84 mechanics, and validates integrity against `dist/campaign.json`.
2. `node controller-test.mjs` — Replays all 1,200 campaign solutions and tests UI controller state flows: Home, Worlds, Daily Challenge, Practice, Daily Workout, Progress/Mind DNA, Multi-profile creation/switching/deletion, Legacy v1 backup migration, Settings persistence, Accessibility & Color Vision states, Quiet Hours calculation, and Destructive data wipe guards.
3. `node offline-test.mjs` — Verifies every file listed in `dist/sw.js` exists and caches cleanly for offline play (`25` precached assets).

### Browser End-to-End Check

With Google Chrome / Chromium installed:

```sh
node browser-test.mjs
```

Exercises headless Chrome against `dist/` across desktop and mobile viewports (`320px`, `375px`, `650px`, `768px`, `1024px`, `1440px`), verifying onboarding setup, quick mode navigation, campaign gameplay, Settings hub & all subpages, notes/accessibility controls, zero console/page errors, and zero horizontal overflow (`scrollWidth <= clientWidth`).

### Regenerating the Campaign Dataset

After editing puzzle generators or mechanics in `dist/early.js` or `dist/late.js`:

```sh
npm run generate
```

---

## Android & Google Play Build Guide

Mindfinity ships with Capacitor `^9.0.0` (`@capacitor/core`, `@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/local-notifications`, `@capacitor/status-bar`).

1. **Sync web assets & plugins to Android:**
   ```sh
   npm run cap:sync
   ```
2. **Open in Android Studio** (requires **JDK 17+** and **Android SDK**):
   ```sh
   npm run cap:open
   ```
3. **Complete Release Configuration:** Follow [PLAY_STORE_CHECKLIST.md](./PLAY_STORE_CHECKLIST.md) for setting `supportEmail`, `websiteUrl`, and `playStoreUrl` in `dist/config.js`, hosting `dist/privacy.html`, signing your release `.aab`, and running Google Play closed testing.

---

## Project Structure

```text
mindfinity/
├── dist/                      # Self-contained offline PWA & Capacitor web bundle
│   ├── index.html             # App shell & animated launch splash SVG
│   ├── privacy.html           # Detailed offline privacy, permissions & backup policy
│   ├── manifest.webmanifest   # PWA metadata, theme color & app icons
│   ├── sw.js                  # Service Worker offline precache (25 assets)
│   ├── style.css              # Responsive mobile-first styles, 5 themes & accessibility CSS
│   ├── app.js                 # Core router, state store, audio/haptics/notifications & game loop
│   ├── config.js              # Central release metadata, FAQs, permission audit & App.getInfo()
│   ├── profiles.js            # Multi-profile storage, v1→v2 migration & JSON backup sanitization
│   ├── settings-ui.js         # Grouped Android Settings hub & 8 subpages
│   ├── dna.js                 # Mind DNA 6-axis skill scoring, trend snapshots & SVG radar chart
│   ├── ui.js                  # World definitions, color tints & crisp SVG icon set
│   ├── engine.js              # Level planner & seeded generator dispatch
│   ├── early.js               # Worlds 1–5 puzzle generators & deterministic solvers
│   ├── late.js                # Worlds 6–12 puzzle generators & deterministic solvers
│   ├── expert.js              # Expert Cross Sums & Constraint Lineup generators
│   ├── rules.js               # Move budgets, star grading & contextual Smart Hints
│   ├── streak.js              # Daily play streak calculation
│   ├── campaign.json          # Pre-validated 1,200-level campaign dataset
│   └── art/                   # SVG hero & mode illustrations
├── android/                   # Capacitor Android native project (Gradle, Manifest, mipmaps)
├── store-assets/              # 512px icon, 1024×500 feature graphic & Play Store screenshots
├── serve.mjs                  # Zero-dependency local & LAN HTTP static server
├── validate.mjs               # 1,200-level campaign generator & solver validator
├── controller-test.mjs        # Automated controller, Settings & migration test suite
├── offline-test.mjs           # Service Worker cache manifest integrity test
├── browser-test.mjs           # Headless Chrome responsive & E2E browser verification
├── capacitor.config.json      # Capacitor appId (com.hyperbytestudios.mindfinity) & webDir
├── package.json               # Scripts & Capacitor 9 dependencies
├── PLAY_STORE_CHECKLIST.md    # Release signing, Data Safety & pre-launch tracker
└── README.md                  # Full project & architecture documentation
```
