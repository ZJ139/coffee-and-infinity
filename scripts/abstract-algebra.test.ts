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
  const items=(await loadEntries('content')).filter(e=>e.sourcePath.startsWith('notes/abstract-algebra/'));
  const html=render(items);
  const byPath=new Map(items.map(e=>[e.sourcePath,e]));
  const accepted=sections.filter(s=>s.acceptance==='accepted' && byPath.get(s.sourcePath)?.attachmentPath);
  assert.ok(html.includes('正文验收进度 '+accepted.length+' / 30'));
  for(const path of [catalog.introduction.sourcePath,sections[0].sourcePath,'notes/abstract-algebra/review.md']){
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
    if(path===sections[0].sourcePath){
      for(const id of ['116-教材习题全解','117-原创进阶问题']){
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
