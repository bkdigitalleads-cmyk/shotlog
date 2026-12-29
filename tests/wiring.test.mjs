// Checks on how a few screens are wired (read as text, since they need React Native to run).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('trial wait: the App Store answer about a free trial has a time limit on every screen that asks', () => {
  const trial = read('src/trial.ts');
  assert.match(trial, /const TRIAL_WAIT_MS = 5000;/);
  assert.match(trial, /export function withTrialWait<T>\(answer: Promise<T>, none: T\): Promise<T> \{\s*return Promise\.race\(/);
  assert.match(read('src/screens/Welcome.tsx'), /return withTrialWait\(offerPromise, null\);/);
  assert.match(read('src/screens/Paywall.tsx'), /await withTrialWait\(getTrialEligibleIds\([^;]*\), new Set<string>\(\)\)/);
});

const I = await import('../src/insights.ts');

test('waist: it goes with the weight unit, inches with lb and cm with kg', () => {
  assert.equal(I.convertWaist(34, 'lb', 'lb'), 34);
  assert.equal(I.convertWaist(34, 'lb', 'kg'), 86.4);
  assert.equal(I.convertWaist(86.4, 'kg', 'lb'), 34);
  assert.equal(I.convertWaist(90, 'kg', 'kg'), 90);
});

test('waist: the edit sheet, History and the report show it in the unit in use', () => {
  assert.match(read('src/screens/Entries.tsx'), /String\(convertWaist\(editing\.waist, editing\.unit, u\)\)/);
  assert.match(read('src/screens/History.tsx'), /Waist \$\{convertWaist\(w\.waist, w\.unit, u\)\} \$\{waistUnit\(u\)\}/);
  assert.match(read('src/report.ts'), /convertWaist\(latest\.waist, latest\.unit, input\.unit\)/);
});

test('report PDF: the margins are handed to the printer, since the iPhone ignores the CSS ones', () => {
  const ex = read('src/exporting.ts');
  assert.match(ex, /const PDF_MARGINS = \{ top: 45, right: 40, bottom: 45, left: 40 \};/);
  assert.match(ex, /printToFileAsync\(\{ html: reportHtml\(model\), margins: PDF_MARGINS \}\)/);
  assert.match(ex, /printAsync\(\{ html: reportHtml\(model\), margins: PDF_MARGINS \}\)/);
  assert.doesNotMatch(read('src/report.ts'), /@page \{ margin/);
});

test('keyboard: Settings moves above the keyboard', () => {
  assert.match(read('src/screens/Settings.tsx'), /<ScrollView automaticallyAdjustKeyboardInsets /);
});
