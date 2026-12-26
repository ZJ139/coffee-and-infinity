import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from '../src/Markdown';
import {MathLabel} from '../src/MathLabel';
import {mathLabelParts} from '../src/mathLabelText';

test('plain labels preserve names, references, code and paths',()=>{
  for(const text of [
    "Euler、d’Ocagne、Carlson's theorem、a.e.、s.t.",
    'A01、问题 B、p.2–3、NIST DLMF §25.12(i)、（b）',
    '`f(x)`、https://example.org/x、/notes/x、$$f(x)$$',
  ]) assert.deepEqual(mathLabelParts(text),[{text,math:false}]);
});

test('legacy math labels become TeX without reinterpreting explicit formulas',()=>{
  const parts=mathLabelParts("L²、Rⁿ、Gδ、sin θ、cos x、f′(x)、g″(t)、$\\sin x$");
  assert.deepEqual(parts.filter(p=>p.math).map(p=>p.text),[
    'L^{2}','\\mathbb{R}^{n}','G_\\delta','\\sin\\theta','\\cos x',"f'(x)","g''(t)",'\\sin x',
  ]);
  assert.equal(parts.filter(p=>!p.math).map(p=>p.text).join(''),'、'.repeat(7));
  const html=renderToStaticMarkup(createElement(MathLabel,{text:'[例](#intro) $\\cos x$'}));
  assert.match(html,/data-plain-label="\[例\]\(#intro\) \$\\cos x\$"/);
  assert.doesNotMatch(html,/<(?:p|a)\b/);
  assert.equal(html.match(/<annotation\b/g)?.length,1);
});

test('rendering math in a TOC leaves heading IDs, duplicate suffixes and links intact',()=>{
  const body='## 目次\n\n- [sin θ](#sin-θ)\n- [sin θ](#sin-θ-1)\n\n## sin θ\n\n## sin θ';
  const html=renderToStaticMarkup(createElement(Markdown,{body}));
  const ids=[...html.matchAll(/<h2 id="([^"]+)"/g)].map(m=>m[1]);
  const links=[...html.matchAll(/<a href="#([^"]+)"/g)].map(m=>decodeURIComponent(m[1]));
  assert.deepEqual(ids,['目次','sin-θ','sin-θ-1']);
  assert.deepEqual(links,ids.slice(1));
  assert.match(html,/<ul class="toc-list"/);
  assert.equal(html.match(/<mi data-math-operator="">sin<\/mi>/g)?.length,4);
});

test('Markdown typesets primes as superscripts and keeps code literal',()=>{
  const body='求 f′(x)，比较 $\\cos x$。\n\n`sin x`\n\n```python\nf(x)\n```';
  const html=renderToStaticMarkup(createElement(Markdown,{body}));
  assert.match(html,/<msup><mi>f<\/mi><mo[^>]*>′<\/mo><\/msup>/);
  assert.match(html,/<mi data-math-operator="">cos<\/mi>/);
  assert.equal(html.match(/<annotation\b/g)?.length,2);
  assert.equal(html.match(/<span\b(?=[^>]*class="katex")[^>]*data-math-label=/g)?.length,1);
  assert.equal(html.match(/class="math-inline-group"/g)?.length,2);
  assert.match(html,/<code>sin x<\/code>/);
  assert.match(html,/<pre><code class="language-python">f\(x\)\n<\/code><\/pre>/);
});

test('uppercase math names use their context and keep the original exercise labels',()=>{
  const labels=mathLabelParts('数学 A 类，B 组题，域 F 上的基，M 矩阵，性质N，Li₂');
  assert.deepEqual(labels.filter(p=>p.math).map(p=>p.text),['F','M','N','\\operatorname{Li}_2']);
  const body='二重对数 Li₂ 与 $\\operatorname{rank} A$、$AB$';
  const html=renderToStaticMarkup(createElement(Markdown,{body}));
  assert.equal(html.match(/data-math-operator=/g)?.length,2);
  assert.match(html,/<mi>A<\/mi><mi>B<\/mi>/);
});
