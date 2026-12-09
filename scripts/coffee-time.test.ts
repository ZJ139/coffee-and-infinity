import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Layout} from '../src/components';
import {readingPracticeUrl,readingExercises,exerciseUrl} from '../src/ReadingPractice';
import {practiceIndexUrl,practiceYearUrl} from '../src/WritingPractice';
import {DURATION, freshState, readState, elapsedAt, settle, act} from '../public/coffee-time.js';

const start = 1_800_000_000_000;
test('timestamps survive serialization and give linear remaining time', () => {
  const running = act(freshState(), start);
  const restored = readState(JSON.stringify(running));
  for (const fraction of [0, .25, .5, .75]) {
    assert.equal(elapsedAt(restored, start + DURATION * fraction), DURATION * fraction);
    assert.equal(settle(restored, start + DURATION * fraction).status, 'running');
  }
  assert.equal(settle(restored, start + DURATION - 1).status, 'running');
  const completed = settle(restored, start + DURATION);
  assert.equal(completed.status, 'complete');
  assert.equal(completed.cup, 1);
  assert.equal(elapsedAt(completed, start + 10 * DURATION), DURATION);
});

test('pause and resume exclude paused time, including refresh while paused', () => {
  const paused = readState(JSON.stringify(act(act(freshState(), start), start + 300_000)));
  assert.equal(paused.status, 'paused');
  assert.equal(elapsedAt(paused, start + 100 * DURATION), 300_000);
  const resumed = act(paused, start + 100 * DURATION);
  assert.equal(elapsedAt(resumed, start + 100 * DURATION + 60_000), 360_000);
  assert.equal(settle(resumed, start + 101 * DURATION - 300_000).status, 'complete');
});

test('absence counts full cups once, then waits for an explicit next cup', () => {
  const running = act(freshState(), start);
  for (const [minutes, cups] of [[22, 1], [43, 1], [44, 2], [50, 2], [66, 3]]) {
    const completed = settle(running, start + minutes * 60_000);
    assert.equal(completed.cup, cups);
    assert.equal(completed.status, 'complete');
    const restored = readState(JSON.stringify(completed));
    assert.deepEqual(settle(restored, start + 100 * DURATION), restored);
    const next = act(restored, start + 100 * DURATION);
    assert.equal(next.cup, cups + 1);
    assert.equal(elapsedAt(next, start + 100 * DURATION), 0);
  }
});

test('a late pause click settles first and cannot restart or pause a finished cup', () => {
  const completed = act(act(freshState(), start), start + DURATION);
  assert.equal(completed.status, 'complete');
  assert.equal(completed.cup, 1);
});

test('missing, corrupt and incompatible storage resets safely', () => {
  for (const raw of [null, '', '{', '{}', 'null', JSON.stringify({...freshState(), version: 2}),
    JSON.stringify({...freshState(), status: 'running', startedAt: null}),
    JSON.stringify({...freshState(), cup: -1}), JSON.stringify({...freshState(), elapsed: -1})]) {
    assert.deepEqual(readState(raw), freshState());
  }
});

test('coffee preferences default to Americano and safely restore a selected drink and position', async () => {
  const {readPreferences, COFFEES} = await import('../public/coffee-time.js');
  for (const raw of [null, '', '{', 'null', JSON.stringify({coffee: 'unknown', position: {right: '10', bottom: 20}})]) {
    assert.deepEqual(readPreferences(raw), {coffee: 'americano', position: null});
  }
  for (const [coffee] of COFFEES) {
    const preferences = {coffee, position: {right: 80, bottom: 120}};
    assert.deepEqual(readPreferences(JSON.stringify(preferences)), preferences);
  }
});

test('drag bounds keep both collapsed and expanded coffee controls inside a narrow screen', async () => {
  const {clampPosition} = await import('../public/coffee-time.js');
  assert.deepEqual(clampPosition({right: -100, bottom: -100}, 64, 72, 320, 568), {right: 8, bottom: 8});
  assert.deepEqual(clampPosition({right: 1000, bottom: 1000}, 148, 178, 320, 568), {right: 164, bottom: 382});
});

test('shared layouts no longer mount or load the coffee timer, and retain page-specific practice assets', () => {
  const cases = [
    {path: '/', reading: false, writing: false},
    {path: '/math/', reading: false, writing: false},
    {path: '/problems/', reading: false, writing: false},
    {path: '/english/', reading: false, writing: false},
    {path: readingPracticeUrl, reading: true, writing: false},
    {path: exerciseUrl(readingExercises[0]), reading: true, writing: false},
    {path: practiceIndexUrl, reading: false, writing: true},
    {path: practiceYearUrl(2026), reading: false, writing: true},
    {path: '/404.html', reading: false, writing: false},
    {path: '/math/', reading: false, writing: false, redirectTo: '/math/'},
  ];
  for (const page of cases) {
    const html = renderToStaticMarkup(createElement(Layout, {
      title: 'Regression', path: page.path, children: createElement('p', null, 'Page body'),
      redirectTo: page.redirectTo,
    }));
    assert.doesNotMatch(html, /\bid="coffee-time(?:-[^"]+)?"|\bdata-coffee-[\w-]+(?:=|\s|>)/, page.path);
    assert.doesNotMatch(html, /\b(?:src|href)="(?:[^"]*\/)?coffee-time(?:\.[a-f0-9]+)?\.(?:js|css)(?:[?#][^"]*)?"/i, page.path);
    assert.match(html, /\bsrc="\/site\.js"/, page.path);
    assert.match(html, /\bhref="\/reading\.css"/, page.path);
    assert.match(html, /\bclass="brand-mark"/, page.path);
    assert.match(html, /<main id="main"><p>Page body<\/p><\/main>/, page.path);
    for (const [asset, enabled] of [['reading-practice', page.reading], ['writing-practice', page.writing]] as const) {
      assert.equal(html.includes('src="/'+asset+'.js"'), enabled, page.path);
      assert.equal(html.includes('href="/'+asset+'.css"'), enabled, page.path);
    }
  }
});
