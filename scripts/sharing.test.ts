import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Layout} from '../src/components';
import {articleSummary,shareStandalone,sharing} from '../src/sharing.mjs';
import {onlineExam} from './study-menu';
import config from '../site.config.json';

test('sharing cards are server-rendered and use the Pages project path',()=>{
  const path = '/notes/0123456789abcdef01234567/';
  const html = renderToStaticMarkup(createElement(Layout,{children:'',path,title:'A & "B"',description:'<title> 中文'}));
  const image = new URL('icons/share.png', config.siteUrl).href;
  for (const key of ['og:title','og:description','og:image','twitter:image','twitter:title','twitter:description']) {
    assert.equal(html.split('"'+key+'"').length,2);
  }
  assert.ok(html.includes('content="A &amp; &quot;B&quot;"'));
  assert.ok(html.includes('content="&lt;title&gt; 中文"'));
  assert.ok(html.includes('content="'+new URL(path.slice(1),config.siteUrl).href+'"'));
  assert.equal(html.split(image).length,3);
  assert.ok(html.includes('content="article"'));
  const png=readFileSync('public/icons/share.png');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  assert.ok(sharing('/math/','数学').description.includes('数学'));
  assert.equal(articleSummary({description:'',body:'# 例题\n\n本节借助[等比数列](path)研究周期函数及其性质。'}),'本节借助等比数列研究周期函数及其性质。');
});

test('independent paper and competition metadata preserves the original reader body',()=>{
  const original=readFileSync('public/cmc/senior-finals.html','utf8');
  const html=shareStandalone(original,'cmc/senior-finals.html');
  assert.equal(html.slice(html.indexOf('<body')),original.slice(original.indexOf('<body')));
  assert.equal(html.split('name="description"').length,2);
  assert.ok(html.includes('name="twitter:description" content="第5'));
  for(const name of ['index.html','2020.html','2026.html']) {
    const exam=onlineExam(readFileSync('public/english/full-exams/'+name,'utf8'),name);
    assert.ok(exam.indexOf('property="og:image"')<exam.indexOf('<style>'));
    assert.ok(exam.includes(new URL('english/full-exams/'+name,config.siteUrl).href));
  }
});
