const POSTS_TAB = 'App_Posts';
const POST_COLUMNS = ['PostID', 'Title', 'PublishDate', 'Platform', 'Status'];
const STATUSES = ['Draft', 'Planned', 'Published', 'Archived'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Content Planner').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function listPosts() {
  const sheet = postsSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, POST_COLUMNS.length).getDisplayValues()
    .filter(([id, , , , status]) => id && status !== 'Archived')
    .reverse();
}

function addPost(input) {
  const title = validatedText_(input?.title, 200);
  const platform = validatedText_(input?.platform, 80);
  const date = String(input?.date ?? '');
  const status = input?.status;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !STATUSES.slice(0, 3).includes(status)) {
    throw new Error('กรุณาระบุวันที่และสถานะที่ถูกต้อง');
  }
  const parsed = Utilities.parseDate(date, 'Asia/Bangkok', 'yyyy-MM-dd');
  if (Utilities.formatDate(parsed, 'Asia/Bangkok', 'yyyy-MM-dd') !== date) {
    throw new Error('วันที่เผยแพร่ไม่ถูกต้อง');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = postsSheet_();
    sheet.appendRow([Utilities.getUuid(), title, parsed, platform, status]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function validatedText_(value, maxLength) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > maxLength || /^[=+\-@]/.test(text)) {
    throw new Error('กรุณาตรวจหัวข้อหรือชื่อแพลตฟอร์ม');
  }
  return text;
}

function postsSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('CONTENT_PLANNER_SPREADSHEET_ID');
  if (!id) throw new Error('กรุณาตั้งค่า CONTENT_PLANNER_SPREADSHEET_ID');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(POSTS_TAB);
  if (!sheet || sheet.getRange(1, 1, 1, POST_COLUMNS.length).getValues()[0]
    .some((value, i) => value !== POST_COLUMNS[i])) {
    throw new Error('กรุณาตรวจชื่อแท็บและหัวคอลัมน์ App_Posts');
  }
  return sheet;
}
