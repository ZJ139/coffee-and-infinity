import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {execFileSync} from 'node:child_process';
import {loadEntries} from '../src/content';
import {entryUrl} from '../src/model';
import {NumericalAnalysisDirectory} from '../src/NumericalAnalysisDirectory';
import catalog from '../src/numericalAnalysisCatalog.json';

test('numerical analysis follows the 14 printed chapters, with 5.7.1 and 5.7.2 nested',()=>{
  assert.deepEqual(catalog.chapters.map(c=>c.sections.length),[8,10,5,5,11,6,8,6,6,7,7,13,8,6]);
  assert.deepEqual(catalog.chapters.map(c=>c.exercises),[35,82,102,126,175,195,220,248,273,288,307,355,381,414]);
  const all=catalog.chapters.flatMap(c=>c.sections);
  assert.equal(all.length,catalog.total);
  assert.equal(new Set(all.map(s=>s.sourcePath)).size,106);
  for(const chapter of catalog.chapters)chapter.sections.forEach((s,i)=>{
    assert.equal(s.number,chapter.number+'.'+(i+1));
    assert.ok(s.page<chapter.exercises || s.page===chapter.exercises);
    if(i)assert.ok(chapter.sections[i-1].page<=s.page);
  });
  assert.deepEqual(all.flatMap(s=>s.subsections??[]).map(s=>s.number),['5.7.1','5.7.2']);
  assert.deepEqual(catalog.appendices.map(s=>s.page),[419,423]);
});
test('numerical analysis only links real notes and attachments, with a connected reading sequence',async()=>{
  const empty=renderToStaticMarkup(createElement(NumericalAnalysisDirectory,{items:[]}));
  assert.doesNotMatch(empty,/href="\/(notes|files)\//);
  const items=await loadEntries('content');
  const html=renderToStaticMarkup(createElement(NumericalAnalysisDirectory,{items}));
  const notes=items.filter(e=>e.sourcePath.startsWith('notes/numerical-analysis/'));
  const sections=catalog.chapters.flatMap(c=>c.sections).filter(s=>notes.some(n=>n.sourcePath===s.sourcePath));
  const sequence=['notes/numerical-analysis/introduction.md',...sections.map(s=>s.sourcePath)];
  assert.ok(html.includes('已发布 '+sections.length+' / 106 节'));
  assert.equal(sections.length,catalog.total);
  const get=(path:string)=>{const e=notes.find(n=>n.sourcePath===path);assert.ok(e,path);return e};
  const lectures=sequence.map(get);
  lectures.forEach((e,i)=>{
    assert.equal(e.mathFont,'cm-ams');
    assert.match(e.body,/七分钟独立思考/);
    assert.ok(e.attachmentPath && html.includes('/files/'+e.attachmentPath));
    assert.ok(html.includes(entryUrl(e)+'/'));
    if(i){
      assert.equal((e.body.match(/^### 问题 [A-D]/gm)||[]).length,4);
      assert.ok(e.body.includes(entryUrl(lectures[i-1])+'/'));
      assert.ok(lectures[i-1].body.includes(entryUrl(e)+'/'));
    }
  });
  assert.deepEqual(lectures.flatMap(e=>[...e.body.matchAll(/^### 习题 (1\.\d+)/gm)].map(m=>m[1])),
    ['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','1.9','1.10','1.11','1.12']);
  const chapterTwo=lectures.slice(9,19);
  assert.deepEqual(chapterTwo.map(e=>e.sourcePath),catalog.chapters[1].sections.map(s=>s.sourcePath));
  assert.deepEqual(chapterTwo.flatMap(e=>[...e.body.matchAll(/^### 习题 (2\.\d+)/gm)].map(m=>m[1])),
    Array.from({length:15},(_,i)=>'2.'+(i+1)));
  const chapterThree=lectures.slice(19,24);
  assert.deepEqual(chapterThree.map(e=>e.sourcePath),catalog.chapters[2].sections.map(s=>s.sourcePath));
  const third=chapterThree.map(e=>e.body).join('\n');
  assert.deepEqual([...third.matchAll(/^### 习题 (3\.\d+)/gm)].map(m=>m[1]),
    Array.from({length:8},(_,i)=>'3.'+(i+1)));
  for(const [kind,n] of [['定义',6],['例',3],['定理',7]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 3\\.(\\d+)','gm');
    assert.deepEqual([...third.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const chapterFour=lectures.slice(24,29);
  assert.deepEqual(chapterFour.map(e=>e.sourcePath),catalog.chapters[3].sections.map(s=>s.sourcePath));
  const fourth=chapterFour.map(e=>e.body).join('\n');
  // The exercises follow their respective methods in the lectures, and
  // appear in textbook order in the index.
  const numbers=Array.from({length:9},(_,i)=>'4.'+(i+1));
  assert.deepEqual([...fourth.matchAll(/^### 习题 (4\.\d+)/gm)].map(m=>m[1]).sort(),numbers);
  const review=get('notes/numerical-analysis/review.md').body;
  assert.deepEqual([...review.matchAll(/^- \[习题 (4\.\d+)/gm)].map(m=>m[1]),numbers);
  for(const [kind,n] of [['引理',2],['定义',6],['例',5],['定理',5]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 4\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...fourth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const spectral=lectures.slice(29,40);
  assert.deepEqual(spectral.map(e=>e.sourcePath),catalog.chapters[4].sections.map(s=>s.sourcePath));
  const fifth=spectral.map(e=>e.body).join('\n');
  const covered=Array.from({length:13},(_,i)=>'5.'+(i+1));
  assert.deepEqual([...fifth.matchAll(/^### 习题 (5\.\d+)/gm)].map(m=>m[1]).sort((a,b)=>a.length-b.length||a.localeCompare(b)),covered);
  assert.deepEqual([...review.matchAll(/^- \[习题 (5\.\d+)/gm)].map(m=>m[1]),covered);
  for(const [kind,n] of [['引理',4],['定义',7],['例',11],['定理',16]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 5\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...fifth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const qr=spectral[6];
  for(const sub of catalog.chapters[4].sections[6].subsections??[]){
    assert.ok(qr.body.includes('## '+sub.number+' '+sub.title));
  }
  const interpolation=lectures.slice(40,46);
  assert.deepEqual(interpolation.map(e=>e.sourcePath),catalog.chapters[5].sections.map(s=>s.sourcePath));
  const sixth=interpolation.map(e=>e.body).join('\n');
  const exercises=Array.from({length:12},(_,i)=>'6.'+(i+1));
  assert.deepEqual([...sixth.matchAll(/^### 习题 (6\.\d+)/gm)].map(m=>m[1])
    .sort((a,b)=>a.length-b.length||a.localeCompare(b)),exercises);
  assert.deepEqual([...review.matchAll(/^- \[习题 (6\.\d+)/gm)].map(m=>m[1]),exercises);
  for(const [kind,n] of [['引理',1],['定义',4],['例',3],['定理',5],['推论',1]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 6\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...sixth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const integration=lectures.slice(46,54);
  assert.deepEqual(integration.map(e=>e.sourcePath),catalog.chapters[6].sections.map(s=>s.sourcePath));
  const seventh=integration.map(e=>e.body).join('\n');
  const quadrature=Array.from({length:13},(_,i)=>'7.'+(i+1));
  assert.deepEqual([...seventh.matchAll(/^### 习题 (7\.\d+)/gm)].map(m=>m[1])
    .sort((a,b)=>a.length-b.length||a.localeCompare(b)),quadrature);
  assert.deepEqual([...review.matchAll(/^- \[习题 (7\.\d+)/gm)].map(m=>m[1]),quadrature);
  for(const [kind,n] of [['定义',3],['定理',4],['注',1]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 7\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...seventh.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const approximation=lectures.slice(54,60);
  assert.deepEqual(approximation.map(e=>e.sourcePath),catalog.chapters[7].sections.map(s=>s.sourcePath));
  const eighth=approximation.map(e=>e.body).join('\n');
  const targets=Array.from({length:12},(_,i)=>'8.'+(i+1));
  assert.deepEqual([...eighth.matchAll(/^### 习题 (8\.\d+)/gm)].map(m=>m[1])
    .sort((a,b)=>a.length-b.length||a.localeCompare(b)),targets);
  assert.deepEqual([...review.matchAll(/^- \[习题 (8\.\d+)/gm)].map(m=>m[1]),targets);
  for(const [kind,n] of [['定义',2],['例',3],['引理',2],['定理',7],['推论',1]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 8\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...eighth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const projections=lectures.slice(60,66);
  assert.deepEqual(projections.map(e=>e.sourcePath),catalog.chapters[8].sections.map(s=>s.sourcePath));
  const ninth=projections.map(e=>e.body).join('\n');
  const nineTargets=Array.from({length:10},(_,i)=>'9.'+(i+1));
  assert.deepEqual([...ninth.matchAll(/^### 习题 (9\.\d+)/gm)].map(m=>m[1])
    .sort((a,b)=>a.length-b.length||a.localeCompare(b)),nineTargets);
  assert.deepEqual([...review.matchAll(/^- \[习题 (9\.\d+)/gm)].map(m=>m[1]),nineTargets);
  for(const [kind,n] of [['定义',4],['例',8],['引理',1],['定理',5]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 9\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...ninth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const gaussian=lectures.slice(66,73);
  assert.deepEqual(gaussian.map(e=>e.sourcePath),catalog.chapters[9].sections.map(s=>s.sourcePath));
  const tenth=gaussian.map(e=>e.body).join('\n');
  const tenTargets=Array.from({length:9},(_,i)=>'10.'+(i+1));
  assert.deepEqual([...tenth.matchAll(/^### 习题 (10\.\d+)/gm)].map(m=>m[1]).sort(),tenTargets);
  assert.deepEqual([...review.matchAll(/^- \[习题 (10\.\d+)/gm)].map(m=>m[1]),tenTargets);
  for(const [kind,n] of [['定义',1],['例',2],['定理',2]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 10\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...tenth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const splines=lectures.slice(73,80);
  assert.deepEqual(splines.map(e=>e.sourcePath),catalog.chapters[10].sections.map(s=>s.sourcePath));
  const eleventh=splines.map(e=>e.body).join('\n');
  const elevenTargets=Array.from({length:7},(_,i)=>'11.'+(i+1));
  assert.deepEqual([...eleventh.matchAll(/^### 习题 (11\.\d+)/gm)].map(m=>m[1]).sort(),elevenTargets);
  assert.deepEqual([...review.matchAll(/^- \[习题 (11\.\d+)/gm)].map(m=>m[1]),elevenTargets);
  for(const [kind,n] of [['定义',3],['例',3],['引理',1],['定理',5]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 11\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...eleventh.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const ode=lectures.slice(80,93);
  assert.deepEqual(ode.map(e=>e.sourcePath),catalog.chapters[11].sections.map(s=>s.sourcePath));
  const twelfth=ode.map(e=>e.body).join('\n');
  const twelveTargets=Array.from({length:19},(_,i)=>'12.'+(i+1));
  assert.deepEqual([...twelfth.matchAll(/^### 习题 (12\.\d+)/gm)].map(m=>m[1]).sort(),[...twelveTargets].sort());
  assert.deepEqual([...review.matchAll(/^- \[习题 (12\.\d+)/gm)].map(m=>m[1]),twelveTargets);
  for(const [kind,n] of [['定义',8],['例',7],['定理',6],['引理',1]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 12\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...twelfth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const boundary=lectures.slice(93,101);
  assert.deepEqual(boundary.map(e=>e.sourcePath),catalog.chapters[12].sections.map(s=>s.sourcePath));
  const thirteenth=boundary.map(e=>e.body).join('\n');
  const thirteenTargets=Array.from({length:9},(_,i)=>'13.'+(i+1));
  assert.deepEqual([...thirteenth.matchAll(/^### 习题 (13\.\d+)/gm)].map(m=>m[1]).sort(),thirteenTargets);
  assert.deepEqual([...review.matchAll(/^- \[习题 (13\.\d+)/gm)].map(m=>m[1]),thirteenTargets);
  for(const [kind,n] of [['定义',2],['引理',2],['定理',9]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 13\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...thirteenth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  const fem=lectures.slice(101);
  assert.deepEqual(fem.map(e=>e.sourcePath),catalog.chapters[13].sections.map(s=>s.sourcePath));
  const fourteenth=fem.map(e=>e.body).join('\n');
  const fourteenTargets=Array.from({length:10},(_,i)=>'14.'+(i+1));
  assert.deepEqual([...fourteenth.matchAll(/^### 习题 (14\.\d+)/gm)].map(m=>m[1]).sort(),[...fourteenTargets].sort());
  assert.deepEqual([...review.matchAll(/^- \[习题 (14\.\d+)/gm)].map(m=>m[1]),fourteenTargets);
  for(const [kind,n] of [['定义',4],['定理',7],['引理',1],['推论',2],['例',1]] as const){
    const pattern=new RegExp('^\\*\\*'+kind+' 14\\.(\\d+)(?=（|\\*\\*)','gm');
    assert.deepEqual([...fourteenth.matchAll(pattern)].map(m=>Number(m[1])),Array.from({length:n},(_,i)=>i+1));
  }
  for(const e of fem)assert.equal((e.body.match(/^!\[/gm)||[]).length,1);
  assert.equal((review.match(/^- \[习题 \d+\.\d+/gm)||[]).length,158);
  assert.equal((html.match(/>本章习题与解答</g)||[]).length,14);
  assert.ok(lectures[0].body.includes(entryUrl(fem[5])+'/'));
  assert.ok(fem[5].body.includes(entryUrl(lectures[0])+'/'));
  assert.doesNotMatch(fem[5].body,/下一讲/);
  assert.match(html,/id="fem-experiment"/);
  assert.ok(html.includes('/fem-mesh.js'));
  for(const e of fem.slice(4))assert.ok(e.body.includes('/math/numerical-analysis/#fem-experiment'));
  assert.match(html,/id="boundary-experiment"/);
  assert.ok(html.includes('/boundary-mesh.js'));
  for(const e of [boundary[2],boundary[7]])assert.ok(e.body.includes('/math/numerical-analysis/#boundary-experiment'));
  assert.match(html,/id="stiff-experiment"/);
  assert.ok(html.includes('/stiff-modes.js'));
  for(const e of [ode[10],ode[11]])assert.ok(e.body.includes('/math/numerical-analysis/#stiff-experiment'));
  assert.match(html,/id="ode-experiment"/);
  assert.ok(html.includes('/ode-steps.js'));
  for(const e of [ode[1],ode[3],ode[4]])assert.ok(e.body.includes('/math/numerical-analysis/#ode-experiment'));
  assert.match(html,/id="spline-experiment"/);
  assert.ok(html.includes('/spline-endpoints.js'));
  for(const e of [splines[0],splines[3]])assert.ok(e.body.includes('/math/numerical-analysis/#spline-experiment'));
  assert.match(html,/id="gauss-experiment"/);
  assert.ok(html.includes('/gauss-nodes.js'));
  assert.ok(gaussian[0].body.includes('/math/numerical-analysis/#gauss-experiment'));
  assert.match(html,/id="projection-experiment"/);
  assert.ok(html.includes('/weighted-projection.js'));
  assert.ok(projections[0].body.includes('/math/numerical-analysis/#projection-experiment'));
  assert.match(html,/id="minimax-experiment"/);
  assert.ok(html.includes('/minimax.js'));
  assert.ok(approximation[2].body.includes('/math/numerical-analysis/#minimax-experiment'));
  assert.match(html,/id="romberg-experiment"/);
  assert.ok(html.includes('/romberg.js'));
  assert.ok(integration[4].body.includes('/cs/computing/trapezoid/'));
  assert.ok(integration[6].body.includes('/math/numerical-analysis/#romberg-experiment'));
  assert.match(html,/id="runge-experiment"/);
  assert.ok(html.includes('/runge-nodes.js'));
  assert.ok(interpolation[2].body.includes('/math/numerical-analysis/#runge-experiment'));
  assert.match(html,/id="shift-experiment"/);
  assert.ok(html.includes('/qr-shift.js'));
  assert.match(html,/id="jacobi-experiment"/);
  assert.ok(html.includes('/jacobi-rotation.js'));
  assert.match(html,/id="circle-experiment"/);
  assert.ok(html.includes('/newton-circle.js'));
  assert.match(html,/id="green-experiment"/);
  assert.ok(html.includes('/green-column.js'));
  assert.match(html,/id="lu-experiment"/);
  assert.match(html,/id="condition-experiment"/);
  assert.ok(html.includes('/condition-number.js'));
  assert.ok(html.includes(entryUrl(get('notes/numerical-analysis/review.md'))+'/'));
  assert.doesNotMatch(html,/等待参考教材/);
});
test('verify iteration tables, LU, sensitivity, Hilbert systems, least squares, special matrices, nonlinear systems, eigenvalues, interpolation, quadrature, minimax, orthogonal projection, Gauss rules, splines, ODE methods, boundary values and finite elements',()=>{
  execFileSync('python3',['scripts/check-numerical-analysis.py'],{stdio:'pipe'});
});
