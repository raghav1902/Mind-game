## Agent skills

### Issue tracker

Local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context (`GLOSSARY.md` + `docs/adr/` at repo root). See `docs/agents/domain.md`.

## Mindfinity UI, Accessibility & Content Rules

- **Brand & dark mode:** Active palette is `#2648c7` royal blue (`dist/index.html`, `dist/style.css`); keep SVG art aligned without purple gradients or four-point sparkles. Standard light/dark/system appearance must always remain free and selectable without coin unlocks.
- **Accessible controls & contrast:** Every icon-only button (`iconBtn`) must include an explicit `aria-label`; repeated row actions (e.g., per-chapter bookmarks) must include the item title in `aria-label`. Keep disabled/locked chip text at `>= 12px` and `>= 4.5:1` contrast (avoid low-opacity muting on gray backgrounds).
- **Content uniqueness & prose:** Never reuse worked `examples` verbatim as scored `levels` quiz questions in `dist/aptitude-*.js`. Avoid repeating one fixed 2-paragraph essay template or `"tests X rather than Y"` framing across chapters.
- **Live verification (Windows):** Never rely on committed `store-assets/screenshots/` to judge UI state; inspect the live `dist/` server in headless Chrome (`BypassSandbox: true` for Chrome CDP on Windows) with `dom-probe.js` at mobile (`375px`) and desktop (`1280px`) widths. Exclude `node_modules` when listing files and use `file:///` URLs for absolute Windows ESM imports.
