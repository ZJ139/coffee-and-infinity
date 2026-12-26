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
assert.equal(entries.length,catalog.total+2);
assert.equal(entries.filter(e=>e.pdf).length,catalog.total+1);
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
  const reviewTargets=await page.locator('.na-line a[href*="#"]').evaluateAll(as=>as.map(a=>decodeURI(a.href)));
  assert.equal(new Set(reviewTargets).size,16);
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
  {
    const circle=page.locator('#circle-experiment');
    await page.goto(directory+'#circle-experiment');
    await circle.locator('[data-circle-ui]').waitFor({state:'visible'});
    assert.deepEqual(await circle.locator('a').evaluateAll(a=>a.map(x=>x.href)),
      [note(dir+'ch04-s4.md'),note(dir+'ch04-s3.md')]);
    const pick=circle.locator('select'),advance=circle.locator('[data-circle-next]');
    const rewind=circle.locator('[data-circle-back]');
    const starts=['2,0','0,2','3,1','-2,0','1,-1','2,2','0,0','1,1'];
    assert.deepEqual(await pick.locator('option').evaluateAll(ns=>ns.map(n=>n.value)),starts);
    assert.equal(await pick.inputValue(),starts[0]);
    let states=0;
    for(const origin of starts){
      await pick.selectOption(origin);
      const [x,y]=origin.split(',').map(Number);
      // Independent rational coordinates. After the first step, solve on
      // each line in one variable. Keep enough digits for sub-ulp errors.
      let a=BigInt(x*x+y*y+2),b=BigInt(2*(x+y)),c=a-BigInt(4*y),d=BigInt(2*(x-y));
      const last=origin==='0,0'||origin==='1,1'?0:6;
      for(let k=0;k<=last;k++){
        if(k)await advance.click();
        assert.equal(await rewind.isDisabled(),k===0);
        assert.equal(await advance.isDisabled(),k===last);
        const result=await circle.evaluate(el=>{
          const view=key=>el.querySelector('[data-'+key+']');
          return {
            count:view('count').textContent,
            lines:Array.from(el.querySelectorAll('polyline'),line=>
              Array.from(line.points,p=>[(p.x-115)/48,(185-p.y)/48])),
            readings:['intersection','tangent'].map(key=>{
              const e=view(key+'-error');
              return {status:view(key+'-status').textContent,
                value:parseFloat(e.textContent.replace(/^[^0-9]*/,''))*10**Number(e.querySelector('sup')?.textContent.replace('−','-')||0)};
            })
          };
        });
        assert.equal(result.count,'第 '+k+' 步');
        for(const [i,{status,value}] of result.readings.entries()){
          if(origin==='1,1'){assert.match(status,/已是解/);assert.equal(value,0);continue}
          if(!(i?d:b)){assert.match(status,/奇异/);assert.ok(Number.isNaN(value));continue}
          const root=i?1:Math.sign(x+y);
          const expected=!k?Math.max(Math.abs(x-root),Math.abs(y-root)):
            Math.abs(i?Number(c-d)/Number(d):Number(a-BigInt(root)*b)/Number(b));
          assert.ok(Math.abs(value/expected-1)<.00006,origin+' step '+k+' '+value+' expected '+expected);
          if(!k)continue;
          const line=result.lines.shift();
          assert.equal(line.length,k+1);
          assert.deepEqual(line[0],[x,y]);
          const [u,v]=line.at(-1),[s,t]=line.at(-2);
          assert.ok(Math.abs(i?u+v-2:u-v)<1e-5);
          assert.ok(Math.abs(2*(s*u+t*v)-s*s-t*t-2)<1e-5);
        }
        assert.equal(result.lines.length,0);
        if(k===3&&origin==='2,0')await layout('circle-experiment');
        if(k){[a,b]=[a*a+b*b,2n*a*b];[c,d]=[c+d,2n*d]}
        states++;
      }
      if(last){
        await rewind.click();
        assert.equal(await circle.locator('[data-count]').innerText(),'第 5 步');
      }
    }
    await circle.locator('[data-circle-reset]').click();
    assert.equal(await pick.inputValue(),starts[0]);
    assert.ok(await rewind.isDisabled()&&await advance.isEnabled());
    console.log('Circle experiment, Newton equations, errors, singular starts, back and reset verified',states);
  }
  {
    const jacobi=page.locator('#jacobi-experiment');
    await page.goto(directory+'#jacobi-experiment');
    await jacobi.locator('[data-jacobi-ui]').waitFor({state:'visible'});
    assert.equal(await jacobi.locator('a').evaluate(a=>a.href),note(dir+'ch05-s3.md'));
    const control=name=>jacobi.locator('[data-jacobi-'+name+']');
    const go=control('next'),undo=control('back'),sweep=control('round');
    const pairs=[];
    for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs.push([i,j]);
    // Independent verification by full matrix multiplication and a half angle.
    const product=(A,B)=>A.map(row=>B.map((_,j)=>row.reduce((s,x,i)=>s+x*B[i][j],0)));
    const transpose=A=>A.map((_,i)=>A.map(row=>row[i]));
    const states=[0,1].map(()=>({A:[[4,1,2,1,2],[1,3,0,-3,4],[2,0,1,2,2],[1,-3,2,4,1],[2,4,2,1,1]],pair:[]}));
    for(let k=0;k<=30;k++){
      if(k)await go.click();
      assert.equal(await undo.isDisabled(),!k);
      assert.equal(await go.isDisabled(),k===30);
      assert.equal(await sweep.isDisabled(),k===30);
      assert.equal(await jacobi.locator('[data-count]').innerText(),'第 '+k+' 步');
      const observed=await jacobi.evaluate(el=>Array.from(el.querySelectorAll('[data-method]'),(box,i)=>{
        const read=name=>box.querySelector('[data-'+name+']');
        const number=name=>parseFloat(read(name).textContent)*10**Number(read(name).querySelector('sup')?.textContent.replace('−','-')||0);
        const points=el.querySelectorAll('polyline')[i].points;
        return {
          pair:(read('pair').textContent.match(/\d+/g)||[]).map(Number),
          L:number('energy'),max:number('largest'),
          diagonal:read('diagonal').textContent.replaceAll('−','-').split('，').map(Number),
          length:points.length,x:points[points.length-1].x,y:points[points.length-1].y
        };
      }));
      assert.equal(observed.length,2);
      for(const [i,r] of observed.entries()){
        const {A,pair}=states[i];
        const abs=pairs.map(([p,q])=>Math.abs(A[p][q]));
        const max=Math.max(...abs),L=2*abs.reduce((s,a)=>s+a*a,0);
        assert.deepEqual(r.pair,pair);
        assert.equal(r.length,k+1);
        assert.equal(r.diagonal.length,5);
        for(let j=0;j<5;j++)assert.ok(Math.abs(r.diagonal[j]-A[j][j])<=.000501);
        assert.ok(Math.abs(r.L/L-1)<.000006&&Math.abs(r.max/max-1)<.000006);
        assert.ok(Math.abs(r.x-56-9.6*k)<.0001&&Math.abs(r.y-28+5*Math.log10(L))<.0001);
        const [p,q]=pairs[i?k%10:abs.indexOf(max)],b=A[p][q];
        const angle=!b?0:A[q][q]===A[p][p]?Math.PI/4:Math.atan(2*b/(A[q][q]-A[p][p]))/2;
        const R=A.map((row,j)=>row.map((_,l)=>Number(j===l)));
        R[p][p]=R[q][q]=Math.cos(angle);
        R[p][q]=Math.sin(angle);
        R[q][p]=-R[p][q];
        const B=product(product(transpose(R),A),R);
        // Keep one triangle, as in a symmetric numerical kernel.
        B[p][q]=0;
        for(const [a,c] of pairs)B[c][a]=B[a][c];
        states[i]={A:B,pair:[p+1,q+1]};
      }
    }
    await layout('jacobi-experiment');
    await undo.click();
    assert.equal(await jacobi.locator('[data-count]').innerText(),'第 29 步');
    await control('reset').click();
    assert.ok(await undo.isDisabled());
    for(const k of [10,20,30]){
      await sweep.click();
      assert.equal(await jacobi.locator('[data-count]').innerText(),'第 '+k+' 步');
    }
    console.log('Jacobi experiment: 62 states, pivots, diagonal entries, off-diagonal norms, plot and controls verified.');
  }
  {
    const lab=page.locator('#shift-experiment');
    await page.goto(directory+'#shift-experiment');
    await lab.locator('[data-shift-ui]').waitFor({state:'visible'});
    assert.equal(await lab.locator('a').evaluate(a=>a.href),note(dir+'ch05-s7.md'));
    const ctl=name=>lab.locator('[data-shift-'+name+']');
    // Independent spectral coordinates: the ratio of the two components of
    // the first column changes by (low-mu)/(high-mu), or -t^2 for mu=d.
    for(const [id,a,b,d,mu,cap] of [[0,0,1,0,.5,14],[1,13,4,10,9,12]]){
      await ctl('case').selectOption(String(id));
      const gap=Math.hypot(a-d,2*b),low=(a+d-gap)/2,high=low+gap;
      const initial=b/(a-low);
      const reference=[true,false].map(dynamic=>{
        let t=initial;
        const rows=[];
        for(let k=0;k<=14;k++){
          const off=gap*t/(1+t*t),last=low+t*off;
          rows.push({off,last});
          if(Math.abs(off)<1e-6)break;
          t=dynamic?-t*t*t:t*(low-mu)/(high-mu);
        }
        return rows;
      });
      assert.deepEqual(reference.map(r=>r.length-1),id?[4,12]:[14,14]);
      for(let k=0;k<=cap;k++){
        if(k)await ctl('next').click();
        assert.equal(await lab.locator('[data-count]').innerText(),'第 '+k+' 步');
        assert.equal(await ctl('back').isDisabled(),k===0);
        assert.equal(await ctl('next').isDisabled(),k===cap);
        assert.equal(await ctl('end').isDisabled(),k===cap);
        const readings=await lab.evaluate(el=>Array.from(el.querySelectorAll('[data-shift-side]'),(box,i)=>{
          const value=name=>box.querySelector('[data-'+name+']').textContent.replaceAll('−','-');
          const points=el.querySelectorAll('polyline')[i].points;
          const point=points[points.length-1];
          return {mu:value('mu'),off:Number(value('off')),last:Number(value('last')),
            status:value('reason'),n:points.length,x:point.x,y:point.y};
        }));
        assert.equal(readings.length,2);
        for(const [i,r] of readings.entries()){
          const j=Math.min(k,reference[i].length-1),{off,last}=reference[i][j];
          if(!j)assert.equal(r.mu,'—');
          else assert.ok(Math.abs(Number(r.mu)-(i?mu:reference[i][j-1].last))<6e-9);
          assert.ok(Math.abs(r.last-last)<6e-9);
          assert.ok(Math.abs(r.off/off-1)<6e-6);
          assert.equal(r.n,j+1);
          assert.ok(Math.abs(r.x-56-20*j)<.0001&&Math.abs(r.y-32+12*Math.log10(Math.abs(off)))<.0001);
          if(Math.abs(off)<1e-6)assert.equal(r.status,'第 '+j+' 步达标');
          if(j===14&&!i)assert.equal(r.status,'达到步数上限');
        }
      }
      await layout('shift-experiment-'+id);
      await ctl('back').click();
      assert.equal(await lab.locator('[data-count]').innerText(),'第 '+(cap-1)+' 步');
      await ctl('reset').click();
      assert.equal(await ctl('case').inputValue(),String(id));
      assert.ok(await ctl('back').isDisabled());
      await ctl('end').click();
      assert.ok(await ctl('next').isDisabled());
    }
    console.log('Shifted QR: 56 readings, two shift rules, stopping, cycle, plots and controls verified.');
  }
  {
    const lab=page.locator('#runge-experiment');
    await page.goto(directory+'#runge-experiment');
    await lab.locator('[data-runge-ui]').waitFor({state:'visible'});
    assert.equal(await lab.locator('a').evaluate(a=>a.href),note(dir+'ch06-s3.md'));
    const lower=lab.locator('[data-lower]'),higher=lab.locator('[data-higher]');
    const samples=lab.locator('[data-samples]');
    assert.equal(await samples.inputValue(),'21');
    assert.equal(await lab.locator('[data-count]').innerText(),'n = 20');
    assert.equal(await lab.locator('[data-sample]').last().innerText(),'0.000000');
    assert.equal(await lab.locator('[data-peak]').last().innerText(),'59.822309');
    await layout('runge-experiment');
    // Independent check: evaluate Lagrange polynomials directly on the real
    // axis. Each open cell is unimodal by §6.3.3. Also check both endpoints.
    function reference(n,cheb){
      const nodes=Array.from({length:n+1},(_,k)=>cheb?
        -5*Math.cos((2*k+1)*Math.PI/(2*n+2)):10*k/n-5);
      const f=x=>1/(1+x*x);
      const error=x=>Math.abs(f(x)-nodes.reduce((sum,u,i)=>{
        let term=f(u);
        for(const [j,v] of nodes.entries())if(i!==j)term*=(x-v)/(u-v);
        return sum+term;
      },0));
      let x=5,peak=error(5);
      for(let j=n/2;j<n;j++){
        let a=nodes[j],b=nodes[j+1];
        for(let k=0;k<52;k++){
          const l=(2*a+b)/3,r=(a+2*b)/3;
          if(error(l)>error(r))b=r;
          else a=l;
        }
        const t=(a+b)/2;
        if(error(t)>peak){x=t;peak=error(t)}
      }
      return {x,peak,error};
    }
    for(let k=0;k<9;k++)await lower.click();
    for(let n=2;n<=24;n+=2){
      if(n>2)await higher.click();
      assert.equal(await lower.isDisabled(),n===2);
      assert.equal(await higher.isDisabled(),n===24);
      assert.equal(await lab.locator('[data-count]').innerText(),'n = '+n);
      const referenceRows=[reference(n,true),reference(n,false)];
      for(const count of [21,101,1001]){
        await samples.selectOption(String(count));
        const actual=await lab.evaluate(el=>Array.from(el.querySelectorAll('[data-grid]'),(box,i)=>{
          const read=name=>Number(box.querySelector('[data-'+name+']').textContent);
          const line=el.querySelectorAll('polyline')[i].points;
          const mark=el.querySelector(i?'rect':'circle');
          return {x:read('x'),peak:read('peak'),sample:read('sample'),line:Array.from(line,p=>[p.x,p.y]),
            cx:Number(mark.getAttribute(i?'x':'cx'))+5*i,cy:Number(mark.getAttribute(i?'y':'cy'))+5*i};
        }));
        assert.equal(actual.length,2);
        for(const [i,r] of actual.entries()){
          const {x,peak,error}=referenceRows[i];
          const max=Math.max(...Array.from({length:count},(_,k)=>error(10*k/(count-1)-5)));
          const msg=JSON.stringify({i,n,count,peak,max,x,r});
          assert.ok(Math.abs(max-r.sample)<6e-7&&Math.abs(peak-r.peak)<6e-7,msg);
          assert.ok(Math.abs(x-r.x)<3e-6,msg);
          const X=62+(n-2)*12.4,Y=102-28*Math.log10(peak);
          assert.equal(r.line.length,12);
          for(const [u,v] of [r.line[n/2-1],[r.cx,r.cy]])assert.ok(Math.hypot(u-X,v-Y)<.0001,msg);
        }
      }
    }
    await layout('runge-24');
    await lab.locator('[data-reset]').click();
    assert.equal(await samples.inputValue(),'21');
    assert.equal(await lab.locator('[data-count]').innerText(),'n = 20');
    assert.equal(await lab.locator('[data-sample]').last().innerText(),'0.000000');
    console.log('Runge interpolation: 72 readings, peak locations, 24 curve points, grid controls and reset verified.');
  }
  {
    const lab=page.locator('#romberg-experiment');
    await page.goto(directory+'#romberg-experiment');
    await lab.locator('[data-romberg-ui]').waitFor({state:'visible'});
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch07-s7.md'),note(dir+'ch07-s8.md')]);
    const less=lab.locator('[data-coarser]'),more=lab.locator('[data-finer]');
    const select=lab.locator('[data-integrand]');
    const initial=async()=>{
      assert.equal(await select.inputValue(),'wave');
      assert.equal(await lab.locator('[data-count]').innerText(),'64 段 · 65 个节点');
      assert.equal(await lab.locator('[data-result]').innerText(),'1.000000000');
      assert.equal(await lab.locator('[data-result-error]').innerText(),'1.0000e+0');
    };
    await initial();
    await lab.locator('details summary').click();
    await layout('romberg-wave');
    for(let k=0;k<4;k++)await less.click();
    // On every grid sum panels from scratch. Compare the whole diagonal
    // with Lagrange evaluation at h² = 0, independently of both recursions.
    const cases=[
      ['wave',x=>Math.cos(128*Math.PI*x),0],
      ['smooth',x=>Math.exp(-2*x)/(1+4*x),.2204582193583175],
      ['root',Math.cbrt,.75],['cubic',t=>3*t**3,.75]
    ];
    let count=0;
    for(let n=4;n<=512;n*=2){
      if(n>4)await more.click();
      assert.equal(await less.isDisabled(),n===4);
      assert.equal(await more.isDisabled(),n===512);
      for(const [key,f,exact] of cases){
        await select.selectOption(key);
        const state=await lab.evaluate(el=>{
          const read=k=>el.querySelector('[data-'+k+']').textContent;
          return {count:read('count'),trap:+read('trap'),result:+read('result'),
            errT:+read('trap-error'),errR:+read('result-error'),ratio:read('ratio'),
            values:[...el.querySelectorAll('[data-diagonal] li')].map(li=>Number(li.textContent.split('=')[1]))};
        });
        const column=[];
        for(let m=n;m>=4;m/=2){
          let t=0;
          for(let j=0;j<m;j++)t+=(f(j/m)+f((j+1)/m))/(2*m);
          column.push({value:t,z:1/(m*m)});
        }
        const diagonal=column.map((_,k)=>{
          const pts=column.slice(0,k+1);
          return pts.reduce((sum,p)=>sum+p.value*pts.reduce((w,q)=>q===p?w:w*q.z/(q.z-p.z),1),0);
        });
        const msg=JSON.stringify({key,n,state,diagonal});
        assert.equal(state.count,n+' 段 · '+(n+1)+' 个节点');
        assert.equal(state.values.length,diagonal.length);
        for(const [j,v] of diagonal.entries())assert.ok(Math.abs(v-state.values[j])<=5.01e-10,msg);
        for(const [v,t,e] of [[diagonal[0],state.trap,state.errT],[diagonal.at(-1),state.result,state.errR]]){
          assert.ok(Math.abs(v-t)<=5.01e-10,msg);
          assert.ok(Math.abs(Math.abs(v-exact)-e)<5.1e-5*e+1e-13,msg);
        }
        if(n<16)assert.ok(state.ratio.endsWith('至少需要三层网格'));
        else{
          const [a,b,c]=column.map(u=>u.value);
          if(Math.abs(a-b)<1e-13)assert.ok(state.ratio.endsWith('分母为零或太小'),msg);
          else assert.ok(Math.abs(Number(state.ratio.split('　').at(-1))-(c-b)/(b-a))<5.1e-7,msg);
        }
        count+=diagonal.length;
      }
    }
    assert.equal(count,144);
    await layout('romberg-cubic');
    await lab.locator('[data-reset]').click();
    await initial();
    console.log('Romberg: 32 states, 144 entries, errors, ratios, lesson links and reset verified.');
  }
  {
    const lab=page.locator('#minimax-experiment');
    await page.goto(directory+'#minimax-experiment');
    await lab.locator('[data-minimax-ui]').waitFor({state:'visible'});
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch08-s3.md'),note(dir+'ch08-s4.md')]);
    const slope=lab.locator('[data-slope]'),intercept=lab.locator('[data-intercept]');
    assert.equal(await slope.inputValue(),'2');
    assert.equal(await intercept.inputValue(),'16');
    await layout('minimax-chord');
    await slope.press('ArrowRight');
    assert.equal(await lab.locator('[data-a]').innerText(),'0.5000');
    // Compare all slider positions with the actual line on a grid containing
    // the kink. Each component is linear on either side of zero.
    const states=await lab.evaluate(node=>{
      const el=k=>node.querySelector('[data-'+k+']');
      const set=(k,v)=>{el(k).value=String(v);el(k).dispatchEvent(new Event('input',{bubbles:true}))};
      const read=k=>Number(el(k).textContent.replace('−','-'));
      const rows=[];
      for(let i=-6;i<=6;i++){
        set('slope',i);
        for(let j=0;j<=24;j++){
          set('intercept',j);
          rows.push({i,j,a:read('a'),b:read('b'),norm:read('maximum'),
            errors:el('errors').textContent.replaceAll('−','-').split('　').map(Number),
            points:Array.from(el('curve').points).map(p=>[p.x,p.y]),
            dots:[...node.querySelectorAll('circle')].map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy')])});
        }
        el('center').click();
        rows.at(-1).balanced=+el('intercept').value;
      }
      return rows;
    });
    assert.equal(states.length,325);
    const optimal=[];
    for(const {i,j,a,b,norm,errors,points,dots,balanced} of states){
      const error=x=>Math.abs(x)-(i*x/6+j/12);
      const values=Array.from({length:97},(_,k)=>error(k/32-1));
      const close=(u,v)=>Math.abs(u-v)<.00005001;
      assert.ok(close(a,i/6)&&close(b,j/12)&&close(norm,Math.max(...values.map(Math.abs))));
      assert.deepEqual(points,dots);
      assert.equal(points.length,3);
      for(const [k,x] of [-1,0,2].entries()){
        assert.ok(close(errors[k],error(x)));
        assert.equal(points[k][0],143+x*101);
        assert.ok(close(points[k][1],160-34.5*error(x)));
      }
      if(j===24)assert.equal(balanced,Math.round(j+6*(Math.max(...values)+Math.min(...values))));
      if(close(norm,2/3))optimal.push([i,j]);
    }
    assert.deepEqual(optimal,[[2,8]]);
    await lab.locator('[data-equalize]').click();
    await lab.locator('[data-center]').click();
    assert.equal(await slope.inputValue(),'2');
    assert.equal(await intercept.inputValue(),'8');
    assert.equal(await lab.locator('[data-errors]').innerText(),'0.6667　−0.6667　0.6667');
    await lab.locator('details summary').click();
    await layout('minimax-optimum');
    await lab.locator('[data-reset]').click();
    assert.equal(await lab.locator('[data-maximum]').innerText(),'1.3333');
    assert.equal(await intercept.inputValue(),'16');
    console.log('Minimax: 325 lines, three extrema and chart positions, centering, keyboard and reset verified.');
  }
  {
    const lab=page.locator('#projection-experiment');
    await page.goto(directory+'#projection-experiment');
    await lab.locator('[data-projection-ui]').waitFor({state:'visible'});
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch09-s1.md'),note(dir+'ch09-s5.md')]);
    const slider=lab.locator('[data-weight]');
    await slider.press('Home');
    assert.equal(await slider.getAttribute('aria-valuetext'),'−1.00');
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(),'-19');
    const rows=await lab.evaluate(node=>{
      const get=k=>node.querySelector('[data-'+k+']');
      const slider=get('weight');
      const num=k=>Number(get(k).textContent.replace('−','-'));
      return Array.from({length:41},(_,j)=>{
        slider.value=String(j-20);
        slider.dispatchEvent(new Event('input',{bubbles:true}));
        const y=k=>Number(get('fit').getAttribute(k));
        return [num('weight-value'),num('left-value'),num('loss'),num('peak'),y('y1'),y('y2'),
          Number(get('pivot').getAttribute('cx'))];
      });
    });
    for(const [j,[t,left,loss,peak,y1,y2,cx]] of rows.entries()){
      assert.equal(t,(j-20)/20);
      const a=(166-y1)/132,b=(166-y2)/132;
      const f=x=>((1-x)*a+(1+x)*b)/2;
      const r=x=>x*x-f(x);
      // Three-point Gauss-Legendre integration is exact through degree five.
      const u=Math.sqrt(3/5);
      const integral=g=>(5*(1-t*u)*g(-u)+8*g(0)+5*(1+t*u)*g(u))/9;
      assert.ok(Math.abs(integral(r))<1e-12 && Math.abs(integral(x=>x*r(x)))<1e-12);
      assert.ok(Math.abs(cx-(170+134*integral(x=>x)/2))<1e-10);
      assert.ok(Math.abs(f(t/3)-1/3)<1e-12);
      assert.ok(Math.abs(left-a)<.000051);
      assert.ok(Math.abs(loss-integral(x=>r(x)**2))<.000051);
      assert.ok(Math.abs(peak-Math.max(r(-1),r(1),-r((b-a)/4)))<.000051);
    }
    await lab.locator('details summary').click();
    await layout('weighted-projection');
    await lab.locator('[data-reverse]').click();
    assert.equal(await lab.locator('[data-left-value]').textContent(),'0.6000');
    await lab.locator('[data-reset]').click();
    assert.equal(await lab.locator('[data-loss]').textContent(),'0.1778');
    assert.equal(await slider.inputValue(),'0');
    console.log('Projection: 41 weights, two orthogonality conditions, three graph coordinates, loss, peak, keyboard, reflection and reset verified.');
  }
  {
    const lab=page.locator('#gauss-experiment');
    await page.goto(directory+'#gauss-experiment');
    await lab.locator('[data-gauss-ui]').waitFor({state:'visible'});
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch10-s1.md'),note(dir+'ch10-s3.md')]);
    const slider=lab.locator('[data-spacing]');
    await slider.press('Home');
    assert.equal(await slider.getAttribute('aria-valuetext'),'30.00 秒、30.00 秒');
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(),'1');
    const rows=await lab.evaluate(node=>{
      const get=k=>node.querySelector('[data-'+k+']');
      const slider=get('spacing');
      const values=k=>Array.from(node.querySelectorAll('[data-'+k+']'),cell=>Number(cell.textContent.replace('−','-')));
      return Array.from({length:61},(_,k)=>{
        slider.value=String(k);
        slider.dispatchEvent(new Event('input',{bubbles:true}));
        const point=name=>['cx','cy'].map(key=>Number(get(name).getAttribute(key)));
        return {points:[point('first'),point('second')],q:values('estimate'),e:values('difference'),
          times:get('times').textContent,verdict:get('verdict').textContent};
      });
    });
    for(const [k,row] of rows.entries()){
      const d=Math.sqrt(k/240),a=.5-d,b=.5+d;
      assert.equal(row.times,(30-60*d).toFixed(2)+' 秒、'+(30+60*d).toFixed(2)+' 秒');
      assert.ok(row.verdict.includes(k===20?'精度升到三':'精度为一'));
      for(const [i,x] of [a,b].entries()){
        assert.ok(Math.abs(row.points[i][0]-(38+278*x))<1e-10);
        assert.ok(Math.abs(row.points[i][1]-(166-576*(x-.5)**2))<1e-10);
      }
      for(const [j,f] of [x=>x*x,x=>x**3,x=>x**4,Math.exp].entries()){
        const q=(f(a)+f(b))/2;
        const integral=j===3?Math.E-1:1/(j+3);
        assert.ok(Math.abs(row.q[j]-q)<5.0001e-7);
        assert.ok(Math.abs(row.e[j]-(integral-q))<5.0001e-7);
      }
    }
    await lab.locator('[data-optimal]').click();
    assert.equal(await slider.inputValue(),'20');
    assert.equal(await lab.locator('[data-difference="2"]').textContent(),'0.005556');
    await lab.locator('details summary').click();
    await layout('gauss-nodes');
    await lab.locator('[data-middle]').click();
    assert.equal(await slider.inputValue(),'0');
    await lab.locator('[data-reset]').click();
    assert.equal(await slider.inputValue(),'60');
    console.log('Gauss: 61 node pairs, graph, times, precision, 244 estimates and errors, presets and keyboard verified.');
  }
  {
    const lab=page.locator('#spline-experiment');
    await page.goto(directory+'#spline-experiment');
    await lab.locator('[data-spline-ui]').waitFor({state:'visible'});
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch11-s1.md'),note(dir+'ch11-s4.md')]);
    const slider=lab.locator('[data-end]');
    await slider.press('Home');
    await slider.press('ArrowRight');
    assert.equal(await slider.getAttribute('aria-valuetext'),'0.1');
    const rows=await lab.evaluate(node=>{
      const get=k=>node.querySelector('[data-'+k+']');
      const read=k=>Number(get(k).textContent.replace('−','-'));
      const slider=get('end');
      return Array.from({length:81},(_,k)=>{
        slider.value=String(k);
        slider.dispatchEvent(new Event('input',{bubbles:true}));
        return {r:read('end-value'),speed:read('speed'),distance:read('distance'),
          cy:Number(get('quarter').getAttribute('cy')),message:get('observation').textContent,
          curve:get('motion').getAttribute('d').match(/-?[\d.]+(?:e[+-]?\d+)?/gi).map(Number)};
      });
    });
    for(const [k,row] of rows.entries()){
      const r=k/10;
      // Interpolate the two endpoint curvatures on the first cell, as in (11.5).
      const M=(6*1.5-.5*r)/2;
      const value=x=>x/4+M*((2*x)**3-2*x)/24;
      const speed=.25-M/12;
      assert.equal(row.r,r);
      assert.ok(Math.abs(row.speed-speed)<5.0001e-7);
      assert.ok(Math.abs(row.distance-value(.25))<5.0001e-7);
      assert.ok(Math.abs(row.cy-144+2400*value(.25))<1e-9);
      assert.equal(row.message.includes('先减后增'),r<6);
      assert.equal(row.message.includes('漏掉'),r>=2&&r<6);
      if(r<6){
        const minimum=Math.sqrt((M-3)/(12*M));
        const pair=row.message.replaceAll('−','-').match(/-?\d+\.\d+/g).map(Number);
        assert.ok(Math.abs(pair[0]-minimum)<5.0001e-7);
        assert.ok(Math.abs(pair[1]-value(minimum))<5.0001e-7);
      }
      const c=row.curve;
      assert.equal(c.length,8);
      for(let j=0;j<=12;j++){
        const t=j/12,u=1-t;
        const at=i=>u**3*c[i]+3*t*u*u*c[i+2]+3*u*t*t*c[i+4]+t**3*c[i+6];
        assert.ok(Math.abs(at(0)-48-268*t)<1e-9);
        assert.ok(Math.abs(at(1)-144+2400*value(t/3))<1e-9);
      }
    }
    await lab.locator('[data-match]').click();
    assert.equal(await lab.locator('[data-reference]').getAttribute('d'),await lab.locator('[data-motion]').getAttribute('d'));
    await lab.locator('[data-zero]').click();
    assert.equal(await lab.locator('[data-distance]').textContent(),'0.000000');
    await lab.locator('details summary').click();
    await layout('spline-endpoints');
    await lab.locator('[data-natural]').click();
    assert.equal(await lab.locator('[data-speed]').textContent(),'−0.125000');
    console.log('Spline: 81 endpoint accelerations, 1053 graph coordinates, motion, minimum, presets and keyboard verified.');
  }
  {
    const lab=page.locator('#ode-experiment');
    await page.goto(directory+'#ode-experiment');
    await lab.locator('[data-ode-ui]').waitFor({state:'visible'});
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch12-s2.md'),note(dir+'ch12-s5.md')]);
    const slider=lab.locator('[data-steps]');
    await slider.press('Home');
    await slider.press('ArrowRight');
    assert.equal(await slider.getAttribute('aria-valuetext'),'4 步');
    for(let method=0;method<3;method++){
      await lab.locator('[data-method]').selectOption(String(method));
      const rows=await lab.evaluate(node=>{
        const get=k=>node.querySelector('[data-'+k+']');
        const read=k=>Number(get(k).textContent.replace('−','-'));
        const points=k=>get(k).getAttribute('points').trim().split(/[ ,]+/).map(Number);
        const slider=get('steps');
        return Array.from({length:62},(_,i)=>{
          slider.value=String(i+3);
          slider.dispatchEvent(new Event('input',{bubbles:true}));
          return {n:read('size'),r:read('factor'),top:read('top'),lo:read('low'),
            last:[0,1,2].map(k=>read('last-'+k)),max:[0,1,2].map(k=>read('max-'+k)),
            curve:points('approx'),truth:points('truth'),message:get('behavior').textContent};
        });
      });
      for(const [i,row] of rows.entries()){
        const n=i+3,z=-8/n;
        const factors=[1+z,(n-4)/(n+4),1+z+z*z/2+z**3/6+z**4/24];
        const r=factors[method],top=method===0&&n===3?5:1,lo=r<0?-top:0;
        assert.equal(row.n,n);
        assert.equal(row.top,top);
        assert.equal(row.lo,lo);
        assert.ok(Math.abs(row.r-r)<5.1e-9);
        assert.ok(row.message.includes(r< -1?'越来越大':r===-1?'振幅不变':r<0?'逐步缩小':r===0?'到达零':'单调衰减'));
        for(const [k,factor] of factors.entries()){
          const errors=Array.from({length:n},(_,j)=>Math.abs(factor**(j+1)-Math.exp(z*(j+1))));
          assert.ok(Math.abs(row.last[k]-factor**n)<5.1e-9);
          assert.ok(Math.abs(row.max[k]-Math.max(...errors))<5.1e-9);
        }
        function checkPoints(points,count,value){
          assert.equal(points.length,2*(count+1));
          for(let j=0;j<=count;j++){
            assert.ok(Math.abs(points[2*j]-40-284*j/count)<1e-9);
            assert.ok(Math.abs(points[2*j+1]-184+164*(value(j)-lo)/(top-lo))<1e-9);
          }
        }
        checkPoints(row.curve,n,j=>r**j);
        checkPoints(row.truth,200,j=>Math.exp(-8*j/200));
      }
    }
    await lab.locator('[data-method]').selectOption('0');
    for(const n of [3,4,8,32]){
      await lab.locator('[data-n'+n+']').click();
      assert.equal(await slider.inputValue(),String(n));
      assert.equal(await lab.locator('[data-size]').textContent(),String(n));
    }
    await lab.locator('[data-n3]').click();
    await lab.locator('details summary').click();
    await layout('ode-steps');
    console.log('ODE: 186 trajectories, reference curves, errors, factors, presets and keyboard verified.');
  }
  {
    const lab=page.locator('#stiff-experiment');
    // A fragment-only jump from the preceding experiment returns no HTTP response.
    // Enter through the lecture so both document loads have a status to check.
    const target=directory+'#stiff-experiment';
    await visit(note(dir+'ch12-s11.md'),async()=>assert.ok(await link(target)));
    const experimentHref=await page.locator('article .prose a').evaluateAll(
      (as,href)=>as.find(a=>a.href===href)?.href,target);
    assert.equal(experimentHref,target);
    await visit(experimentHref,async()=>{
      await lab.locator('[data-stiff-ui]').waitFor({state:'visible',timeout:10000});
    });
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch12-s11.md'),note(dir+'ch12-s12.md')]);
    const slider=lab.locator('[data-step]');
    await slider.press('Home');
    await slider.press('ArrowRight');
    assert.equal(await slider.getAttribute('aria-valuetext'),'第 1 步');
    const fit=(-27776.357-.972**12)/55**12;
    for(const q of [1.4,2,56])for(const [key,delta] of [['none',0],['tiny',1e-12],['fit',fit]]){
      await lab.locator('[data-scale]').selectOption(String(q));
      await lab.locator('[data-noise]').selectOption(key);
      const rows=await lab.evaluate(el=>{
        const pick=k=>el.querySelector('[data-'+k+']');
        const num=k=>Number(pick(k).textContent.replaceAll('−','-'));
        return Array.from({length:13},(_,i)=>{
          const slider=pick('step');
          slider.value=i;
          slider.dispatchEvent(new Event('input',{bubbles:true}));
          return {n:num('index'),t:num('x'),d:num('delta'),zero:pick('zero').textContent,
            fast:[0,1,2].map(j=>num('fast="'+j+'"')),total:[0,1,2].map(j=>num('total="'+j+'"')),
            traces:[0,1].map(j=>pick('trace="'+j+'"').getAttribute('points')),
            dots:[0,1].map(j=>['cx','cy','opacity'].map(a=>Number(pick('dot="'+j+'"').getAttribute(a))))};
        });
      });
      const near=(a,b)=>Math.abs(a-b)<=.00051*Math.abs(b);
      for(const [n,row] of rows.entries()){
        assert.equal(row.n,n);
        assert.ok(near(row.d,delta)&&Math.abs(row.t-n*q/14000)<5.1e-8);
        assert.equal(Boolean(row.zero),delta===0);
        for(const [j,f] of [x=>(1-x)**n,x=>(1+x)**(-n),x=>Math.exp(-n*x)].entries()){
          const fast=delta*f(q);
          assert.ok(near(row.fast[j],fast));
          assert.ok(Math.abs(row.total[j]-f(q/2000)-fast)<5.1e-7);
          if(j===2)continue;
          const [x,y,visible]=row.dots[j];
          assert.equal(visible,delta?1:0);
          if(!delta){assert.equal(row.traces[j],'');continue}
          const expected=51-3.4*Math.log10(Math.abs(fast));
          assert.ok(Math.abs(x-42-23.5*n)<1e-9&&Math.abs(y-expected)<1e-9);
          const points=row.traces[j].split(/[ ,]+/).map(Number);
          assert.equal(points.length,26);
          assert.ok(Math.abs(points[2*n]-x)<1e-9&&Math.abs(points[2*n+1]-y)<1e-9);
        }
      }
    }
    for(const n of [0,8,10,12]){
      await lab.locator('[data-jump="'+n+'"]').click();
      assert.equal(await slider.inputValue(),String(n));
    }
    assert.equal(await lab.locator('[data-total="0"]').textContent(),'−27776.357000');
    await lab.locator('details summary').click();
    await layout('stiff-modes');
    console.log('Stiff modes: 117 states, modal and total values, graph, presets and keyboard verified.');
  }
  {
    const lab=page.locator('#boundary-experiment');
    const target=directory+'#boundary-experiment';
    await visit(note(dir+'ch13-s3.md'),async()=>assert.ok(await link(target)));
    await visit(target,async()=>{
      await lab.locator('[data-boundary-ui]').waitFor({state:'visible',timeout:10000});
    });
    assert.deepEqual(await lab.locator('a').evaluateAll(as=>as.map(a=>a.href)),
      [note(dir+'ch13-s3.md'),note(dir+'ch13-s8.md')]);
    const slider=lab.locator('[data-mesh]');
    await slider.press('Home');
    await slider.press('ArrowRight');
    assert.equal(await slider.getAttribute('aria-valuetext'),'4 等分');
    for(const degree of [4,6]){
      await lab.locator('[data-case]').selectOption(String(degree));
      const states=await lab.evaluate(el=>{
        const mesh=el.querySelector('[data-mesh]');
        const read=key=>[...el.querySelectorAll('[data-'+key+']')];
        const values=key=>read(key).map(c=>c.textContent);
        return Array.from({length:32},(_,i)=>{
          mesh.value=String(2*i+2);
          mesh.dispatchEvent(new Event('input',{bubbles:true}));
          return {curves:read('curve').map(c=>c.getAttribute('points').split(/[ ,]/).map(Number)),
            mid:read('mid').map(c=>Number(c.getAttribute('cy'))),
            low:values('low'),high:values('high'),n:values('n'),ratio:values('ratio')};
        });
      });
      for(const [k,state] of states.entries()){
        const n=2*k+2;
        assert.deepEqual(state.n,[n+' 段',2*n+' 段']);
        for(const order of [2,4]){
          // Closed forms from the discrete error equation, independent of elimination.
          const error=(m,j)=>{
            const x=j/m,h=1/m;
            if(order===4)return degree===4?0:1.5*x*(1-x)*h**4;
            return degree===4?x*(1-x)*h*h:
              h*h*(2.5*(x-x**4)-1.5*h*h*x*(1-x));
          };
          const points=state.curves[order/2-1],scale=degree===4 ? .1 : .25;
          assert.equal(points.length,2*n+2);
          for(let j=0;j<=n;j++){
            const y=185-32*error(n,j)*n**order/scale;
            assert.ok(Math.abs(points[2*j]-(47+276*j/n))<1e-8);
            assert.ok(Math.abs(points[2*j+1]-y)<.0001);
            if(2*j===n)assert.ok(Math.abs(state.mid[order/2-1]-y)<.0001);
          }
          const peaks=[n,2*n].map(m=>Math.max(...Array.from({length:m+1},(_,j)=>error(m,j))));
          (order===2?state.low:state.high).forEach((v,i)=>{
            const observed=Number(v.replace('−','-'));
            assert.ok(Math.abs(observed-peaks[i])<=peaks[i]*.00051+1e-12);
          });
          const ratio=state.ratio[order/2-1];
          if(!peaks[1])assert.equal(ratio,'—');
          else assert.ok(Math.abs(Number(ratio)-peaks[0]/peaks[1])<.00051);
        }
      }
      await layout('boundary-'+degree);
    }
    for(const n of [2,8,16,32,64]){
      await lab.locator('[data-jump="'+n+'"]').click();
      assert.equal(await slider.inputValue(),String(n));
    }
    await lab.locator('details summary').click();
    await layout('boundary-method');
    console.log('Boundary values: 64 states, two grid sizes, both methods, curves, controls and keyboard verified.');
  }
  {
    const lab=page.locator('#fem-experiment');
    const target=directory+'#fem-experiment';
    await visit(note(dir+'ch14-s5.md'),async()=>assert.ok(await link(target)));
    await visit(target,async()=>{
      await lab.locator('[data-fem-ui]').waitFor({state:'visible',timeout:10000});
    });
    const slider=lab.locator('[data-round]');
    const choice=lab.locator('[data-tol]');
    const back=lab.locator('[data-back]'),next=lab.locator('[data-next]');
    await slider.press('Home');
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(),'2');
    await back.click();
    assert.ok(await back.isDisabled());
    const trials=[
      ['0.001',[10,12,17,23,30]],
      ['0.0001',[10,20,40,51,67,86]],
      ['0.00001',[10,20,40,80,109,155,244,312]]
    ];
    for(const [tol,sizes] of trials){
      await choice.selectOption(tol);
      for(const [i,n] of sizes.entries()){
        if(i)await next.click();
        const state=await lab.evaluate(el=>{
          const get=name=>el.querySelector('[data-'+name+']');
          return {
            n:get('n').textContent, eta:Number(get('bound').textContent.replace('−','-')),
            error:Number(get('error').textContent.replace('−','-')),
            marks:(get('marks').getAttribute('d').match(/M/g)||[]).length,
            points:get('solution').getAttribute('points').split(' ').map(pair=>pair.split(',').map(Number))
          };
        });
        assert.equal(state.n,n+' 段');
        assert.equal(state.points.length,n+1);
        const last=i===sizes.length-1;
        assert.equal(state.marks,last?0:sizes[i+1]-n);
        assert.equal(await next.isDisabled(),last);
        assert.equal(await back.isDisabled(),!i);
        assert.equal(state.eta<=Number(tol),last);
        assert.ok(state.error>0 && state.error<=state.eta);
        // Read the mesh and the solution back from the plot. Integrate the
        // squared residual by its midpoint and slope, independently of the UI.
        const x=state.points.map(([s])=>(s-44)/282);
        const y=state.points.map(([,v])=>(186-v)/4000);
        assert.equal(x[0],0);assert.equal(x[n],1);
        assert.equal(y[0],0);assert.equal(y[n],0);
        let sum=0;
        for(let j=1;j<=n;j++){
          const h=x[j]-x[j-1],diff=y[j]-y[j-1];
          assert.ok(h>0);
          const center=1-20*diff/h-5*(y[j]+y[j-1]);
          sum+=h**5*(center**2+100*diff**2/12);
        }
        const eta=Math.sqrt(sum)*(1+Math.sqrt(500))/Math.PI**2;
        assert.ok(Math.abs(eta-state.eta)<eta*5.1e-5);
        if(tol==='0.0001'){
          const errors=[.00157061624922,.00042784829132,.000109541433134,.0000275190631261,.00000691632509141,.00000203733738617];
          assert.ok(Math.abs(state.error/errors[i]-1)<5.1e-5);
        }
      }
      await layout('fem-'+tol);
    }
    await lab.locator('[data-reset]').click();
    assert.equal(await choice.inputValue(),'0.0001');
    assert.equal(await slider.inputValue(),'1');
    await lab.locator('details summary').click();
    await layout('fem-method');
    console.log('Finite elements: 19 states, three tolerances, local marks, residual bounds, keyboard and reset verified.');
  }
  const exerciseLinks=new Set();
  for(const {path,text,pdf,href} of entries){
    const id=path.slice(dir.length,-3);
    const prose=page.locator('article div.prose[data-math-font="cm-ams"]');
    await visit(href,async()=>{
      assert.ok(await link(directory),path);
      assert.equal(await prose.count(),1);
      assert.equal(await page.locator('article h1').evaluate(h=>h.querySelector('[data-plain-label]')?.dataset.plainLabel??h.innerText.trim()),text.match(/^title: "(.+)"$/m)[1]);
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
          labels:node.querySelectorAll('[data-math-label] img.latex-svg').length,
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
    assert.equal(result.svg-result.labels,(text.match(/\$\$?/g)||[]).length/2);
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
    if(id==='ch06-s5')assert.ok(await link(url('cs/computing/central-difference/')));
    if(id==='ch07-s5')assert.ok(await link(url('cs/computing/trapezoid/')));
    if(id==='review'){
      const links=await prose.locator('a[href*="#"]').evaluateAll(as=>as.map(a=>decodeURI(a.href)));
      assert.equal(exerciseLinks.size,158);
      const topics=await prose.locator('h2[id]').evaluateAll(nodes=>nodes.map(n=>location.href+'#'+n.id));
      for(const ref of reviewTargets)assert.ok(topics.includes(ref),ref);
      console.log('Review: fourteen chapter indexes and both appendix targets verified.');
      for(const target of exerciseLinks)assert.ok(links.includes(target),target);
      console.log('Exercise index targets verified',exerciseLinks.size);
    }
    await layout(id);
  }
}finally{await browser.close()}
