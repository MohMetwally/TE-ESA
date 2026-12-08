/**
 * TE1 Exam → "CE L4.Results" Google Sheet
 * Writes each submitted exam to the "Web Exams" tab. The Group A–M tabs already read
 * from "Form responses 1" AND "Web Exams", so results appear in the student's group too.
 *
 * Setup (once):
 * 1) Go to script.google.com → New project (or, in the sheet: Extensions → Apps Script) → paste this file → Save.
 * 2) Deploy → New deployment → type "Web app"
 *      Execute as: Me      Who has access: Anyone
 * 3) Copy the Web app URL and paste it into js/config.js (SHEET_URL).
 */
const SPREADSHEET_ID = "1-IL7NDmFXRPROMzZwpLWEB9WDjJMIBNEilo4YsBcYAo"; // CE L4.Results
const SHEET_NAME = "Web Exams";
const HEADERS = ["Timestamp", "Name", "ET ID", "Group", "Score", "Percentage", "Test",
  "Vocabulary /30", "Grammar /10", "Unit 1", "Unit 2", "Unit 3", "Time (min)",
  "Unanswered", "Wrong questions", "Answers", "Attempt ID"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEADERS); sh.setFrozenRows(1); }
    const last = sh.getLastRow();
    const ids = last > 1 ? sh.getRange(2, HEADERS.length, last - 1, 1).getValues().flat() : [];
    if (ids.indexOf(d.attemptId) === -1) {                       // same attempt is never added twice
      const etid = /^\d+$/.test(String(d.etid)) ? Number(d.etid) : String(d.etid);
      sh.appendRow([new Date(), String(d.name).trim(), etid, String(d.group).toUpperCase(), d.score, d.pct, d.test,
        d.vocab, d.grammar, d.u1, d.u2, d.u3, d.minutes, d.unanswered, d.wrong, d.answers, d.attemptId]);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function doGet() { return ContentService.createTextOutput("TE1 exam results endpoint is running."); }
