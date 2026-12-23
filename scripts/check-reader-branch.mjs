import {readFileSync,mkdirSync} from 'node:fs';
import config from '../site.config.json' with {type:'json'};
import {verifyCourseDirectories} from './verify-course-directories.mjs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {loadEntries} from '../src/content.ts';
import {copyCMBeaMathAssets} from '../src/cmBeaMath.ts';
import {SiteHeader} from '../src/ReaderHeader.tsx';
const items=await loadEntries('content');
const pages=new Map();
for(const [slug,course] of Object.entries({'real-functions':'RealFunctions','real-functions-v1':'RealFunctionsV1','complex-functions':'ComplexFunctions','ustc-analysis':'UstcAnalysis','numerical-analysis':'NumericalAnalysis','abstract-algebra':'AbstractAlgebra','differential-geometry':'DifferentialGeometry'})){
  const name=course+'Directory',Directory=(await import('../src/'+name+'.tsx'))[name];
  const path='/math/'+slug+'/';
  const html=renderToStaticMarkup(React.createElement(Directory,{items}));
  const header=renderToStaticMarkup(React.createElement(SiteHeader,{path}));
  pages.set(path,'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/reading.css"><link rel="stylesheet" href="/reader.css" media="screen"><script defer src="/site.js"></script><body>'+header+'<main id="main">'+html+'</main></body></html>');
}
copyCMBeaMathAssets('public/math');
const pw=await import(process.env.PLAYWRIGHT_MODULE);
const site = ['link-selection','algebra-index','fragment-navigation','reader','site'].map(name=>readFileSync('public/'+name+'.js','utf8').replace(/^export /gm,'')).join('\n');
await Promise.all(['chromium','webkit'].map(async engine=>{
  const browser=await pw[engine].launch();
  const output='results/'+engine;
  mkdirSync(output,{recursive:true});
  try{
    const testBrowser = {newPage:async options=>{
      const page=await browser.newPage({...options,...(engine==='webkit'?{isMobile:true}:{})});
      await page.route(/\/(reader|reading)\.[a-f0-9]{16}\.css$/,route=>route.fulfill({path:'public/'+route.request().url().split('/').pop().split('.')[0]+'.css',contentType:'text/css'}));
      await page.route(/\/site\.[a-f0-9]{16}\.js$/,route=>route.fulfill({body:site,contentType:'text/javascript'}));
      return page;
    }};
    const localBrowser={newPage:async opts=>{
      const page=await testBrowser.newPage(opts);
      await page.route('https://preview.test/**',route=>{
        const path=new URL(route.request().url()).pathname;
        if(pages.has(path))return route.fulfill({body:pages.get(path),contentType:'text/html; charset=utf-8'});
        if(path==='/site.js')return route.fulfill({body:site,contentType:'text/javascript'});
        if(path.startsWith('/fonts/')||path.startsWith('/icons/')||path.startsWith('/math/')||/^\/[a-z-]+\.(css|js)$/.test(path))
          return route.fulfill({path:'public'+path});
        return route.abort();
      });
      return page;
    }};
    await verifyCourseDirectories(localBrowser,'https://preview.test/',output);
    console.log(engine+' checked all directories.');
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));