import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from '../src/Markdown';

const render = (body:string, englishCategory?: string) =>
  renderToStaticMarkup(createElement(Markdown, {body, englishCategory}));

test('template slots preserve copyable text and respect Markdown and section boundaries', () => {
  const body = [
    '## 模板', '> Choose [a person] and [a place]. See [a link](https://example.com) or `[code]`.',
    '## 范文', '> A different [word] in ordinary prose.', '中文解释。',
  ].join('\n\n');
  const html = render(body, 'writing');
  assert.deepEqual([...html.matchAll(/<mark class="writing-slot">(.*?)<\/mark>/g)].map(m=>m[1]),
    ['[a person]', '[a place]']);
  assert.match(html, /<blockquote lang="en">/);
  assert.match(html, /href="https:\/\/example.com"/);
  assert.match(html, /<code>\[code\]<\/code>/);
  assert.match(html, /<p>中文解释。<\/p>/);
  assert.doesNotMatch(render(body, 'translation'), /writing-slot/);
  assert.doesNotMatch(render(body), /writing-slot|lang="en"/);
});

test('bilingual examples keep the original, emphasis, translation and links together', () => {
  const body = [
    '## Text 2', '**第 2 段**', 'An *example* with [a link](#text-2).', '**直译**　带有链接的例子。',
    '> The story continues.', '**译文**：故事还在继续。', '**第 3 段**', 'A separate sentence.',
  ].join('\n\n');
  const html = render(body,'translation');
  assert.equal((html.match(/class="english-example"/g) ?? []).length, 2);
  assert.equal((html.match(/class="translation-note"/g) ?? []).length, 2);
  assert.match(html, /<p lang="en">An <em>example<\/em> with <a href="#text-2"/);
  assert.match(html, /<\/div>\s*<p><strong>第 3 段<\/strong><\/p>\s*<p lang="en">A separate sentence/);
});
