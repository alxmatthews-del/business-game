# Rainy Day Money

A game that teaches GCSE Business by letting you run one. You sell umbrellas in Mizzle, a town where it always rains.

**To play:** open `index.html`. Nothing to install.

**To play on a phone or iPad:** turn on GitHub Pages (Settings, then Pages, then choose the `main` branch and Save). GitHub gives you a link.

- `content/` has one file for each topic.
- `js/` has the game itself. `css/` has how it looks.
- `COVERAGE.md` lists every syllabus item and where the game teaches and tests it.

## Checking it works

These need Node and Playwright.

    node tests/checks.js                 every sum, saving, reopening, save codes
    node tests/play.js phone right       plays every round (phone, small, ipad, laptop…)
    node tests/play.js phone wrong       the same, getting every question wrong first
    node tests/coverage.js               checks and rewrites COVERAGE.md
