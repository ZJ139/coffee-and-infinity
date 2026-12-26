import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({channel:'chrome'});
const config=[
  [
    "https://zj139.github.io/coffee-and-infinity/cs/ai/",
    "https://zh.d2l.ai/",
    [
      "https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=123",
      "https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=235",
      "https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=411",
      "https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=422"
    ],
    "fac78e499020795c81c8f57932760b27345f2e8f9966ed2b927fffce3cb24821"
  ],
  [
    "https://zj139.github.io/coffee-and-infinity/english/72a0d01f93d035a78730c340/",
    "https://www.nature.com/articles/s43247-024-01908-4",
    [
      "https://www.research-collection.ethz.ch/server/api/core/bitstreams/8d4445f8-73dd-4d88-916d-8e8f5962737f/content#page=2",
      "https://www.research-collection.ethz.ch/server/api/core/bitstreams/8d4445f8-73dd-4d88-916d-8e8f5962737f/content#page=2"
    ],
    "a7a144ef3cd2626a9dc405255d4114ec41b6d66fab0c84d8de6d6eb4a67cc83f"
  ],
  [
    "https://zj139.github.io/coffee-and-infinity/english/916747702448d83a5aa03737/",
    "https://www.nature.com/articles/498138a",
    [
      "https://web.archive.org/web/20261011131606/https://www.nature.com/articles/498138a"
    ],
    "b4a751f9fa751bca50700c5ea3690d1dda6a4700abfaee72b55ede602decec38"
  ],
  [
    "https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/",
    "https://www.collinsdictionary.com/dictionary/english/place",
    [
      "https://dict.youdao.com/w/eng/place/#collinsResult",
      "https://dict.youdao.com/w/eng/place/#collinsResult"
    ],
    "bae2478d0c7cf5e4bab5122a5157ef2bb0ca8762319e4e62bb55a3809fe1b701"
  ],
  [
    "https://zj139.github.io/coffee-and-infinity/essays/475ab189790df47f4acbd98c/",
    "https://epubs.siam.org/doi/10.1137/0132058",
    [
      "https://epubs.siam.org/doi/10.1137/0132058"
    ],
    "c1db8549fa26c8095928dff4c0048b47d61ae912d3e7dacde9207be104c5ba7b"
  ]
];
let total=0;
try{
  const page=await browser.newPage({javaScriptEnabled:false});
  await page.route('**/*',r=>r.request().resourceType()==='document'?r.continue():r.abort());
  for(const [url,old,expected,before] of config){
    const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:22000});
    assert.equal(res.status(),200,url);
    const {targets,structure}=await page.evaluate(({old,expected})=>{
      const targets=Array.from(document.querySelectorAll('a[href]'),a=>a.getAttribute('href')).filter(h=>expected.includes(h)||h===old);
      const root=document.querySelector('.prose')||document.querySelector('main');
      for(const a of root.querySelectorAll('a[href]')){
        if(expected.includes(a.getAttribute('href')))a.setAttribute('href',old);
      }
      const css=Array.from(document.querySelectorAll('link[rel=stylesheet]'),l=>l.href);
      return {targets,structure:root.outerHTML+JSON.stringify(css)};
    },{old,expected});
    assert.deepEqual(targets,expected,url);
    const digest=createHash('sha256').update(structure).digest('hex');
    console.log('RECHECK',JSON.stringify([url,targets.length,digest===before]));
    assert.equal(digest,before,'Rendered content or CSS changed at '+url);
    if(targets[0]!==old)total+=targets.length;
  }
  assert.equal(total,9);
  console.log('RECHECK',JSON.stringify(['replaced',total,'pages',config.length]));
}finally{await browser.close();}
