import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import config from '../site.config.json' with {type:'json'};
import python from '../src/cs/python.json' with {type:'json'};
import algorithms from '../src/cs/algorithms.json' with {type:'json'};
import computing from '../src/cs/computing.json' with {type:'json'};
import motion from '../src/cs/motion.json' with {type:'json'};
import budget from '../src/cs/budget.json' with {type:'json'};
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
  async function findSearchResult(query,selector) {
    await visit('search/?q='+encodeURIComponent(query));
    const ready=locate('[data-search-page][aria-busy="false"]');
    const next=locate('[data-pagination]:visible a[rel="next"]:visible');
    const seen=new Set();
    for(;;){
      await ready.waitFor({timeout:30000});
      assert.ok(!seen.has(page.url()),'Search paging loop');
      seen.add(page.url());
      assert.ok(await locate('[data-entry]').count()<=24,'Search must only render the active page');
      if(await locate('[data-entry]:visible '+selector).count())return;
      assert.ok(await next.count(),query+' missing '+selector);
      await next.click();
    }
  }
  await findSearchResult('Python','a[href*="/cs/"]');
  await findSearchResult('气象站缺测的一小时','a[href$="/cs/python/parse-readings/"]');
  await findSearchResult('校园最短路','a[href$="/cs/algorithms/dijkstra/"]');
  await findSearchResult('受限预算下的最优方案','a[href$="/cs/algorithms/knapsack/"]');
  await visit('cs/',true);
  assert.equal(await locate('main a[href$="/cs/budget/"]').count(),1);
  assert.equal(await locate('[data-cs-lesson]').count(),45);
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
  await visit('cs/budget/',true);
  assert.deepEqual(await locate('[data-cs-lesson]').evaluateAll(as=>as.map(a=>a.dataset.csLesson)),Object.keys(budget));
  assert.equal(await locate('#cs-winners').textContent(),'B+C · 成本 7 · 收益 18');
  assert.equal(await locate('#cs-greedy').textContent(),'贪心方案 A+B · 成本 5 · 收益 14');
  await locate('#cs-enumerate summary').click();
  await fit('all eight purchases',true);
  await screenshot('budget');
  const budgetCases=await page.evaluate(()=>{
    const id=k=>document.getElementById('cs-'+k);
    const slider=id('budget'),fields=[...document.querySelectorAll('[data-gear] select')];
    const rows=[...document.querySelectorAll('[data-plan]')];
    let cases=0;
    // Reconstruct every subset from a bit mask, independently of the displayed table.
    for(const data of [[2,6,3,8,4,10],[2,6,3,6,4,10],[8,16,8,16,8,16],[1,0,1,0,1,0],
      [3,9,2,6,4,12],[8,1,2,9,1,2],[4,0,6,9,2,9],[1,16,5,12,2,13]]){
      fields.forEach((el,i)=>{el.value=String(data[i])});
      const choices=Array.from({length:8},(_,mask)=>{
        let cost=0,score=0,name=[];
        for(let i=0;i<3;i++)if(mask&(1<<i)){
          cost+=data[2*i];score+=data[2*i+1];name.push('ABC'[i]);
        }
        return {key:name.join('+')||'不选',cost,score};
      });
      const max=b=>Math.max(...choices.filter(c=>c.cost<=b).map(c=>c.score));
      for(let b=0;b<=24;b++){
        slider.value=String(b);
        slider.dispatchEvent(new Event('input'));
        const check=(ok,note)=>{if(!ok)throw Error([note,b,...data].join(' '))};
        const label=c=>c.key+' · 成本 '+c.cost+' · 收益 '+c.score;
        const best=max(b),winners=choices.filter(c=>c.cost<=b&&c.score===best);
        check(id('winners').textContent.split('\n').sort().join('|')===winners.map(label).sort().join('|'),'winners');
        const ratio=i=>data[2*i+1]/data[2*i];
        let spending=0,mask=0;
        for(const i of [0,1,2].sort((i,j)=>ratio(j)-ratio(i))){
          if(spending+data[2*i]<=b){spending+=data[2*i];mask|=1<<i}
        }
        check(id('greedy').textContent==='贪心方案 '+label(choices[mask]),'greedy');
        for(const c of choices){
          const tr=rows.find(r=>r.dataset.plan===c.key);
          const state=c.cost>b?'超支':c.score===best?'最优':'可行';
          check([...tr.cells].map(el=>el.textContent).join('|')===[c.key,c.cost,c.score,state].join('|'),'table');
          check(tr.classList.contains('best')===(state==='最优'),'highlight');
        }
        [...id('near').children].forEach((li,i)=>{
          const k=b-1+i;
          check(li.hidden===(k<0),'boundary');
          if(k<0)return;
          check(li.children[0].textContent==='预算 '+k&&li.children[2].textContent===max(k)+' 分','neighbors');
          const width=parseFloat(li.querySelector('i').style.width);
          check(Math.abs(width-100*max(k)/Math.max(1,max(b+1)))<0.001,'bar');
        });
        cases++;
      }
    }
    id('original').click();
    return cases;
  });
  assert.equal(budgetCases,200);
  await locate('#cs-budget').press('ArrowLeft');
  assert.equal(await locate('#cs-winners').textContent(),'A+C · 成本 6 · 收益 16');
  await locate('[data-gear="C"] select').first().selectOption('8');
  assert.equal(await locate('#cs-winners').textContent(),'A+B · 成本 5 · 收益 14');
  await locate('#cs-tie').click();
  assert.equal(await locate('#cs-winners').textContent(),'A+C · 成本 6 · 收益 16\nB+C · 成本 7 · 收益 16');
  await page.setViewportSize({width:390,height:960});
  await screenshot('budget-phone');
  await locate('#cs-report summary').click();
  await fit('budget program',true);
  const initialPlan=await editor.inputValue();
  const planText=['贪心 A+B 成本 5 收益 14','最优 B+C 成本 7 收益 18',
    '预算 6 最高收益 16','预算 7 最高收益 18','预算 8 最高收益 18',
    '每项误差至多 1 时，首个方案始终唯一最优 False',
    '按单位 2 保守取整后的最高收益 16','候选子集 8 背包更新尝试 15'].join('\n');
  await run(initialPlan,planText);
  await editor.fill(initialPlan+'\n# 记录并列方案');
  await locate('#cs-use-budget').click();
  const tiedPlan=await editor.inputValue();
  assert.equal(tiedPlan,initialPlan.replace('(3, 8)','(3, 6)')+'\n# 记录并列方案');
  await run(tiedPlan,/最优 A\+C 成本 6 收益 16\n最优 B\+C 成本 7 收益 16\n预算 6 最高收益 16/);
  const savingPlan=page.waitForEvent('download');
  await locate('#cs-download').click();
  const planFile=await savingPlan;
  assert.equal(planFile.suggestedFilename(),'budget-plan.py');
  assert.equal(await readFile(await planFile.path(),'utf8'),tiedPlan);
  await locate('#cs-original').click();
  assert.equal(await editor.inputValue(),tiedPlan);
  const custom=tiedPlan.replace('budget = 7','budget = 3 + 4');
  await editor.fill(custom);
  await locate('#cs-use-budget').click();
  assert.equal(await editor.inputValue(),custom);
  assert.match(await locate('#cs-budget-message').textContent(),/保留/);
  await editor.fill(tiedPlan);
  console.log('CS budget verified',budgetCases,'states, all subsets, keyboard, ties, draft protection and Python download');
  for(const [track,lessons] of Object.entries(tracks)){
    const base='cs/'+track+'/';
    await visit(base,true);
    if(track==='python'){
      const units=await locate('.na-course .lecture-toc-chapter').evaluateAll(nodes=>nodes.map(n=>'#'+n.id));
      assert.equal(units.length,6);
      assert.deepEqual(await locate('.lecture-toc-shortcuts a').evaluateAll(as=>as.map(a=>a.hash)),units);
      assert.deepEqual(await locate('[data-cs-lesson]').evaluateAll(as=>as.map(a=>a.dataset.csLesson)),python.map(l=>'python/'+l.id));
    }
    const links=await locate('main a').evaluateAll(as=>as.map(a=>a.href));
    for(const lesson of lessons){
      const path=base+lesson.id+'/';
      assert.ok(links.includes(new URL(path,config.siteUrl).href),path+' missing from directory');
      const first=lesson===python[0];
      const checks=motion[track+'/'+lesson.id]??weather[track+'/'+lesson.id]??campus[track+'/'+lesson.id]??budget[track+'/'+lesson.id];
      await visit(path,true);
      assert.equal(await editor.inputValue(),lesson.starter,path);
      if(first){
        await screenshot('first-lesson');
        const draft=lesson.starter+'\n# 先猜结果';
        await editor.fill(draft);
        await locate('.cs-shortcuts a[href="#cs-review"]').click();
        const answer=locate('#cs-review details').first();
        const text=answer.locator('p');
        assert.equal(await text.isVisible(),false);
        await answer.locator('summary').click();
        assert.ok(await text.isVisible());
        assert.equal(await text.textContent(),lesson.review.answer.replaceAll('`',''));
        assert.equal(await editor.inputValue(),draft);
        await answer.locator('summary').click();
        assert.equal(await text.isVisible(),false);
        assert.equal(await editor.inputValue(),draft);
        await editor.fill(lesson.starter);
        await locate('#cs-edit-example').click();
        await locate('#cs-demo').fill('print(11 ** 2 - 10 ** 2)');
        await locate('#cs-example').click();
        await locate('#cs-example:enabled').waitFor({timeout:30000});
        assert.equal((await locate('#cs-example-result').textContent()).trim(),'21');
        assert.equal(await editor.inputValue(),lesson.starter);
      }
      if(budget[track+'/'+lesson.id]){
        await locate('#cs-example').click();
        await locate('#cs-example:enabled').waitFor({timeout:30000});
        const example=(await locate('#cs-example-result').textContent()).trim();
        assert.ok(example&&!/Traceback|运行环境中断|加载失败|自动停止|没有输出/.test(example),path+' example');
        await locate('.cs-explain summary').click();
        await locate('.cs-help details:last-child summary').click();
        await locate('#cs-expected summary').click();
        await fit(path+' expanded',true);
      }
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
  await visit('cs/budget/#cs-report');
  assert.match(await locate('[data-cs-progress]').textContent(),/已学完 9 \/ 9 讲/);
  assert.equal(await editor.inputValue(),tiedPlan);
  assert.ok(await editor.isVisible());
  await visit('cs/');
  assert.equal(await locate('[data-cs-progress]').textContent(),'已学完 45 / 45 讲');
  assert.equal(await locate('[data-cs-start]').textContent(),'从头复习');
  await visit('cs/lab/',true);
  assert.notEqual(await editor.inputValue(),tiedPlan);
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
  // A distinct namespace prevents the new track from overwriting the original 45 lessons.
  const aiUnits=(await Promise.all(['01','02','03','04'].map(async n=>
    JSON.parse(await readFile('src/cs/ai/week-'+n+'.json','utf8'))))).flat();
  assert.equal(aiUnits.length,20);
  await visit('cs/',true);
  assert.equal(await locate('main a[href$="/cs/ai/"]').count(),1);
  await visit('cs/python/');
  assert.equal(await locate('main a[href$="/cs/ai/month-01/"]').count(),1);
  await findSearchResult('数学转 AI','a[href$="/cs/ai/"]');
  await visit('cs/ai/',true);
  assert.equal(await locate('[data-ai-week]').count(),52);
  assert.equal(await locate('[data-ai-note]').count(),12);
  await locate('[data-ai-week="1"]').check();
  await locate('[data-ai-note="1"]').fill('保留零分，标记缺测');
  await page.reload({waitUntil:'load'});
  assert.equal(await locate('[data-ai-week="1"]').isChecked(),true);
  assert.equal(await locate('[data-ai-note="1"]').inputValue(),'保留零分，标记缺测');
  assert.equal(await locate('#cs-ai-total').textContent(),'已完成 1 / 52 周');
  await locate('a[href="#month-10"]').click();
  await locate('#month-10 .ai-month').waitFor({state:'visible'});
  await locate('#cs-ai-scale').fill('2');
  assert.equal(await locate('#cs-ai-ratio').textContent(),'80.00%');
  await locate('#cs-ai-scale').fill('20');
  assert.equal(await locate('#cs-ai-ratio').textContent(),'99.75%');
  await fit('AI route expanded',true);
  await visit('cs/ai/month-01/',true);
  assert.equal(await locate('[data-cs-lesson]').count(),20);
  await locate('#today > summary').click();
  await locate('#cs-ai-today').fill('3');
  assert.equal(await locate('#cs-ai-frozen').textContent(),'0.00');
  assert.equal(await locate('#cs-ai-mixed').textContent(),'0.00');
  await locate('#cs-ai-today').fill('7');
  assert.equal(await locate('#cs-ai-frozen').textContent(),'2.83');
  assert.equal(await locate('#cs-ai-mixed').textContent(),'1.69');
  await fit('AI first month interactive',true);
  await screenshot('ai-month-one');
  for(const name of ['month-01.zip','week-01.ipynb']){
    const ready=page.waitForEvent('download');
    await locate('main a[download][href$="/'+name+'"]').click();
    const attachment=await ready;
    const bytes=await readFile(await attachment.path());
    assert.equal(attachment.suggestedFilename(),name);
    if(name.endsWith('.zip')){
      assert.equal(bytes.subarray(0,2).toString(),'PK');
      for(const asset of ['scores.csv','check.py','starter/20.py','solutions/20.py'])assert.ok(bytes.includes(asset));
    }else assert.equal(JSON.parse(bytes.toString()).nbformat,4);
  }
  const scores=await editor.inputValue();
  await run(scores,/有效 10 条，跳过 3 条/);
  await run(scores.replace('己,英语,\n','己,英语,0\n'),/英语,4,52\.50/);
  for(const [i,l] of aiUnits.entries()){
    const path='cs/ai/month-01/'+l.id+'/';
    await visit(path,true);
    assert.equal(await editor.inputValue(),l.starter,path);
    assert.deepEqual(await locate('[data-cs-call]').allTextContents(),l.checks.map(c=>c.call));
    assert.ok(await locate('.ai-support a').count());
    if(i===2){
      assert.ok(await locate('.cs-text .katex').count());
      await locate('.type-button').click();
      await locate('[data-choice="math"] [value="katex"]').click();
      await page.keyboard.press('Escape');
      await fit('AI statistics with math',true);
    }
    if(i%5===0){
      await locate('.ai-support summary').click();
      await locate('.cs-help details:last-child summary').click();
      await locate('#cs-checks summary').click();
      await fit(path+' expanded',true);
      await locate('#cs-example').click();
      await locate('#cs-example:enabled').waitFor({timeout:30000});
      assert.doesNotMatch(await locate('#cs-example-result').textContent(),/Traceback|加载失败|运行环境中断/);
    }
    await run(l.solution,l.expected);
    assert.equal(await locate('[data-cs-actual][data-pass=true]').count(),4,path);
    await locate('#cs-complete').click();
    if(i===0){
      await page.reload({waitUntil:'load'});
      assert.equal(await editor.inputValue(),l.solution);
      assert.equal(await locate('#cs-complete').getAttribute('aria-pressed'),'true');
      await page.setViewportSize({width:390,height:960});
      await screenshot('ai-first-phone');
    }
  }
  await visit('cs/ai/month-01/');
  assert.equal(await locate('[data-cs-progress]').textContent(),'已学完 20 / 20 讲');
  await visit('cs/');
  assert.equal(await locate('[data-cs-progress]').textContent(),'已学完 45 / 45 讲');
  console.log('AI route verified 52 weeks, 20 Python exercises, 80 checks, downloads, drafts, progress and CSV report');
  assert.deepEqual(errors,[]);
  console.log('CS verified',Object.values(tracks).flat().length,'lessons, search, slider, lab errors, stop and recovery');
}finally{
  clearTimeout(deadline);
  await browser.close();
}
