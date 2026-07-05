# Author Works Quiz Design

## Goal

Build a simple browser quiz page for practicing which works belong to which English-language authors. The page must work by double-clicking `index.html`, so it cannot rely on `fetch("./data.json")`.

## Data

- Keep `data.json` as the source dataset.
- Generate `data.js` from `data.json`.
- `data.js` exposes the same array as `window.AUTHOR_DATA`.
- Each author item has `author_en`, `author_zh`, and `works`.
- Each work item has `title_en` and `title_zh`.

## Quiz Behavior

- Each round randomly chooses one author that has at least one work.
- The correct option is one random work by that author.
- Distractor options are random works by other authors.
- Options are shuffled before display.
- Default option count is 4, meaning 1 correct answer and 3 distractors.
- Users can adjust option count on the page.
- After an answer is selected, the page shows whether it was correct, highlights the selected and correct choices, shows the correct answer, and enables the next question.
- The page tracks total answered, correct answers, and accuracy.

## Files

- `index.html`: markup and script/style references.
- `style.css`: responsive visual design and answer states.
- `script.js`: quiz logic, rendering, scoring, and option count handling.
- `data.js`: generated data wrapper for double-click browser compatibility.

## Error Handling

- If no dataset is available, show a clear error state.
- If there are not enough distractor works for the requested option count, use the maximum possible option count for that round.

## Verification

- Confirm `data.js` is valid JavaScript generated from `data.json`.
- Confirm `index.html` references `data.js` before `script.js`.
- Run a lightweight logic check for question generation using Node.js.
- Start a local static server for browser verification even though double-click is supported.
