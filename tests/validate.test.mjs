import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function extractWindow() {
  const match = html.match(/\/\* DATA-START \*\/([\s\S]*?)\/\* DATA-END \*\//);
  assert.ok(match, 'DATA-START / DATA-END markers present in index.html');
  const sandbox = { window: {} };
  vm.runInNewContext(match[1], sandbox);
  return sandbox.window;
}

function extractData() {
  return JSON.parse(JSON.stringify(extractWindow().POE_DATA));
}

const data = extractData();
const EXPECTED_IDS = ['krieger', 'waldlaeuferin', 'jaegerin', 'zauberin', 'soeldnerin', 'moench', 'hexe', 'druide', 'duellant', 'schatten'];
const EXPECTED_ASC_COUNTS = {
  krieger: 3, waldlaeuferin: 2, jaegerin: 3, zauberin: 3, soeldnerin: 3,
  moench: 3, hexe: 3, druide: 2, duellant: 2, schatten: 2,
};
const EXPECTED_ASC_NAMES = [
  'Titan', 'Warbringer', 'Smith of Kitava', 'Stormweaver', 'Chronomancer',
  'Disciple of Varashta', 'Deadeye', 'Pathfinder', 'Amazon', 'Ritualist',
  'Spirit Walker', 'Witchhunter', 'Gemling Legionnaire', 'Tactician', 'Invoker',
  'Acolyte of Chayula', 'Martial Artist', 'Infernalist', 'Blood Mage', 'Lich',
  'Shaman', 'Oracle', 'Master-at-Arms', 'Knight', 'Assassin', 'Infiltrator',
];

test('exactly 10 classes with the expected id set', () => {
  assert.equal(data.classes.length, 10);
  assert.deepEqual(data.classes.map((c) => c.id).sort(), [...EXPECTED_IDS].sort());
});

test('every class has valid fields', () => {
  for (const cls of data.classes) {
    assert.ok(cls.name.length > 0, `${cls.id}: name non-empty`);
    assert.ok(cls.nameEn.length > 0, `${cls.id}: nameEn non-empty`);
    assert.ok(cls.weapons.length > 0, `${cls.id}: weapons non-empty`);
    assert.ok(Array.isArray(cls.attr) && cls.attr.length > 0, `${cls.id}: attr non-empty`);
    for (const a of cls.attr) {
      assert.ok(['str', 'dex', 'int'].includes(a), `${cls.id}: attr ${a} is str/dex/int`);
    }
    assert.ok(cls.desc.length >= 80, `${cls.id}: desc at least 80 chars (got ${cls.desc.length})`);
    assert.ok(Array.isArray(cls.tags) && cls.tags.length > 0, `${cls.id}: tags non-empty`);
    for (const t of cls.tags) {
      assert.ok(data.vocabulary.includes(t), `${cls.id}: tag "${t}" in vocabulary`);
    }
  }
});

test('ascendancy counts per class match the spec, total 26', () => {
  let total = 0;
  for (const cls of data.classes) {
    assert.equal(cls.ascendancies.length, EXPECTED_ASC_COUNTS[cls.id], `${cls.id}: ascendancy count`);
    total += cls.ascendancies.length;
  }
  assert.equal(total, 26);
});

test('the 26 expected ascendancy names each appear exactly once', () => {
  const names = data.classes.flatMap((c) => c.ascendancies.map((a) => a.name));
  assert.equal(names.length, 26);
  for (const expected of EXPECTED_ASC_NAMES) {
    assert.equal(names.filter((n) => n === expected).length, 1, `"${expected}" appears exactly once`);
  }
});

test('every kurz is non-empty', () => {
  for (const cls of data.classes) {
    for (const asc of cls.ascendancies) {
      assert.ok(asc.kurz.length > 0, `${cls.id}/${asc.name}: kurz non-empty`);
    }
  }
});

test('index.html contains required structural markers', () => {
  assert.ok(html.includes('lang="de"'), 'html lang="de"');
  assert.ok(html.includes('width=device-width, initial-scale=1'), 'viewport meta');
  assert.ok(html.includes('DATA-START'), 'DATA-START marker');
  assert.ok(html.includes('hashchange'), 'hashchange listener');
  assert.ok(!/<script[^>]*\ssrc=/.test(html), 'no external <script src= tag');
});

test('CDN constant is exposed on POE_DATA', () => {
  assert.equal(data.CDN, 'https://cdn.mobalytics.gg/cdn-cgi/image/format=auto,width=1000/');
});

test('every class img starts with the CDN prefix and ends with an image extension', () => {
  for (const cls of data.classes) {
    assert.ok(cls.img.startsWith(data.CDN), `${cls.id}: img starts with CDN prefix`);
    assert.ok(/\.(png|jpg|jpeg)$/.test(cls.img), `${cls.id}: img ends with .png/.jpg/.jpeg`);
  }
});

test('every ascendancy desc is at least 120 characters', () => {
  for (const cls of data.classes) {
    for (const asc of cls.ascendancies) {
      assert.ok(asc.desc.length >= 120, `${cls.id}/${asc.name}: desc at least 120 chars (got ${asc.desc.length})`);
    }
  }
});

test('every ascendancy img is empty or starts with the CDN prefix', () => {
  for (const cls of data.classes) {
    for (const asc of cls.ascendancies) {
      assert.ok(asc.img === '' || asc.img.startsWith(data.CDN), `${cls.id}/${asc.name}: img empty or CDN-prefixed`);
    }
  }
});

test('exactly 23 ascendancy images are non-empty', () => {
  const withImg = data.classes.flatMap((c) => c.ascendancies).filter((a) => a.img !== '');
  assert.equal(withImg.length, 23);
});

test('index.html uses lazy/async images and the renamed title', () => {
  assert.ok(html.includes('loading="lazy"'), 'loading="lazy" present');
  assert.ok(html.includes('decoding="async"'), 'decoding="async" present');
  assert.ok(html.includes('PoE 2 Klassenübersicht'), 'new title wording present');
  assert.ok(!html.includes('Klassenführer'), 'old wording "Klassenführer" gone');
});

test('decisions.md has no "Proposed in PR #1" left', () => {
  const decisions = fs.readFileSync(path.join(root, 'decisions.md'), 'utf8');
  assert.ok(!decisions.includes('Proposed in PR #1'), 'no entry still Proposed in PR #1');
  assert.equal((decisions.match(/Accepted in PR #1/g) || []).length, 4, 'all four entries Accepted in PR #1');
});

test('every <img> tag carries referrerpolicy="no-referrer"', () => {
  const imgCount = (html.match(/<img/g) || []).length;
  const policyCount = (html.match(/referrerpolicy="no-referrer"/g) || []).length;
  assert.ok(imgCount >= 2, `at least 2 <img> tags (got ${imgCount})`);
  assert.equal(policyCount, imgCount, 'every <img> has referrerpolicy="no-referrer"');
});

test('images render at natural size without object-fit', () => {
  assert.ok(html.includes('height: auto'), 'height: auto present');
  assert.ok(!html.includes('object-fit: cover'), 'object-fit: cover gone');
  assert.ok(!html.includes('object-fit: contain'), 'object-fit: contain gone');
});

test('quiz has exactly 7 questions q1..q7 with valid options and weights', () => {
  const quiz = data.quiz;
  assert.ok(Array.isArray(quiz), 'quiz is an array');
  assert.equal(quiz.length, 7, 'exactly 7 questions');
  assert.deepEqual(quiz.map((q) => q.id), ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7']);
  for (const q of quiz) {
    assert.ok(q.frage.length > 0, `${q.id}: frage non-empty`);
    assert.ok(Array.isArray(q.optionen) && q.optionen.length >= 2 && q.optionen.length <= 4, `${q.id}: 2-4 options`);
    for (const opt of q.optionen) {
      assert.ok(opt.id.length > 0 && opt.text.length > 0, `${q.id}/${opt.id}: id and text non-empty`);
      const keys = Object.keys(opt.gewichte);
      assert.ok(keys.length > 0, `${q.id}/${opt.id}: at least one weight`);
      for (const [tag, weight] of Object.entries(opt.gewichte)) {
        assert.ok(data.vocabulary.includes(tag), `${q.id}/${opt.id}: weight tag "${tag}" in vocabulary`);
        assert.ok(typeof weight === 'number' && weight >= 1, `${q.id}/${opt.id}: weight for "${tag}" is a number >= 1`);
      }
    }
  }
});

test('scoreQuiz hand-verified vector ranks hexe first with score 10', () => {
  const scoreQuiz = extractWindow().scoreQuiz;
  assert.equal(typeof scoreQuiz, 'function', 'scoreQuiz defined in data block');
  const answers = ['q1d', 'q2b', 'q3c', 'q4a', 'q5b', 'q6c', 'q7b'];
  const ranked = scoreQuiz(data.classes, data.quiz, answers);
  assert.equal(ranked.length, 10, 'one result per class');
  assert.equal(ranked[0].id, 'hexe', 'hexe ranks first');
  assert.equal(ranked[0].score, 10, 'hexe scores 10');
  for (const entry of ranked.slice(1)) {
    assert.ok(entry.score <= 7, `${entry.id} scores 7 or less (got ${entry.score})`);
  }
  for (let i = 1; i < ranked.length; i++) {
    assert.ok(ranked[i - 1].score >= ranked[i].score, 'sorted by score descending');
  }
  for (const entry of ranked) {
    const cls = data.classes.find((c) => c.id === entry.id);
    for (const tag of entry.matched) {
      assert.ok(cls.tags.includes(tag), `${entry.id}: matched tag "${tag}" is a class tag`);
      assert.ok(data.vocabulary.includes(tag), `${entry.id}: matched tag "${tag}" in vocabulary order source`);
    }
    const unique = new Set(entry.matched);
    assert.equal(unique.size, entry.matched.length, `${entry.id}: matched tags deduplicated`);
    const positions = entry.matched.map((t) => data.vocabulary.indexOf(t));
    for (let i = 1; i < positions.length; i++) {
      assert.ok(positions[i] > positions[i - 1], `${entry.id}: matched tags in vocabulary order`);
    }
  }
});

test('index.html contains the required quiz UI strings and route', () => {
  assert.ok(html.includes('Deine Top 3 Klassen'), 'result heading present');
  assert.ok(html.includes('Quiz neu starten'), 'restart button present');
  assert.ok(html.includes('Platz 1'), 'rank badge present');
  assert.ok(html.includes('#/quiz'), 'quiz route present');
});

test('Lich desc uses masculine client terms', () => {
  const lich = data.classes.find((c) => c.id === 'hexe');
  const lichAsc = lich.ascendancies.find((a) => a.name === 'Lich');
  assert.ok(lichAsc.desc.includes('Der Lich opfert'), '"Der Lich opfert" present');
  assert.ok(lichAsc.desc.includes('einen Teil seiner Seele'), '"einen Teil seiner Seele" present');
  assert.ok(lichAsc.desc.includes("'Abgründiger Lich'"), "hidden variant 'Abgründiger Lich' present");
  assert.ok(!lichAsc.desc.includes('ihre Seele'), 'feminine "ihre Seele" gone');
  assert.ok(!lichAsc.desc.includes('Abyssal Lich'), 'English "Abyssal Lich" gone');
});

test('decisions.md has no "Proposed in PR #2" left', () => {
  const decisions = fs.readFileSync(path.join(root, 'decisions.md'), 'utf8');
  assert.ok(!decisions.includes('Proposed in PR #2'), 'no entry still Proposed in PR #2');
  assert.equal((decisions.match(/Accepted in PR #2/g) || []).length, 4, 'all four entries Accepted in PR #2');
});

test('mercenary class has male display name but keeps the internal id', () => {
  const merc = data.classes.find((c) => c.id === 'soeldnerin');
  assert.ok(merc, 'class with id "soeldnerin" exists');
  assert.equal(merc.name, 'Söldner');
  assert.equal(merc.nameEn, 'Mercenary');
});

test('zauberin tags include "Methodisch"', () => {
  const zauberin = data.classes.find((c) => c.id === 'zauberin');
  assert.ok(zauberin.tags.includes('Methodisch'), '"Methodisch" in zauberin tags');
});

test('scoreQuiz vector ranks zauberin first with score 9, next best 8 (no tie)', () => {
  const scoreQuiz = extractWindow().scoreQuiz;
  assert.equal(typeof scoreQuiz, 'function', 'scoreQuiz defined in data block');
  const answers = ['q1c', 'q2b', 'q3b', 'q4b', 'q5a', 'q6a', 'q7b'];
  const ranked = scoreQuiz(data.classes, data.quiz, answers);
  assert.equal(ranked.length, 10, 'one result per class');
  assert.equal(ranked[0].id, 'zauberin', 'zauberin ranks first');
  assert.equal(ranked[0].score, 9, 'zauberin scores 9');
  for (const entry of ranked.slice(1)) {
    assert.ok(entry.score <= 8, `${entry.id} scores 8 or less (got ${entry.score})`);
  }
  assert.ok(ranked[1].score < ranked[0].score, 'no tie for first place');
  for (let i = 1; i < ranked.length; i++) {
    assert.ok(ranked[i - 1].score >= ranked[i].score, 'sorted by score descending');
  }
});

test('index.html contains the poe-004 proofread and rename strings', () => {
  const required = [
    'einen wuchtigen Schlagabtausch',
    'lieber befehlen',
    'kritische Treffer und Tempo',
    'Er trickst Gegner aus',
    'sieht das Schlachtfeld voraus',
    'inoffizieller Fan-Guide',
    'Gnadenstöße gegen Bosse',
    'Unterdrückungsfeuer',
    'Der Söldner kämpft',
    'Der Hexenjäger hält',
    'Der Gemmling-Legionär pflanzt',
    'Der Taktiker, ausgebildet',
  ];
  for (const s of required) {
    assert.ok(html.includes(s), `index.html contains "${s}"`);
  }
});

test('index.html contains zero occurrences of "Söldnerin" but keeps id "soeldnerin"', () => {
  assert.ok(!html.includes('Söldnerin'), 'no "Söldnerin" anywhere in index.html');
  assert.ok(html.includes('"soeldnerin"'), 'internal id "soeldnerin" unchanged');
  assert.deepEqual(EXPECTED_IDS, ['krieger', 'waldlaeuferin', 'jaegerin', 'zauberin', 'soeldnerin', 'moench', 'hexe', 'druide', 'duellant', 'schatten'], 'EXPECTED_IDS unchanged');
});

test('poe-005 rebalanced class tags are pinned verbatim', () => {
  const tags = Object.fromEntries(data.classes.map((c) => [c.id, c.tags]));
  assert.deepEqual(tags.krieger, ['Nahkampf', 'Robust', 'Einsteigerfreundlich']);
  assert.deepEqual(tags.jaegerin, ['Nahkampf', 'Fernkampf', 'Schnell', 'Einsteigerfreundlich']);
  assert.deepEqual(tags.duellant, ['Nahkampf', 'Schnell', 'Methodisch']);
  assert.deepEqual(tags.schatten, ['Nahkampf', 'Komplex', 'Methodisch']);
  assert.deepEqual(tags.druide, ['Nahkampf', 'Zauber', 'Komplex', 'Robust']);
  assert.deepEqual(tags.waldlaeuferin, ['Fernkampf', 'Schnell', 'Einsteigerfreundlich']);
  assert.deepEqual(tags.zauberin, ['Zauber', 'Fernkampf', 'Einsteigerfreundlich', 'Methodisch']);
  assert.deepEqual(tags.soeldnerin, ['Fernkampf', 'Methodisch', 'Komplex']);
  assert.deepEqual(tags.moench, ['Nahkampf', 'Schnell', 'Komplex']);
  assert.deepEqual(tags.hexe, ['Begleiter', 'Zauber', 'Einsteigerfreundlich']);
});

test('poe-005 rebalanced quiz option weights are pinned verbatim', () => {
  const byId = Object.fromEntries(data.quiz.flatMap((q) => q.optionen.map((o) => [o.id, o.gewichte])));
  assert.deepEqual(byId.q1d, { Begleiter: 3 });
  assert.deepEqual(byId.q6c, { Begleiter: 3 });
  assert.deepEqual(byId.q3b, { Schnell: 2, Methodisch: 1 });
});

test('all 864 quiz answer combinations distribute first places evenly (40-160 per class)', () => {
  const scoreQuiz = extractWindow().scoreQuiz;
  const quiz = data.quiz;
  const counts = {};
  let total = 0;
  const rec = (qi, answers) => {
    if (qi === quiz.length) {
      total++;
      const ranked = scoreQuiz(data.classes, data.quiz, answers);
      counts[ranked[0].id] = (counts[ranked[0].id] || 0) + 1;
      return;
    }
    for (const opt of quiz[qi].optionen) rec(qi + 1, answers.concat([opt.id]));
  };
  rec(0, []);
  assert.equal(total, 864, '864 combinations enumerated (4*2*3*2*2*3*3)');
  assert.deepEqual(counts, {
    krieger: 64, waldlaeuferin: 74, jaegerin: 89, zauberin: 131,
    soeldnerin: 131, moench: 122, hexe: 68, druide: 94, duellant: 51,
    schatten: 40,
  });
  for (const cls of data.classes) {
    assert.ok(counts[cls.id] >= 40 && counts[cls.id] <= 160, `${cls.id}: ${counts[cls.id]} first places within 40-160`);
  }
});

test('journey vector pins krieger first', () => {
  const scoreQuiz = extractWindow().scoreQuiz;
  const ranked = scoreQuiz(data.classes, data.quiz, ['q1a', 'q2b', 'q3a', 'q4a', 'q5b', 'q6a', 'q7a']);
  assert.equal(ranked[0].id, 'krieger', 'krieger ranks first');
});

test('journey vector pins waldlaeuferin first over tied jaegerin (stable sort)', () => {
  const scoreQuiz = extractWindow().scoreQuiz;
  const ranked = scoreQuiz(data.classes, data.quiz, ['q1b', 'q2a', 'q3b', 'q4a', 'q5b', 'q6b', 'q7b']);
  assert.equal(ranked[0].id, 'waldlaeuferin', 'waldlaeuferin ranks first');
  assert.equal(ranked[0].score, 12, 'waldlaeuferin scores 12');
  assert.equal(ranked[1].id, 'jaegerin', 'jaegerin second');
  assert.equal(ranked[1].score, 12, 'jaegerin ties at 12 but loses the stable sort');
});

test('journey vector pins soeldnerin first', () => {
  const scoreQuiz = extractWindow().scoreQuiz;
  const ranked = scoreQuiz(data.classes, data.quiz, ['q1b', 'q2b', 'q3c', 'q4b', 'q5a', 'q6b', 'q7b']);
  assert.equal(ranked[0].id, 'soeldnerin', 'soeldnerin ranks first');
});

test('every ascendancy has the exact German nameDe from the client', () => {
  const expected = {
    'Titan': 'Titan',
    'Warbringer': 'Kriegsbringer',
    'Smith of Kitava': 'Schmied von Kitava',
    'Deadeye': 'Scharfschützin',
    'Pathfinder': 'Pfadfinderin',
    'Amazon': 'Amazone',
    'Ritualist': 'Ritualistin',
    'Spirit Walker': 'Geistläuferin',
    'Stormweaver': 'Sturmweberin',
    'Chronomancer': 'Chronomantin',
    'Disciple of Varashta': 'Jüngerin von Varashta',
    'Witchhunter': 'Hexenjäger',
    'Gemling Legionnaire': 'Gemmling-Legionär',
    'Tactician': 'Taktiker',
    'Invoker': 'Heraufbeschwörer',
    'Acolyte of Chayula': 'Akolyth von Chayula',
    'Martial Artist': 'Meister der Kampfkunst',
    'Infernalist': 'Infernalistin',
    'Blood Mage': 'Blutmagierin',
    'Lich': 'Lich',
    'Shaman': 'Schamane',
    'Oracle': 'Orakel',
    'Master-at-Arms': 'Waffenmeister',
    'Knight': 'Ritter',
    'Assassin': 'Assassine',
    'Infiltrator': 'Spion',
  };
  const all = data.classes.flatMap((c) => c.ascendancies);
  assert.equal(all.length, 26, '26 ascendancies');
  for (const asc of all) {
    assert.ok(typeof asc.nameDe === 'string' && asc.nameDe.length > 0, `${asc.name}: nameDe non-empty`);
    assert.equal(asc.nameDe, expected[asc.name], `${asc.name}: nameDe matches client German name`);
  }
});

test('quiz state survives hash navigation; reset only via restart button or quiz tab click (source-level)', () => {
  // Behavioral drive of the inline app needs a DOM; offline policy forbids new deps,
  // so this pins the source structure that implements the spec:
  // 1. an explicit resetQuiz() function exists,
  // 2. the route render path (showQuiz) does not reset answers,
  // 3. only the restart handler and the quiz tab handler call resetQuiz().
  const appMatch = html.match(/<script>\n\(function \(\) \{[\s\S]*?\}\)\(\);\n<\/script>/);
  assert.ok(appMatch, 'inline app script found');
  const app = appMatch[0];
  assert.ok(/function resetQuiz\(\) \{\s*quizAnswers = \[\];\s*quizIndex = 0;\s*\}/.test(app), 'resetQuiz() clears answers and index');
  const showQuiz = app.match(/function showQuiz\(\) \{([\s\S]*?)\n  \}/);
  assert.ok(showQuiz, 'showQuiz found');
  assert.ok(!showQuiz[1].includes('quizAnswers = []'), 'showQuiz does not reset answers');
  assert.ok(showQuiz[1].includes('renderQuiz()'), 'showQuiz renders current quiz state');
  const restart = app.match(/getElementById\('quiz-restart'\)\.addEventListener\('click', function \(\) \{([\s\S]*?)\}\);/);
  assert.ok(restart && restart[1].includes('resetQuiz()'), 'restart handler calls resetQuiz()');
  const tabQuiz = app.match(/getElementById\('tab-quiz'\)\.addEventListener\('click', function \(\) \{([\s\S]*?)\}\);/);
  assert.ok(tabQuiz && tabQuiz[1].includes('resetQuiz()'), 'quiz tab click handler calls resetQuiz()');
  assert.ok(tabQuiz && tabQuiz[1].includes("if (window.location.hash === '#/quiz') renderQuiz()"), 'quiz tab handler re-renders immediately when already on #/quiz (no hashchange fires)');
  assert.ok(tabQuiz && tabQuiz[1].indexOf('resetQuiz()') < tabQuiz[1].indexOf("window.location.hash = '#/quiz'"), 'reset happens before the hash assignment');
  const tabKlassen = app.match(/getElementById\('tab-klassen'\)\.addEventListener\('click', function \(\) \{([\s\S]*?)\}\);/);
  assert.ok(tabKlassen && !tabKlassen[1].includes('resetQuiz()'), 'klassen tab does not reset');
  assert.ok(app.includes("window.addEventListener('hashchange', render)"), 'hashchange routes through render without reset');
});

test('index.html contains the poe-005 1.0 rework and rename strings', () => {
  const required = [
    'Der Waffenmeister hat sein ganzes Leben',
    'Sprenggeschosse',
    'Blitzbolzen',
    'mit seinem Zauberschutz ab',
    'Rudel Höllenhunde',
    'Reservoir aus gestohlenem Blut',
    "Fäulnis, die in Chaos-Explosionen endet",
    'Der elementarste Mönch',
    'in Bär, Wolf oder Wyvern',
    "'Abgründiger Lich'",
    'Der Gemmling-Legionär pflanzt',
    'Der Spion ist der Meisterdieb',
  ];
  for (const s of required) {
    assert.ok(html.includes(s), `index.html contains "${s}"`);
  }
  assert.ok(!html.includes('Der elementschlankste'), 'old "Der elementschlankste" gone');
  assert.ok(!html.includes('Söldnerin'), 'no "Söldnerin" anywhere in index.html');
});

test('ascendancy headings render nameDe with English name in parentheses when different', () => {
  const appMatch = html.match(/<script>\n\(function \(\) \{[\s\S]*?\}\)\(\);\n<\/script>/);
  assert.ok(appMatch, 'inline app script found');
  const app = appMatch[0];
  assert.ok(app.includes('function ascDisplayName(a)'), 'ascDisplayName helper present');
  assert.ok(app.includes("a.nameDe === a.name ? a.nameDe : a.nameDe + ' (' + a.name + ')'"), 'display rule: nameDe (name) only when they differ');
  assert.ok(app.includes("'<h4>' + ascDisplayName(a) + '</h4>'"), 'detail view renders ascDisplayName in the heading');
});

test('poe-006 class weapons values are verbatim', () => {
  const byId = Object.fromEntries(data.classes.map((c) => [c.id, c]));
  assert.equal(byId.krieger.weapons, 'Streitkolben, Schilde');
  assert.equal(byId.zauberin.weapons, 'Stäbe, Zauberstäbe, Fokus');
  assert.equal(byId.hexe.weapons, 'Zauberstäbe, Zepter, Fokus');
});

test('index.html contains the poe-006 strings and none of the removed ones', () => {
  const required = [
    'Illusionen, Geisterglocken und Runen auf der Haut',
    'Runen in seiner Haut verstärken seine Kunst',
    'Schmiedet Waffen buchstäblich lebendig',
    'verzichtet dafür aber auf alles außer einer gewöhnlichen Körperpanzerung',
    'Tobt in Wildgestalt als Bär, Wolf oder Wyvern',
    'Der düsterste Pakt, den eine Hexe eingehen kann',
  ];
  for (const s of required) {
    assert.ok(html.includes(s), `index.html contains "${s}"`);
  }
  const removed = [
    'ohne viel Magie',
    'sieben Hüllen-Techniken',
    'Zweihandhämmer',
    'verflucht Waffen',
    'Verwandelt sich in den Bären',
    'Die düsterste Hexe von allen',
  ];
  for (const s of removed) {
    assert.ok(!html.includes(s), `index.html no longer contains "${s}"`);
  }
});
