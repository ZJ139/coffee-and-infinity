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
const changes={
  "http://www.Straitford.com": "https://worldview.ranenetwork.com/",
  "https://www.math.unl.edu/~apeterson1/pub/bpexp.pdf": "https://web.mst.edu/~bohner/sample.pdf#page=9"
};
const before={
  "https://zj139.github.io/coffee-and-infinity/cs/ai/": "fac78e499020795c81c8f57932760b27345f2e8f9966ed2b927fffce3cb24821",
  "https://zj139.github.io/coffee-and-infinity/english/1b1767c5bab87aa7a011e059/": "d31871277d4717d914de76b5de526cb7121965432f358de2deb1bc4e1f8add57",
  "https://zj139.github.io/coffee-and-infinity/english/3063fad6e61cdd78a46762ba/": "aac128d73d4002cd7cf5fbd0f53540a990344cf1cfa8ffff6919466fa9e421c5",
  "https://zj139.github.io/coffee-and-infinity/english/72a0d01f93d035a78730c340/": "a7a144ef3cd2626a9dc405255d4114ec41b6d66fab0c84d8de6d6eb4a67cc83f",
  "https://zj139.github.io/coffee-and-infinity/english/916747702448d83a5aa03737/": "b4a751f9fa751bca50700c5ea3690d1dda6a4700abfaee72b55ede602decec38",
  "https://zj139.github.io/coffee-and-infinity/english/d36e78a7cd985b0e4e366dc0/": "eecc2e0ad57da4b7d922a9892e54e94330b148d89f48f13f55c2e569b618d871",
  "https://zj139.github.io/coffee-and-infinity/english/f2f780c6ee463640c7c1de4b/": "00111a77b1bc97a68afd1acb9a7a161f9541a47e9469b7a843492172a5f50bd7",
  "https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/": "bae2478d0c7cf5e4bab5122a5157ef2bb0ca8762319e4e62bb55a3809fe1b701",
  "https://zj139.github.io/coffee-and-infinity/english/translation/years/2003/": "aac128d73d4002cd7cf5fbd0f53540a990344cf1cfa8ffff6919466fa9e421c5",
  "https://zj139.github.io/coffee-and-infinity/english/translation/years/2003/translation/": "00111a77b1bc97a68afd1acb9a7a161f9541a47e9469b7a843492172a5f50bd7",
  "https://zj139.github.io/coffee-and-infinity/essays/475ab189790df47f4acbd98c/": "c1db8549fa26c8095928dff4c0048b47d61ae912d3e7dacde9207be104c5ba7b",
  "https://zj139.github.io/coffee-and-infinity/essays/a9f9e26819ab19f3652fef62/": "2aff7c08e40c9a15800d463125a457abfabf5968a679ab834d917bad3c3715df"
};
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
