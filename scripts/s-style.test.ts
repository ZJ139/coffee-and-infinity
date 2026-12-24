import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from '../src/Markdown';

test('S boxes separate soft-line titles from statements and preserve math and anchors', () => {
  const body = '## 3.1.1 判据\n\n> **定理 3.1.1（判据）**\n> 正文 $x>0$。\n>\n> 另一段。\n\n> **例 3.1.1**\n> 例题。\n\n> **题意辨析：条件**\n> 条件。\n\n> 普通引文。';
  const plain = renderToStaticMarkup(createElement(Markdown, {body}));
  const styled = renderToStaticMarkup(createElement(Markdown, {body, pageStyle: 's'}));
  assert.match(styled, /class="s-box-title"><strong>定理 3\.1\.1（判据）<\/strong><\/div><div class="s-box-body">\s*<p>正文/);
  assert.match(styled, /s-box-example/);
  assert.match(styled, /s-box-caution/);
  assert.match(styled, /<blockquote>\s*<p>普通引文。<\/p>\s*<\/blockquote>/);
  assert.equal((styled.match(/另一段。/g) || []).length, 1);
  assert.deepEqual([...styled.matchAll(/<img[^>]+>/g)].map(m=>m[0]), [...plain.matchAll(/<img[^>]+>/g)].map(m=>m[0]));
  assert.deepEqual([...styled.matchAll(/<math[\s\S]*?<\/math>/g)].map(m=>m[0]), [...plain.matchAll(/<math[\s\S]*?<\/math>/g)].map(m=>m[0]));
  assert.deepEqual([...styled.matchAll(/ id="[^"]+"/g)].map(m=>m[0]), [...plain.matchAll(/ id="[^"]+"/g)].map(m=>m[0]));
  assert.doesNotMatch(plain, /class="s-box/);
});

test('S boxes also retain a separately paragraphed statement and leave unrecognized titles alone', () => {
  const body = '> **定义 1**\n>\n> 正文。\n\n> **引用者**\n> 原引文。';
  const html = renderToStaticMarkup(createElement(Markdown, {body, pageStyle: 's'}));
  assert.match(html, /s-box-body">\s*<p>正文。<\/p>/);
  assert.match(html, /<blockquote>\s*<p><strong>引用者<\/strong>\n原引文。<\/p>/);
  assert.doesNotMatch(html, /<p><\/p>/);
});

test('legacy formula, result and caution boxes use the same categories as the printed lectures', () => {
  const body = [
    '核心公式：系数与矩阵', '简单函数的平均逼近', 'Riemann–Lebesgue 引理', '下方图形与分布函数公式',
    '例 1（原稿）', '检查清单', '理论预告（尚待第二章证明）',
  ].map(title => '> **' + title + '**\n>\n> 正文。').join('\n\n');
  const html = renderToStaticMarkup(createElement(Markdown, {body, pageStyle: 's'}));
  assert.deepEqual([...html.matchAll(/class="s-box s-box-(\w+)"/g)].map(m => m[1]),
    ['theorem', 'theorem', 'theorem', 'theorem', 'example', 'caution', 'caution']);
  assert.equal((html.match(/<p>正文。<\/p>/g) ?? []).length, 7);
});

test('legacy paragraph labels style only the leading emphasis and preserve the entire mathematical argument', () => {
  const body = [
    '## 1 判据', '**定义**　设 $x>0$。', '**定理 1.1（判据）**　有', '$$\nx>0\n$$',
    '**证明：**由定义。', '**例　1**　参见 **定理 1.1**。', '**解**　略。', '**注意：** 检查条件。',
    '**定义域**', '**解题顺序：** 略。', '例如 **证明**。', '- **定理 1.2**', '> **引用者**\n> 原引文。',
  ].join('\n\n');
  const plain = renderToStaticMarkup(createElement(Markdown, {body}));
  const styled = renderToStaticMarkup(createElement(Markdown, {body, pageStyle: 's'}));
  assert.deepEqual([...styled.matchAll(/<strong class="(s-\w+)">/g)].map(m => m[1]),
    ['s-statement', 's-statement', 's-proof', 's-example', 's-proof', 's-example']);
  assert.equal(styled.replace(' data-page-style="s"', '').replace(/ class="s-(statement|example|proof)"/g, ''), plain);
});

test('only a result label’s Latin names get a lighter cut, leaving prose and math intact', () => {
  const body = '## 1 Cauchy 不等式\n\n> **Riemann–Lebesgue 引理**\n> Riemann 正文。\n\n**定理 2（Hölder 不等式）**　正文 $x>0$。';
  const html = renderToStaticMarkup(createElement(Markdown, {body, pageStyle:'s'}));
  assert.deepEqual([...html.matchAll(/<span class="theorem-latin">([^<]+)<\/span>/g)].map(m=>m[1]),
    ['Cauchy','Riemann–Lebesgue','Hölder']);
  assert.ok(html.includes('Riemann 正文。'));
  assert.ok(html.includes('定理 2（'));
  assert.equal((html.match(/<math\b/g)||[]).length,1);
});
