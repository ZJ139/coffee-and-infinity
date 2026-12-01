import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from '../src/Markdown';
import {parseDocument} from '../src/content';

for(const n of [1,2,3,4])test(`2017 Text ${n} preserves complete evidence and answers in two accessible panes`,async()=>{
  const {body}=parseDocument(await readFile(`content/english/reading-answers/2017-reading-text-${n}.md`,'utf8'));
  const html=renderToStaticMarkup(React.createElement(Markdown,{body,readingAnswers:true,readingComparison:true}));
  assert.match(html,/class="reading-comparison-grid"/);
  assert.equal((html.match(/class="reading-section reading-comparison-panel [^"]+"[^>]+role="region"/g)||[]).length,2);
  assert.ok(html.indexOf('reading-comparison-passage')<html.indexOf('reading-comparison-questions'));
  for(let q=16+n*5;q<=20+n*5;q++) {
    assert.equal((html.match(new RegExp(`id="q${q}"`,'g'))||[]).length,1);
    assert.equal((html.match(new RegExp(`id="evidence-q${q}"`,'g'))||[]).length,1);
    assert.ok(html.includes(`href="#evidence-q${q}"`));
    assert.ok(html.includes(`href="#q${q}"`));
  }
  assert.equal((html.match(/class="reading-options"/g)||[]).length,5);
  assert.match(html,/考场阅读过程/);
  assert.match(html,/阅读技巧提炼/);
  assert.match(html,/<details class="reading-paragraph-notes">\s*<summary>/);
  const regular=renderToStaticMarkup(React.createElement(Markdown,{body,readingAnswers:true}));
  assert.doesNotMatch(regular,/reading-comparison-grid|reading-paragraph-notes/);
});
