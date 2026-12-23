/**
 * City State: student web app for the grade 6 (Sumer) and grade 7 (Greece) units.
 *
 * This script lives inside a Google Sheet. Students open the web app and type a
 * group code. No names, emails or student accounts are read or stored.
 *
 * Sheet "Classes": one row per class. You fill this in.
 * Sheet "Groups":  one row per group. The menu makes the codes; the app fills in the work.
 *
 * @OnlyCurrentDoc
 */

var SITES = 6;
var CLASS_HEAD = ['Class', 'Unit (Sumer or Greece)', 'Show the real cities'];
var READABLE = [
  ['City name', 'card.name'],
  ['Strength 1', 'report.s1'], ['How they know', 'report.s1e'],
  ['Strength 2', 'report.s2'], ['How they know', 'report.s2e'],
  ['Problem', 'report.p'], ['How they know', 'report.pe'],
  ['Who rules', 'card.rule'], ['Why', 'card.why'],
  ['Main god (Sumer)', 'card.god'], ['Who can vote (Greece)', 'card.vote'],
  ['Law 1', 'card.l1a', 'card.l1b'], ['Law 2', 'card.l2a', 'card.l2b'], ['Law 3', 'card.l3a', 'card.l3b'],
  ['Land led to choice 1', 'card.b1a', 'card.b1b'], ['Land led to choice 2', 'card.b2a', 'card.b2b'],
  ['Message to visitors', 'card.quote'],
  ['Has extra', 'trade.have'], ['Needs', 'trade.need']
];
var GROUP_HEAD = ['Group code', 'Class', 'Unit', 'Site', 'Hide from class', 'Last saved', 'Pieces built']
  .concat(READABLE.map(function (r) { return r[0]; })).concat(['App data (do not edit)']);
var COL_HIDE = 5, COL_SAVED = 6, COL_DATA = GROUP_HEAD.length;

/* Told to students only after "Show the real cities" is checked for their class. */
var REAL = {
  sumer: [
    'Ur. It was a major port with a temple to the moon god Nanna. Its famous ziggurat was built later, around 2100 BCE.',
    'Uruk. It was one of the first true cities, some of the earliest writing was found there, and it is the home of Gilgamesh in the epic.',
    'Lagash. It fought Umma for generations over farmland and canal water. A carved stone called the Stele of the Vultures shows Lagash’s side of the story.',
    'Umma. It was Lagash’s rival in one of the earliest border conflicts we have written records of.',
    'Nippur. It was the holy city of Enlil, a chief god of Sumer. Kings from other cities wanted its approval, and it had many schools for scribes.',
    'Kish. It was so powerful that rulers of other cities called themselves King of Kish to sound important.'
  ],
  greece: [
    'Athens. Its port was Piraeus, it mined silver at Laurion and it imported much of its grain.',
    'Sparta. It sat in the Eurotas valley, went without a city wall for centuries and had two kings plus a council.',
    'Corinth. It had harbors on two gulfs and a paved track for hauling ships and cargo across the isthmus.',
    'Miletus. It was a busy port that founded many colonies. River silt has since filled its harbor, so the ruins are inland.',
    'Thasos. Its gold mines and wine made it rich, and its marble was used across the region.',
    'Knossos. It was the center of the much older Minoan society, and later a Greek city-state.'
  ]
};

/* ---------- Web page ---------- */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('City State')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ---------- Teacher menu ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('City State')
    .addItem('1. Set up this sheet', 'setUp')
    .addItem('2. Make group codes', 'makeCodes')
    .addToUi();
}

function setUp() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var c = ss.getSheetByName('Classes');
  if (!c) {
    c = ss.insertSheet('Classes');
    c.getRange(1, 1, 1, 3).setValues([CLASS_HEAD]).setFontWeight('bold');
    c.getRange(2, 1, 1, 2).setValues([['Test class', 'Sumer']]);
    c.getRange(2, 3, 30, 1).insertCheckboxes();
    c.setFrozenRows(1);
    c.autoResizeColumns(1, 3);
  }
  var g = ss.getSheetByName('Groups');
  if (!g) {
    g = ss.insertSheet('Groups');
    g.getRange(1, 1, 1, GROUP_HEAD.length).setValues([GROUP_HEAD]).setFontWeight('bold');
    g.setFrozenRows(1);
    g.setFrozenColumns(4);
    g.hideColumns(COL_DATA);
  }
}

/** Adds six codes for every class that has none yet. Existing groups are never changed. */
function makeCodes() {
  setUp();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var g = ss.getSheetByName('Groups');
    var last = g.getLastRow();
    var old = last > 1 ? g.getRange(2, 1, last - 1, 2).getValues() : [];
    var used = {}, have = {};
    old.forEach(function (r) { used[r[0]] = 1; have[String(r[1]).trim()] = 1; });
    var rows = [], skipped = [];
    classes_().forEach(function (c) {
      if (have[c.name]) return;
      if (!c.unit) { skipped.push(c.name); return; }
      have[c.name] = 1;
      for (var s = 1; s <= SITES; s++) {
        var code;
        do { code = code_(); } while (used[code]);
        used[code] = 1;
        rows.push([code, c.name, c.unit, s]);
      }
    });
    if (rows.length) {
      g.getRange(last + 1, 1, rows.length, 2).setNumberFormat('@');
      g.getRange(last + 1, 1, rows.length, 4).setValues(rows);
      g.getRange(last + 1, COL_HIDE, rows.length, 1).insertCheckboxes();
    }
    SpreadsheetApp.getUi().alert(
      (rows.length ? 'Made ' + rows.length + ' group codes. Give each group the code for its site.' : 'No new classes to add.') +
      (skipped.length ? '\n\nSkipped, because the unit must say Sumer or Greece: ' + skipped.join(', ') : ''));
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function classes_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Classes');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .filter(function (r) { return String(r[0]).trim(); })
    .map(function (r) {
      var u = String(r[1]).trim().toLowerCase();
      return { name: String(r[0]).trim(), unit: u === 'sumer' || u === 'greece' ? u : '', reveal: r[2] === true };
    });
}

/* Letters and digits that are easy to tell apart. */
function code_() {
  var a = 'ABCDFGHJKMNPQRTUVWXY346789', s = '';
  for (var i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}

/* ---------- Called by the student page ---------- */

/** Opens a group's work. */
function load(code) {
  var g = find_(code);
  return { cls: g.cls, unit: g.unit, site: g.site, code: g.code, data: g.data };
}

/**
 * Saves changed fields only, so two students in one group can work at once.
 * patch looks like {"card.name": "Idgal", "p.a1b2": [...], "p.c3d4": null}. null removes.
 */
function save(code, patch) {
  var clean = cleanPatch_(patch);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw new Error('BUSY');
  try {
    var g = find_(code);
    Object.keys(clean).forEach(function (k) {
      if (clean[k] === null) delete g.data[k]; else g.data[k] = clean[k];
    });
    var pieces = Object.keys(g.data).filter(function (k) { return k.indexOf('p.') === 0; });
    var shapes = Object.keys(g.data).filter(function (k) { return k.indexOf('s.') === 0; });
    if (pieces.length > 90 || shapes.length > 170) throw new Error('FULL');
    var json = JSON.stringify(g.data);
    if (json.length > 49000) throw new Error('FULL');
    var row = [new Date(), pieces.length].concat(READABLE.map(function (r) {
      return safe_(r.slice(1).map(function (k) { return g.data[k] || ''; }).filter(String).join(' → '));
    })).concat([json]);
    g.sheet.getRange(g.row, COL_SAVED, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    return { data: g.data };
  } finally {
    lock.releaseLock();
  }
}

/** Every city in this group's class. Site reports stay private to each group. */
function peers(code) {
  var me = find_(code);
  var cls = classes_().filter(function (c) { return c.name === me.cls; })[0];
  var cities = me.all.filter(function (r) { return String(r[1]).trim() === me.cls; }).map(function (r) {
    var site = Number(r[3]), own = site === me.site, data = {};
    if (own || r[COL_HIDE - 1] !== true) {
      var all = parse_(r[COL_DATA - 1]);
      Object.keys(all).forEach(function (k) { if (own || k.indexOf('report.') !== 0) data[k] = all[k]; });
    }
    return { site: site, data: data };
  });
  return { cities: cities, real: cls && cls.reveal ? REAL[me.unit] : null };
}

/* ---------- Helpers ---------- */

function find_(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Groups');
  var n = sh ? sh.getLastRow() - 1 : 0;
  if (!code || n < 1) throw new Error('NOCODE');
  var all = sh.getRange(2, 1, n, GROUP_HEAD.length).getValues();
  for (var i = 0; i < n; i++) {
    if (String(all[i][0]) === code) {
      return { sheet: sh, row: i + 2, all: all, code: code, cls: String(all[i][1]).trim(), unit: String(all[i][2]),
        site: Number(all[i][3]), data: parse_(all[i][COL_DATA - 1]) };
    }
  }
  throw new Error('NOCODE');
}

function parse_(s) {
  try { return JSON.parse(s) || {}; } catch (e) { return {}; }
}

/* Accept only the fields the app uses, at sensible sizes. */
function cleanPatch_(patch) {
  var out = {}, keys = Object.keys(patch || {});
  if (keys.length > 200) throw new Error('BAD');
  keys.forEach(function (k) {
    var v = patch[k];
    if (/^p\.[a-z0-9]{1,12}$/.test(k)) {
      if (v === null) { out[k] = null; return; }
      if (!Array.isArray(v) || !/^[a-z]{2,12}$/.test(v[0])) return;
      out[k] = [v[0], num_(v[1], -10, 10), num_(v[2], -10, 10), num_(v[3], 0, 23), num_(v[4], 0, 2), String(v[5] || '').slice(0, 200)];
    } else if (/^s\.[a-d]\.[a-z0-9]{1,12}$/.test(k)) {
      if (v === null) { out[k] = null; return; }
      if (!Array.isArray(v) || !/^[a-z]{2,12}$/.test(v[0])) return;
      out[k] = [v[0], num_(v[1], -30, 30), num_(v[2], -30, 30), num_(v[3], 0, 80), num_(v[4], 1, 60), num_(v[5], 1, 60),
        num_(v[6], 1, 80), num_(v[7], 0, 23), num_(v[8], 0, 7)];
    } else if (/^canal\.[0-2]$/.test(k)) {
      out[k] = v === null ? null : num_(v, -7, 7);
    } else if (/^(report|card|trade)\.[a-z0-9]{1,6}$/.test(k) || /^own\.[a-d]\.(name|kind)$/.test(k) || /^deal\.[0-2]\.(to|give|get)$/.test(k) || /^ok\.[1-6]\.[0-2]$/.test(k)) {
      v = v === null ? '' : String(v).slice(0, /^ok/.test(k) ? 620 : 300);
      out[k] = v ? v : null;
    }
  });
  return out;
}

function num_(v, lo, hi) {
  v = Number(v) || 0;
  return Math.round(Math.max(lo, Math.min(hi, v)) * 100) / 100;
}

/* Student text that starts like a formula is stored as plain text. */
function safe_(s) {
  return /^[=+\-@']/.test(s) ? "'" + s : s;
}
