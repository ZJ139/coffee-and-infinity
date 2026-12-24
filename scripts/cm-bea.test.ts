import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {cmBeaMath,copyCMBeaMathAssets,precompileCMBeaMath,formulaSVGPaddingEm} from '../src/cmBeaMath';
import {latexMath} from '../src/latexMath';
import {loadEntries} from '../src/content';
import {LouBatchArticle} from '../src/LouAnalysisDirectory';
import Markdown from '../src/Markdown';

test('CM bea keeps normal, upright bold and oblique bold symbols distinct',()=>{
  for (const [tex,face] of [
    ['0','CMSS10'], [String.raw`\mathbf{0}`,'CMSSBX10'],
    ['x','CMSSI10'], [String.raw`\mathbf{x}`,'CMSSBX10'],
    [String.raw`\boldsymbol{x}`,'LMSans10-BoldOblique'],
    [String.raw`\boldsymbol{\alpha}`,'CMMIB10'],
  ]){
    const {fonts}=cmBeaMath(tex,false);
    assert.ok(fonts.includes(face),tex+' needs '+face+' but got '+fonts.join(', '));
  }
});

test('CM bea matches classic Beamer math metrics and embedded fonts',async()=>{
  const work=await mkdtemp(path.join(tmpdir(),'bea-reference-'));
  const tex=String.raw`f(x)+f'(x)+f''(x)+f'''(x)+f^2(x)+f_n(x)+\sin x+\alpha+\int_0^1 t\,dt`;
  try{
    await writeFile(path.join(work,'reference.tex'),String.raw`\documentclass[10pt]{beamer}
\usepackage[OT1]{fontenc}\renewcommand\sfdefault{cmss}
\usepackage{amsmath,amssymb}
\newsavebox{\sample}\begin{document}
\sbox{\sample}{$\displaystyle ${tex}$}
\typeout{METRICS: \the\wd\sample,\the\ht\sample,\the\dp\sample}
\usebox{\sample}\end{document}`);
    execFileSync('xelatex',['-no-shell-escape','-interaction=batchmode','-halt-on-error','reference.tex'],{cwd:work,stdio:'pipe',timeout:30000});
    const log=await readFile(path.join(work,'reference.log'),'utf8');
    const expected=log.match(/METRICS: ([^\n]+)/)![1].split(',').map(parseFloat);
    const got=cmBeaMath(tex,true);
    [got.width,got.height,got.depth].forEach((v,i)=>assert.ok(Math.abs(v*10-expected[i])<0.001));
    const names=execFileSync('pdffonts',['reference.pdf'],{cwd:work,encoding:'utf8'}).trim().split('\n').slice(2).map(line=>line.split(/\s+/)[0].replace(/^[A-Z]{6}\+/,''));
    assert.deepEqual([...got.fonts].sort(),names.sort());
    assert.ok(got.fonts.some(f=>f.startsWith('CMSSI')));
    assert.ok(got.fonts.includes('CMEX10'));
    assert.notEqual(got.id,latexMath(tex,true).id,'Font variants must not share cache entries');
  }finally{await rm(work,{recursive:true,force:true});}
});

test('CM bea retains italic correction and classic fonts with fontspec already loaded',async()=>{
  const work=await mkdtemp(path.join(tmpdir(),'bea-text-fonts-'));
  const tex=String.raw`f'(x)+f''(x)+f^2(x)+f_n(x)`;
  try{
    const style=path.resolve('assets/tex/cm-bea').split(path.sep).join('/');
    await writeFile(path.join(work,'reference.tex'),String.raw`\documentclass[10pt]{article}
\usepackage{fontspec}\setmainfont{Latin Modern Roman}\setsansfont{Latin Modern Sans}
\usepackage{${style}}
\pagestyle{empty}\newsavebox{\sample}\begin{document}
\sbox{\sample}{$\displaystyle ${tex}$}
\typeout{METRICS: \the\wd\sample,\the\ht\sample,\the\dp\sample}
\typeout{FCORRECTION: \the\fontcharic\textfont\sympureletters102}
\noindent\usebox{\sample}\end{document}`);
    execFileSync('xelatex',['-no-shell-escape','-interaction=batchmode','-halt-on-error','reference.tex'],{cwd:work,stdio:'pipe',timeout:30000});
    const log=await readFile(path.join(work,'reference.log'),'utf8');
    const expected=log.match(/METRICS: ([^\n]+)/)![1].split(',').map(parseFloat);
    const got=cmBeaMath(tex,true);
    [got.width,got.height,got.depth].forEach((v,i)=>assert.ok(Math.abs(v*10-expected[i])<0.001));
    assert.ok(parseFloat(log.match(/FCORRECTION: ([^\n]+)/)![1])>0,'Oblique f needs its native italic correction before primes and opening delimiters');
    assert.ok(got.fonts.includes('CMSSI10'));
    assert.ok(got.fonts.includes('CMSS10'));
    assert.ok(got.fonts.every(font=>!font.startsWith('LMSans')&&!font.startsWith('CMR')));
  }finally{await rm(work,{recursive:true,force:true});}
});

test('SVG places primes and opening parentheses after the oblique f overhang',async()=>{
  const work=await mkdtemp(path.join(tmpdir(),'bea-f-spacing-'));
  try{
    const f=cmBeaMath('f',false);
    for(const tex of ['f(x)',"f'(x)","f''(x)","f'''(x)"]){
      const math=cmBeaMath(tex,false);
      copyCMBeaMathAssets(work);
      const svg=await readFile(path.join(work,math.id+'.svg'),'utf8');
      const positions=[...svg.matchAll(/<use\b[^>]*\bx="([^"]+)"\s+y="([^"]+)"/g)].map(match=>Number(match[1]));
      assert.ok(positions.length>=2);
      // The previous TU font placed the prime/parenthesis directly at f's
      // advance, on top of its hook. Check the rendered placement, not just
      // the font's advertised italic-correction value.
      assert.ok(positions[1]-positions[0]>=f.width*10*72/72.27-0.05,`Missing italic correction in ${tex}`);
    }
  }finally{await rm(work,{recursive:true,force:true});}
});

test('CM bea keeps full short glyphs, exact scale and depth inside padded viewports',async()=>{
  const work=await mkdtemp(path.join(tmpdir(),'bea-scale-'));
  try{
    const emToPdfPoints=10*72/72.27;
    const bleed=formulaSVGPaddingEm*emToPdfPoints;
    for(const tex of ['p','x','f','r','0','1','j',String.raw`\hat f`]){
      const one=cmBeaMath(tex,false),two=cmBeaMath(`${tex}+${tex}`,false);
      copyCMBeaMathAssets(work);
      const a=await readFile(path.join(work,one.id+'.svg'),'utf8'),b=await readFile(path.join(work,two.id+'.svg'),'utf8');
      assert.equal(a.match(/<path\s+d="([^"]+)"/)?.[1],b.match(/<path\s+d="([^"]+)"/)?.[1]);
      // Previously f lost its entire hook and 0 lost its curved overshoot:
      // Cairo added a page clip through the glyph. No glyph should need one.
      assert.doesNotMatch(a,/<clipPath\b/,`Clipped ink in ${tex}`);
      const bounds=a.match(/viewBox="([^"]+)"/)![1].split(/\s+/).map(Number);
      assert.ok(Math.abs(bounds[2]-(one.width+2*formulaSVGPaddingEm)*emToPdfPoints)<0.03);
      assert.ok(Math.abs(bounds[3]-(one.height+one.depth+2*formulaSVGPaddingEm)*emToPdfPoints)<0.03);
      const use=a.match(/<use\b[^>]*\bx="([^"]+)"\s+y="([^"]+)"/)!;
      // Accents reposition the first glyph within the box; the other cases
      // retain their original x origin and baseline plus only the PDF bleed.
      if(!tex.startsWith('\\')){
        assert.ok(Math.abs(Number(use[1])-bleed)<0.03);
        assert.ok(Math.abs(Number(use[2])-one.height*emToPdfPoints-bleed)<0.03);
      }
    }
  }finally{await rm(work,{recursive:true,force:true});}
});

test('batched equations retain independent fonts, exact bounds and baselines',async()=>{
  const formulas:[string,boolean][]=[
    ['p+17',false],
    [String.raw`\frac{1}{19}+x_{n_j}`,true],
    [String.raw`\begin{aligned}A&=B\\&=C\end{aligned}\qquad(17)`,true],
    [String.raw`x\quad\text{为奇数}`,false],
  ];
  precompileCMBeaMath(formulas);
  const work=await mkdtemp(path.join(tmpdir(),'bea-batch-'));
  try{
    for(const [tex,display] of formulas){
      const batched=cmBeaMath(tex,display);
      const single=cmBeaMath(tex+'{}',display);
      assert.deepEqual([batched.width,batched.height,batched.depth],[single.width,single.height,single.depth]);
      assert.deepEqual(batched.fonts.sort(),single.fonts.sort());
      copyCMBeaMathAssets(work);
      const a=await readFile(path.join(work,batched.id+'.svg'),'utf8');
      const b=await readFile(path.join(work,single.id+'.svg'),'utf8');
      assert.equal(a.match(/viewBox="[^"]+"/)?.[0],b.match(/viewBox="[^"]+"/)?.[0]);
      assert.deepEqual([...a.matchAll(/<path\s+d="([^"]+)"/g)].map(m=>m[1]),[...b.matchAll(/<path\s+d="([^"]+)"/g)].map(m=>m[1]));
      assert.deepEqual([...a.matchAll(/<use\b[^>]*\bx="([^"]+)"\s+y="([^"]+)"/g)].map(m=>m.slice(1)),[...b.matchAll(/<use\b[^>]*\bx="([^"]+)"\s+y="([^"]+)"/g)].map(m=>m.slice(1)));
    }
    assert.throws(()=>precompileCMBeaMath([[String.raw`\input{/etc/passwd}`,false]]),/只允许标准数学/);
  }finally{await rm(work,{recursive:true,force:true});}
});

test('CM bea remains the default except explicit per-article choices',async()=>{
  const entries=await loadEntries(new URL('../content',import.meta.url).pathname);
  const selected=entries.filter(e=>e.mathFont==='cm-bea');
  const amsPaths=['notes/abstract-algebra/ch01-s1.md','notes/abstract-algebra/ch01-s2.md','notes/abstract-algebra/ch01-s3.md','notes/abstract-algebra/ch02-s1.md','notes/abstract-algebra/ch02-s2.md','notes/abstract-algebra/ch02-s3.md','notes/abstract-algebra/ch02-s4.md','notes/abstract-algebra/ch02-s5.md','notes/abstract-algebra/ch03-s1.md','notes/abstract-algebra/ch03-s2.md','notes/abstract-algebra/ch03-s3.md','notes/abstract-algebra/ch03-s4.md','notes/abstract-algebra/ch03-s5.md','notes/abstract-algebra/ch04-s1.md','notes/abstract-algebra/ch04-s2.md','notes/abstract-algebra/ch04-s3.md','notes/abstract-algebra/ch04-s4.md','notes/abstract-algebra/ch04-s5.md','notes/abstract-algebra/ch04-s6.md','notes/abstract-algebra/ch04-s7.md','notes/abstract-algebra/ch05-s1.md','notes/abstract-algebra/ch05-s2.md','notes/abstract-algebra/ch05-s3.md','notes/abstract-algebra/ch05-s4.md','notes/abstract-algebra/ch05-s5.md','notes/abstract-algebra/ch06-s1.md','notes/abstract-algebra/ch06-s2.md','notes/abstract-algebra/ch06-s3.md','notes/abstract-algebra/ch06-s4.md','notes/abstract-algebra/ch06-s5.md','notes/abstract-algebra/introduction.md','notes/abstract-algebra/review.md','essays/elementary-diophantine-approximation.md','essays/weyl-equidistribution.md','notes/conics-matrix-coordinate-transformations.md','notes/differential-geometry/ch02-s1.md','notes/differential-geometry/ch02-s3.md','notes/differential-geometry/ch02-s4.md','notes/differential-geometry/ch02-s5.md','notes/differential-geometry/ch02-s6.md','notes/differential-geometry/ch02-s7.md','notes/differential-geometry/ch02-s8.md','notes/differential-geometry/ch03-s1.md','notes/differential-geometry/ch03-s2.md','notes/differential-geometry/ch03-s3.md','notes/differential-geometry/ch03-s4.md','notes/differential-geometry/ch03-s5.md','notes/differential-geometry/ch03-s6.md','notes/differential-geometry/ch04-s1.md','notes/differential-geometry/ch04-s2.md','notes/differential-geometry/ch04-s3.md','notes/differential-geometry/ch04-s4.md','notes/differential-geometry/ch04-s5.md','notes/differential-geometry/ch04-s6.md','notes/differential-geometry/ch05-s1.md','notes/differential-geometry/ch05-s2.md','notes/differential-geometry/ch05-s3.md','notes/differential-geometry/ch05-s4.md','notes/differential-geometry/ch05-s5.md','notes/fourier-series.md'];
  // Daily challenges are an explicitly approved CM ams series. Validate both
  // the subject category and the stable numbered path; do not waive the font
  // assertion for unrelated articles or silently accept other math fonts.
  const dailyEntries=entries.filter(e=>e.section==='problems'&&
    (e.category==='daily-analysis'||e.category==='daily-algebra'));
  for(const e of dailyEntries){
    assert.match(e.sourcePath,e.category==='daily-analysis'
      ? /^problems\/daily-analysis-\d{3,}(?:-variant-\d+)?\.md$/
      : /^problems\/daily-algebra-\d{2,}(?:-variant-\d+)?\.md$/);
    assert.equal(e.mathFont,'cm-ams',e.sourcePath);
    assert.equal(e.pageStyle,'s',e.sourcePath);
  }
  amsPaths.push('notes/differential-geometry/ch06-s1.md','notes/differential-geometry/ch06-s2.md',
    'notes/differential-geometry/ch06-s3.md','notes/differential-geometry/ch06-s4.md',
    'notes/differential-geometry/ch06-s5.md','notes/differential-geometry/ch06-s6.md',
    'notes/differential-geometry/ch06-s7.md','notes/differential-geometry/ch06-s8.md',
    'notes/differential-geometry/ch06-s9.md','notes/differential-geometry/ch07-s1.md',
    'notes/differential-geometry/ch07-s2.md','notes/differential-geometry/ch07-s3.md',
    'notes/differential-geometry/ch07-s4.md','notes/differential-geometry/ch07-s5.md',
    'notes/differential-geometry/ch07-s6.md');
  amsPaths.push(...['introduction','ch01-s1','ch01-s2','ch01-s3','ch01-s4','ch01-s5','ch01-s6','ch01-s7','ch01-s8',
    'ch02-s1','ch02-s2','ch02-s3','ch02-s4','ch02-s5','ch02-s6','ch02-s7','ch02-s8','ch02-s9','ch02-s10',
    'ch03-s1','ch03-s2','ch03-s3','ch03-s4','ch03-s5',
    'ch04-s1','ch04-s2','ch04-s3','ch04-s4','ch04-s5',
    'ch05-s1','ch05-s2','ch05-s3','ch05-s4','ch05-s5','ch05-s6',
    'ch05-s7','ch05-s8','ch05-s9','ch05-s10','ch05-s11',
    'ch06-s1','ch06-s2','ch06-s3','ch06-s4','ch06-s5','ch06-s6',
    'ch07-s1','ch07-s2','ch07-s3','ch07-s4','ch07-s5','ch07-s6','ch07-s7','ch07-s8',
    'ch08-s1','ch08-s2','ch08-s3','ch08-s4','ch08-s5','ch08-s6',
    'ch09-s1','ch09-s2','ch09-s3','ch09-s4','ch09-s5','ch09-s6',
    'ch10-s1','ch10-s2','ch10-s3','ch10-s4','ch10-s5','ch10-s6','ch10-s7',
    'ch11-s1','ch11-s2','ch11-s3','ch11-s4','ch11-s5','ch11-s6','ch11-s7',
    'ch12-s1','ch12-s2','ch12-s3','ch12-s4','ch12-s5',
    'ch12-s6','ch12-s7','ch12-s8','ch12-s9','ch12-s10','ch12-s11','ch12-s12','ch12-s13',
    'ch13-s1','ch13-s2','ch13-s3','ch13-s4','ch13-s5','ch13-s6','ch13-s7','ch13-s8',
    'ch14-s1','ch14-s2','ch14-s3','ch14-s4','ch14-s5','ch14-s6','review'].map(id=>`notes/numerical-analysis/${id}.md`));
  amsPaths.push(...dailyEntries.map(e=>e.sourcePath));
  amsPaths.sort();
  assert.deepEqual(entries.filter(e=>e.mathFont==='cm-ams').map(e=>e.sourcePath).sort(),amsPaths);
  assert.deepEqual(entries.filter(e=>e.mathFont==='nt').map(e=>e.sourcePath),['notes/differential-geometry/ch01-s2.md']);
  assert.equal(selected.length,entries.length-amsPaths.length-1);
  const entry=selected.find(e=>e.sourcePath==='problems/lou-analysis-b-40.md')!;assert.equal(entry.attachmentPath,'problems/lou-analysis-b-40-cm-bea.pdf');
  const html=renderToStaticMarkup(createElement(LouBatchArticle,{entry}));
  assert.equal((html.match(/class="latex-svg"/g)||[]).length,269);
  assert.equal((html.match(/class="katex-display"/g)||[]).length,45);
  assert.match(html,/data-math-font="cm-bea"/);
  for(let n=275;n<=281;n++)assert.match(html,new RegExp(`id="问题-b${n}"`));
  assert.doesNotMatch(html,/katex-error/);
});

test('Markdown without font metadata uses real CM bea glyphs and metrics',()=>{
  const tex=String.raw`x_{n_j}+\frac{1}{2}+\alpha`;
  const formula=cmBeaMath(String.raw`x_{n_j}+\dfrac{1}{2}+\alpha`,false);
  assert.ok(formula.fonts.some(font=>font.startsWith('CMSSI')));
  const html=renderToStaticMarkup(createElement(Markdown,{body:`文字 $${tex}$，正文。`}));
  assert.match(html,/data-math-font="cm-bea"/);
  assert.ok(html.includes(`/math/${formula.id}.svg`));
  assert.ok(html.includes(`--math-baseline:-${formula.depth}em`));
  assert.match(html,/class="katex-mathml"/);
  assert.match(html,/class="math-inline-group"/);
});
