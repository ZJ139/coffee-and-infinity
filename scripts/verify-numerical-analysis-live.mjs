// Run against the actual Pages deployment, never a local mirror.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import config from '../site.config.json' with {type:'json'};
import catalog from '../src/numericalAnalysisCatalog.json' with {type:'json'};

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const url=path=>new URL(path,config.siteUrl).href;
const directory=url('math/numerical-analysis/');
const dir='notes/numerical-analysis/';
const reports='artifacts/daily-live/numerical-analysis';
const widths=[320,390,820,1440];
const note=path=>url('notes/'+hash(path).slice(0,24)+'/');
const paths=[dir+'introduction.md',...catalog.chapters.flatMap(c=>c.sections.map(s=>s.sourcePath)),dir+'review.md'];
const entries=[];
for(const path of paths){
  const text=await readFile('content/'+path,'utf8').catch(e=>{if(e.code!=='ENOENT')throw e});
  if(!text)continue;
  const pdf=text.match(/^attachment: "(.+)"$/m)?.[1];
  entries.push({path,text,pdf,href:note(path)});
}
assert.ok(entries.length>=25);
await mkdir(reports,{recursive:true});
async function retry(action) {
  for(let i=0;;i++){
    try{return await action()}catch(error){
      if(i===5)throw error;
      console.warn('Retry',error.message);
      await delay(3000+2000*i);
    }
  }
}
const browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage({reducedMotion:'reduce',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  const link=href=>page.locator('a').evaluateAll((as,href)=>as.some(a=>a.href===href),href);
  const visit=async(href,check)=>retry(async()=>{
    const response=await page.goto(href,{waitUntil:'domcontentloaded'});
    assert.equal(response?.status(),200,href);
    await check();
  });
  async function layout(id){
    for(const width of widths){
      await page.setViewportSize({width,height:960});
      await page.evaluate(()=>document.fonts.ready);
      const w=await page.evaluate(()=>document.documentElement.scrollWidth);
      assert.ok(w<=width+1,id+' document width '+w+' at '+width);
      await page.screenshot({path:reports+'/'+id+'-'+width+'.png'});
    }
    console.log(id,'widths',widths.join(','));
  }
  await visit(url('math/'),async()=>assert.ok(await link(directory)));
  await visit(directory,async()=>{
    assert.equal(await page.locator('.na-line[id^="section-"]').count(),catalog.total);
    for(const e of entries){
      assert.ok(await link(e.href),e.path);
      if(e.pdf)assert.ok(await link(url('files/'+e.pdf)),e.pdf);
    }
  });
  await layout('directory');
  const lab=page.locator('#experiment');
  const next=lab.locator('[data-next]'),back=lab.locator('[data-back]');
  const values=['2','1.5','1.416666666666…','1.414215686274…','1.414213562374…','1.414213562373…'];
  for(let k=0;k<=5;k++){
    if(k)await next.click();
    assert.equal(await lab.locator('[data-a]').textContent(),k%2?'1':'2');
    assert.equal(await lab.locator('[data-b]').textContent(),values[k]);
  }
  assert.ok(await next.isDisabled());
  for(let k=0;k<5;k++)await back.click();
  assert.ok(await back.isDisabled());
  console.log('Opening experiment passed all six states and reset.');
  const orbits=page.locator('#newton-experiment');
  await orbits.locator('summary').click();
  const choose=orbits.locator('select');
  const left=orbits.locator('[data-left]'),right=orbits.locator('[data-right]');
  const step=orbits.locator('[data-next-step]'),prev=orbits.locator('[data-prev-step]');
  const finish=orbits.locator('[data-finish]');
  assert.equal(await choose.inputValue(),'3');
  assert.match(await left.innerText(),/0\.4457855/);
  assert.match(await right.innerText(),/0\.4457860/);
  for(let k=1;k<=9;k++){
    await step.click();
    assert.equal(await orbits.locator('[data-count]').innerText(),'第 '+k+' 步');
    if(k===2){
      assert.match(await left.innerText(),/0\.4457761/);
      assert.match(await right.innerText(),/0\.4457931/);
    }
  }
  assert.ok(await step.isDisabled());
  assert.equal(await orbits.locator('polyline').count(),2);
  await layout('newton-orbits');
  await prev.click();
  assert.ok(await step.isEnabled());
  const targets=['0','0','0','0','1','负无穷','-1','-1','负无穷','负无穷','正无穷','3','1'].map(v=>v.endsWith('无穷')?'趋于'+v:'趋于 '+v);
  for(let j=0;j<12;j++){
    await choose.selectOption(String(j));
    assert.ok(await prev.isDisabled());
    await finish.click();
    assert.ok((await left.innerText()).endsWith(targets[j]));
    assert.ok((await right.innerText()).endsWith(targets[j+1]));
    await finish.click();
    assert.ok(await prev.isDisabled());
  }
  console.log('Newton experiment passed all 12 adjacent pairs, forward, back and reset.');
  const costs=page.locator('#lu-experiment');
  await costs.locator('summary').click();
  const order=costs.locator('[data-order]'),rhs=costs.locator('[data-rhs]');
  const counts=()=>costs.locator('[data-reuse],[data-repeat],[data-invert]').evaluateAll(nodes=>
    nodes.map(node=>Number(node.textContent.replace(/\D/g,''))));
  assert.deepEqual(await counts(),[43,56,78]);
  let cases=0;
  // Independent column sums, including the zero prefix in every column of P.
  for(const n of [2,3,10,100,1000]){
    await order.selectOption(String(n));
    let factor=0,solve=0,inverseForward=0;
    for(let m=0;m<n;m++){
      factor+=m+2*m*m;
      solve+=2*m+2*(n-1-m)+1;
      inverseForward+=m*(m+1);
    }
    for(const k of [1,2,4,8,10,100,1000]){
      await rhs.selectOption(String(k));
      assert.deepEqual(await counts(),[factor+k*solve,k*(factor+solve),
        factor+inverseForward+n**3+k*n*(2*n-1)]);
      cases++;
    }
  }
  await layout('lu-experiment');
  await costs.locator('[data-reset-cost]').click();
  assert.deepEqual(await counts(),[43,56,78]);
  assert.equal(await order.inputValue(),'3');
  assert.equal(await rhs.inputValue(),'2');
  console.log('LU operation counts and reset verified',cases);
  const condition=page.locator('#condition-experiment');
  await condition.locator('summary').click();
  const scale=condition.locator('[data-scale]'),noise=condition.locator('[data-noise]');
  const errors=()=>condition.locator('[data-first-error],[data-second-error],[data-condition]')
    .evaluateAll(nodes=>nodes.map(n=>Number(n.textContent)));
  assert.deepEqual(await errors(),[0.000001,1,1000000]);
  for(const k of [0,2,4,6,8]){
    await scale.selectOption(String(k));
    for(const d of [2,4,6,8,10]){
      await noise.selectOption(String(d));
      const [a,b,c]=await errors();
      const t=Number('1e-'+k),delta=Number('1e-'+d);
      assert.ok(a===delta&&Math.abs(b*t/delta-1)<1e-12&&Math.abs(c*t-1)<1e-12);
      const dots=await condition.locator('[data-point]').evaluateAll(ns=>ns.map(n=>Number(n.getAttribute('cx'))));
      for(const [i,value] of [a,b].entries())assert.ok(Math.abs(dots[i]-219-17.5*Math.log10(value))<1e-8);
    }
  }
  await layout('condition-experiment');
  await condition.locator('[data-reset-condition]').click();
  assert.equal(await scale.inputValue(),'6');
  assert.equal(await noise.inputValue(),'6');
  assert.deepEqual(await errors(),[0.000001,1,1000000]);
  console.log('Condition experiment passed all 25 pairs, log-scale positions and reset.');
  const green=page.locator('#green-experiment');
  const size=green.locator('[data-green-order]'),position=green.locator('[data-green-index]');
  await page.goto(directory+'#green-experiment');
  await green.locator('[data-green-ui]').waitFor({state:'visible'});
  assert.equal(await green.locator('a').evaluate(a=>a.href),note(dir+'ch03-s4.md'));
  const orders=[3,4,5,6,7,10,15];
  assert.deepEqual(await size.locator('option').evaluateAll(opts=>opts.map(o=>Number(o.value))),orders);
  async function checkColumn(n,k){
    const result=await green.evaluate(el=>{
      const read=name=>{
        const math=el.querySelector('[data-'+name+'] math');
        const [a,b=1]=Array.from(math.querySelectorAll('mn'),node=>Number(node.textContent));
        if(b>1&&!math.querySelector('mfrac'))throw new Error('Missing fraction bar');
        return (math.querySelector('mo')?.textContent==='−'?-a:a)/b;
      };
      return {
        selected:Array.from(el.querySelectorAll('select'),s=>Number(s.value)),
        points:Array.from(el.querySelector('polyline').points,p=>[p.x,p.y]),
        numbers:['peak','slope-left','slope-right','slope-drop'].map(read)
      };
    });
    assert.deepEqual(result.selected,[n,k]);
    assert.equal(result.points.length,n+2);
    // Read back the plotted coordinates and apply the actual three-point stencil.
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,'n='+n+' k='+k+' got '+a+' expected '+b);
    const x=result.points.map(([px,py],i)=>{
      near((px-32)*(n+1)/304,i);
      return (158-py)*Math.ceil((n+1)/4)/128;
    });
    near(x[0],0);
    near(x[n+1],0);
    for(let i=1;i<=n;i++)near(2*x[i]-x[i-1]-x[i+1],i===k?1:0);
    const [peak,leftSlope,rightSlope,drop]=result.numbers;
    near(peak,Math.max(...x));
    near(leftSlope,x[k]-x[k-1]);
    near(rightSlope,x[k+1]-x[k]);
    near(drop,leftSlope-rightSlope);
  }
  await checkColumn(5,3);
  let columns=0;
  for(const n of orders){
    await size.selectOption(String(n));
    assert.deepEqual(await position.locator('option').evaluateAll(opts=>opts.map(o=>Number(o.value))),
      Array.from({length:n},(_,i)=>i+1));
    for(let k=1;k<=n;k++){
      await position.selectOption(String(k));
      await checkColumn(n,k);
      columns++;
    }
  }
  await layout('green-experiment');
  await green.locator('[data-reset-green]').click();
  await checkColumn(5,3);
  console.log('Green columns, three-point residuals, slopes, peaks and reset verified',columns);
  const exerciseLinks=new Set();
  for(const {path,text,pdf,href} of entries){
    const id=path.slice(dir.length,-3);
    const prose=page.locator('article .prose[data-math-font="cm-ams"]');
    await visit(href,async()=>{
      assert.ok(await link(directory),path);
      assert.equal(await prose.count(),1);
      assert.equal((await page.locator('article h1').innerText()).trim(),text.match(/^title: "(.+)"$/m)[1]);
    });
    const result=await retry(async()=>{
      const state=await prose.evaluate(async node=>{
        const images=[...node.querySelectorAll('img')];
        for(const img of images)img.loading='eager';
        const loaded=await Promise.allSettled(images.map(img=>img.decode()));
        const links=[...node.closest('article').querySelectorAll('a[href^="#"]')];
        return {
          missing:images.filter((img,i)=>loaded[i].status==='rejected'||!img.naturalWidth).map(i=>i.src),
          svg:node.querySelectorAll('img.latex-svg').length,
          mathml:node.querySelectorAll('math').length,
          figures:node.querySelectorAll('img.article-figure').length,
          errors:node.querySelectorAll('.katex-error').length,
          anchors:new Set(links.map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(a=>a?.tagName==='H2')).size,
          exercises:[...node.querySelectorAll('h3')].filter(h=>h.textContent.startsWith('习题 ')).length,
          advanced:[...node.querySelectorAll('h3')].filter(h=>/^问题 [A-D]/.test(h.textContent)).length
        };
      });
      if(state.missing.length){
        console.warn('Failed images',state.missing.slice(0,3));
        await page.reload({waitUntil:'domcontentloaded'});
        throw new Error('Image decode failed on '+path);
      }
      return state;
    });
    assert.equal(result.svg,(text.match(/\$\$?/g)||[]).length/2);
    assert.equal(result.svg,result.mathml);
    assert.equal(result.errors,0);
    assert.equal(result.figures,(text.match(/^!\[/gm)||[]).length);
    assert.equal(result.exercises,(text.match(/^### 习题 /gm)||[]).length);
    if(id.startsWith('ch'))assert.equal(result.advanced,4);
    if(pdf){
      assert.equal(result.anchors,(text.match(/^## /gm)||[]).length);
      const download=await page.locator('article a[download]').evaluate(a=>a.href);
      assert.equal(download,url('files/'+pdf));
      const expected=hash(await readFile('content/'+pdf));
      await retry(async()=>{
        const response=await page.request.get(download);
        assert.equal(response.status(),200);
        assert.equal(hash(await response.body()),expected);
      });
      console.log('PDF OK',pdf,expected);
    }
    console.log('NA',id,JSON.stringify(result),href);
    for(const fragment of await prose.locator('h3[id]').evaluateAll(nodes=>nodes.filter(n=>n.textContent.startsWith('习题 ')).map(n=>n.id))){
      exerciseLinks.add(href+'#'+fragment);
    }
    if(id==='review'){
      const links=await prose.locator('a[href*="#"]').evaluateAll(as=>as.map(a=>decodeURI(a.href)));
      assert.ok(exerciseLinks.size>=35);
      for(const target of exerciseLinks)assert.ok(links.includes(target),target);
      console.log('Exercise index targets verified',exerciseLinks.size);
    }
    await layout(id);
  }
}finally{await browser.close()}
