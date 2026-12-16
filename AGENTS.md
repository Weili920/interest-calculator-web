# AGENTS.md

Project notes for coding agents. The full notes (in Traditional Chinese) are in [CLAUDE.md](CLAUDE.md);
the shared rules for every project here are in the parent folder's `CLAUDE.md`, and the parallel-work
rules in `../.automation/README.md`.

- This is a web page, not a C++ desktop app: no exe, no `build.ps1`, no Release. A push to `main`
  runs the tests and the `deploy` job publishes `site/` to GitHub Pages.
- `site/index.html` is the whole page. Its math section is copied unchanged from the desktop app
  (`Interest-Calculator/src/ui.html`); change the math there and copy it over.
- Every word of the page is in `TEXT.zh` and `TEXT.en` (same keys); HTML text carries `data-t` keys.
- The version is `VERSION` in both `site/index.html` and `site/sw.js`.
- Tests: `node tests/math.test.js`, `node tests/page.test.js`, `node tests/rules-online.test.js` (network).
- UI language: Traditional Chinese and English, following the browser, with a switch in the page.
