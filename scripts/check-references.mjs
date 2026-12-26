const pages = {
  "https://zj139.github.io/coffee-and-infinity/cs/ai/": [
    "https://zh.d2l.ai/"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/1b1767c5bab87aa7a011e059/": [
    "https://dictionary.cambridge.org/grammar/british-grammar/comparison-clauses-bigger-than-we-had-imagined"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/3063fad6e61cdd78a46762ba/": [
    "http://www.Straitford.com"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/72a0d01f93d035a78730c340/": [
    "https://www.nature.com/articles/s43247-024-01908-4"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/916747702448d83a5aa03737/": [
    "https://www.nature.com/articles/498138a"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/d36e78a7cd985b0e4e366dc0/": [
    "https://dictionary.cambridge.org/grammar/british-grammar/cleft-sentences-it-was-in-june-we-got-married"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/f2f780c6ee463640c7c1de4b/": [
    "http://www.Straitford.com"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/": [
    "https://dictionary.cambridge.org/dictionary/english/address",
    "https://dictionary.cambridge.org/dictionary/english/mark",
    "https://dictionary.cambridge.org/dictionary/english/qualified",
    "https://dictionary.cambridge.org/dictionary/english/trial",
    "https://www.collinsdictionary.com/dictionary/english/place"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/translation/years/2003/": [
    "http://www.Straitford.com"
  ],
  "https://zj139.github.io/coffee-and-infinity/english/translation/years/2003/translation/": [
    "http://www.Straitford.com"
  ],
  "https://zj139.github.io/coffee-and-infinity/essays/475ab189790df47f4acbd98c/": [
    "https://epubs.siam.org/doi/10.1137/0132058"
  ],
  "https://zj139.github.io/coffee-and-infinity/essays/a9f9e26819ab19f3652fef62/": [
    "https://www.math.unl.edu/~apeterson1/pub/bpexp.pdf"
  ]
};
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({channel:'chrome'});
const changes={};
const before={};
const sha=s=>createHash('sha256').update(s).digest('hex');
try{
  const page=await browser.newPage({javaScriptEnabled:false});
  await page.route('**/*',r=>r.request().resourceType()==='document'?r.continue():r.abort());
  let count=0;
  for(const [url,expected] of Object.entries(pages)){
    const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:22000});
    assert.equal(res.status(),200,url);
    const {targets,structure}=await page.evaluate((changes)=>{
      const targets=Array.from(document.querySelectorAll('a[href]'),a=>a.getAttribute('href'));
      const root=document.querySelector('.prose')||document.querySelector('main');
      for(const a of root.querySelectorAll('a[href]')){
        const old=Object.keys(changes).find(k=>changes[k]===a.getAttribute('href'));
        if(old){a.setAttribute('href',old);a.removeAttribute('title');}
      }
      const css=Array.from(document.querySelectorAll('link[rel=stylesheet]'),l=>l.href);
      return {targets,structure:root.outerHTML+JSON.stringify(css)};
    },changes);
    for(const old of expected){
      assert.ok(targets.includes(changes[old]||old),url+' missing '+(changes[old]||old));
      if(changes[old])assert.ok(!targets.includes(old),'stale target '+url);
      count++;
    }
    const digest=sha(structure);
    console.log('RECHECK',JSON.stringify([url,expected.length,digest]));
    if(before[url])assert.equal(digest,before[url],'Rendered article or CSS changed at '+url);
  }
  assert.equal(count,16);
  console.log('RECHECK',JSON.stringify(['checked',count,Object.keys(pages).length]));
}finally{await browser.close();}
