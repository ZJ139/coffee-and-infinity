import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import catalog from '../src/differentialGeometryCatalog.json';
import {DifferentialGeometryDirectory} from '../src/DifferentialGeometryDirectory';
import {loadEntries} from '../src/content';

test('differential geometry preserves the complete 42-section sequence and separate appendices',()=>{
  assert.deepEqual(catalog.chapters.map(c=>c.sections.length),[2,8,6,6,5,9,6]);
  const sections=catalog.chapters.flatMap(c=>c.sections);
  assert.equal(sections.length,catalog.total);
  assert.equal(new Set(sections.map(s=>s.number)).size,42);
  for(const chapter of catalog.chapters)chapter.sections.forEach((s,i)=>assert.equal(s.number,`${chapter.number}.${i+1}`));
  assert.deepEqual(catalog.appendices.map(a=>a.number),['A','B','C']);
});

test('course links require real entries and progress requires both entry and accepted state',async()=>{
  const empty=renderToStaticMarkup(React.createElement(DifferentialGeometryDirectory,{items:[]}));
  assert.match(empty,/正文验收进度：0 \/ 42/);
  assert.doesNotMatch(empty,/href="\/notes\//);
  const items=await loadEntries('content');
  const html=renderToStaticMarkup(React.createElement(DifferentialGeometryDirectory,{items}));
  const sections=catalog.chapters.flatMap(c=>c.sections);
  const expected=sections.filter(s=>s.acceptance==='accepted'&&items.some(e=>e.sourcePath===s.sourcePath)).length;
  assert.ok(html.includes(`正文验收进度：${expected} / 42`));
  assert.match(html,/下一节：§3\.5《保长对应和保角对应》/);
  assert.match(html,/id="section-7-6"/);
  assert.match(html,/differential-geometry-1-1.pdf/);
  assert.match(html,/differential-geometry-2-4\.pdf/);
  assert.ok(html.includes('href="/notes/865cd5dca627ac830fc4c2b8/"'));
  assert.match(html,/differential-geometry-2-5\.pdf/);
  assert.ok(html.includes('href="/notes/9384063cc7c526ebbcabc5ee/"'));
  assert.match(html,/differential-geometry-2-6\.pdf/);
  assert.ok(html.includes('href="/notes/83e9cca7b6476d44632021fd/"'));
  assert.match(html,/differential-geometry-2-7\.pdf/);
  assert.ok(html.includes('href="/notes/db426df9dbf4ec1afeaecc0e/"'));
  assert.match(html,/differential-geometry-2-8\.pdf/);
  assert.ok(html.includes('href="/notes/e64d31126eb724b1d722891e/"'));
  assert.match(html,/differential-geometry-3-1\.pdf/);
  assert.ok(html.includes('href="/notes/982d4612bec5ca125ea93879/"'));
  assert.match(html,/differential-geometry-3-2\.pdf/);
  assert.ok(html.includes('href="/notes/a02aaf1b79b709f045756981/"'));
  assert.match(html,/differential-geometry-3-3\.pdf/);
  assert.ok(html.includes('href="/notes/943b4a16d5eac34f282a56ea/"'));
  assert.match(html,/differential-geometry-3-4\.pdf/);
  assert.ok(html.includes('href="/notes/f7cf3a8d4e2b6f418604a581/"'));
  assert.equal((html.match(/href="\/notes\//g)||[]).length,16);
});
