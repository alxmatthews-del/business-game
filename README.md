# Rainy Day Money

A game that teaches GCSE Business by letting you run one. You sell umbrellas in Mizzle, a town where it always rains.

**To play:** open `index.html`. Nothing to install.

**To play on a phone or iPad:** turn on GitHub Pages (Settings, then Pages, then choose the `main` branch and Save). GitHub gives you a link.

- `content/` has one file for each topic.
- `js/` has the game itself. `css/` has how it looks.
- `lib/` has pdf.js, which reads the PDFs you add. Its licence is next to it.
- `COVERAGE.md` lists every syllabus item and where the game teaches and tests it.

## Past papers

No exam paper, question or mark scheme is stored here. You add your own PDFs inside the game, and they stay on your device.
`content/papers-where.js` only holds page numbers and positions. `content/papers-help.js` is help written for this game.

## Checking it works

These need Node and Playwright.

    node tests/checks.js                 every sum, saving, reopening, save codes
    node tests/play.js phone right       plays every round (phone, small, ipad, laptop…)
    node tests/play.js phone wrong       the same, getting every question wrong first
    node tests/coverage.js               checks and rewrites COVERAGE.md
    node tests/answers.js                marks every model answer against its own tick-list
    node tests/graphs.js                 works out every graph question a second way
    node tests/practice.js phone right   Topic Practice, every kind of question
    node tests/stories.js phone practice    opens every case study: whole, pictures, question in sight
    node tests/stories.js phone rounds      the same in the topic rounds (or: exam, for Past Papers)
    node tests/practice-flow.js          skipping, stopping, reopening, coming back another day
    node tests/exam.js phone right       sits and marks a whole practice paper
    node tests/papers.js FOLDER phone    adds a folder of your own PDFs and plays them
    node tests/exam.js phone right FOLDER   sits every real paper in that folder
