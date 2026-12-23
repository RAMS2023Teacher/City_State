/**
 * City State: student web app for the grade 6 (West Africa, Central and
 * South America) and grade 7 (Greece) units.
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
var CLASS_HEAD = ['Class', 'Unit (West Africa, Americas or Greece)', 'Show the real cities'];
var READABLE = [
  ['City name', 'card.name'],
  ['Strength 1', 'report.s1'], ['How they know', 'report.s1e'],
  ['Strength 2', 'report.s2'], ['How they know', 'report.s2e'],
  ['Problem', 'report.p'], ['How they know', 'report.pe'],
  ['Who rules', 'card.rule'], ['Why', 'card.why'],
  ['Who lives and visits (West Africa)', 'card.people'], ['Who can vote (Greece)', 'card.vote'],
  ['Law 1', 'card.l1a', 'card.l1b'], ['Law 2', 'card.l2a', 'card.l2b'], ['Law 3', 'card.l3a', 'card.l3b'],
  ['Land led to choice 1', 'card.b1a', 'card.b1b'], ['Land led to choice 2', 'card.b2a', 'card.b2b'],
  ['What people cared about (Americas)', 'card.values'], ['What it gives the world today (Americas)', 'card.modern'], ['How do we know (Americas)', 'card.know'],
  ['Message to visitors', 'card.quote'],
  ['Has extra', 'trade.have'], ['Needs', 'trade.need']
];
var GROUP_HEAD = ['Group code', 'Class', 'Unit', 'Site', 'Hide from class', 'Last saved', 'Pieces built']
  .concat(READABLE.map(function (r) { return r[0]; })).concat(['App data (do not edit)']);
var COL_HIDE = 5, COL_SAVED = 6, COL_DATA = GROUP_HEAD.length;

/* The Americas unit names its cities from day 1, so it has nothing to reveal.
   Told to students only after "Show the real cities" is checked for their class. */
var REAL = {
  westafrica: [
    'Koumbi Saleh, in Mauritania today. Many historians think the ruins at Koumbi Saleh were a capital of ancient Ghana, though some are not sure. Archaeologists there found stone houses and a large mosque. Around 1068 a scholar named al-Bakri, who lived in Spain, described Ghana’s capital by gathering reports from travelers. He wrote that it was really two towns, about six miles apart. One was mostly Muslim, with twelve mosques. The king lived in the other. Al-Bakri also explained how the king grew rich. He charged one gold coin for each donkey-load of salt that came in and two for each load that went out. Archaeologists have never found the king’s town, so part of the story is still missing.',
    'Awdaghust, in Mauritania today. Awdaghust was a town at the southern end of a long caravan route across the Sahara. The writer al-Bakri described it as a large, busy town built on sandy ground. It had a main mosque and many smaller ones. Sweet water came from wells, and people grew date palms, figs, cucumbers and wheat, watering the wheat by bucket. Buyers paid in gold. The town’s wealth had a cruel side: al-Bakri wrote that some households held many enslaved people. Awdaghust later became part of ancient Ghana, and an army from the desert captured it in 1054. Archaeologists working at a site called Tegdaoust, thought to be this town, found mudbrick buildings under later stone ones.',
    'Djenné-Djenno, in Mali today. Djenné-Djenno is one of the oldest known cities in Africa south of the Sahara. People lived there from about 250 BCE. The river flooded every year and left rich mud, so farmers could grow rice and other grains. At its largest, the city may have held 20,000 people. Homes were built of mud, many of them round, and around 800 CE people built a mudbrick wall around the city. The area had no stone, iron ore or copper, so people traded food and pottery for them. Archaeologists have not found a palace or a statue of a king. That raises a good question: can a city run well without one powerful ruler?',
    'Timbuktu, in Mali today. Timbuktu sits near the place where the Niger River bends closest to the Sahara. That made it a natural spot to move goods between camels and boats. No one is certain when it began. Archaeologists studied an older town about 9 kilometers away. People lived there from around the 400s BCE until about 1000 CE. An old history written in the 1600s says desert herders started Timbuktu itself as a seasonal camp around 1100 CE. The camp grew into a permanent town. Hundreds of years later, Timbuktu became famous for its scholars, mosques and handwritten books. When you see different dates for Timbuktu, ask what each source is counting: the first people nearby, or the town itself.',
    'Gao, in Mali today. Gao grew up beside the Niger River, on the route between the Sahara and the grasslands to the south. Like the capital of Ghana, it had two parts. One, now called Gao Ancien, was where the king lived. The other, Gao Saney, was a mostly Muslim town about five miles east. Archaeologists there found beads made of glass, clay and stone, along with shiny glazed pottery from far away. They also found pots used for melting glass. Bead makers in Gao recycled broken imported glass into new beads. Small finds like these show that people in Gao were not only buying goods from other places. They were making things too.',
    'Tadmekka, in Mali today. Tadmekka stood in a dry valley between two rows of rocky hills. Too little rain falls there to grow crops, so food had to come from somewhere else. Why build a town in such a hard place? It was on the road between the Niger River and North Africa. Al-Bakri wrote that its name means “like Mecca,” because its hills and valleys reminded people of that city. Archaeologists made an exciting find here: clay molds used to melt gold and shape it into small blank coins in the 800s and 900s CE. They say it is the first solid proof of coin making in West Africa before European colonies. The blanks could be carried north and stamped there.'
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
    c.getRange(2, 1, 1, 2).setValues([['Test class', 'West Africa']]);
    c.getRange(2, 3, 30, 1).insertCheckboxes();
    c.setFrozenRows(1);
    c.autoResizeColumns(1, 3);
  }
  var g = ss.getSheetByName('Groups');
  if (!g) {
    g = ss.insertSheet('Groups');
  }
  /* A new sheet has 26 columns, which is not enough */
  if (g.getMaxColumns() < GROUP_HEAD.length) g.insertColumnsAfter(g.getMaxColumns(), GROUP_HEAD.length - g.getMaxColumns());
  if (g.getLastRow() < 2) {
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
      (skipped.length ? '\n\nSkipped, because the unit must say West Africa, Americas or Greece: ' + skipped.join(', ') : ''));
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
      var t = String(r[1]).toLowerCase(), u = /africa/.test(t) ? 'westafrica' : /america/.test(t) ? 'americas' : /gree/.test(t) ? 'greece' : '';
      return { name: String(r[0]).trim(), unit: u, reveal: r[2] === true };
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
  return { cities: cities, real: cls && cls.reveal && REAL[me.unit] || null };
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
