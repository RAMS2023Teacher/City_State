/**
 * City State: student web app for the grade 6 (West Africa, Central and
 * South America) and grade 7 (Greece) units.
 *
 * Everyone signs in with a school Google account. The teacher who deploys the app
 * is the admin and adds the other teachers. Teachers see only their own classes.
 *
 * All data is in one Google Sheet in the admin's Drive, made on the first visit.
 * It holds school emails, first names with a last initial, and group work.
 *
 * The page may call only doGet and api. Every other name ends in _ so it cannot.
 */

var SITES = 6;
var UNIT_NAMES = { westafrica: 'West Africa', americas: 'Americas', greece: 'Greece' };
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
var TABS = {
  Teachers: ['Email', 'Name', 'Added'],
  Classes: ['Class ID', 'Class', 'Unit', 'Teacher', 'Show the real cities', 'Added', 'Removed'],
  Students: ['Email', 'Name', 'Class ID', 'Site', 'Added'],
  Screens: ['Class ID', 'Class screen (do not edit)'],
  Ratings: ['Rating ID', 'Class ID', 'Step', 'Answer', 'What to change', 'Day'],
  Groups: ['Group ID', 'Class', 'Unit', 'Site', 'Hide from class', 'Last saved', 'Pieces built']
    .concat(READABLE.map(function (r) { return r[0]; })).concat(['App data (do not edit)'])
};
var COL_HIDE = 5, COL_SAVED = 6, COL_DATA = TABS.Groups.length;
var SCHEMA = '3';
var BACKUP_EVERY_DAYS = 1, BACKUPS_LISTED = 8;
var BUSY = 'BUSY: City State is very busy right now. Your work is safe.';

/* The Americas unit names its cities from day 1, so it has nothing to reveal.
   Told to students only after "Show the real cities" is checked for their class. */
var AMERICAS = ['Teotihuacan', 'Monte Albán', 'Tikal', 'Chavín de Huántar', 'Huacas de Moche', 'Cahuachi'];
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

/** The only door in. Who is asking comes from Google sign-in, never from the page. */
function api(method, argsJson) {
  book_ = null;
  try {
    if (!Object.prototype.hasOwnProperty.call(METHODS, method)) throw new Error('That is not something the app can do.');
    var who = who_(), m = METHODS[method];
    if (m.who === 'teacher' && !who.teacher) throw new Error('Only teachers can do that.');
    if (m.who === 'admin' && !who.owner) throw new Error('Only the admin can do that.');
    var args = argsJson ? JSON.parse(argsJson) : {};
    var out = m.write ? locked_(function () { return m.run(who, args); }) : m.run(who, args);
    if (m.write && m.who) newStamp_();
    return JSON.stringify({ ok: true, data: m.after ? m.after(who, args) : out });
  } catch (e) {
    var msg = String(e && e.message || e);
    /* Google's own passing errors mean "try again", never "the work is gone" */
    if (!/^[A-Z]{4,}/.test(msg) && /service (spreadsheets|error|unavailable|invoked)|timed? ?out|try again|too many|simultaneous|internal error|server error/i.test(msg)) msg = BUSY;
    if (msg.indexOf('BUSY') !== 0) console.error(method + ': ' + msg);
    return JSON.stringify({ ok: false, error: msg });
  }
}

/* who: who may call it (blank means anyone signed in). write: takes turns with other writes.
   after: what to answer with once a write has finished. */
var METHODS = {
  boot: { run: boot_ },
  load: { run: load_ },
  peers: { run: peers_ },
  save: { write: true, run: save_ },
  rate: { write: true, run: rate_ },
  classGet: { who: 'teacher', run: classGet_ },
  addClass: { who: 'teacher', write: true, run: addClass_, after: classGet_ },
  addStudents: { who: 'teacher', write: true, run: addStudents_, after: classGet_ },
  dropStudents: { who: 'teacher', write: true, run: dropStudents_, after: classGet_ },
  place: { who: 'teacher', write: true, run: place_, after: classGet_ },
  setClass: { who: 'teacher', write: true, run: setClass_, after: boot_ },
  screen: { who: 'teacher', run: screen_ },
  setBoard: { who: 'teacher', write: true, run: setBoard_, after: screen_ },
  ratings: { who: 'teacher', run: ratings_ },
  review: { who: 'teacher', write: true, run: review_, after: classGet_ },
  prints: { who: 'teacher', run: prints_ },
  setPrint: { who: 'teacher', write: true, run: setPrint_, after: prints_ },
  helped: { who: 'teacher', write: true, run: helped_, after: screen_ },
  setHide: { who: 'teacher', write: true, run: setHide_, after: classGet_ },
  addTeacher: { who: 'admin', write: true, run: addTeacher_, after: boot_ },
  dropTeacher: { who: 'admin', write: true, run: dropTeacher_, after: boot_ },
  courses: { who: 'admin', run: courses_ },
  courseRows: { who: 'admin', run: courseRows_ },
  data: { who: 'admin', run: data_ },
  backup: { who: 'admin', run: function (who) { backup_(true); return data_(who); } },
  backupTick: { who: 'teacher', run: function () { return { made: backup_(false) }; } }
};

function who_() {
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email) throw new Error('SIGNIN');
  /* The app runs as the teacher who deployed it. That teacher is the admin. */
  var owner = email === String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if (!owner && !PropertiesService.getScriptProperties().getProperty('DB_ID')) throw new Error('NOTREADY');
  return { email: email, owner: owner, teacher: owner || teachers_().some(function (t) { return t.email === email; }) };
}

function locked_(run) {
  bookOpen_(); /* open the Sheet first, so "busy" stops here and changes nothing */
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error(BUSY);
  try { return run(); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

/* ---------- The data Sheet ---------- */

var book_ = null;

/**
 * Opens the data Sheet. A new one is made only if no id was ever saved. After that, a Sheet
 * that will not open means "busy, try again" and never "start an empty one".
 */
function bookOpen_() {
  if (book_) return book_;
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('DB_ID');
  if (id && props.getProperty('SCHEMA') === SCHEMA) return (book_ = open_(id));
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error(BUSY);
  try {
    id = props.getProperty('DB_ID');
    var ss = id ? open_(id) : SpreadsheetApp.create('City State data');
    if (!id) {
      props.setProperty('DB_ID', ss.getId());
      props.setProperty('DB_HISTORY', JSON.stringify([ss.getId()]));
    }
    Object.keys(TABS).forEach(function (name) { if (!ss.getSheetByName(name)) makeTab_(ss, name); });
    SpreadsheetApp.flush();
    props.setProperty('SCHEMA', SCHEMA);
    return (book_ = ss);
  } finally { lock.releaseLock(); }
}

function open_(id) {
  for (var i = 0; i < 4; i++) {
    try { var ss = SpreadsheetApp.openById(id); if (ss) return ss; } catch (e) { console.warn('Could not open the Sheet yet: ' + (e && e.message)); }
    Utilities.sleep(300 * (i + 1));
  }
  throw new Error(BUSY);
}

function makeTab_(ss, name) {
  var sh = ss.insertSheet(name), head = TABS[name], wide = sh.getMaxColumns();
  /* A new sheet has 26 columns, which is not enough for Groups */
  if (wide < head.length) sh.insertColumnsAfter(wide, head.length - wide);
  /* Plain text, so a class named 6-1 does not turn into a date */
  sh.getRange(1, 1, sh.getMaxRows(), name === 'Groups' ? 4 : head.length).setNumberFormat('@');
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  sh.setFrozenRows(1);
  if (name === 'Groups') { sh.setFrozenColumns(4); sh.hideColumns(COL_DATA); }
}

/** A tab, after checking that nobody has moved its columns by hand. */
function tab_(name) {
  var sh = bookOpen_().getSheetByName(name), head = TABS[name];
  if (!sh) throw new Error('SHEET: The ' + name + ' tab is missing from the data Sheet. Use File > Version history in the Sheet to bring it back.');
  if (sh.getRange(1, 1, 1, head.length).getValues()[0].join('|') !== head.join('|')) throw new Error('SHEET: The columns of the ' + name + ' tab were changed. Use File > Version history in the Sheet to put them back.');
  return sh;
}

function rows_(sh, width) {
  var n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, width).getValues();
}

/** Adds rows under the last one, and makes room first if the Sheet is full. */
function append_(name, rows) {
  if (!rows.length) return;
  var sh = tab_(name), last = sh.getLastRow(), need = last + rows.length - sh.getMaxRows();
  if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), need + 200);
  sh.getRange(last + 1, 1, rows.length, name === 'Groups' ? 4 : rows[0].length).setNumberFormat('@');
  sh.getRange(last + 1, 1, rows.length, rows[0].length).setValues(rows);
}

/** Row numbers whose first column is exactly this key, without reading the whole tab. */
function find_(sh, key) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 1).createTextFinder(key).matchEntireCell(true).findAll().map(function (c) { return c.getRow(); });
}

/* Lists that every click needs are kept for a few minutes. Any teacher change starts a new set. */
function kept_(key, make) {
  var cache = CacheService.getScriptCache(), stamp = cache.get('stamp') || newStamp_(), full = stamp + ':' + key, hit = cache.get(full);
  if (hit) return JSON.parse(hit);
  var v = make(), s = JSON.stringify(v);
  if (s.length < 95000) cache.put(full, s, 300);
  return v;
}
function newStamp_() {
  var s = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  CacheService.getScriptCache().put('stamp', s, 21600);
  return s;
}

function teachers_() {
  return kept_('teachers', function () {
    return rows_(tab_('Teachers'), 2).filter(function (r) { return r[0]; }).map(function (r) { return { email: String(r[0]).toLowerCase().trim(), name: String(r[1]) }; });
  });
}

function classes_() {
  return kept_('classes', readClasses_);
}
function readClasses_() {
  return rows_(tab_('Classes'), TABS.Classes.length).filter(function (r) { return r[0]; }).map(function (r) {
    return { id: String(r[0]), name: String(r[1]), unit: String(r[2]), teacher: String(r[3]).toLowerCase(), reveal: r[4] === 'yes', removed: String(r[6]) };
  });
}

/** The classes a student is in: [{cls, site, name}]. A student can be in more than one. */
function memberOf_(email) {
  return kept_('member:' + email, function () {
    var sh = tab_('Students');
    return find_(sh, email).map(function (row) {
      var r = sh.getRange(row, 1, 1, 4).getValues()[0];
      return { cls: String(r[2]), site: Number(r[3]) || 0, name: String(r[1]) };
    });
  });
}

/** A class this teacher may change. The admin may change any. */
function mine_(who, id) {
  var c = classes_().filter(function (c) { return c.id === id; })[0];
  if (!c || !(who.owner || who.teacher && c.teacher === who.email)) throw new Error('That class was not found on your list.');
  return c;
}

/* ---------- Opening the app ---------- */

function boot_(who, args) {
  if (who.teacher) {
    var count = {}, all = classes_().filter(function (c) { return who.owner || c.teacher === who.email; });
    rows_(tab_('Students'), 4).forEach(function (r) { var c = count[r[2]] = count[r[2]] || { all: 0, placed: 0 }; c.all++; if (Number(r[3])) c.placed++; });
    var out = { role: 'teacher', email: who.email, owner: who.owner, classes: all.map(function (c) {
      var n = count[c.id] || { all: 0, placed: 0 };
      return { id: c.id, name: c.name, unit: c.unit, teacher: c.teacher, reveal: c.reveal, removed: c.removed, students: n.all, placed: n.placed };
    }) };
    if (who.owner) out.teachers = teachers_();
    try { out.link = ScriptApp.getService().getUrl(); } catch (e) { out.link = ''; }
    return out;
  }
  var on = classes_(), list = memberOf_(who.email).map(function (m) {
    var c = on.filter(function (c) { return c.id === m.cls && !c.removed; })[0];
    return c && { id: c.id, name: c.name, unit: c.unit, site: m.site };
  }).filter(Boolean);
  if (!list.length) return { role: 'none', email: who.email };
  var pick = list.filter(function (c) { return c.id === args.cls; })[0] || list.filter(function (c) { return c.site; }).pop() || list[list.length - 1];
  if (!pick.site) return { role: 'waiting', cls: pick.name, id: pick.id, classes: list };
  var g = load_(who, { cls: pick.id });
  g.role = 'student';
  g.day = board_(pick.id).day || 0;
  g.rated = rated_(who, pick.id);
  g.classes = list;
  return g;
}

/* Which group is this about? Students get their own group only. Teachers name one, to look at. */
function group_(who, args) {
  if (who.teacher) {
    var c = mine_(who, args.cls), site = Number(args.site);
    if (!(site >= 1 && site <= SITES)) throw new Error('Pick a group.');
    return { cls: c, site: site };
  }
  var m = memberOf_(who.email).filter(function (m) { return m.cls === args.cls; })[0];
  var cls = m && classes_().filter(function (c) { return c.id === m.cls && !c.removed; })[0];
  /* The page says which group it has open. If the teacher has moved the student, stop before mixing two groups' work. */
  if (!cls || !m.site || args.site && Number(args.site) !== m.site) throw new Error('MOVED');
  return { cls: cls, site: m.site };
}

function load_(who, args) {
  var g = group_(who, args);
  return { id: g.cls.id, cls: g.cls.name, unit: g.cls.unit, site: g.site, data: seen_(who, groupRow_(g).data), mates: mates_(g.cls.id)[g.site] || [] };
}

/* Students see their feedback but never a score */
function seen_(who, data) {
  if (who.teacher) return data;
  var out = {};
  Object.keys(data).forEach(function (k) { if (k.indexOf('score.') !== 0) out[k] = data[k]; });
  return out;
}

/* First names with a last initial, by group. A student is only ever sent their own group's. */
function mates_(id) {
  return kept_('mates:' + id, function () {
    var out = {};
    rows_(tab_('Students'), 4).forEach(function (r) { if (r[2] === id && Number(r[3])) (out[r[3]] = out[r[3]] || []).push(String(r[1])); });
    return out;
  });
}

function groupRow_(g) {
  var sh = tab_('Groups'), row = find_(sh, g.cls.id + '-' + g.site)[0];
  if (!row) throw new Error('SHEET: This group’s row is missing from the Groups tab. Use File > Version history in the Sheet to bring it back.');
  return { sheet: sh, row: row, data: parse_(sh.getRange(row, COL_DATA).getValue()) };
}

/* Work that cannot be read is an error. Treating it as empty would erase it on the next save. */
function parse_(s) {
  if (s === '' || s === null || s === undefined) return {};
  try { var o = JSON.parse(s); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) { }
  throw new Error('DAMAGED: This group’s saved work cannot be read. Nothing was changed. Ask your teacher to open the Groups tab and use version history.');
}

/**
 * Saves changed fields only, so two students in one group can work at once.
 * patch looks like {"card.name": "Idgal", "p.a1b2": [...], "p.c3d4": null}. null removes.
 */
function save_(who, args) {
  if (who.teacher) throw new Error('Teachers can look at a group’s work but not change it.');
  if (!args.site) throw new Error('MOVED');
  var clean = cleanPatch_(args.patch), at = group_(who, args), g = groupRow_(at);
  Object.keys(clean).forEach(function (k) {
    if (clean[k] === null) delete g.data[k]; else g.data[k] = clean[k];
  });
  var pieces = Object.keys(g.data).filter(function (k) { return k.indexOf('p.') === 0; });
  var shapes = Object.keys(g.data).filter(function (k) { return k.indexOf('s.') === 0; });
  if (pieces.length > 90 || shapes.length > 170) throw new Error('FULL');
  var json = JSON.stringify(g.data);
  if (json.length > 46000) throw new Error('FULL');
  var row = [new Date(), pieces.length].concat(READABLE.map(function (r) {
    return safe_(r.slice(1).map(function (k) { return g.data[k] || ''; }).filter(String).join(' → '));
  })).concat([json]);
  g.sheet.getRange(g.row, COL_SAVED, 1, row.length).setValues([row]);
  CacheService.getScriptCache().remove('peers:' + at.cls.id);
  return { data: seen_(who, g.data) };
}

/* The six groups of a class, each row checked against its id */
function groupRows_(id) {
  var sh = tab_('Groups'), first = find_(sh, id + '-1')[0];
  var rows = first ? sh.getRange(first, 1, Math.min(SITES, sh.getLastRow() - first + 1), COL_DATA).getValues() : [];
  var ok = rows.length === SITES && rows.every(function (r, i) { return r[0] === id + '-' + (i + 1); });
  /* Someone sorted the tab by hand, so look through all of it */
  return ok ? rows : rows_(sh, COL_DATA).filter(function (r) { return String(r[0]).indexOf(id + '-') === 0; });
}

/** Every city in this group's class. Site reports stay private to each group and the teacher. */
function peers_(who, args) {
  var me = group_(who, args), cache = CacheService.getScriptCache(), key = 'peers:' + me.cls.id, hit = who.teacher ? null : cache.get(key);
  var all = hit ? JSON.parse(hit) : groupRows_(me.cls.id).map(function (r) { return { site: Number(r[3]), hide: r[COL_HIDE - 1] === 'yes', data: parse_(r[COL_DATA - 1]) }; });
  if (!hit) { var s = JSON.stringify(all); if (s.length < 95000) cache.put(key, s, 10); }
  return { cities: all.map(function (g) {
    var open = who.teacher || g.site === me.site, data = {};
    if (open || !g.hide) Object.keys(g.data).forEach(function (k) { if (open || !/^(report\.|turn\.|rev\.|print\.|help$)/.test(k)) data[k] = g.data[k]; });
    var out = { site: g.site, data: seen_(who, data) };
    if (who.teacher) out.hide = g.hide;
    return out;
  }), real: me.cls.reveal && REAL[me.cls.unit] || null };
}

/* ---------- Teachers ---------- */

function classGet_(who, args) {
  var c = mine_(who, args.cls);
  return { id: c.id, name: c.name, unit: c.unit, teacher: c.teacher, reveal: c.reveal, removed: c.removed,
    students: rows_(tab_('Students'), 4).filter(function (r) { return r[2] === c.id; }).map(function (r) { return { email: String(r[0]), name: String(r[1]), site: Number(r[3]) || 0 }; }),
    groups: groupRows_(c.id).map(function (r) {
      var name, d = {}; try { d = parse_(r[COL_DATA - 1]); name = d['card.name'] || ''; } catch (e) { name = '(work cannot be read)'; }
      return { steps: steps_(d), help: help_(d), scores: under_(d, 'score.'), turned: under_(d, 'turn.'), site: Number(r[3]), hide: r[COL_HIDE - 1] === 'yes', saved: r[COL_SAVED - 1] ? new Date(r[COL_SAVED - 1]).toISOString() : '', pieces: Number(r[COL_SAVED]) || 0, name: name };
    }) };
}

/* How far a group is on each step: 0 not started, 1 working, 2 turned in, 3 approved, 4 sent back and not turned in again */
var STEP_KEYS = { site: /^report\./, card: /^card\./, design: /^(s|own)\./, build: /^(p|canal)\./, trade: /^(trade|deal)\./ };
function steps_(d) {
  var out = {}, keys = Object.keys(d);
  Object.keys(STEP_KEYS).forEach(function (s) { var r = d['rev.' + s]; out[s] = r && r[0] === 'ok' ? 3 : d['turn.' + s] ? 2 : r ? 4 : keys.some(function (k) { return STEP_KEYS[s].test(k); }) ? 1 : 0; });
  return out;
}
function under_(d, start) {
  var out = {};
  Object.keys(d).forEach(function (k) { if (k.indexOf(start) === 0) out[k.slice(start.length)] = d[k]; });
  return out;
}

/** Approves a step ('ok'), sends it back ('back') or clears the review (''). Students can never write these. */
function review_(who, args) {
  var step = String(args.step), g = groupRow_({ cls: mine_(who, args.cls), site: Number(args.site) });
  if (!Object.prototype.hasOwnProperty.call(STEP_KEYS, step)) throw new Error('Pick a step to review.');
  if (args.state === 'ok' || args.state === 'back') {
    g.data['rev.' + step] = [args.state, String(args.note || '').slice(0, 400), new Date().toISOString()];
    if (args.score === null || args.score === undefined || args.score === '') delete g.data['score.' + step];
    else g.data['score.' + step] = num_(args.score, 0, 10);
    if (args.state === 'back') delete g.data['turn.' + step];
    else if (!g.data['turn.' + step]) g.data['turn.' + step] = new Date().toISOString();
  } else { delete g.data['rev.' + step]; delete g.data['score.' + step]; }
  g.sheet.getRange(g.row, COL_DATA).setValue(JSON.stringify(g.data));
}

/* ---------- Print queue ----------
   Approved designs and city tiles from every class this teacher can see. The page works out each size from the shapes. */

var PRINTS = ['a', 'b', 'c', 'd', 'tile'];

/* A short code for what a file is made of, to notice changes after it was marked */
function mark_(d, what) {
  var s = JSON.stringify(Object.keys(d).filter(function (k) { return what === 'tile' ? /^(p|canal|s)\./.test(k) : k.indexOf('s.' + what + '.') === 0 || k === 'own.' + what + '.scale'; }).sort().map(function (k) { return [k, d[k]]; })), h = 7;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return s.length + '.' + h;
}

function prints_(who) {
  var on = {}, out = [];
  classes_().forEach(function (c) { if (!c.removed && (who.owner || c.teacher === who.email)) on[c.id] = c; });
  rows_(tab_('Groups'), COL_DATA).forEach(function (r) {
    var c = on[String(r[0]).replace(/-\d$/, '')], d;
    if (!c || !r[COL_DATA - 1]) return;
    try { d = parse_(r[COL_DATA - 1]); } catch (e) { return; }
    var steps = steps_(d);
    PRINTS.forEach(function (w) {
      var step = w === 'tile' ? 'build' : 'design', shapes = {};
      if (steps[step] !== 3) return;
      if (w === 'tile') { if (!Object.keys(d).some(function (k) { return k.indexOf('p.') === 0; })) return; }
      else {
        Object.keys(d).forEach(function (k) { if (k.indexOf('s.' + w + '.') === 0) shapes[k] = d[k]; });
        if (!Object.keys(shapes).length) return;
      }
      var p = d['print.' + w] || ['', '', ''];
      out.push({ cls: c.id, className: c.name, unit: c.unit, site: Number(r[3]), city: d['card.name'] || '', what: w, name: d['own.' + w + '.name'] || '', scale: { '1.5': 1.5, '2': 2 }[d['own.' + w + '.scale']] || 1,
        shapes: shapes, state: p[0], at: d['rev.' + step][2], changed: !!p[0] && p[2] !== mark_(d, w) });
    });
  });
  return out;
}

function setPrint_(who, args) {
  var g = groupRow_({ cls: mine_(who, args.cls), site: Number(args.site) }), w = String(args.what);
  if (PRINTS.indexOf(w) < 0) throw new Error('Pick a file from the list.');
  if (args.state === 'printing' || args.state === 'done') g.data['print.' + w] = [args.state, new Date().toISOString(), mark_(g.data, w)];
  else delete g.data['print.' + w];
  g.sheet.getRange(g.row, COL_DATA).setValue(JSON.stringify(g.data));
}

function help_(d) {
  return d.help ? { step: d.help[0], note: d.help[1], at: d.help[2] } : null;
}

/* ---------- What students say ----------
   Each row has a code in place of the student's email, so an answer can be changed but the tab shows no names.
   Answers: a reason for a step marked confusing, or 1 to 5 for the whole project at the end. */

var FLAG_STEP = /^(site|card|design|build|trade|map)$/, FLAG_WHY = /^(directions|words|tools|idea)$/;
var ENOUGH = 5; /* ratings and comments show once this many students have answered */

function code_(who, id) {
  var props = PropertiesService.getScriptProperties(), salt = props.getProperty('RATE_SALT');
  if (!salt) { salt = Utilities.getUuid(); props.setProperty('RATE_SALT', salt); }
  return id + '-' + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + who.email).slice(0, 8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('') + '-';
}

/** This student's own answers, as {step: answer} */
function rated_(who, id) {
  var sh = tab_('Ratings'), n = sh.getLastRow() - 1, out = {};
  if (n < 1 || !PropertiesService.getScriptProperties().getProperty('RATE_SALT')) return out;
  sh.getRange(2, 1, n, 1).createTextFinder(code_(who, id)).findAll().forEach(function (c) {
    var r = sh.getRange(c.getRow(), 3, 1, 2).getValues()[0];
    if (r[1] !== '') out[r[0]] = String(r[1]);
  });
  return out;
}

function rate_(who, args) {
  if (who.teacher) throw new Error('Only students rate the project.');
  var id = group_(who, args).cls.id, step = String(args.step), v = String(args.answer || '');
  if (!(step === 'end' ? /^[1-5]$/.test(v) : FLAG_STEP.test(step) && (v === '' || FLAG_WHY.test(v)))) throw new Error('Pick one of the answers.');
  var sh = tab_('Ratings'), key = code_(who, id) + step, row = find_(sh, key)[0];
  var line = [key, id, step, v, step === 'end' ? words_(args.note, 200) : '', day_()];
  if (row) sh.getRange(row, 1, 1, line.length).setValues([line]); else if (v) append_('Ratings', [line]);
  SpreadsheetApp.flush();
  return rated_(who, id);
}

/** Counts for one class and for all of this teacher's classes in the same unit. */
function ratings_(who, args) {
  var c = mine_(who, args.cls), size = {}, rows = rows_(tab_('Ratings'), 5);
  rows_(tab_('Students'), 4).forEach(function (r) { if (Number(r[3])) size[r[2]] = (size[r[2]] || 0) + 1; });
  var add = function (ids) {
    var out = { students: ids.reduce(function (n, id) { return n + (size[id] || 0); }, 0), steps: {}, end: {}, notes: [], few: false }, n = 0;
    rows.forEach(function (r) {
      if (ids.indexOf(r[1]) < 0 || r[3] === '') return;
      if (r[2] === 'end') { n++; out.end[r[3]] = (out.end[r[3]] || 0) + 1; if (r[4]) out.notes.push(String(r[4])); return; }
      var s = out.steps[r[2]] = out.steps[r[2]] || {};
      s[r[3]] = (s[r[3]] || 0) + 1;
    });
    if (n && n < ENOUGH) { out.few = true; out.end = { '3': n }; out.notes = []; }
    out.notes.sort(); /* so the order does not say who wrote what */
    return out;
  };
  return { 'this': add([c.id]), all: add(classes_().filter(function (q) { return q.unit === c.unit && !q.removed && (who.owner || q.teacher === who.email); }).map(function (q) { return q.id; })) };
}

/* ---------- The class screen ---------- */

/* These settings are only for the projector, so ones that cannot be read start over */
function readBoard_(id) {
  var sh = tab_('Screens'), row = find_(sh, id)[0], b = {};
  if (row) try { b = JSON.parse(sh.getRange(row, 2).getValue()) || {}; } catch (e) { }
  return { row: row, board: b };
}
function board_(id) {
  return kept_('board:' + id, function () { return readBoard_(id).board; });
}

/** What the projector shows: no student names, emails or help notes. A hidden group shows only its site number. */
function screen_(who, args) {
  var c = mine_(who, args.cls), wins = [], week = new Date(Date.now() - 7 * 864e5).toISOString(), named = c.unit === 'americas';
  var groups = groupRows_(c.id).map(function (r) {
    var d = {}, site = Number(r[3]), help; try { d = parse_(r[COL_DATA - 1]); } catch (e) { }
    var name = named ? AMERICAS[site - 1] : r[COL_HIDE - 1] !== 'yes' && d['card.name'] || 'Site ' + site;
    var turned = under_(d, 'turn.'), steps = steps_(d);
    Object.keys(turned).forEach(function (k) {
      var r = d['rev.' + k], ok = !!r && r[0] === 'ok', at = ok ? r[2] : turned[k];
      if (at > week) wins.push({ name: name, step: k, at: at, ok: ok });
    });
    /* The class never sees that work was sent back */
    Object.keys(steps).forEach(function (k) { if (steps[k] === 4) steps[k] = 1; });
    help = help_(d);
    return { site: site, name: name, steps: steps, help: help && { step: help.step, at: help.at } };
  });
  wins.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
  return { id: c.id, name: c.name, unit: c.unit, board: board_(c.id), groups: groups, wins: wins.slice(0, 6) };
}

function setBoard_(who, args) {
  var id = mine_(who, args.cls).id, old = readBoard_(id), b = old.board, o = args.board || {};
  if ('day' in o) b.day = Math.round(num_(o.day, 1, 20));
  ['ends', 'start'].forEach(function (k) { if (k in o) b[k] = Math.max(0, Math.round(Number(o[k]) || 0)); });
  ['mission', 'question'].forEach(function (k) { if (k in o) b[k] = String(o[k] || '').slice(0, 160); });
  if ('ran' in o) b.ran = /^\d{4}-\d\d-\d\d$/.test(o.ran) ? o.ran : '';
  if (old.row) tab_('Screens').getRange(old.row, 2).setValue(JSON.stringify(b)); else append_('Screens', [[id, JSON.stringify(b)]]);
}

/** Clears one request for help. If the group has asked again since, the new request stays. */
function helped_(who, args) {
  var g = groupRow_({ cls: mine_(who, args.cls), site: Number(args.site) });
  if (!g.data.help || g.data.help[2] !== args.at) return;
  delete g.data.help;
  g.sheet.getRange(g.row, COL_DATA).setValue(JSON.stringify(g.data));
}

/* The page makes the id, so sending the same class twice after a slow answer cannot make two. */
function addClass_(who, args) {
  var id = String(args.cls || ''), name = words_(args.name, 40), unit = String(args.unit || '');
  if (!/^c[a-z0-9]{6,12}$/.test(id)) throw new Error('Reload the page, then add the class once more.');
  if (!name) throw new Error('Give the class a name.');
  if (!UNIT_NAMES[unit]) throw new Error('Pick a unit.');
  var old = readClasses_().filter(function (c) { return c.id === id; })[0];
  if (old && old.teacher !== who.email) throw new Error('Reload the page, then add the class once more.');
  if (!old) {
    var have = {}, rows = [];
    find_(tab_('Groups'), id + '-1').forEach(function () { have[1] = 1; });
    if (!have[1]) for (var s = 1; s <= SITES; s++) rows.push([id + '-' + s, name, UNIT_NAMES[unit], String(s)]);
    append_('Groups', rows);
    append_('Classes', [[id, name, unit, who.email, '', day_(), '']]);
  }
  putStudents_(id, args.rows);
}

function addStudents_(who, args) {
  putStudents_(mine_(who, args.cls).id, args.rows);
}

function putStudents_(id, list) {
  if (!Array.isArray(list)) return;
  var have = {}, n = 0, rows = [];
  rows_(tab_('Students'), 3).forEach(function (r) { if (r[2] === id) { have[r[0]] = 1; n++; } });
  list.slice(0, 60).forEach(function (s) {
    var email = email_(s && s.email), name = words_(s && s.name, 24);
    if (!email || have[email]) return;
    have[email] = 1;
    rows.push([email, name || email.split('@')[0].slice(0, 24), id, '', day_()]);
  });
  if (n + rows.length > 60) throw new Error('A class can have up to 60 students.');
  append_('Students', rows);
}

function dropStudents_(who, args) {
  var id = mine_(who, args.cls).id, gone = args.emails || [], sh = tab_('Students');
  for (var all = rows_(sh, 3), i = all.length - 1; i >= 0; i--) if (all[i][2] === id && gone.indexOf(all[i][0]) >= 0) sh.deleteRow(i + 2);
}

/** Puts students in groups. moves looks like {"maya@school.org": 3}. 0 means no group. */
function place_(who, args) {
  var id = mine_(who, args.cls).id, moves = args.moves || {}, sh = tab_('Students'), all = rows_(sh, 4);
  if (!all.length) return;
  var col = all.map(function (r) {
    if (r[2] !== id || !Object.prototype.hasOwnProperty.call(moves, r[0])) return [String(r[3])];
    var s = Math.round(Number(moves[r[0]]));
    return [s >= 1 && s <= SITES ? String(s) : ''];
  });
  sh.getRange(2, 4, col.length, 1).setValues(col);
}

function setClass_(who, args) {
  var c = mine_(who, args.cls), sh = tab_('Classes'), row = find_(sh, c.id)[0], gsh = tab_('Groups');
  var set = function (col, v) { sh.getRange(row, col).setValue(v); };
  var both = function (col, v) { for (var s = 1; s <= SITES; s++) gsh.getRange(find_(gsh, c.id + '-' + s)[0], col).setValue(v); };
  if ('name' in args) { var name = words_(args.name, 40); if (!name) throw new Error('Give the class a name.'); set(2, name); both(2, name); }
  if ('unit' in args && args.unit !== c.unit) {
    if (!UNIT_NAMES[args.unit]) throw new Error('Pick a unit.');
    if (groupRows_(c.id).some(function (r) { return r[COL_DATA - 1]; })) throw new Error('A group has already started this unit. Add a new class for the other unit.');
    set(3, args.unit); both(3, UNIT_NAMES[args.unit]);
  }
  if ('teacher' in args) {
    if (!who.owner) throw new Error('Only the admin can move a class to another teacher.');
    if (args.teacher !== who.email && !teachers_().some(function (t) { return t.email === args.teacher; })) throw new Error('Add that teacher first.');
    set(4, args.teacher);
  }
  if ('reveal' in args) set(5, args.reveal ? 'yes' : '');
  if ('removed' in args) set(7, args.removed ? day_() : '');
}

function setHide_(who, args) {
  var sh = tab_('Groups'), row = find_(sh, mine_(who, args.cls).id + '-' + Number(args.site))[0];
  if (!row) throw new Error('Pick a group.');
  sh.getRange(row, COL_HIDE).setValue(args.hide ? 'yes' : '');
  CacheService.getScriptCache().remove('peers:' + args.cls);
}

function addTeacher_(who, args) {
  var email = email_(args.email), name = words_(args.name, 40);
  if (!email) throw new Error('Type the teacher’s school email.');
  if (email === who.email) throw new Error('You are already the admin.');
  if (find_(tab_('Teachers'), email).length) return;
  append_('Teachers', [[email, name || email.split('@')[0], day_()]]);
}

/** Takes a teacher off the list. Their classes move to the admin, so no work is lost. */
function dropTeacher_(who, args) {
  var sh = tab_('Teachers'), csh = tab_('Classes');
  readClasses_().forEach(function (c) { if (c.teacher === args.email) csh.getRange(find_(csh, c.id)[0], 4).setValue(who.email); });
  find_(sh, String(args.email)).reverse().forEach(function (row) { sh.deleteRow(row); });
}

/* ---------- Google Classroom ----------
   The app runs as the admin, so it can only see the admin's classes. Other teachers use a class list. */

function courses_() {
  var res = Classroom.Courses.list({ teacherId: 'me', courseStates: ['ACTIVE'], pageSize: 100 });
  return (res.courses || []).map(function (c) { return { id: c.id, name: c.name + (c.section ? ', ' + c.section : '') }; });
}

function courseRows_(who, args) {
  var out = [], token = null;
  do {
    var res = Classroom.Courses.Students.list(String(args.course), { pageSize: 100, pageToken: token });
    (res.students || []).forEach(function (s) {
      var p = s.profile || {}, n = p.name || {};
      if (p.emailAddress) out.push({ email: p.emailAddress.toLowerCase(), name: short_(n.givenName, n.familyName) });
    });
    token = res.nextPageToken;
  } while (token);
  return out;
}

/* ---------- Backups ---------- */

function data_() {
  var ss = bookOpen_(), props = PropertiesService.getScriptProperties();
  return { url: ss.getUrl(), students: rows_(tab_('Students'), 1).length, classes: classes_().length, backups: JSON.parse(props.getProperty('BACKUPS') || '[]').reverse() };
}

/** Copies the whole Sheet once a day, when a teacher opens the app. Runs outside the lock, so nobody waits. */
function backup_(now) {
  var props = PropertiesService.getScriptProperties(), last = props.getProperty('LAST_BACKUP') || '0';
  if (!now && Date.now() - Number(last) < (BACKUP_EVERY_DAYS - 0.3) * 864e5) return false;
  var ss = bookOpen_();
  props.setProperty('LAST_BACKUP', String(Date.now())); /* first, so two teachers do not both copy */
  try {
    var day = day_(), copy = ss.copy('City State backup ' + day), list = JSON.parse(props.getProperty('BACKUPS') || '[]');
    list.push({ url: copy.getUrl(), day: day });
    props.setProperty('BACKUPS', JSON.stringify(list.slice(-BACKUPS_LISTED)));
    return true;
  } catch (e) {
    props.setProperty('LAST_BACKUP', last); /* it did not work, so try again next time */
    if (now) throw e;
    console.warn('Backup did not finish: ' + (e && e.message));
    return false;
  }
}

/* ---------- Helpers ---------- */

function day_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }

/* Names and class names: no line breaks, and nothing a Sheet could read as a formula */
function words_(v, max) {
  return String(v == null ? '' : v).replace(/[\s\u0000-\u001f]+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, max);
}
function email_(v) {
  v = String(v || '').trim().toLowerCase();
  return /^[a-z0-9][^\s@,;<>"']{0,80}@[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? v : '';
}
/* First name and last initial */
function short_(first, last) {
  return words_(String(first || '').slice(0, 18) + (last ? ' ' + String(last).trim().charAt(0).toUpperCase() + '.' : ''), 24);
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
    } else if (/^turn\.(site|card|design|build|trade)$/.test(k)) {
      out[k] = v === null ? null : new Date().toISOString();
    } else if (k === 'help') {
      if (v === null) { out[k] = null; return; }
      if (Array.isArray(v) && /^(site|card|design|build|trade|map)$/.test(v[0])) out[k] = [v[0], String(v[1] || '').slice(0, 140), new Date().toISOString()];
    } else if (/^(report|card|trade)\.[a-z0-9]{1,6}$/.test(k) || /^own\.[a-d]\.(name|kind|scale)$/.test(k) || /^deal\.[0-2]\.(to|give|get)$/.test(k) || /^ok\.[1-6]\.[0-2]$/.test(k)) {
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
