/**
 * TE1 Exam → Google Sheet
 * 1) Open your Google Sheet → Extensions → Apps Script → paste this file → Save.
 * 2) Deploy → New deployment → type "Web app"
 *      Execute as: Me      Who has access: Anyone
 * 3) Copy the Web app URL and paste it into js/config.js (SHEET_URL).
 * Results are added to a tab called "Exam Results" (created automatically).
 */
const SHEET_NAME = "Exam Results";
const HEADERS = ["Submitted at", "Name", "Class / ID", "Exam code", "Score /40", "%",
  "Vocabulary /30", "Grammar /10", "Unit 1 /14", "Unit 2 /13", "Unit 3 /13",
  "Time (min)", "Unanswered", "Wrong questions", "Answers", "Attempt ID"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold"); }
    // ignore a repeated send of the same attempt
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, HEADERS.length, sh.getLastRow() - 1, 1).getValues().flat() : [];
    if (ids.indexOf(d.attemptId) === -1) {
      sh.appendRow([new Date(), d.name, d.cls, d.seed, d.score, d.pct, d.vocab, d.grammar,
        d.u1, d.u2, d.u3, d.minutes, d.unanswered, d.wrong, d.answers, d.attemptId]);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function doGet() { return ContentService.createTextOutput("TE1 exam results endpoint is running."); }
