import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {fileURLToPath} from 'node:url';
import {loadEntries} from '../src/content';
import {populatedCollections,collectionEntries,entryCollection,ProblemCollectionCards,collectionDestination,collectionRoute} from '../src/ProblemCollections';
import {ProblemLibrary,Article} from '../src/components';
import {entryUrl} from '../src/model';
import {problemYears} from '../src/ProblemYears';
const entries=loadEntries(fileURLToPath(new URL('../content/',import.meta.url)));
test('every existing problem has exactly one explicit collection and unique collection counts',async()=>{
 const items=await entries;const problems=items.filter(e=>e.section==='problems');
 assert.deepEqual(populatedCollections(items).map(c=>c.id),['daily-analysis','daily-algebra','fudan-weekly','final-exams','ustc-analysis','xhm-analysis','green-algebra','lou-analysis','qws-algebra','analytic-geometry','cmc-mathematics']);
 assert.equal(collectionEntries(items,'fudan-weekly').length,37);
 assert.equal(collectionEntries(items,'final-exams').length,10);
 for(const e of problems)assert.ok(entryCollection(e),e.sourcePath);
 assert.equal(new Set(populatedCollections(items).flatMap(c=>collectionEntries(items,c.id).map(e=>e.id))).size,problems.length);
 assert.deepEqual(populatedCollections([]),[]);
 const unknown={...problems[0],category:'another-real-collection'};
 assert.equal(entryCollection(unknown),undefined);
 assert.match(renderToStaticMarkup(createElement(ProblemLibrary,{items:[unknown]})),/其他题目与解答/);
 const cards=renderToStaticMarkup(createElement(ProblemCollectionCards,{items}));
 assert.equal((cards.match(/<a /g)||[]).length,11);
 assert.match(cards,/37 份资料/);assert.doesNotMatch(cards,/2023S|14A01/);
});
test('collection, cohort and cross-year articles provide static parent paths',async()=>{
 const items=await entries;
 const root=renderToStaticMarkup(createElement(ProblemLibrary,{items}));
 assert.match(root,/data-problem-results="" hidden=""/);
 const weekly=renderToStaticMarkup(createElement(ProblemLibrary,{items,collection:'fudan-weekly'}));
 assert.match(weekly,/href="\/problems\/years\/2023\/"/);
 assert.match(weekly,/跨年合辑只计一份/);
 const finals=renderToStaticMarkup(createElement(ProblemLibrary,{items,collection:'final-exams'}));
 assert.ok(finals.includes(`href="${entryUrl(items.find(e=>e.category==='final-exams/2014')!)}/"`));
 for(const [html,title] of [[weekly,'每周一题解答'],[finals,'期末大题解答']]){
  assert.ok(html.includes('href="/files/problems/'+encodeURIComponent(title+'.pdf')+'" download="'+title+'.pdf"'));
 }
 assert.doesNotMatch(finals,/href="\/problems\/years\//);
 const cohort=renderToStaticMarkup(createElement(ProblemLibrary,{items,collection:'final-exams',cohort:'2014'}));
 assert.doesNotMatch(cohort,/data-problem-results="" hidden/);
 assert.match(cohort,/14级期末大题解答/);
 for(const entry of items.filter(e=>e.section==='problems')){
  const html=renderToStaticMarkup(createElement(Article,{entry,items}));
  const parent=entryCollection(entry)!;
  if(collectionDestination(items,parent.id)===collectionRoute(parent.id))assert.ok(html.includes(collectionRoute(parent.id)));
  else assert.ok(!html.includes(`href="${collectionRoute(parent.id)}"`),'avoid a parent link redirecting back to this article');
  for(const year of problemYears(entry))assert.ok(html.includes(`/problems/years/${year}/`));
  if(entry.category.startsWith('final-exams/')){
   assert.ok(!html.includes(`href="/problems/collections/${entry.category}/"`));
   assert.match(html,/href="\/problems\/collections\/final-exams\/">返回期末考试目录/);
  }
 }
});


test('plain single-file collections open directly; meaningful directories and multi-file collections remain',async()=>{
  const items=await entries;
  const cards=renderToStaticMarkup(createElement(ProblemCollectionCards,{items}));
  const id='xhm-analysis';
  const xhm=collectionEntries(items,id);
  const original=xhm.find(e=>e.sourcePath==='problems/xhm-analysis-v1.md');
  const grouped=xhm.find(e=>e.sourcePath==='problems/xhm-analysis-reference-groups.md');
  assert.ok(original && grouped);
  assert.equal(original.attachmentPath,'problems/xhm数分习题-v1(1).pdf');
  assert.equal(grouped.attachmentPath,'problems/xhm-analysis-reference-groups.pdf');
  const single=renderToStaticMarkup(createElement(ProblemCollectionCards,{items:[original]}));
  assert.ok(single.includes(`href="${entryUrl(original)}/"`));
  assert.equal(collectionDestination([original],id),entryUrl(original)+'/');
  assert.equal(collectionDestination(items,id),collectionRoute(id));
  assert.ok(cards.includes(`href="${collectionRoute(id)}"`));
  const directory=renderToStaticMarkup(createElement(ProblemLibrary,{items,collection:id}));
  for(const entry of [original,grouped])assert.ok(directory.includes(`href="${entryUrl(entry)}/"`));
  const article=renderToStaticMarkup(createElement(Article,{entry:grouped,items}));
  assert.ok(article.includes(`href="${entryUrl(original)}/"`));
  for(const page of [2,4,6,7,8,10,12,14,15,17,19,21,23,25,26,28,31,33]){
    assert.ok(article.includes(`href="/files/${grouped.attachmentPath}#page=${page}"`));
  }
  for(const id of ['fudan-weekly','final-exams','ustc-analysis','analytic-geometry','lou-analysis','green-algebra','qws-algebra','cmc-mathematics']){
    assert.ok(cards.includes(`href="${collectionRoute(id)}"`));
  }
});

test('daily exercises have stable subject directories and closed native disclosure blocks',async()=>{
 const items=await entries;
 for(const id of ['daily-analysis','daily-algebra']){
  const list=collectionEntries(items,id);
  assert.ok(list.length>0);
  assert.equal(collectionDestination(items,id),collectionRoute(id));
  const directory=renderToStaticMarkup(createElement(ProblemLibrary,{items,collection:id}));
  for(const entry of list){
   assert.ok(directory.includes(entryUrl(entry)+'/'));
   assert.equal(entry.mathFont,'cm-ams');assert.equal(entry.pageStyle,'s');
   const html=renderToStaticMarkup(createElement(Article,{entry,items}));
   assert.match(html,/<details class="daily-exercise-fold"><summary>点击查看完整解答<\/summary>/);
   assert.equal((html.match(/<details class="daily-exercise-fold"><summary>提示 \d/g)||[]).length,3);
   assert.doesNotMatch(html,/<details[^>]*\bopen(?:=|\s|>)/);
   assert.doesNotMatch(html,/katex-error|daily-fold:|本次权重重设/);
  }
 }
});
