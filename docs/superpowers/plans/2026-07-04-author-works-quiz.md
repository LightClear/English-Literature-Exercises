# Author Works Quiz Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a double-click runnable static quiz page that asks users to choose a work by a randomly selected author.

**Architecture:** The page uses `data.js` to expose `window.AUTHOR_DATA`, avoiding browser restrictions on `fetch()` from `file://`. Quiz generation lives in `quiz-core.js` so behavior can be tested with Node and reused by `script.js`. `script.js` handles DOM rendering, scoring, answer states, and option count controls.

**Tech Stack:** Plain HTML, CSS, JavaScript, Node.js built-in test runner.

---

## File Structure

- `data.json`: Existing source data.
- `data.js`: Generated browser wrapper, assigns `window.AUTHOR_DATA`.
- `quiz-core.js`: Pure quiz generation helpers, compatible with browser globals and Node tests.
- `script.js`: Browser-only UI controller.
- `style.css`: Responsive visual design and answer states.
- `index.html`: Static page shell and script references.
- `tests/quiz-core.test.js`: Node tests for generation behavior.

### Task 1: Quiz Core

**Files:**
- Create: `quiz-core.js`
- Create: `tests/quiz-core.test.js`

- [ ] **Step 1: Write failing tests**

```javascript
const test = require("node:test");
const assert = require("node:assert/strict");
const { createQuestion, flattenWorks } = require("../quiz-core.js");

const sampleAuthors = [
  {
    author_en: "Author A",
    author_zh: "作家A",
    works: [
      { title_en: "A Work 1", title_zh: "A作品1" },
      { title_en: "A Work 2", title_zh: "A作品2" }
    ]
  },
  {
    author_en: "Author B",
    author_zh: "作家B",
    works: [
      { title_en: "B Work 1", title_zh: "B作品1" },
      { title_en: "B Work 2", title_zh: "B作品2" }
    ]
  },
  {
    author_en: "Author C",
    author_zh: "作家C",
    works: [
      { title_en: "C Work 1", title_zh: "C作品1" }
    ]
  }
];

test("flattenWorks preserves author and work metadata", () => {
  const works = flattenWorks(sampleAuthors);
  assert.equal(works.length, 5);
  assert.deepEqual(works[0], {
    authorIndex: 0,
    author_en: "Author A",
    author_zh: "作家A",
    title_en: "A Work 1",
    title_zh: "A作品1"
  });
});

test("createQuestion includes one correct answer and distractors from other authors", () => {
  const randomValues = [0, 0, 0.01, 0.2, 0.7, 0.4, 0.1, 0.9];
  const random = () => randomValues.shift() ?? 0.5;
  const question = createQuestion(sampleAuthors, 4, random);

  assert.equal(question.author.author_en, "Author A");
  assert.equal(question.options.length, 4);
  assert.equal(question.options.filter((option) => option.isCorrect).length, 1);
  assert.equal(question.correct.author_en, "Author A");
  assert.ok(question.options.every((option) => option.isCorrect || option.author_en !== "Author A"));
});

test("createQuestion caps option count when fewer distractors exist", () => {
  const question = createQuestion(sampleAuthors, 8, () => 0);
  assert.equal(question.options.length, 4);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/quiz-core.test.js`

Expected: FAIL because `quiz-core.js` does not exist.

- [ ] **Step 3: Write minimal implementation**

Create `quiz-core.js` with `flattenWorks`, `shuffle`, `sample`, and `createQuestion`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/quiz-core.test.js`

Expected: all tests pass.

### Task 2: Data Wrapper

**Files:**
- Create: `data.js`

- [ ] **Step 1: Generate `data.js`**

Run PowerShell to read `data.json` as UTF-8 and wrap it as `window.AUTHOR_DATA = ...;`.

- [ ] **Step 2: Validate generated wrapper**

Run: `node -e "global.window={}; require('./data.js'); console.log(window.AUTHOR_DATA.length)"`

Expected: prints `21`.

### Task 3: Static Page UI

**Files:**
- Create: `index.html`
- Create: `style.css`
- Create: `script.js`

- [ ] **Step 1: Create `index.html`**

Reference scripts in this order: `data.js`, `quiz-core.js`, `script.js`.

- [ ] **Step 2: Create `style.css`**

Implement responsive layout, option buttons, answer states, score bar, and disabled states.

- [ ] **Step 3: Create `script.js`**

Use `window.QuizCore.createQuestion(window.AUTHOR_DATA, optionCount)` to render questions, handle answers, update score, and move to the next question.

### Task 4: Verification

**Files:**
- Read: `index.html`
- Run: tests and smoke checks

- [ ] **Step 1: Run unit tests**

Run: `node --test tests/quiz-core.test.js`

Expected: all tests pass.

- [ ] **Step 2: Verify script order**

Confirm `index.html` loads `data.js` before `quiz-core.js` before `script.js`.

- [ ] **Step 3: Start local static server**

Run: `python -m http.server 8000`

Expected: page is available at `http://localhost:8000`.

- [ ] **Step 4: Browser smoke check**

Open the page, confirm author prompt appears, option buttons render, answer feedback appears, and next question works.

## Notes

The project is not a git repository, so commit steps are skipped.
