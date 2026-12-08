# Technical English 1 — Exam (Units 1–3)

An online multiple-choice exam for *Technical English 1* (2nd edition), Units 1–3.
It reuses the questions and pictures from the TE1 Study Hub.

- **40 questions:** 30 vocabulary (10 per unit: 7 picture + 3 text) and 10 grammar (Unit 1: 4, Unit 2: 3, Unit 3: 3).
- Every attempt draws new questions from a bank of 117 picture words, 75 vocabulary questions and 80 grammar questions (14 rules).
- One question per screen, a question map, 🚩 flags, a timer, and answers saved on the device if the page is refreshed.
- The result screen shows the score by unit and part, and a review of every answer with the correct one (grammar answers include a short Arabic explanation). Students can print it or save it as PDF.

## Links for the class

| Link | What it does |
|---|---|
| `…/` | Random exam, 45 minutes |
| `…/?seed=E101A` | The **same** exam for everyone who opens this link (change `E101A` to make a new version) |
| `…/?time=30` | 30-minute timer (`?time=0` = no timer) |
| `…/?seed=E101A&time=40` | Both |

The **exam code** on the result screen is the seed, so you can check which version a student took.

> Results stay on the student's device; nothing is sent anywhere. Ask students to screenshot or print the result page.

## Files

- `index.html` — the page
- `js/exam.js` — exam logic (question counts and timer at the top)
- `js/data.js` — question bank: `PICQ` (picture words), `TEXTQ` (vocabulary questions), `GRAMMAR` (rules and questions)
- `img/` — pictures from the Student's Book and the Mini-Dictionary

## Publish with GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save. The exam will be at
`https://mohmetwally.github.io/TE-ESA/`.

## Send results to the "CE L4.Results" Google Sheet

Students type their **name, ET ID and group (A–M)** before they start. On submit, the result is written to the
**Web Exams** tab of the sheet, in the same columns as *Form responses 1*
(Timestamp, Name, ET ID, Group, Score `x / 40`, Percentage, Test = `ESA Units 1-3`), plus details:
vocabulary, grammar, each unit, minutes, unanswered, wrong question numbers, all answers and an attempt ID.
The **Group A–M** tabs read from both *Form responses 1* and *Web Exams*, so each result also appears in the student's group.

One-time setup:
1. In the sheet: **Extensions → Apps Script**, paste `apps-script/Code.gs`, and save.
2. **Deploy → New deployment → Web app** — *Execute as:* **Me**, *Who has access:* **Anyone** → Deploy, and allow access.
3. Copy the **Web app URL** into `js/config.js` (`SHEET_URL`). `TEST_NAME` sets the text in the *Test* column.

The same attempt is never added twice. If the student is offline, the result page shows a **Resend** button.
