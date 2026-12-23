import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function extractData() {
  const match = html.match(/\/\* DATA-START \*\/([\s\S]*?)\/\* DATA-END \*\//);
  assert.ok(match, 'DATA-START / DATA-END markers present in index.html');
  const sandbox = { window: {} };
  vm.runInNewContext(match[1], sandbox);
  return JSON.parse(JSON.stringify(sandbox.window.POE_DATA));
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
