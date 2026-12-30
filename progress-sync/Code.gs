/* Victor's hub: keeps the "Education progress" tab up to date and shares study progress between his devices.
   It can only touch that one tab. Paste into the Sheet: Extensions > Apps Script. */
const TAB = 'Education progress';
const COURSES = { trig: 2, biz: 3, fin: 4, clep: 5, hesi: 6, rad: 7, video: 8 }; // which row each course lives on

function tab_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(TAB);
  if (s) return s;
  s = book.insertSheet(TAB, book.getNumSheets()); // last place, so the hub's first tab stays first
  s.getRange('A1:G1').setValues([['Course', 'Lessons finished', 'Out of', 'Progress', 'Where you left off', 'Updated', 'Hub data (leave alone)']]).setFontWeight('bold');
  s.setFrozenRows(1);
  [170, 120, 70, 200, 340, 150, 160].forEach((w, i) => s.setColumnWidth(i + 1, w));
  s.getRange('G:H').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  return s;
}
const text_ = (v, n) => String(v == null ? '' : v).replace(/^[=+\-@\s]+/, '').slice(0, n);
const num_ = v => Math.max(0, Math.min(999, Math.round(Number(v)) || 0));

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const q = JSON.parse(e.postData.contents), s = tab_();
    if (q.op === 'put') {
      (q.rows || []).forEach(r => {
        const n = COURSES[r.id], data = String(r.data || '');
        if (!n || data[0] !== '{' || data.length > 49000) return;
        // if another device wrote since this one looked, leave it: the hub reads again, joins, and retries
        if ('was' in r && String(r.was) !== String(s.getRange(n, 7).getValue() || '')) return;
        s.getRange(n, 1, 1, 3).setValues([[text_(r.name, 60), num_(r.done), num_(r.of)]]);
        s.getRange(n, 4).setFormula('=SPARKLINE(B' + n + ',{"charttype","bar";"max",C' + n + ';"color1","#4aa96c"})');
        s.getRange(n, 5, 1, 3).setValues([[text_(r.left, 120), new Date(), data]]);
      });
    } else if (q.op === 'code' && /^v1\.[\w+\/=.]+$/.test(q.code || '')) {
      s.getRange('H1').setValue(q.code); // locked with Victor's PIN on his computer, so his glasses can connect by themselves
    }
    SpreadsheetApp.flush();
    const rows = Object.keys(COURSES).map(id => ({ id: id, data: String(s.getRange(COURSES[id], 7).getValue() || '') }));
    return out_({ ok: true, rows: rows });
  } catch (err) {
    return out_({ ok: false });
  } finally { lock.releaseLock(); }
}
function doGet() { return out_({ ok: true, hub: 'progress' }); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
