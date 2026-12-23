import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {loadEntries} from '../src/content';
import {entryUrl} from '../src/model';
import {UstcAnalysisDirectory} from '../src/UstcAnalysisDirectory';
import {exerciseChapters} from '../src/ustcExerciseChapters';

test('USTC topics expose their lectures and every exercise section in the correct volume', async () => {
  const items = await loadEntries(fileURLToPath(new URL('../content/', import.meta.url)));
  const html = renderToStaticMarkup(createElement(UstcAnalysisDirectory, {items}));
  const topics = [...html.matchAll(/<details class="lecture-toc-chapter" id="([^"]+)"[^>]*><summary>.*?<\/summary>([\s\S]*?)(?=<details class="lecture-toc-chapter"|$)/g)];
  assert.deepEqual(topics.map(match => match[1]), ['limits', 'differentiation', 'integration', 'series', 'fields']);
  const notes = items.filter(entry => entry.section === 'notes' && entry.category.startsWith('ustc-analysis/'));
  assert.ok(notes.filter(note => note.category === 'ustc-analysis/limits').length >= 4);
  for (const [,id,body] of topics) {
    for (const note of notes.filter(note => note.category === 'ustc-analysis/' + id)) {
      assert.ok(body.includes('href="' + entryUrl(note) + '/"'));
    }
  }
  const rows = [...html.matchAll(/id="exercise-(\d+)-(\d+)" class="na-line"><div>(.*?)<\/div><div>(.*?)<\/div>/g)];
  const count = Object.values(exerciseChapters).reduce((n, c) => n + c.sections.length, 0);
  assert.equal(rows.length, count);
  assert.equal(new Set(rows.map(([,c,s])=>c+'.'+s)).size,count);
  assert.equal((html.match(/#page=\d+/g)||[]).length,count);
  for (const [,chapter,section,title,resource] of rows) {
    const file = Number(chapter) < 10 ? '科大数分习题-v1.pdf' : '科大数分习题-v2(2).pdf';
    const [label,page] = exerciseChapters[Number(chapter)].sections[Number(section) - 1];
    assert.ok(title.startsWith('§'+chapter+'.'+section) && title.includes(label));
    const href = resource.match(/href="([^"]+)"/)?.[1];
    assert.ok(href, title);
    assert.equal(decodeURIComponent(href), '/files/problems/' + file + '#page=' + page);
  }
});
