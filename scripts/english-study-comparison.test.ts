import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from '../src/Markdown';
import {parseDocument} from '../src/content';

for(const year of [2017,2018])for(const n of [1,2,3,4])test(`${year} Text ${n} preserves complete evidence and answers in two accessible panes`,async()=>{
  const {body}=parseDocument(await readFile(`content/english/reading-answers/${year}-reading-text-${n}.md`,'utf8'));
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

test('2018 writing renders the original figure and keeps letter and essay formats distinct', async()=>{
  const bodies=await Promise.all(['short','long'].map(async kind=>
    parseDocument(await readFile(`content/english/writing/article-v0-${kind}-2018.md`,'utf8')).body));
  const [letter,essay]=bodies.map(body=>renderToStaticMarkup(React.createElement(Markdown,{body,writingExam:true})));
  assert.match(letter,/<blockquote class="exam-writing-letter">/);
  assert.match(letter,/<p class="exam-writing-signoff">Yours sincerely,/);
  assert.doesNotMatch(letter,/exam-writing-essay/);
  assert.match(essay,/<img[^>]+src="\/writing-prompts\/2018-figure.webp"[^>]+width="1163"[^>]+height="1002"/);
  assert.match(essay,/<blockquote class="exam-writing-essay">/);
  assert.doesNotMatch(essay,/exam-writing-letter|exam-writing-signoff/);
  const normal=renderToStaticMarkup(React.createElement(Markdown,{body:bodies[0]}));
  assert.doesNotMatch(normal,/exam-writing-letter|exam-writing-signoff/);
});
