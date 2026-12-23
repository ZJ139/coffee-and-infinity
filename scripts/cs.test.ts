import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {createElement} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tracks,lessons} from '../src/cs/catalog';
import {CsHome,CsLesson,CsCourse,CsSearchRows,CsLab} from '../src/cs/ComputerScience';
import {Layout} from '../src/components';

test('CS indexes, search and lesson links agree and remain readable without client scripts',()=>{
  const home=render(createElement(CsHome));
  const search=render(createElement(CsSearchRows));
  const lab=render(createElement(CsLab));
  assert.equal(new Set(lessons.map(l=>l.url)).size,lessons.length);
  assert.ok(lab.includes('id="cs-editor"')&&lab.includes('id="cs-input"'));
  for(const track of tracks){
    const directory=render(createElement(CsCourse,{track}));
    assert.ok(home.includes('href="'+track.url+'"'));
    for(const l of lessons.filter(l=>l.track===track)){
      assert.match(l.url,/^\/cs\/[a-z-]+\/[a-z-]+\/$/);
      for(const index of [home,directory,search])assert.ok(index.includes('href="'+l.url+'"'),l.url);
      const html=render(createElement(CsLesson,{lesson:l}));
      assert.ok(html.includes('href="'+track.url+'"'));
      for(const id of ['editor','run','stop','example','expected','complete'])assert.ok(html.includes('id="cs-'+id+'"'));
      for(const s of [...l.paragraphs,l.explanation,l.task,l.hint,l.extension])assert.equal(s.split('`').length%2,1);
    }
  }
  for(const path of ['/math/','/english/','/cs/python/']){
    const html=render(createElement(Layout,{path,title:'目录',children:null}));
    assert.equal(html.includes('src="/cs.js"'),path.startsWith('/cs/'));
    assert.equal(html.includes('href="/cs.css"'),path.startsWith('/cs/'));
    assert.equal(html.includes('href="/cs/" aria-current="page"'),path.startsWith('/cs/'));
  }
});

test('Python examples, starters, solutions and console errors run through the same wrapper as the worker',()=>{
  const worker=readFileSync('public/cs-worker.js','utf8');
  const wrapper=worker.split('py.runPython(`')[1].split('`);')[0];
  const cases=lessons.flatMap(l=>[l.example,l.starter,l.solution]);
  cases.push('print(input())','if True print(0)','print("x"*16001)');
  const harness=`
import json, sys
env = {"standard_input":"coffee\\n"}
for program in json.load(sys.stdin):
    ns = dict(env, source_code=program)
    exec(compile(${JSON.stringify(wrapper.trim().replace(/json\.dumps\(/,'result = json.dumps('))},"worker","exec"), ns)
    print(ns["result"])
`;
  const results=execFileSync('python3',['-c',harness],{input:JSON.stringify(cases),encoding:'utf8',timeout:10000}).trim().split('\n').map(s=>JSON.parse(s));
  lessons.forEach((l,i)=>{
    const [example,initial,answer]=results.slice(i*3,i*3+3);
    for(const result of [example,initial,answer])assert.equal(result.error,'',l.key);
    assert.ok(example.output.trim().length);
    assert.notEqual(initial.output.trimEnd(),l.expected,l.key);
    assert.equal(answer.output.trimEnd(),l.expected,l.key);
  });
  assert.equal(results.at(-3).output,'coffee\n');
  assert.match(results.at(-2).error,/SyntaxError/);
  assert.match(results.at(-1).error,/16000/);
});
