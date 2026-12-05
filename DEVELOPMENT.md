# Development checkpoint

## Implemented

- Adventure, Practice, Daily Challenge and Endless share the local game engine. Each of ten worlds has 100 fixed campaign levels.
- The catalog contains 72 named puzzle variants. Several variants share the same underlying interaction and differ in their rules. Board types include fill, sequence, memory, matching, swap, slide, rotate, path, and multi-step manipulation.
- Guided practice highlights moves, independent practice hides guidance, and the solution panel explains each puzzle. Campaign players can enter practice and resume their board.
- Progression, replay, best-star scoring, coins, contextual hints, achievements, world bonuses, daily history and streaks are connected to local storage.
- The service worker caches code, illustrations and the entire campaign. Game sounds and background music are synthesized locally.

## Automated verification

The campaign validator regenerated 1,000 deterministic puzzles and found zero duplicate fingerprints, invalid solutions or unsolvable levels among the stored entries. Fingerprints compare board content and rules, and structural families group similar dimensions and clue masks. The Sudoku solver counts completions up to two and accepts a board only when the count is one.

The controller suite replays all 1,000 boards using their normal move handlers. It also checks reward limits, mode isolation, resume, undo and daily determinism. The offline suite runs the service worker's install, activate and fetch handlers against a simulated cache with network disabled.

## Release playtesting still open

The local HTTP server returned the game successfully. The interactive browser preview host was unavailable during development. Automated controller and cache tests do not exercise browser rendering or a real service-worker installation.

1. Test a first visit and subsequent offline reload in Chrome, Firefox, Safari and mobile browsers. Check saved progress after closing and reopening the browser.
2. Play with a touchscreen and keyboard at narrow and wide widths. Check path drawing, Sudoku cell selection, audio, focus, dialog handling and tangram placement.
3. Ask new and experienced players to solve early, middle and late levels in every world. Record hint use, repeated mistakes, completion times and when the rules first become clear to them.
4. Use these observations to calibrate difficulty transitions and star thresholds. Puzzle difficulty currently comes from generator parameters and rule complexity.
5. Check reduced motion, high contrast and screen-reader announcements with players who rely on those features.

## December 4 localhost checkpoint

The background server returned HTTP 200 at http://localhost:4173/ and served the updated JavaScript and service worker. Refreshing a loopback origin now reads current files from the local server and retains the latest successful response for offline use. Memory practice gained a Watch again control that demonstrates the remaining sequence while preserving completed steps.

The full test suite passed, including new checks for mid-sequence replay and serving the latest local edit offline. Visual and physical-device playtesting remain open.

## Gameplay rules and browser verification

Every gameplay screen has a book button with the current objective, controls, scoring thresholds and reward rules. Hints advance from clue to highlight to a suggested input for the current step. A successful move resets the hint detail for the next step. Total hints still determine campaign stars. Arithmetic and Sudoku clues use the active cell. Practice is unscored and memory matching allows exploration. Colour-name swatches now match their labels.

Maze walkthroughs specify input coordinates, including the square to enter for a portal or an ice slide. Move-budget mazes display the remaining budget. Replaying a completed campaign level returns Continue to the unlocked frontier. Continue also waits for campaign data if the player clicks during loading.

A real desktop Chrome run with a fresh profile verified onboarding, a scored level, rules, hints, a 360-pixel viewport and an offline reload into the next level. Run `node browser-test.mjs` with the local server running to repeat it. Set CHROME_PATH for a different installed Chromium executable.

Remaining release checks include physical touch and screen-reader testing, Safari and Firefox compatibility, and difficulty calibration with players. Automated solve paths verify that a solution exists; player sessions measure how readily someone can discover it.

## First-time guidance, expert play and responsive layout

The first campaign tutorial includes an optional interactive example. Fill boards show where to submit the next value. The welcome screen gives a direct route to Level 1 and an alternative Expert cross sums round in Endless. Cross sums uses unique digits plus simultaneous row and column constraints. Advanced Practice and Endless ordering challenges in Logical Reasoning now use six objects with a unique order checked against all 720 permutations.

Compact layouts wrap controls and labels. Word boards preserve readable tile widths and dense geometric boards retain their logical rows. The browser suite exercises home, world selection, mode setup, settings, achievements and an expert board at 320, 375, 650, 768, 1024 and 1440 CSS pixels. It checks a narrow advanced word board for clipped tile text, the first-level worked example and progression after an offline reload. Physical-device gestures, accessibility sessions and difficulty calibration with players remain open.
## Daily play and achievement collection

Completing a puzzle in any mode marks its local completion date. Home shows the most recent seven days, the current run and the all-time best. A missed day starts a fresh run. Existing daily-challenge records supply historical dates when upgrading a save; undated legacy campaign and practice activity cannot be backfilled. Daily Challenge keeps its own completion history and daily challenge streak.

The achievement collection shows the closest unclaimed milestone, collected rewards and remaining goals. Three-, seven- and thirty-day personal-best streaks grant 25, 50 and 100 coins once. Regression checks cover month/year boundaries, repeated completions, missed days and reward persistence. Chrome tests exercise touch-emulated navigation and labelled progress bars in the accessibility tree.
Firefox and WebKit on Windows passed touch-emulated onboarding, campaign completion, streak persistence, earned achievement progress and home layouts at 320, 768 and 1440 CSS pixels. The optional cross-browser-test.cjs uses an external Playwright installation. Physical phones, Safari itself, assistive-technology listening sessions and first-time human playtests remain unverified.
Responsive board regression: representative wide boards for all 72 campaign mechanics were rendered in Chrome at 280×653, 320×568, 390×844, 667×375, 768×1024 and 1440×900. All 432 cases passed checks for page overflow, horizontal board overflow and clipped tile/control content. The regression runs with responsive-test.cjs and an external Playwright module. Firefox and WebKit also passed their existing touch and home-layout checks. Physical-device playtesting remains open.
