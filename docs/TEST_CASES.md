# Manual Test Cases: AI Prompt Engineering Assistant

**Tester:** Ujala Sattar
**Date:** ____________
**Browser:** ____________
**How it was opened:** VS Code Live Server

Mark each result: ✅ pass, ❌ fail.

## FR-1: User Input

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-01 | Leave Task empty, click Validate & Continue | "Task description is required." | ☐ |
| TC-02 | Task: `hi` | "too short" message | ☐ |
| TC-03 | Task: `!!!!!!!!!!!!` | "must contain real words" message | ☐ |
| TC-04 | Paste 600 characters into Task | Box stops at 500 characters | ☐ |
| TC-05 | Task, plus Output Type `Email`, Tone `Friendly`, Audience `College students`, any technique | All three values appear in the prompt, Completeness is 20/20 | ☐ |

## FR-2: Template Selection

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-06 | Valid task, no technique selected | "Please select a prompt engineering technique." | ☐ |
| TC-07 | Valid task, try Zero-Shot, Few-Shot, Structured one by one | Each one produces two variations | ☐ |

## FR-3: Prompt Generation

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-08 | Zero-Shot | Two variations, neither contains "Example 1" | ☐ |
| TC-09 | Few-Shot | Both variations contain Example 1 and Example 2 | ☐ |
| TC-10 | Structured | Sections Role, Task, Output format, Constraints (Variation 1) and ROLE, GOAL, FORMAT, APPROACH (Variation 2) | ☐ |
| TC-11 | Task `write a python function to reverse a string`, Zero-Shot | Variation 2 says "respond as a senior software engineer" | ☐ |
| TC-12 | Task `explain how the immune system works`, Zero-Shot | Variation 2 says "respond as a careful research analyst" | ☐ |

## FR-4: Prompt Quality Checker

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-13 | Generate any prompt | Each card shows five score pills that add up to its total | ☐ |
| TC-14 | Generate any prompt | Exactly one card has the "Best" badge and gold border, and it has the highest score | ☐ |
| TC-15 | Few-Shot | Relevance is 20/20 on both variations | ☐ |

## FR-5: Prompt History

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-16 | Generate, click Save | "Saved to history!" | ☐ |
| TC-17 | Click Save again on the same result | "already saved" message | ☐ |
| TC-18 | Open History | Card with technique, score, ID, date, newest first | ☐ |
| TC-19 | Click Delete on one card | Only that card disappears | ☐ |
| TC-20 | Click Clear All History, confirm | List empties, "No saved prompts yet." appears | ☐ |
| TC-21 | Save a prompt, close the tab, reopen the same address | History is still there | ☐ |

## FR-6: Export

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-22 | Open Export, click Copy, .txt, PDF without selecting a prompt | Red "Please select a saved prompt first." each time | ☐ |
| TC-23 | Select a prompt, click Copy, paste into Notepad | "Copied to clipboard!" and full text pasted | ☐ |
| TC-24 | Save a prompt for task `explain why a < b and b > c in maths`, download .txt | File contains `<` and `>`, not `&lt;` | ☐ |
| TC-25 | Download PDF of a Few-Shot prompt | PDF opens with title, details line and prompt, continuing on page 2 if long | ☐ |

## Security, usability and other requirements

| ID | Steps | Expected result | Result |
|---|---|---|---|
| TC-26 | Task: `<img src=x onerror=alert(1)> hello world test` | No popup appears, text shows as plain text | ☐ |
| TC-27 | Make the browser window about 400px wide, visit all four pages | No sideways scrolling, layout stacks | ☐ |
| TC-28 | On Generate, press Tab repeatedly | Every element shows a blue outline when focused | ☐ |
| TC-29 | Current page link in the navbar | Highlighted yellow on each of the four pages | ☐ |
| TC-30 | Turn off internet, reload Generate, generate a prompt | Everything still works (offline requirement, SRS 3.5.3) | ☐ |

## Automated tests

Open `tests/tests.html` with Live Server. Result: ____ of ____ tests passed.