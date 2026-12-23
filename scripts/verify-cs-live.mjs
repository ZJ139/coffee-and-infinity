import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import config from '../site.config.json' with {type:'json'};
import python from '../src/cs/python.json' with {type:'json'};
import algorithms from '../src/cs/algorithms.json' with {type:'json'};
import computing from '../src/cs/computing.json' with {type:'json'};
import motion from '../src/cs/motion.json' with {type:'json'};
import campus from '../src/cs/campus.json' with {type:'json'};
import weather from '../src/cs/weather.json' with {type:'json'};

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const tracks={python,algorithms,computing};
const reports='artifacts/daily-live/cs';
await mkdir(reports,{recursive:true});
const browser=await chromium.launch({headless:true});
const deadline=setTimeout(()=>{console.error('CS verification exceeded four minutes'); void browser.close()},240000);
try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',error=>errors.push(page.url()+' '+error.message));
  const locate=selector=>page.locator(selector);
  const screenshot=name=>page.screenshot({path:reports+'/'+name+'.png',fullPage:true});
  async function fit(href,allWidths){
    for(const width of allWidths?[320,390,820,1440]:[390]){
      await page.setViewportSize({width,height:960});
      const measured=await page.evaluate(async()=>{
        await document.fonts.ready;
        return document.documentElement.scrollWidth;
      });
      assert.ok(measured<=width+1,href+' width '+measured+' at '+width);
    }
  }
  async function visit(path,allWidths=false){
    const href=new URL(path,config.siteUrl).href;
    console.log('CS check',href);
    for(let attempt=0;;attempt++){
      try{
        assert.equal((await page.goto(href,{waitUntil:'domcontentloaded'}))?.status(),200,href);
        break;
      }catch(error){
        if(attempt===2)throw error;
        await delay(1200*(attempt+1));
      }
    }
    await fit(href,allWidths);
  }
  const editor=locate('textarea#cs-editor');
  async function run(code,expected){
    await editor.fill(code);
    await locate('#cs-run').click();
    await locate('#cs-run:enabled').waitFor({timeout:30000});
    const output=(await locate('pre#cs-output').textContent()).trim();
    if(expected instanceof RegExp)assert.match(output,expected);
    else assert.equal(output,expected,page.url()+' output: '+output);
  }

  await visit('',true);
  for(const parent of ['.study-grid','header.site-header nav','#study-menu']){
    assert.ok(await locate(parent+' a[href$="/cs/"]').count(),parent+' missing CS');
  }
  await visit('search/?q=Python');
  await locate('[data-entry]:visible a[href*="/cs/"]').first().waitFor();
  await visit('search/?q='+encodeURIComponent('气象站缺测的一小时'));
  await locate('[data-entry]:visible a[href$="/cs/python/parse-readings/"]').first().waitFor();
  await visit('search/?q='+encodeURIComponent('校园最短路'));
  await locate('[data-entry]:visible a[href$="/cs/algorithms/dijkstra/"]').first().waitFor();
  await visit('cs/',true);
  assert.equal(await locate('main a[href$="/cs/campus/"]').count(),1);
  const side=locate('#cs-side');
  assert.equal(await side.getAttribute('max'),'10');
  for(const n of [5,10]){
    await side.fill(String(n));
    assert.match(await locate('#cs-difference').textContent(),new RegExp('(^|[^0-9])'+(2*n+1)+'([^0-9]|$)'));
  }
  await screenshot('overview');
  assert.equal(await locate('main a[href$="/cs/motion/"]').count(),1);
  assert.equal(await locate('main a[href$="/cs/weather/"]').count(),1);
  assert.match(await locate('#cs-plan summary').textContent(),new RegExp(Object.values(tracks).flat().length+' / 45'));
  await visit('cs/motion/',true);
  assert.deepEqual(await locate('[data-cs-lesson]').evaluateAll(as=>as.map(a=>a.dataset.csLesson)),Object.keys(motion));
  const widthControl=locate('#cs-width'),fromControl=locate('#cs-from');
  const steps=[3,2,-1,4,2];
  for(let k=1;k<=steps.length;k++){
    await widthControl.fill(String(k));
    assert.equal(await fromControl.isDisabled(),k===steps.length);
    let max=-Infinity,pick=0;
    for(let i=0;i+k<=steps.length;i++){
      if(k<steps.length)await fromControl.fill(String(i));
      const part=steps.slice(i,i+k);
      const net=part.reduce((s,v)=>s+v,0),distance=part.reduce((s,v)=>s+Math.abs(v),0);
      if(net>max){max=net;pick=i}
      assert.equal(await locate('#cs-net').textContent(),'净位移 '+String(net).replace('-','−')+' 米 · 路程 '+distance+' 米');
      assert.deepEqual(await locate('[data-segment]').evaluateAll(as=>as.map(a=>a.classList.contains('active'))),
        steps.map((_,s)=>i<=s&&s<i+k));
    }
    await locate('#cs-best').click();
    assert.equal(await fromControl.inputValue(),String(pick));
    if(k===2)await screenshot('motion');
  }
  console.log('CS motion verified 15 windows and 5 maxima');
  await visit('cs/weather/',true);
  assert.deepEqual(await locate('[data-cs-lesson]').evaluateAll(as=>as.map(a=>a.dataset.csLesson)),Object.keys(weather));
  assert.ok(await locate('a[href$="/notes/14b65821d7bb9fcd7c8dc47d/"]').count());
  const hour=locate('#cs-hour');
  // Independent line equations and exact areas for the three observation sets.
  for(const [omit,mean,err] of [[2,3.8125,3.6],[5,6.625,4.5],[0,4.9375,0]]){
    const selected=locate('[data-omit="'+omit+'"]');
    await selected.click();
    await selected.hover();
    assert.equal(await selected.getAttribute('aria-pressed'),'true');
    assert.equal(await selected.evaluate(b=>getComputedStyle(b).color),'rgb(255, 255, 255)');
    assert.equal(await hour.inputValue(),String(omit||4));
    assert.equal(await locate('[data-observation].omitted').count(),omit?1:0);
    assert.equal(await locate('#cs-error').isVisible(),!!omit);
    if(omit)assert.ok((await locate('#cs-error').textContent()).includes('绝对误差 '+err+' ℃'));
    assert.equal(await locate('#cs-mean').textContent(),'时间平均气温 '+mean+' ℃');
    if(omit===5){
      await fit('weather holdout',true);
      const checkLabel=async()=>{
        const left=await locate('[data-observation="5"] text').evaluate(e=>e.getBBox().x);
        const probe=Number(await locate('#cs-probe').getAttribute('x1'));
        assert.ok(left>probe+1,'5 h label crosses the query line');
      };
      await checkLabel();
      await selected.hover();
      await screenshot('weather-holdout');
      await page.setViewportSize({width:390,height:960});
      await checkLabel();
      await screenshot('weather-phone');
    }
    for(let i=0;i<=16;i++){
      const t=i/2;
      await hour.fill(String(t));
      const value=omit===2&&t<=5?2+t/5:omit===5&&t>=2?5+t/2:
        t<=2?2+2*t:t<=5?8-t:2*t-7;
      const known=[0,2,5,8].includes(t)&&(!omit||t!==omit);
      assert.equal(await locate('#cs-temperature').textContent(),t+' 时'+(known?'观测值 ':'估计值 ')+value+' ℃');
      assert.equal(Number(await locate('#cs-query').getAttribute('cx')),40+45*t);
      assert.ok(Math.abs(Number(await locate('#cs-query').getAttribute('cy'))-(220-18*value))<1e-8);
    }
  }
  console.log('CS weather verified 51 query states, 3 time averages, both holdout errors');
  await locate('#cs-report summary').click();
  await fit('weather report',true);
  const program=await editor.inputValue();
  assert.equal((program.match(/^def /gm)||[]).length,9);
  const report=['跳过坏记录 5,?', '观测表 [(0, 2.0), (2, 6.0), (5, 3.0), (8, 9.0)]',
    '4 时估计值 4.0 ℃','时间平均气温 4.9375 ℃','留出 2 时的绝对误差 3.6 ℃','留出 5 时的绝对误差 4.5 ℃'].join('\n');
  await run(program,report);
  const downloading=page.waitForEvent('download');
  await locate('#cs-download').click();
  const download=await downloading;
  assert.equal(download.suggestedFilename(),'weather-report.py');
  assert.equal(await readFile(await download.path(),'utf8'),program);
  const modified=program.replace('target = 4','target = 9');
  await run(modified,report.replace('4 时估计值 4.0 ℃','9 时超出观测范围'));
  console.log('CS weather report ran, downloaded and refused extrapolation');
  await visit('cs/campus/',true);
  assert.deepEqual(await locate('[data-cs-lesson]').evaluateAll(as=>as.map(a=>a.dataset.csLesson)),Object.keys(campus));
  assert.equal(await locate('#cs-metres').textContent(),'A—C—D—E · 3 段 · 180 米');
  assert.equal(await locate('#cs-hops').textContent(),'A—B—E · 2 段 · 300 米');
  const mapCases=await page.evaluate(()=>{
    // Enumerate all simple paths without importing the map solver. Check the displayed
    // paths (including their lengths), highlights and closures in both directions.
    const lengths={AB:150,BE:150,AC:60,CD:60,DE:60,CF:50,DF:50,FG:60};
    const byId=id=>document.getElementById('cs-'+id);
    const origin=byId('origin'),goal=byId('goal'),edges=Object.keys(lengths);
    let cases=0;
    for(const closed of ['',...edges]){
      byId('reopen').click();
      if(closed)document.querySelector('[data-close="'+closed+'"]').click();
      for(const s of 'ABCDEFG')for(const t of 'ABCDEFG'){
        origin.value=s;goal.value=t;
        goal.dispatchEvent(new Event('change'));
        const options=[];
        function enumerate(path,used,metres){
          const u=path.at(-1);
          if(u===t){options.push({path,used,metres});return}
          for(const id of edges){
            if(id===closed||!id.includes(u))continue;
            const v=id.replace(u,'');
            if(!path.includes(v))enumerate([...path,v],[...used,id],metres+lengths[id]);
          }
        }
        enumerate([s],[],0);
        for(const mode of ['hops','metres']){
          const button=document.querySelector('[data-cost="'+mode+'"]');
          button.click();
          const label=byId(mode).textContent;
          const cost=p=>mode==='hops'?p.used.length:p.metres;
          const min=Math.min(...options.map(cost));
          const match=options.find(p=>cost(p)===min&&label===p.path.join('—')+' · '+p.used.length+' 段 · '+p.metres+' 米');
          const wrong=options.length?!match:label!=='不可达';
          const mismatch=edges.some(id=>{
            const cls=document.querySelector('[data-road="'+id+'"]').classList;
            return cls.contains('closed')!==(closed===id)||cls.contains('active')!==!!match?.used.includes(id);
          });
          if(wrong||mismatch||button.getAttribute('aria-pressed')!=='true'||!byId('steps').childElementCount)
            throw Error([closed,s,t,mode,label].join(' '));
          cases++;
        }
      }
    }
    byId('reopen').click();
    return cases;
  });
  assert.equal(mapCases,882);
  await locate('.cs-trace summary').click();
  await fit('campus trace',true);
  await screenshot('campus');
  await page.setViewportSize({width:390,height:960});
  const fewest=locate('[data-cost="hops"]');
  await fewest.click();
  await fewest.hover();
  assert.equal(await fewest.evaluate(b=>getComputedStyle(b).color),'rgb(255, 255, 255)');
  assert.match(await locate('#cs-steps').textContent(),/E、B、A/);
  await locate('[data-cost="metres"]').click();
  await locate('[data-close="CD"]').click();
  assert.equal(await locate('#cs-metres').textContent(),'A—C—F—D—E · 4 段 · 220 米');
  await screenshot('campus-phone');
  await locate('#cs-report summary').click();
  await fit('campus report',true);
  const campusCode=await editor.inputValue();
  const routeOutput=['甲 · 路段最少 A—B—E 2 段 300.0 米','绕行比 1.667',
    '乙 · 距离最短 A—C—D—E 3 段 180.0 米','绕行比 1.0','非共享路段 5 段，差值误差至多 50 米','乙更短'].join('\n');
  await run(campusCode,routeOutput);
  await locate('#cs-use-map').click();
  const reroute=await editor.inputValue();
  assert.equal(reroute,campusCode.replace('closed = []','closed = ["CD"]'));
  await run(reroute,routeOutput.replace('A—C—D—E 3 段 180.0','A—C—F—D—E 4 段 220.0')
    .replace('绕行比 1.0','绕行比 1.222').replace('5 段，差值误差至多 50','6 段，差值误差至多 60'));
  const pendingFile=page.waitForEvent('download');
  await locate('#cs-download').click();
  const routeFile=await pendingFile;
  assert.equal(routeFile.suggestedFilename(),'campus-route.py');
  assert.equal(await readFile(await routeFile.path(),'utf8'),reroute);
  await locate('#cs-goal').selectOption('G');
  await locate('[data-close="FG"]').click();
  await locate('#cs-use-map').click();
  const disconnected=await editor.inputValue();
  await run(disconnected,'A 到 G 不可达');
  await locate('#cs-reopen').click();
  assert.equal(await editor.inputValue(),disconnected);
  console.log('CS campus verified',mapCases,'map states, route replay, closures, disconnection and Python download');
  for(const [track,lessons] of Object.entries(tracks)){
    const base='cs/'+track+'/';
    await visit(base,true);
    const links=await locate('main a').evaluateAll(as=>as.map(a=>a.href));
    for(const lesson of lessons){
      const path=base+lesson.id+'/';
      assert.ok(links.includes(new URL(path,config.siteUrl).href),path+' missing from directory');
      const first=lesson===python[0];
      const checks=motion[track+'/'+lesson.id]??weather[track+'/'+lesson.id]??campus[track+'/'+lesson.id];
      await visit(path,first||!!checks);
      assert.equal(await editor.inputValue(),lesson.starter,path);
      if(first){
        await screenshot('first-lesson');
        await locate('#cs-edit-example').click();
        await locate('#cs-demo').fill('print(11 ** 2 - 10 ** 2)');
        await locate('#cs-example').click();
        await locate('#cs-example:enabled').waitFor({timeout:30000});
        assert.equal((await locate('#cs-example-result').textContent()).trim(),'21');
        assert.equal(await editor.inputValue(),lesson.starter);
      }
      if(!checks&&lesson!==lessons[0])continue;
      if(checks){
        assert.deepEqual(await locate('[data-cs-call]').allTextContents(),checks.map(c=>c.call));
        if(lesson.id==='differences'){
          await run('print('+JSON.stringify(lesson.expected)+')',lesson.expected);
          assert.match(await locate('#cs-feedback').textContent(),/函数检查 0 \/ 4/);
          assert.match(await locate('[data-cs-actual]').first().textContent(),/NameError/);
        }
      }
      await run(lesson.solution,lesson.expected);
      assert.match(await locate('#cs-feedback').textContent(),/样例通过/);
      if(checks){
        assert.equal(await locate('[data-cs-actual][data-pass=true]').count(),checks.length);
        await locate('#cs-checks summary').click();
        await fit(path,true);
        console.log('CS function checks passed',path,checks.length);
      }
      const done=locate('#cs-complete');
      if(await done.getAttribute('aria-pressed')!=='true')await done.click();
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal(await editor.inputValue(),lesson.solution,path+' saved draft');
      assert.equal(await done.getAttribute('aria-pressed'),'true',path+' completion');
      console.log('CS solution and progress verified',path);
    }
  }

  await visit('cs/motion/');
  assert.match(await locate('[data-cs-progress]').textContent(),/已学完 6 \/ 6 讲/);
  await visit('cs/weather/#cs-report');
  assert.match(await locate('[data-cs-progress]').textContent(),/已学完 9 \/ 9 讲/);
  assert.equal(await editor.inputValue(),modified);
  assert.ok(await editor.isVisible());
  await visit('cs/campus/#cs-report');
  assert.match(await locate('[data-cs-progress]').textContent(),/已学完 9 \/ 9 讲/);
  assert.equal(await editor.inputValue(),disconnected);
  assert.ok(await editor.isVisible());
  await visit('cs/lab/',true);
  assert.notEqual(await editor.inputValue(),disconnected);
  assert.notEqual(await editor.inputValue(),modified);
  await run('print(6*7)','42');
  await locate('.cs-stdin summary').click();
  await locate('#cs-input').fill('coffee');
  await run('print(input().upper())','COFFEE');
  await run('if True print(1)',/SyntaxError|语法错误/);
  await editor.fill('while True:\n    pass');
  await locate('#cs-run').click();
  await page.waitForFunction(()=>document.getElementById('cs-output').textContent==='正在运行…');
  await locate('#cs-stop').click();
  await locate('#cs-run:enabled').waitFor();
  await run('print(42 + 1)','43');
  assert.deepEqual(errors,[]);
  console.log('CS verified',Object.values(tracks).flat().length,'lessons, search, slider, lab errors, stop and recovery');
}finally{
  clearTimeout(deadline);
  await browser.close();
}
