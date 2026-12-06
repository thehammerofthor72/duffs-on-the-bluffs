/**
 * Duffs on the Bluffs — Banquet Potluck Signup Backend (Google Apps Script)
 *
 * Setup (in your 2027 Duffs Google Sheet):
 *   1. Open Extensions -> Apps Script.
 *   2. Paste this file into Code.gs and save.
 *   3. Click Deploy -> New deployment -> Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   4. Copy the Web App URL (ends in /exec) and paste it into
 *      POTLUCK_API_URL in site/attendees.js.
 *
 * Security & Privacy:
 *   - Reads ONLY Name (Col F), Attending (Col C), and Lodging (Col D) from "Form Responses 1".
 *   - Never exposes emails, phone numbers, or other private fields.
 *   - Only allows confirmed overnight attendees to save or update a dish.
 */

const RESPONSES_SHEET = 'Form Responses 1';
const POTLUCK_SHEET = 'Potluck';
const ALLOWED_CATEGORIES = [
  'Main Dish',
  'Side Dish',
  'Appetizer / Snack',
  'Drinks / Libations',
  'Dessert',
  'Plates & Supplies'
];

function normalizeKey(str) {
  return String(str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function getOvernightAttendees(ss) {
  const sheet = ss.getSheetByName(RESPONSES_SHEET);
  if (!sheet) return [];

  const values = sheet.getDataRange().getValues();
  const byKey = new Map();

  // Columns: A(0)=Timestamp, B(1)=Email, C(2)=Attending, D(3)=Lodging, E(4)=Exhibition, F(5)=Name
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const name = String(row[5] || '').trim();
    const attending = String(row[2] || '').trim().toUpperCase();
    const lodging = String(row[3] || '').trim().toUpperCase();
    if (!name) continue;

    const key = normalizeKey(name);
    // Keep latest response per attendee
    if (attending.startsWith('YES') && lodging.startsWith('YES')) {
      byKey.set(key, name);
    } else {
      byKey.delete(key);
    }
  }

  return Array.from(byKey.values());
}

function getOrCreatePotluckSheet(ss) {
  let sheet = ss.getSheetByName(POTLUCK_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(POTLUCK_SHEET);
    sheet.appendRow(['Name', 'Category', 'Dish', 'Notes', 'Updated']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function buildPayload(ss) {
  const overnightNames = getOvernightAttendees(ss);
  const potluckSheet = getOrCreatePotluckSheet(ss);
  const rows = potluckSheet.getDataRange().getValues();

  const claimsByKey = new Map();
  for (let i = 1; i < rows.length; i++) {
    const name = String(rows[i][0] || '').trim();
    if (!name) continue;
    claimsByKey.set(normalizeKey(name), {
      category: String(rows[i][1] || '').trim(),
      dish: String(rows[i][2] || '').trim(),
      notes: String(rows[i][3] || '').trim(),
      updated: rows[i][4] ? String(rows[i][4]) : ''
    });
  }

  const attendees = overnightNames.map((name) => {
    const claim = claimsByKey.get(normalizeKey(name)) || {};
    return {
      name: name,
      category: claim.category || '',
      dish: claim.dish || '',
      notes: claim.notes || '',
      updated: claim.updated || ''
    };
  });

  return { ok: true, attendees: attendees };
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return jsonResponse(buildPayload(ss));
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);

    const requestedName = String(body.name || '').trim();
    const overnight = getOvernightAttendees(ss);
    const canonicalName = overnight.find((n) => normalizeKey(n) === normalizeKey(requestedName));

    if (!canonicalName) {
      return jsonResponse({ ok: false, error: 'Name is not on the overnight lodging list.' });
    }

    const action = String(body.action || 'save').toLowerCase();
    let category = String(body.category || '').trim();
    let dish = String(body.dish || '').trim().slice(0, 140);
    let notes = String(body.notes || '').trim().slice(0, 180);

    if (action === 'clear') {
      category = '';
      dish = '';
      notes = '';
    } else {
      if (!dish) {
        return jsonResponse({ ok: false, error: 'Please enter what you are bringing.' });
      }
      if (ALLOWED_CATEGORIES.indexOf(category) === -1) {
        category = 'Side Dish';
      }
    }

    const potluckSheet = getOrCreatePotluckSheet(ss);
    const rows = potluckSheet.getDataRange().getValues();
    let targetRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (normalizeKey(rows[i][0]) === normalizeKey(canonicalName)) {
        targetRow = i + 1;
        break;
      }
    }

    const now = new Date().toISOString();
    const rowData = [canonicalName, category, dish, notes, dish ? now : ''];

    if (targetRow > 0) {
      potluckSheet.getRange(targetRow, 1, 1, 5).setValues([rowData]);
    } else {
      potluckSheet.appendRow(rowData);
    }

    return jsonResponse(buildPayload(ss));
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}
