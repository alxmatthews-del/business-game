# BizQuest

A game that teaches GCSE Business by letting you run one. You sell umbrellas in Mizzle, a town where it always rains.

**To play:** open `index.html`. Nothing to install.

**To play it as an app:** open its `workers.dev` address (Cloudflare shows it after the first deploy).

1. iPhone or iPad: open the link in Safari, tap Share, then Add to Home Screen. Mac: File, then Add to Dock.
2. Open the game from its new icon, once, with the internet on. After that it works offline.
3. In Settings, paste your save code. Then add your papers.

## Where it is hosted

Cloudflare Workers, as plain files. There is nothing to build.

1. In Cloudflare: Workers & Pages, Create, Import a repository, then choose this one. The name must be `bizquest`.
2. Leave the build command empty. The deploy command is `npx wrangler deploy`.
3. Every push to `main` then goes live by itself.

- `wrangler.jsonc` has the settings. `.assetsignore` lists what is never put on the site.
- The game was called Rainy Day Money before. Saved progress, papers and writing still use that name inside the code. **Never change those names**, or saves are lost.

## What is in each folder

- `content/` has one file for each topic.
- `js/` has the game itself. `css/` has how it looks.
- `css/theme.css` has every colour twice: once for light, once for dark. Never write a colour anywhere else, or it will stay bright at night. `js/look.js` chooses which to use and turns real paper pages dark. Photos keep their own colours.
- `lib/` has pdf.js, which reads the PDFs you add. Its licence is next to it.
- The town (`content/places.js`, `js/town.js`), side quests (`js/quest.js`, `js/live.js`, `content/quests-*.js`) and your street with its shop (`js/myshop.js`). The plan is in `ADVENTURE.md`. Rounds, practice and papers never need the town.
- `sw.js` keeps the game on your device for offline use and updates it. It never touches progress or papers. **Run `node tests/app-files.js` before every release**, or devices won't see the update.
- `COVERAGE.md` lists every syllabus item and where the game teaches and tests it.

## Past papers

No exam paper, question or mark scheme is stored here. You add your own PDFs inside the game, and they stay on your device.
`content/papers-where.js` only holds page numbers and positions. `content/papers-help.js` is help written for this game.

## Help, going back and new papers

- **Help.** Every question has two kinds: "Give me a hint" (a small clue) and "Teach me how" (one step at a time, then a new question to try alone). `js/teach.js`, `js/sums.js`, `content/teach-*.js`.
- **Going back.** Tap a number to see an old question and answer it again. Both tries are kept. "My questions" lists them all. `js/again.js`.
- **New papers.** Any 1BS0 paper you add is split into Topic Practice questions on your own device. If the game isn't sure, it shows you. `js/sorter.js`, `js/added.js`.

## Checking it works

These need Node and Playwright.

    node tests/checks.js                 every sum, saving, reopening, save codes
    node tests/play.js phone right       plays every round (phone, small, ipad, laptop…)
    node tests/play.js phone wrong       the same, getting every question wrong first
    node tests/quests.js phone every     every side quest: solve | every (silly choices too) | random (must not win)
    node tests/town.js phone             every street, person, shop thing and button in the town, and old saves
    node tests/live.js phone             every scene you watch, at full speed: to the end, skipped, and left halfway
    node tests/drag.js                   dragging on Dot's calendar with a finger and a mouse
    node tests/coverage.js               checks and rewrites COVERAGE.md
    node tests/answers.js                marks every model answer against its own tick-list
    node tests/graphs.js                 works out every graph question a second way
    node tests/practice.js phone right   Topic Practice, every kind of question
    node tests/stories.js phone practice    opens every case study: whole, pictures, question in sight
    node tests/stories.js phone rounds      the same in the topic rounds (or: exam, for Past Papers)
    node tests/app-files.js             writes the list of files for offline use (before every release)
    node tests/app.js FOLDER            installing, offline, updating, moving a save (from the root, like Cloudflare)
    node tests/edges.js app             nothing under the notch or bottom bar (app, appside, appmini, appipad)
    node tests/practice-flow.js          skipping, stopping, reopening, coming back another day
    node tests/exam.js phone right       sits and marks a whole practice paper
    node tests/check-now.js phone right Check now, Practice or Real exam, and Quick go
    node tests/ink.js ipad PROFILE      a pretend Pencil, fingers and palms: writing, saving, zooming
    node tests/dark.js phone            light, dark and auto: remembered, no white flash, ink still saved as black
    DARK=out/ node -r ./tests/dark-watch.js tests/play.js phone    any other test, in the dark, listing anything bright or hard to read
    node tests/papers.js FOLDER phone    adds a folder of your own PDFs and plays them
    node tests/exam.js phone right FOLDER   sits every real paper in that folder
    node tests/help.js phone practice   both kinds of help, everywhere there is a question
    node tests/teach.js data            every "Teach me how" lesson has right sums and short lines
    node tests/again.js phone           going back, answering again, My questions
    node tests/again-rounds.js phone    the same, inside every topic round
    node tests/added.js FOLDER phone    papers the game has never seen become questions
    node tests/added-offline.js FOLDER  the same with the internet off
