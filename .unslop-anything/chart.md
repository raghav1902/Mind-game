# Chart

Stack: Vanilla ES Modules + HTML/CSS (`dist/`), Capacitor 9 (`@capacitor/android`)
Platforms: Android, web
Visits: on

## Top tasks
1. Play daily workout, adventure levels (1,200 levels across 12 worlds), or endless/practice puzzles from the Play hub.
2. Track progress, streaks, and cognitive DNA stats.
3. Configure profiles, themes, notifications, and accessibility settings.

## Users and context
Puzzle arcade players on Android phones/tablets and web browsers, playing one-handed or desktop sessions offline or online.

## Brand
- Color: forest ink (#244e3d), cream paper and terracotta puzzle accents.
- Type: serif puzzle and chapter headings with sans-serif controls.
- Art: numbered tiles on squared paper.

## Accepted
- `status-dot` (`style.css`, `.tourDots i`): Multi-step tour pagination dots paired with text step counter in `.tourCoach small`, 2026-12-05.
- `buzzword-copy` (`app.js:664`): Game completion feedback (`Achievement unlocked`, `Tricky puzzle type mastered!`), not marketing filler, 2026-12-05.

## Off limits
- Puzzle engine (`engine.js`, `campaign.json`) and game logic: never alter gameplay rules or level determinism.
