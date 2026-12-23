import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import catalog from '../src/abstractAlgebraCatalog.json';
import {AbstractAlgebraDirectory,abstractAlgebraUrl} from '../src/AbstractAlgebraDirectory';
import {Article,Home,MathOverview} from '../src/components';
import {loadEntries,type PublicEntry} from '../src/content';
import {entryUrl} from '../src/model';

const sections=catalog.chapters.map(c=>c.sections).flat();
const render=(items:PublicEntry[])=>renderToStaticMarkup(createElement(AbstractAlgebraDirectory,{items}));
let course:Promise<PublicEntry[]>|undefined;
const loadCourse=()=>course??=loadEntries('content').then(items=>items.filter(e=>e.sourcePath.startsWith('notes/abstract-algebra/')));

test('abstract algebra preserves the six chapters, section order and printed page references',()=>{
  assert.deepEqual(catalog.chapters.map(c=>c.sections.length),[3,5,5,7,5,5]);
  assert.deepEqual(catalog.chapters.map(c=>c.exercisePage),[11,38,70,96,112,128]);
  assert.equal(catalog.total,30);
  assert.equal(new Set(sections.map(s=>s.sourcePath)).size,catalog.total);
  for(const chapter of catalog.chapters)chapter.sections.forEach((s,i)=>{
    assert.equal(s.number,chapter.number+'.'+(i+1));
    assert.ok(s.page<chapter.exercisePage);
    if(i)assert.ok(s.page>chapter.sections[i-1].page);
    assert.ok(['accepted','pending','unpublished'].includes(s.acceptance));
  });
});

test('course is reachable from both menus and missing lectures never create links or credit',()=>{
  for(const page of [Home,MathOverview]){
    const html=renderToStaticMarkup(createElement(page,{items:[]}));
    assert.ok(html.includes('href="'+abstractAlgebraUrl+'"'));
  }
  const empty=render([]);
  assert.match(empty,/正文验收进度 0 \/ 30/);
  assert.match(empty,/下一节 §1\.1 集合及其运算/);
  assert.doesNotMatch(empty,/href="\/(notes|files)\//);
  assert.equal((empty.match(/id="section-/g)||[]).length,30);
  for(const c of catalog.chapters){
    assert.ok(empty.includes('href="#chapter-'+c.number+'"'));
    assert.ok(empty.includes('id="chapter-'+c.number+'"'));
  }
});

test('course links resolve to published sources, attachments and exercise anchors',async()=>{
  const items=await loadCourse();
  const html=render(items);
  const byPath=new Map(items.map(e=>[e.sourcePath,e]));
  const accepted=sections.filter(s=>s.acceptance==='accepted' && byPath.get(s.sourcePath)?.attachmentPath);
  assert.ok(html.includes('正文验收进度 '+accepted.length+' / 30'));
  const published=sections.filter(s=>byPath.has(s.sourcePath));
  assert.ok(html.includes('已提供 '+published.length+' 节'));
  const next=sections.find(s=>!byPath.has(s.sourcePath));
  if(next)assert.ok(html.includes('下一节 §'+next.number+' '+next.title));
  for(const path of [catalog.introduction.sourcePath,...published.map(s=>s.sourcePath),'notes/abstract-algebra/review.md']){
    const entry=byPath.get(path);
    assert.ok(entry,path);
    assert.ok(html.includes('href="'+entryUrl(entry)+'/"'));
    if(!path.endsWith('/review.md')){
      assert.ok(entry.attachmentPath?.endsWith('.pdf'));
      assert.ok(html.includes('href="/files/'+entry.attachmentPath+'"'));
    }
    // Render only the headings. The shared Markdown pipeline assigns the fragment IDs.
    const body=entry.body.split('\n').filter(line=>line.startsWith('## ')).join('\n\n');
    const article=renderToStaticMarkup(createElement(Article,{entry:{...entry,body},items}));
    assert.ok(article.includes('href="'+abstractAlgebraUrl+'">抽象代数</a>'));
    assert.ok(article.includes('href="'+abstractAlgebraUrl+'">返回抽象代数目录</a>'));
    const section=published.find(s=>s.sourcePath===path);
    if(section){
      assert.ok('exerciseAnchor' in section && 'challengeAnchor' in section);
      const ids=[section.exerciseAnchor,section.challengeAnchor];
      if(section.number==='1.1')assert.deepEqual(ids,['116-教材习题全解','117-原创进阶问题']);
      for(const id of ids){
        assert.ok(id);
        assert.ok(html.includes('href="'+entryUrl(entry)+'/#'+id+'"'));
        assert.ok(article.includes('id="'+id+'"'));
      }
    }
  }
  for(const s of sections){
    const note=byPath.get(s.sourcePath);
    assert.equal(Boolean(note),s.acceptance!=='unpublished',s.sourcePath);
    if(note)assert.ok(note.attachmentPath?.endsWith('.pdf'));
  }
});

test('§1.2 follows §1.1 in both directions and covers all mapping exercises',async()=>{
  const items=await loadCourse();
  const first=items.find(e=>e.sourcePath==='notes/abstract-algebra/ch01-s1.md');
  const second=items.find(e=>e.sourcePath==='notes/abstract-algebra/ch01-s2.md');
  assert.ok(first && second);
  assert.ok(first.body.includes(']('+entryUrl(second)+'/)'));
  assert.ok(second.body.includes(']('+entryUrl(first)+'/)'));
  assert.equal(second.attachmentPath,'notes/abstract-algebra/abstract-algebra-1-2.pdf');
  assert.equal(second.mathFont,'cm-ams');
  assert.deepEqual([...second.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>m[1]),['8','9','10']);
  assert.deepEqual([...second.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);

  // Exercise the pending and accepted displays without depending on future chapters.
  const pair=render([first,second]);
  const status=sections[1].acceptance;
  assert.equal(sections[1].sourcePath,second.sourcePath);
  assert.ok(['pending','accepted'].includes(status));
  assert.ok(pair.includes('正文验收进度 '+(status==='accepted'?2:1)+' / 30'));
  assert.ok(pair.includes('已提供 2 节'));
  assert.ok(pair.includes('下一节 §1.3 等价关系与集合分类'));
  const row=pair.split('id="section-1-2"')[1].split('id="section-1-3"')[0];
  assert.ok(row.includes('§1.2 映射及其性质'));
  assert.ok(row.includes('href="/files/'+second.attachmentPath+'"'));
  assert.ok(row.includes(status==='accepted'?'网页与 PDF 已验收':'待线上验收'));
  const resources=pair.split('id="resources-1-2"')[1].split('</details>')[0];
  assert.ok(resources.includes('习题一第 8–10 题'));
  assert.ok(resources.includes('href="'+entryUrl(second)+'/#'+sections[1].exerciseAnchor+'"'));
  assert.ok(resources.includes('href="'+entryUrl(second)+'/#'+sections[1].challengeAnchor+'"'));
});

test('A01 links neighboring notes and covers all of chapter one and exercises 1–24 of chapter two once',async()=>{
  const items=await loadCourse();
  const byPath=new Map(items.map(e=>[e.sourcePath,e]));
  const chapters:number[][]=[[],[]];
  let previous:PublicEntry|undefined;
  for(const section of sections.slice(0,5)){
    const note=byPath.get(section.sourcePath);
    assert.ok(note,section.sourcePath);
    assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-'+section.number.replace('.','-')+'.pdf');
    assert.equal(note.mathFont,'cm-ams');
    assert.equal(note.pageStyle,'s');
    if(previous){
      assert.ok(previous.body.includes(']('+entryUrl(note)+'/)'));
      assert.ok(note.body.includes(']('+entryUrl(previous)+'/)'));
    }
    const exercises=[...note.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1]));
    chapters[Number(section.number[0])-1].push(...exercises);
    assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    previous=note;
  }
  for(const [chapter,count] of [14,24].entries())
    assert.deepEqual(chapters[chapter].sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i+1));
});

test('A02 links both lectures and assigns the subgroup part of exercise 36 before normality',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const [previous,permutations,cyclic]=sections.slice(4,7).map(s=>byPath.get(s.sourcePath));
  assert.ok(previous && permutations && cyclic);
  for(const [left,right] of [[previous,permutations],[permutations,cyclic]]){
    assert.ok(left.body.includes(']('+entryUrl(right)+'/)'));
    assert.ok(right.body.includes(']('+entryUrl(left)+'/)'));
  }
  for(const [i,note] of [permutations,cyclic].entries()){
    const section=sections[5+i];
    assert.equal(section.number,'2.'+(3+i));
    assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-2-'+(3+i)+'.pdf');
    assert.equal(note.mathFont,'cm-ams');
    assert.equal(note.pageStyle,'s');
    assert.deepEqual([...note.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])),
      i===0?[25,26,27,28,29,30,31,32,33,34,35,36]:[37,38,39]);
    assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
  }
  assert.match(permutations.body,/^### 习题 36（1）/m);
  assert.doesNotMatch(permutations.body,/^### 习题 36（2）/m);
});

test('A03 completes all 57 chapter two exercises and links the first 13 chapter three exercises',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const seen:number[][]=[[],[]];
  let previous:PublicEntry|undefined;
  for(const section of sections.slice(3,10)){
    const entry=byPath.get(section.sourcePath);
    assert.ok(entry,section.sourcePath);
    if(previous){
      assert.ok(previous.body.includes(']('+entryUrl(entry)+'/)'));
      assert.ok(entry.body.includes(']('+entryUrl(previous)+'/)'));
    }
    const chapter=Number(section.number[0])-2;
    for(const m of entry.body.matchAll(/^### 习题\s*(\d+)(（[12]）)?/gm)){
      if(chapter===0 && m[1]==='36'){
        assert.equal(m[2],section.number==='2.3'?'（1）':'（2）');
        if(section.number==='2.3')continue;
        assert.equal(section.number,'2.5');
      }
      seen[chapter].push(Number(m[1]));
    }
    if(['2.5','3.1','3.2'].includes(section.number)){
      assert.equal(entry.mathFont,'cm-ams');
      assert.equal(entry.pageStyle,'s');
      assert.equal(entry.attachmentPath,'notes/abstract-algebra/abstract-algebra-'+section.number.replace('.','-')+'.pdf');
      assert.deepEqual([...entry.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
      assert.equal((entry.body.match(/^!\[/gm)||[]).length,section.number==='3.2'?2:1);
      assert.ok(entry.body.includes('七分钟独立思考') && entry.body.includes('首读主线') && entry.body.includes('深入推导'));
    }
    previous=entry;
  }
  for(const [chapter,count] of [57,13].entries())
    assert.deepEqual(seen[chapter].sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i+1));
});

test('A04 links group actions to the starred Sylow section and assigns chapter three exercises 1–31 once',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const chapter=catalog.chapters[2];
  const numbers:number[]=[];
  let previous:PublicEntry|undefined;
  for(const section of chapter.sections.slice(0,4)){
    const entry=byPath.get(section.sourcePath);
    assert.ok(entry,section.sourcePath);
    if(previous){
      assert.ok(previous.body.includes(']('+entryUrl(entry)+'/)'));
      assert.ok(entry.body.includes(']('+entryUrl(previous)+'/)'));
    }
    previous=entry;
    const exercises=[...entry.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1]));
    numbers.push(...exercises);
    if(section.number!=='3.3' && section.number!=='3.4')continue;
    const sylow=section.number==='3.4';
    if(sylow){
      assert.ok('starred' in section && section.starred);
      assert.match(entry.title,/3\.4\*.*Sylow/);
    }
    assert.equal(entry.mathFont,'cm-ams');
    assert.equal(entry.pageStyle,'s');
    assert.equal(entry.attachmentPath,'notes/abstract-algebra/abstract-algebra-'+section.number.replace('.','-')+'.pdf');
    assert.deepEqual(exercises,Array.from({length:9},(_,i)=>i+(sylow?23:14)));
    assert.deepEqual([...entry.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    assert.equal((entry.body.match(/^!\[/gm)||[]).length,sylow?1:2);
    for(const phrase of ['七分钟独立思考','首读主线','深入推导','闭卷','Yao'])
      assert.ok(entry.body.includes(phrase),phrase);
    for(let i=sylow?15:12;i<=(sylow?19:14);i++)
      assert.ok(entry.body.includes('定理 3.'+i),'定理 3.'+i);
  }
  assert.deepEqual(numbers,Array.from({length:31},(_,i)=>i+1));
});

test('A05 closes chapter three with all 46 exercises in order and two ways to classify finite abelian groups',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const entries=catalog.chapters[2].sections.map(section=>{
    const note=byPath.get(section.sourcePath);
    assert.ok(note,section.sourcePath);
    return note;
  });
  const numbers=entries.flatMap(e=>[...e.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])));
  assert.deepEqual(numbers,Array.from({length:46},(_,i)=>i+1));
  const [sylow,product]=entries.slice(-2);
  assert.ok(sylow.body.includes(']('+entryUrl(product)+'/)'));
  assert.ok(product.body.includes(']('+entryUrl(sylow)+'/)'));
  assert.equal(product.mathFont,'cm-ams');
  assert.equal(product.pageStyle,'s');
  assert.equal(product.attachmentPath,'notes/abstract-algebra/abstract-algebra-3-5.pdf');
  assert.deepEqual([...product.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])),
    Array.from({length:15},(_,i)=>i+32));
  assert.deepEqual([...product.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
  assert.equal((product.body.match(/^!\[/gm)||[]).length,2);
  // Pandoc needs a blank line before each heading for PDF bookmarks.
  assert.deepEqual([...product.body.matchAll(/\n\n## 3\.5\.(\d+) /g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8,9]);
  for(const phrase of ['七分钟独立思考','首读主线','深入推导','闭卷','Yao','初等因子定理','不变因子定理'])
    assert.ok(product.body.includes(phrase),phrase);
  for(const [label,first,last] of [['定义',12,13],['定理',20,25],['例',21,27]] as const)
    for(let i=first;i<=last;i++)assert.ok(product.body.includes(label+' 3.'+i),label+' 3.'+i);
});

test('A06 connects groups to the two ring lectures and assigns chapter four exercises 1–9 exactly once',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const previous=byPath.get(catalog.chapters[2].sections[4].sourcePath);
  assert.ok(previous);
  const pair=catalog.chapters[3].sections.slice(0,2).map((section,i)=>{
    const note=byPath.get(section.sourcePath);
    assert.ok(note,section.sourcePath);
    assert.equal(note.mathFont,'cm-ams');
    assert.equal(note.pageStyle,'s');
    assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-4-'+(i+1)+'.pdf');
    assert.deepEqual([...note.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])),i?[2,4,5,6,7,8,9]:[1,3]);
    assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    assert.deepEqual([...note.body.matchAll(/\n\n## 4\.(\d)\.(\d+) /g)].map(m=>[+m[1],+m[2]]),
      Array.from({length:i?9:8},(_,j)=>[i+1,j+1]));
    assert.equal((note.body.match(/^!\[/gm)||[]).length,1);
    for(const phrase of ['七分钟独立思考','首读主线','深入推导','闭卷迁移与回顾'])
      assert.ok(note.body.includes(phrase),phrase);
    return note;
  });
  for(const [a,b] of [[previous,pair[0]],[pair[0],pair[1]]]){
    assert.ok(a.body.includes(']('+entryUrl(b)+'/)'));
    assert.ok(b.body.includes(']('+entryUrl(a)+'/)'));
  }
  for(const [label,last,firstPart] of [['定义',5,1],['例',11,8],['命题',2,0],['定理',2,0]] as const)
    for(let n=1;n<=last;n++)
      assert.ok(pair[n<=firstPart?0:1].body.includes(label+' 4.'+n),label+' 4.'+n);
  const boundary=pair[1].body.split('### 习题 7')[1].split('### 习题 8')[0];
  assert.ok(boundary.includes('校注') && boundary.includes('S\\ne\\{0\\}'));
});

test('A07 links the four quotient lectures, covers chapter four through exercise 24 and preserves the textbook numbers',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const notes=catalog.chapters[3].sections.slice(0,6).map(s=>{
    const entry=byPath.get(s.sourcePath);
    assert.ok(entry,s.sourcePath);
    return entry;
  });
  const numbers=notes.map(e=>[...e.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>+m[1]));
  assert.deepEqual(numbers.slice(2),[[10,11,12,13],[14,15,16],[17,18,19,20,23],[21,22,24]]);
  assert.deepEqual(numbers.flat().sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i+1));
  for(const [i,note] of notes.entries()){
    if(i<2)continue;
    const prev=notes[i-1];
    assert.ok(prev.body.includes(']('+entryUrl(note)+'/)'));
    assert.ok(note.body.includes(']('+entryUrl(prev)+'/)'));
    assert.equal(note.mathFont,'cm-ams');
    assert.equal(note.pageStyle,'s');
    assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-4-'+(i+1)+'.pdf');
    assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    assert.deepEqual([...note.body.matchAll(/\n\n## 4\.(\d)\.(\d+) /g)].map(m=>[+m[1],+m[2]]),
      Array.from({length:8},(_,j)=>[i+1,j+1]));
    assert.equal((note.body.match(/^!\[/gm)||[]).length,1);
    for(const phrase of ['七分钟独立思考','首读主线','深入推导','Yao','闭卷迁移与回顾'])
      assert.ok(note.body.includes(phrase),phrase);
  }
  const body=notes.slice(2).map(e=>e.body).join('\n');
  for(const [label,first,last] of [['定义',6,11],['命题',3,4],['例',12,26],['定理',3,10]] as const)
    for(let n=first;n<=last;n++)assert.match(body,new RegExp(label+' 4\\.'+n+'(?!\\d)'));
});

test('A08 closes chapter four with all 26 exercises and links the Gaussian integer classification',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const chapter=catalog.chapters[3];
  const notes=chapter.sections.map(s=>{
    const entry=byPath.get(s.sourcePath);
    assert.ok(entry,s.sourcePath);
    return entry;
  });
  const numbers=notes.map(e=>[...e.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])));
  assert.deepEqual(numbers[6],[25,26]);
  assert.deepEqual(numbers.flat().sort((a,b)=>a-b),Array.from({length:26},(_,i)=>i+1));
  const [previous,note]=notes.slice(-2);
  assert.ok(previous.body.includes(']('+entryUrl(note)+'/)'));
  assert.ok(note.body.includes(']('+entryUrl(previous)+'/)'));
  assert.equal(note.title,'4.7 唯一分解整环');
  assert.equal(note.mathFont,'cm-ams');
  assert.equal(note.pageStyle,'s');
  assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-4-7.pdf');
  const section=chapter.sections[6];
  assert.ok(['pending','accepted'].includes(section.acceptance));
  assert.ok('exercises' in section && 'exerciseAnchor' in section && 'challengeAnchor' in section);
  assert.equal(section.exercises,'25–26');
  assert.deepEqual([section.exerciseAnchor,section.challengeAnchor],['476-教材习题全解','477-原创进阶问题']);
  assert.deepEqual([...note.body.matchAll(/\n\n## 4\.7\.(\d+) /g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8]);
  assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
  const figures=[...note.body.matchAll(/^!\[[^\]]+\]\(\/figures\/abstract-algebra\/([^)]+)\)/gm)];
  assert.deepEqual(figures.map(m=>m[1]).sort(),['gaussian-division.svg','gaussian-five.svg']);
  for(const phrase of ['七分钟独立思考','首读主线','深入推导','Yao','第四章回顾与闭卷迁移'])
    assert.ok(note.body.includes(phrase),phrase);
  for(const [label,first,last] of [['定义',12,17],['例',27,30],['定理',11,14]] as const)
    for(let n=first;n<=last;n++)assert.match(note.body,new RegExp(label+' 4\\.'+n+'(?!\\d)'));
});

test('A09 connects fractions to towers and covers chapter five exercises 1–11 exactly once',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const notes=catalog.chapters[4].sections.slice(0,4).map((section,i)=>{
    const entry=byPath.get(section.sourcePath);
    assert.ok(entry,section.sourcePath);
    assert.equal(entry.title,section.number+' '+section.title);
    assert.equal(entry.mathFont,'cm-ams');
    assert.equal(entry.pageStyle,'s');
    assert.equal(entry.attachmentPath,'notes/abstract-algebra/abstract-algebra-5-'+(i+1)+'.pdf');
    assert.deepEqual([...entry.body.matchAll(/^## 5\.(\d)\.(\d+) /gm)].map(m=>[+m[1],+m[2]]),
      Array.from({length:8},(_,j)=>[i+1,j+1]));
    assert.deepEqual([...entry.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    assert.equal((entry.body.match(/^!\[/gm)||[]).length,1);
    for(const phrase of ['七分钟独立思考','首读主线','深入推导','Yao','闭卷迁移与回顾'])
      assert.ok(entry.body.includes(phrase),section.number+' '+phrase);
    return entry;
  });
  const numbers=notes.map(e=>[...e.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>+m[1]));
  assert.deepEqual(numbers,[[1,2],[3],[7,11],[4,5,6,8,9,10]]);
  assert.deepEqual(numbers.flat().sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i+1));
  const body=notes.map(e=>e.body).join('\n');
  for(const [label,last] of [['定义',6],['例',10],['定理',10]] as const)
    for(let n=1;n<=last;n++)assert.match(body,new RegExp(label+' 5\\.'+n+'(?!\\d)'));
  let previous=byPath.get(catalog.chapters[3].sections[6].sourcePath);
  assert.ok(previous);
  for(const note of notes){
    assert.ok(previous.body.includes(']('+entryUrl(note)+'/)'));
    assert.ok(note.body.includes(']('+entryUrl(previous)+'/)'));
    previous=note;
  }
});

test('A10 closes chapter five with the splitting field lecture and all 17 exercises exactly once',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  const chapter=catalog.chapters[4];
  const notes=chapter.sections.map(section=>{
    const note=byPath.get(section.sourcePath);
    assert.ok(note,section.sourcePath);
    return note;
  });
  const exercises=notes.map(note=>[...note.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])));
  assert.deepEqual(exercises[4],[12,13,14,15,16,17]);
  assert.deepEqual(exercises.flat().sort((a,b)=>a-b),Array.from({length:17},(_,i)=>i+1));
  const section=chapter.sections[4];
  const [prev,note]=notes.slice(3);
  assert.ok(prev.body.includes(']('+entryUrl(note)+'/)'));
  assert.ok(note.body.includes(']('+entryUrl(prev)+'/)'));
  assert.equal(note.title,'5.5 分裂域');
  assert.equal(note.mathFont,'cm-ams');
  assert.equal(note.pageStyle,'s');
  assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-5-5.pdf');
  assert.ok(['pending','accepted'].includes(section.acceptance));
  assert.ok('exercises' in section && 'exerciseAnchor' in section && 'challengeAnchor' in section);
  assert.equal(section.exercises,'12–17');
  assert.deepEqual([section.exerciseAnchor,section.challengeAnchor],['557-教材习题全解','558-原创进阶问题']);
  assert.deepEqual([...note.body.matchAll(/^## 5\.5\.(\d+) /gm)].map(m=>+m[1]),[1,2,3,4,5,6,7,8,9]);
  assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
  assert.match(note.body,/^!\[[^\]]+\]\(\/figures\/abstract-algebra\/cubic-roots\.svg\)/m);
  for(const phrase of ['七分钟独立思考','首读主线','深入推导','Yao','第五章回顾与闭卷迁移'])
    assert.ok(note.body.includes(phrase),phrase);
  for(const [label,first,last] of [['定义',7,9],['例',11,11],['定理',11,14]] as const)
    for(let n=first;n<=last;n++)assert.match(note.body,new RegExp(label+' 5\\.'+n+'(?!\\d)'));
});

test('A11 checks all 290 entries of the addition and multiplication tables in §6.2',async()=>{
  const note=(await loadCourse()).find(e=>e.sourcePath==='notes/abstract-algebra/ch06-s2.md');
  assert.ok(note);
  const tables=[...note.body.matchAll(/\\begin\{array\}\{c\|(c{8,9})\}(\s*(?:\+|\\cdot)&[\s\S]*?)\\end\{array\}/g)];
  assert.deepEqual(tables.map(m=>m[1].length),[9,9,8,8]);

  // Coefficients start at the constant term. Generate successive powers by
  // multiplying by 1+α (α² = -1) or t (t³ = t+1), independently of the tables.
  for(const {p,labels,step} of [
    {p:3,labels:'00 10 20 01 11 21 02 12 22',step:([a,b]:number[])=>[a-b,a+b]},
    {p:2,labels:'000 100 010 110 001 101 011 111',step:([a,b,c]:number[])=>[c,a+c,b]}
  ]){
    const elements=labels.split(' ');
    const [zero,one]=elements;
    const powers:string[]=[];
    let u=one;
    for(let i=1;i<elements.length;i++){
      powers.push(u);
      u=step([...u].map(Number)).map(x=>(x+p)%p).join('');
    }
    assert.equal(u,one);
    assert.deepEqual(new Set(powers),new Set(elements.slice(1)));
    for(const op of ['+','\\cdot']){
      const rows=tables.shift()![2].replace(/\s|\\hline/g,'').split('\\\\').map(row=>row.split('&'));
      assert.deepEqual(rows[0],[op,...elements]);
      assert.deepEqual(rows.slice(1).map(row=>row[0]),elements);
      for(const [i,x] of elements.entries()){
        assert.equal(rows[i+1].length,elements.length+1);
        for(const [j,y] of elements.entries()){
          const expected=op==='+'
            ? [...x].map((a,k)=>(Number(a)+Number(y[k]))%p).join('')
            : x===zero||y===zero ? zero : powers[(powers.indexOf(x)+powers.indexOf(y))%powers.length];
          assert.equal(rows[i+1][j+1],expected,'F'+elements.length+' '+x+' '+op+' '+y);
        }
      }
    }
  }
});

test('A11 connects finite field structure and computation with exercises 1–6 exactly once',async()=>{
  const byPath=new Map((await loadCourse()).map(e=>[e.sourcePath,e]));
  let previous=byPath.get(catalog.chapters[4].sections[4].sourcePath);
  const parts=catalog.chapters[5].sections.slice(0,2);
  const texts=parts.map((section,i)=>{
    const entry=byPath.get(section.sourcePath);
    assert.ok(previous && entry);
    assert.ok(previous.body.includes(']('+entryUrl(entry)+'/)'));
    assert.ok(entry.body.includes(']('+entryUrl(previous)+'/)'));
    previous=entry;
    assert.equal(entry.title,section.number+' '+section.title);
    assert.equal(entry.attachmentPath,'notes/abstract-algebra/abstract-algebra-6-'+(i+1)+'.pdf');
    assert.equal(entry.mathFont,'cm-ams');
    assert.equal(entry.pageStyle,'s');
    assert.deepEqual([...entry.body.matchAll(/^## 6\.(\d)\.(\d+) /gm)].map(m=>[+m[1],+m[2]]),
      Array.from({length:8},(_,j)=>[i+1,j+1]));
    assert.deepEqual([...entry.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>+m[1]),i===0?[1,2,5,6]:[3,4]);
    assert.deepEqual([...entry.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    assert.equal((entry.body.match(/^!\[/gm)||[]).length,1);
    for(const phrase of ['七分钟独立思考','首读主线','深入推导','Yao','闭卷迁移与回顾'])
      assert.ok(entry.body.includes(phrase),section.number+' '+phrase);
    return entry.body;
  });
  for(let n=1;n<=5;n++)assert.ok(texts[0].includes('定理 6.'+n));
  assert.ok(texts[0].includes('定义 6.1') && texts[0].includes('例 6.1'));
  assert.ok(texts[1].includes('例 6.2') && texts[1].includes('例 6.3'));
});

test('A12 completes the five finite field lectures with all 13 exercises exactly once',async()=>{
  const items=await loadCourse();
  const byPath=new Map(items.map(e=>[e.sourcePath,e]));
  const chapter=catalog.chapters[5];
  const notes=chapter.sections.map(s=>{
    const note=byPath.get(s.sourcePath);
    assert.ok(note);
    return note;
  });
  assert.equal(sections.filter(s=>byPath.has(s.sourcePath)).length,catalog.total);
  const groups=notes.map(n=>[...n.body.matchAll(/^### 习题\s*(\d+)/gm)].map(m=>Number(m[1])));
  assert.deepEqual(groups,[[1,2,5,6],[3,4],[7,8,9,10,11],[12,13],[]]);
  assert.deepEqual(groups.flat().sort((a,b)=>a-b),Array.from({length:13},(_,i)=>i+1));
  const html=render(items);
  assert.ok(html.includes('例 6.7 留题与习题索引'));
  assert.doesNotMatch(html,/下一节 §|未发布/);
  for(let i=2;i<5;i++){
    const note=notes[i], prev=notes[i-1], s=chapter.sections[i];
    assert.equal(note.title,s.number+' '+s.title);
    assert.equal(note.mathFont,'cm-ams');
    assert.equal(note.pageStyle,'s');
    assert.equal(note.attachmentPath,'notes/abstract-algebra/abstract-algebra-6-'+(i+1)+'.pdf');
    assert.ok(prev.body.includes(']('+entryUrl(note)+'/)'));
    assert.ok(note.body.includes(']('+entryUrl(prev)+'/)'));
    assert.deepEqual([...note.body.matchAll(/^## (\d\.\d\.\d) /gm)].map(m=>m[1]),
      Array.from({length:8},(_,j)=>s.number+'.'+(j+1)));
    assert.deepEqual([...note.body.matchAll(/^### 问题\s*([A-Z])/gm)].map(m=>m[1]),['A','B','C','D']);
    for(const term of ['七分钟独立思考','首读主线','深入推导','闭卷迁移'])
      assert.ok(note.body.includes(term),term);
    assert.equal((note.body.match(/^!\[/gm)||[]).length,i===4?2:1);
  }
  const body=notes.slice(2).map(n=>n.body).join('\n');
  for(const [kind,start,end] of [['定义',2,6],['定理',6,12],['例',4,7]] as const)
    for(let n=start;n<=end;n++)assert.match(body,new RegExp(kind+' 6\\.'+n+'(?!\\d)'));
});

test('A12 verifies example 6.6 and every row of the trace and norm table by multiplication',async()=>{
  const body=(await loadCourse()).find(e=>e.sourcePath.endsWith('abstract-algebra/ch06-s4.md'))!.body;
  const labels=['0','1','2','\\alpha','1+\\alpha','2+\\alpha','2\\alpha','1+2\\alpha','2+2\\alpha'];
  const mul=(x:number,y:number)=>{
    const a=x%3,b=Math.floor(x/3),c=y%3,d=Math.floor(y/3);
    return (a*c-b*d+6)%3 + 3*((a*d+b*c)%3);
  };
  const rows=body.split('### 习题 13')[1].split('\\hline')[1].split('\\end{array}')[0]
    .replace(/\s/g,'').split('\\\\');
  assert.equal(rows.length,9);
  for(const [x,u] of labels.entries()){
    const y=mul(mul(x,x),x);
    assert.equal((Math.floor(x/3)+Math.floor(y/3))%3,0);
    assert.equal(rows[x],[u,labels[y],(x+y)%3,mul(x,y)].join('&'));
  }
  assert.equal(rows[5],'2+\\alpha&2+2\\alpha&1&2');
});

test('A12 reproduces the 15 symbols of example 6.7 and checks all periodic correlations',async()=>{
  const body=(await loadCourse()).find(e=>e.sourcePath.endsWith('abstract-algebra/ch06-s5.md'))!.body;
  // Four binary coefficients in the basis 1, θ, θ², θ³. Reduce by θ⁴+θ+1.
  function mul(x:number,y:number){
    let z=0;
    while(y){
      if(y&1)z^=x;
      y>>=1;
      x<<=1;
      if(x&16)x^=19;
    }
    return z;
  }
  const sq=(x:number)=>mul(x,x), h=(x:number)=>x^sq(x);
  const powers=[1];
  for(let i=1;i<15;i++)powers.push(mul(powers[i-1],2));
  assert.equal(new Set(powers).size,15);
  assert.equal(mul(powers[14],2),1);
  const b=powers[5], parameters=[0,1,b,sq(b)];
  const rows=powers.map(x=>({t:x^sq(sq(x)),n:mul(x,sq(sq(x)))}));
  const gmw=rows.map(({t})=>h(sq(t)));
  const kasami=parameters.map(a=>rows.map(({t,n})=>h(t^mul(a,n))));
  const no=parameters.map(a=>rows.map(({t,n})=>h(sq(sq(t)^mul(a,n)))));
  for(const [name,bits] of [['s_2',gmw],['k_b',kasami[2]],['v_b',no[2]]] as const){
    assert.ok(bits.every(x=>x===0||x===1));
    assert.ok(body.includes(name+'='+bits.join('')),name);
  }
  for(const family of [[gmw],kasami,no]){
    const counts=new Map<number,number>();
    for(const x of family)for(const y of family)for(let shift=0;shift<15;shift++){
      const value=x.reduce((s,u,t)=>s+(u===y[(t+shift)%15]?1:-1),0);
      counts.set(value,(counts.get(value)??0)+1);
    }
    assert.deepEqual([...counts].sort(([a],[b])=>a-b),family.length===1?
      [[-1,14],[15,1]]:[[-5,68],[-1,56],[3,112],[15,4]]);
  }
});
