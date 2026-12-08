## Agent skills

### Issue tracker

Local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context (`GLOSSARY.md` + `docs/adr/` at repo root). See `docs/agents/domain.md`.

## Mindfinity UI, Accessibility & Content Rules

- **Brand, tokens & dark mode:** Active palette is forest ink (`#244e3d`), cream paper (`#f6f4ed` / `#fff6d8`), and terracotta accents (`dist/style.css`, `.unslop-anything/chart.md`); keep `:root` accent tokens, `.primary` borders/shadows, `dist/ui.js` tints, and `theme-midnight` dark surfaces aligned with zero leftover purple/blue template hexes or four-point sparkles. Standard light/dark/system appearance must always remain free and selectable without coin unlocks.
- **Accessible controls, contrast & zoom:** Every view/subpage needs a single `<h1>`; every icon-only button (`iconBtn`) needs an explicit `aria-label`; repeated row actions (bookmarks, theme purchases) need item-specific labels; truncated headers (`.topTitle`) need `title` attributes. Keep all text (including disabled chips and `theme-midnight` metadata/pills) at `>= 12px` and `>= 4.5:1` contrast, avoid horizontal overflow scrollers on `375px` cards, and keep interactive `.tile` targets `>= 24×24px` even at `200%` zoom (`640×400`).
- **Content uniqueness & prose:** Never reuse worked `examples` verbatim as scored `levels` quiz questions in `dist/aptitude-*.js`. Vary `concept` sentence length (`sentence_burstiness >= 0.55`) and `reading-comp` structure (include multi-paragraph passages), write specific referent explanations for `para-jumbles` instead of repeating one template, and keep terminology consistent between `concept` and `trap`.
- **Live verification (Windows):** Never rely on committed `store-assets/screenshots/` to judge UI state; inspect the live `dist/` server in headless Chrome (`BypassSandbox: true` for Chrome CDP on Windows) with `dom-probe.js` at mobile (`375px`) and desktop (`1280px`) widths. Exclude `node_modules` when listing files and use `file:///` URLs for absolute Windows ESM imports.
