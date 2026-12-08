# AI Prompt Engineering Assistant

A frontend-only web app that helps non-technical users (students, freelancers, content creators) turn a plain task description into well-structured AI prompts. It generates several prompt variations using established prompt engineering techniques, scores each one with transparent rules, and highlights the best.

No backend, no database, no login and no AI model: everything runs in the browser and works offline.

> Final Year Project, Department of Computer Science, IUB (Session 2023–2027).

## Features

- **Guided input form**: task, output type, tone, context and audience, with validation and length limits
- **Three techniques**: Zero-Shot, Few-Shot (with real worked examples) and Structured templates
- **Task-type detection**: a keyword-rule engine recognises email, coding, research, business, education and writing tasks and adapts the role, guidance and examples
- **Transparent scoring**: every prompt gets a score out of 100 with a per-criterion breakdown
- **History**: save, view, delete and clear prompts, stored in the browser's LocalStorage
- **Export**: copy to clipboard, download as `.txt`, or download as a multi-page PDF
- **Accessible and responsive**: keyboard focus outlines, screen-reader labels, mobile layout

## How a prompt is scored

Five criteria, 20 points each. Every check is a plain rule, so a score can always be explained.

| Criterion | What is checked |
|---|---|
| Clarity | Sensible length, no broken placeholders, organised layout |
| Completeness | The task and every field the user filled in appear in the prompt |
| Specificity | Role, format instruction, constraints, examples or step-by-step approach |
| Relevance | The prompt really uses its technique (no examples for Zero-Shot, at least two for Few-Shot, labelled sections for Structured) |
| Wording | Capital start, no double spaces, no empty labels, no repeated words |

If two prompts tie, the one with higher Specificity wins, then the shorter one, so the result is never random.

## Tech stack

HTML, CSS and vanilla JavaScript (ES6 classes). The only third-party code is [jsPDF](https://github.com/parallax/jsPDF), stored locally in `libs/` so the app works offline.

## Project structure

```
index.html            Home page
pages/                Generate, History and Export pages
css/style.css         Shared styles
js/modules/           One class per module (UserInput, TemplateSelector,
                      PromptGenerator, PromptEvaluator, PromptHistory,
                      ExportManager)
js/pages/             Page logic: connects the classes to each page
libs/                 jsPDF (local copy)
tests/tests.html      In-browser unit tests
docs/TEST_CASES.md    Manual test cases
```

The classes match the design in the project's SDD. Classes never touch the page, and the page files decide what the user sees.

## Run it

1. Download or clone the repository.
2. Open the folder in VS Code and start **Live Server** on `index.html` (or open `index.html` directly).

No installation or build step is needed.

## Tests

- **Automated:** open `tests/tests.html`. It runs 38 checks on validation, escaping, category detection, prompt generation and scoring, using a small test runner written for this project.
- **Manual:** `docs/TEST_CASES.md` lists 30 test cases for the buttons, history, export, security and layout.

## Design decisions

- **Rule-based, not AI:** the project requirements call for rule-based evaluation, which also makes every score explainable.
- **Escape on output, not input:** user text is stored exactly as typed and made safe only when drawn on the page, so exported files are never corrupted and script injection is still prevented.
- **Local jsPDF instead of a CDN:** keeps the app working offline.
- **Plain script tags instead of ES modules:** browsers block modules when a page is opened from a local file, which would break offline use.

## Limitations and future work

- History is stored per browser and per address, because that is how LocalStorage works.
- PDF export uses jsPDF's built-in fonts, which cover Latin text only. Supporting other scripts, such as Urdu, would need an embedded font.
- The scoring measures how much guidance a prompt gives an AI. It does not test the prompt against a real model.
- Possible next steps: more task categories, user-defined templates, import and export of history.

## Author

Ujala Sattar, Department of Computer Science, IUB. Supervisor: Miss Iqra Yaqoob.