(()=>{
  const root=document.querySelector('.cs');
  if(!root)return;
  const get=id=>document.getElementById('cs-'+id);
  const key='coffee-infinity:cs:v1:';
  const warning=root.querySelector('.cs-warning');
  function warn(){
    warning.hidden=false;
    warning.textContent='浏览器未能保存学习记录。离开前请下载代码。';
  }
  function read(name){
    try{return localStorage.getItem(key+name)}catch{warn();return null}
  }
  function save(name,value){
    try{localStorage.setItem(key+name,value);return true}catch{warn();return false}
  }
  const side=get('side');
  if(side){
    side.disabled=false;
    const grid=root.querySelector('.cs-grid');
    function draw(){
      const n=Number(side.value),w=n+1;
      grid.style.setProperty('--side',w);
      grid.replaceChildren(...Array.from({length:w*w},(_,i)=>{
        const square=document.createElement('i');
        if(i%w===n||i>=n*w)square.className='added';
        return square;
      }));
      get('length').textContent=n;
      get('difference').textContent=w+'² − '+n+'² = '+(2*n+1);
      side.style.setProperty('--fill',((n-1)/9*100)+'%');
    }
    side.oninput=draw;
    draw();
  }
  const plot=root.querySelector('[data-positions]');
  if(plot){
    const xs=JSON.parse(plot.dataset.positions);
    const width=get('width'),from=get('from'),best=get('best');
    const segments=plot.querySelectorAll('[data-segment]');
    const signed=x=>x<0?'−'+Math.abs(x):String(x);
    function show(){
      const k=Number(width.value),last=xs.length-1-k;
      from.max=String(last);
      if(Number(from.value)>last)from.value=String(last);
      from.disabled=last===0;
      const i=Number(from.value),j=i+k;
      const steps=xs.slice(i+1,j+1).map((v,r)=>v-xs[i+r]);
      const distance=steps.reduce((sum,d)=>sum+Math.abs(d),0);
      segments.forEach((line,s)=>line.classList.toggle('active',s>=i&&s<j));
      width.style.setProperty('--fill',100*(k-1)/(xs.length-2)+'%');
      from.style.setProperty('--fill',(last?100*i/last:0)+'%');
      get('width-label').textContent=k+' 秒';
      get('from-label').textContent='第 '+i+' 秒';
      get('span').textContent='第 '+i+' 秒至第 '+j+' 秒';
      get('net').textContent='净位移 '+signed(xs[j]-xs[i])+' 米 · 路程 '+distance+' 米';
      get('work').textContent=xs[j]+' − '+xs[i]+' = '+signed(xs[j]-xs[i])+' 米。逐秒位移为 '+steps.map(signed).join('、')+' 米。';
    }
    width.disabled=best.disabled=false;
    width.oninput=from.oninput=show;
    best.onclick=()=>{
      const k=Number(width.value);
      let pick=0;
      for(let i=1;i+k<xs.length;i++){
        if(xs[i+k]-xs[i]>xs[pick+k]-xs[pick])pick=i;
      }
      from.value=String(pick);
      show();
      get('span').textContent+=' · 最大净位移';
    };
    show();
  }
  const weather=root.querySelector('[data-weather]');
  if(weather){
    const all=JSON.parse(weather.dataset.weather);
    const hour=get('hour'),buttons=[...weather.querySelectorAll('[data-omit]')];
    const x=t=>40+45*t,y=v=>220-18*v,format=n=>String(Number(n.toFixed(4)));
    const attrs=(id,values)=>{
      for(const [name,value] of Object.entries(values))get(id).setAttribute(name,String(value));
    };
    function estimate(rows,t){
      const i=rows.findIndex(([time])=>time>=t);
      const [right,b]=rows[i];
      if(right===t)return {value:b,known:true,reason:'该时刻有观测记录，直接读取。'};
      const [left,a]=rows[i-1],elapsed=t-left,duration=right-left;
      const value=a+(b-a)*elapsed/duration;
      const reason=left+' 时为 '+a+' ℃，'+right+' 时为 '+b+' ℃。'+duration+' 小时内'+
        (b>a?'上升':'下降')+Math.abs(b-a)+' ℃，已过 '+elapsed+' 小时。';
      return {value,known:false,reason};
    }
    let omitted=0;
    function drawWeather(){
      const rows=all.filter(([t])=>!omitted||t!==omitted);
      const t=Number(hour.value),{value,known,reason}=estimate(rows,t);
      const points=rows.map(([h,v])=>x(h)+','+y(v)).join(' ');
      attrs('curve',{points});
      attrs('area',{points:'40,220 '+points+' 400,220'});
      attrs('query',{cx:x(t),cy:y(value)});
      attrs('probe',{x1:x(t),x2:x(t),y1:y(value)});
      for(const node of weather.querySelectorAll('[data-observation]')){
        node.classList.toggle('omitted',omitted!==0&&+node.dataset.observation===omitted);
      }
      get('error').hidden=!omitted;
      if(omitted){
        const actual=all.find(([h])=>h===omitted)[1],predicted=estimate(rows,omitted).value;
        attrs('gap',{x1:x(omitted),x2:x(omitted),y1:y(actual),y2:y(predicted)});
        get('error').textContent=omitted+' 时原值 '+actual+' ℃，估计值 '+format(predicted)+
          ' ℃，绝对误差 '+format(Math.abs(actual-predicted))+' ℃。';
      }else attrs('gap',{x1:0,x2:0,y1:0,y2:0});
      let area=0;
      for(let i=1;i<rows.length;i++){
        const [l,a]=rows[i-1],[r,b]=rows[i];
        area+=(r-l)*(a+b)/2;
      }
      hour.style.setProperty('--fill',t/8*100+'%');
      get('hour-label').textContent=t+' 时';
      get('temperature').textContent=t+' 时'+(known?'观测值 ':'估计值 ')+format(value)+' ℃';
      get('calculation').textContent=reason;
      get('mean').textContent='时间平均气温 '+format(area/8)+' ℃';
    }
    for(const button of buttons){
      button.disabled=false;
      button.onclick=()=>{
        omitted=Number(button.dataset.omit);
        for(const option of buttons)option.setAttribute('aria-pressed',String(option===button));
        hour.value=String(omitted||4);
        drawWeather();
      };
    }
    hour.disabled=false;
    hour.oninput=drawWeather;
    drawWeather();
  }
  if(get('report')){
    const openReport=()=>{if(location.hash==='#cs-report')get('report').open=true};
    openReport();
    addEventListener('hashchange',openReport);
  }
  const campus=root.querySelector('[data-campus]');
  if(campus){
    const edges=JSON.parse(campus.dataset.campus);
    const origin=get('origin'),goal=get('goal');
    const choices=[...campus.querySelectorAll('[data-cost]')];
    const closures=[...campus.querySelectorAll('[data-close]')];
    const closed=new Set();
    let mode='metres';
    // At seven vertices, sorting this short list makes the two frontier rules explicit.
    function search(weighted){
      const source=origin.value,target=goal.value;
      const cost=new Map([[source,0]]),prev=new Map(),pending=[source],trace=[];
      const unit=weighted?' 米':' 段';
      while(pending.length){
        if(weighted)pending.sort((a,b)=>cost.get(a)-cost.get(b)||a.localeCompare(b));
        const u=pending.shift();
        const step=(weighted?'确定 ':'取出 ')+u+'（'+cost.get(u)+unit+'）';
        if(u===target){
          const path=[u],roads=[];
          while(prev.has(path[0])){
            const {from,road}=prev.get(path[0]);
            path.unshift(from);
            roads.unshift(road);
          }
          trace.push(step+'，到达终点。'+(roads.length?'沿前驱回溯 '+[...path].reverse().join('、')+'。':''));
          const metres=roads.reduce((sum,r)=>sum+r.length,0);
          return {path,roads,metres,trace,label:path.join('—')+' · '+roads.length+' 段 · '+metres+' 米'};
        }
        const updates=[];
        for(const road of edges){
          if(closed.has(road.id))continue;
          const v=road.a===u?road.b:road.b===u?road.a:null;
          if(!v)continue;
          const next=cost.get(u)+(weighted?road.length:1);
          if(next>=(cost.get(v)??Infinity))continue;
          if(!cost.has(v))pending.push(v);
          cost.set(v,next);
          prev.set(v,{from:u,road});
          updates.push(v+' '+next+unit);
        }
        trace.push(step+(updates.length?(weighted?'，更新至 ':'，入队 ')+updates.join('、'):'，没有新进展')+'。');
      }
      trace.push('所有可达地点均已处理，无法到达 '+target+'。');
      return {path:[],roads:[],trace,label:'不可达'};
    }
    function drawMap(){
      const hops=search(false),metres=search(true);
      const current=mode==='metres'?metres:hops;
      for(const option of choices)option.setAttribute('aria-pressed',String(option.dataset.cost===mode));
      for(const option of closures)option.setAttribute('aria-pressed',String(closed.has(option.dataset.close)));
      for(const g of campus.querySelectorAll('[data-road]')){
        g.classList.toggle('closed',closed.has(g.dataset.road));
        g.classList.toggle('active',current.roads.some(r=>r.id===g.dataset.road));
      }
      for(const g of campus.querySelectorAll('[data-place]')){
        g.classList.toggle('endpoint',[origin.value,goal.value].includes(g.dataset.place));
      }
      get('hops').textContent=hops.label;
      get('metres').textContent=metres.label;
      let detail;
      if(!current.path.length)detail='道路不连通。试着重新开放一段路。';
      else if(!current.roads.length)detail='起终点相同，无需移动。';
      else{
        const extra=metres.roads.length-hops.roads.length,saving=hops.metres-metres.metres;
        detail=current.roads.length===1?'直达，全程 ':current.roads.map(r=>r.length).join(' + ')+' = ';
        detail+=current.metres+' 米。';
        if(hops.label===metres.label)detail+='两种方法选中同一条路线。';
        else detail+='按距离选路，'+(extra?'多走 '+extra+' 段':'段数相同')+'，'+(saving?'少走 '+saving+' 米。':'路长相同。');
      }
      get('itinerary').textContent=detail;
      get('map-desc').textContent=origin.value+' 到 '+goal.value+'，'+current.label+'。'+detail;
      get('trace-rule').textContent=mode==='metres'?
        '每次确定暂定距离最小的地点，同距时按字母顺序。只在路程严格缩短时更新前驱。':
        '每次取出最早入队的地点。第一次遇到邻居时就记录前驱，按下面的路段顺序入队。';
      get('steps').replaceChildren(...current.trace.map(s=>{
        const li=document.createElement('li');
        li.textContent=s;
        return li;
      }));
      get('map-message').textContent='';
    }
    origin.disabled=goal.disabled=false;
    origin.onchange=goal.onchange=drawMap;
    for(const button of choices)button.onclick=()=>{mode=button.dataset.cost;drawMap()};
    for(const button of closures)button.onclick=()=>{
      const id=button.dataset.close;
      if(closed.has(id))closed.delete(id);else closed.add(id);
      drawMap();
    };
    get('reopen').onclick=()=>{
      origin.value='A';goal.value='E';mode='metres';closed.clear();
      drawMap();
    };
    get('use-map').onclick=()=>{
      const params='start, goal = "'+origin.value+'", "'+goal.value+'"\nclosed = '+JSON.stringify([...closed]);
      const pattern=/^start, goal = "[A-G]", "[A-G]"\nclosed = \[(?:(?:"[A-G]{2}")(?:,\s*"[A-G]{2}")*)?\]$/m;
      if(editor.readOnly||!pattern.test(editor.value)){
        get('map-message').textContent=editor.readOnly?'请等程序运行完毕。':'参数格式已修改，保留原稿。可手动填入 '+params;
        return;
      }
      editor.value=editor.value.replace(pattern,params);
      changed();
      get('map-message').textContent='已填入 '+origin.value+' 至 '+goal.value+'，'+(closed.size?'封闭 '+[...closed].join('、'):'全部开放')+'。';
    };
    drawMap();
  }
  const lab=root.querySelector('[data-budget-lab]');
  if(lab){
    const limit=get('budget');
    const rows=[...lab.querySelectorAll('[data-gear]')];
    const fields=[...lab.querySelectorAll('select')];
    const plans=[...lab.querySelectorAll('[data-plan]')];
    const settings=()=>rows.map(row=>{
      const [cost,score]=row.querySelectorAll('select');
      return {name:row.dataset.gear,cost:+cost.value,score:+score.value};
    });
    function drawBudget(){
      const items=settings(),b=+limit.value;
      const ordered=[...items].sort((a,z)=>z.score*a.cost-a.score*z.cost);
      let left=b;
      const chosen=[];
      for(const item of ordered){
        if(item.cost>left)continue;
        left-=item.cost;
        chosen.push(item.name);
      }
      const pick=chosen.sort().join('+')||'不选';
      // The last column covers one extra unit even at the slider's upper limit.
      const values=Array(b+2).fill(0);
      const update=({cost,score})=>{
        for(let k=b+1;k>=cost;k--)values[k]=Math.max(values[k],values[k-cost]+score);
      };
      items.slice(0,-1).forEach(update);
      const last=items.at(-1),rest=b-last.cost;
      get('recurrence').textContent='不选 C 最多得 '+values[b]+' 分。'+(rest<0?
        '预算不够买 C。':'选 C 后还剩 '+rest+'，最多得 '+last.score+' + '+values[rest]+
        ' = '+(last.score+values[rest])+' 分。两者取大，相等时两类方案都保留。');
      update(last);
      const best=values[b],winners=[];
      limit.style.setProperty('--fill',100*b/Number(limit.max)+'%');
      get('limit').textContent=b;
      let gain=0;
      // Enumerate by item identity, even if two pieces of gear have identical prices and scores.
      for(const row of plans){
        const name=row.dataset.plan;
        let price=0,points=0;
        for(const item of items)if(name.includes(item.name)){
          price+=item.cost;
          points+=item.score;
        }
        const win=price<=b&&points===best;
        const label=name+' · 成本 '+price+' · 收益 '+points;
        if(win)winners.push(label);
        if(name===pick){
          gain=points;
          get('greedy').textContent='贪心方案 '+label;
        }
        row.cells[1].textContent=price;
        row.cells[2].textContent=points;
        row.cells[3].textContent=price>b?'超支':win?'最优':'可行';
        row.classList.toggle('best',win);
      }
      get('winners').textContent=winners.join('\n');
      get('gap').textContent=(best===gain?'贪心也达到最高收益':'贪心少得 '+(best-gain)+' 分')+
        '，还剩 '+left+' 个预算单位。';
      const near=[...get('near').children];
      near.forEach((li,i)=>{
        const k=b-1+i;
        li.hidden=k<0;
        if(k<0)return;
        const [tag,bar,score]=li.children;
        tag.textContent='预算 '+k;
        bar.firstElementChild.style.width=100*values[k]/Math.max(1,values[b+1])+'%';
        score.textContent=values[k]+' 分';
      });
      get('budget-message').textContent='';
    }
    limit.disabled=false;
    limit.oninput=drawBudget;
    for(const field of fields){
      field.disabled=false;
      field.onchange=drawBudget;
    }
    function initial(tie){
      limit.value=limit.defaultValue;
      for(const field of fields)field.value=[...field.options].find(o=>o.defaultSelected).value;
      if(tie)fields[3].value='6';
      drawBudget();
    }
    get('tie').onclick=()=>initial(true);
    get('original').onclick=()=>initial(false);
    get('use-budget').onclick=()=>{
      const pairs=settings().map(x=>'('+x.cost+', '+x.score+')');
      const params='items = ['+pairs.join(', ')+']\nbudget = '+limit.value;
      const pattern=/^(# [^\n]*\n)items = \[\(\d+, \d+\)(?:, \(\d+, \d+\)){2}\]\nbudget = \d+(?=\n)/;
      const note=get('budget-message');
      if(editor.readOnly||!pattern.test(editor.value)){
        note.textContent=editor.readOnly?'请等程序运行完毕。':'保留了修改过的开头。可手动填入\n'+params;
        return;
      }
      editor.value=editor.value.replace(pattern,'$1'+params);
      changed();
      note.textContent='已填入三件器材的数据和预算 '+limit.value+'。';
    };
    drawBudget();
  }
  const today=get('ai-today');
  if(today){
    today.disabled=false;
    today.oninput=()=>{
      const x=Number(today.value), values=[1,2,3,4,5,x];
      const mean=values.reduce((a,b)=>a+b,0)/values.length;
      const variance=values.reduce((v,y)=>v+(y-mean)**2,0)/values.length;
      get('ai-number').textContent=String(x);
      get('ai-frozen').textContent=((x-3)/Math.sqrt(2)).toFixed(2);
      get('ai-mixed').textContent=((x-mean)/Math.sqrt(variance)).toFixed(2);
      today.style.setProperty('--fill',10*x+'%');
    };
    today.oninput();
  }
  const scale=get('ai-scale');
  if(scale){
    scale.disabled=false;
    scale.oninput=()=>{
      const a=Number(scale.value);
      get('ai-extent').textContent=String(a);
      get('ai-ratio').textContent=(100*a*a/(a*a+1)).toFixed(2)+'%';
      scale.style.setProperty('--fill',100*(a-2)/28+'%');
      for(const g of root.querySelectorAll('[data-ai-sign]'))
        g.setAttribute('transform','translate('+(Number(g.dataset.aiSign)*(8+2*a))+' 0)');
    };
    scale.oninput();
  }
  // Keep the yearly checklist interoperable with the downloadable plan.
  const inAI=root.hasAttribute('data-ai-track');
  const lastKey=inAI?'ai:last':'last';
  if(root.hasAttribute('data-ai-plan')){
    const weeks=[...root.querySelectorAll('[data-ai-week]')],notes=[...root.querySelectorAll('[data-ai-note]')];
    const resume=root.querySelector('[data-ai-resume]');
    const ids=resume.dataset.aiResume.split(' ');
    const month=new URL('../',resume.href);
    const msg=get('ai-message');
    const valid=p=>p?.v===1&&Array.isArray(p.done)&&p.done.length===weeks.length&&p.done.every(x=>typeof x==='boolean')
      &&Array.isArray(p.notes)&&p.notes.length===notes.length&&p.notes.every(x=>typeof x==='string'&&x.length<=12000)
      &&Number.isInteger(p.month)&&p.month>=0&&p.month<notes.length;
    const capture=()=>({v:1,done:weeks.map(w=>w.checked),notes:notes.map(n=>n.value),month:Math.max(0,notes.findIndex(n=>n.closest('details').open))});
    function refresh(){
      get('ai-total').textContent='已完成 '+weeks.filter(w=>w.checked).length+' / '+weeks.length+' 周';
      const remaining=ids.filter(id=>read('done:ai/month-01/'+id)!=='yes');
      const last=read('ai:last');
      const next=remaining.find(id=>'ai/month-01/'+id===last)??remaining[0];
      resume.href=new URL((next??ids[0])+'/',month).href;
      resume.textContent=!next?'复习第 1 讲':last||remaining.length!==ids.length?'继续第 '+(ids.indexOf(next)+1)+' 讲':'从第 1 讲开始';
    }
    function apply(p){
      weeks.forEach((w,i)=>w.checked=p.done[i]);
      notes.forEach((n,i)=>n.value=p.notes[i]);
      refresh();
    }
    function restore(){
      try{
        const p=JSON.parse(read('ai:year'));
        if(valid(p))apply(p);
      }catch{msg.textContent='周进度记录无法读取，可导入备份。'}
      refresh();
    }
    for(const field of [...weeks,...notes]){
      field.disabled=false;
      field.oninput=()=>{save('ai:year',JSON.stringify(capture()));refresh()};
    }
    const file=get('ai-import'),download=get('ai-export');
    file.disabled=download.disabled=false;
    file.onchange=async()=>{
      const f=file.files[0];
      if(!f)return;
      try{
        if(f.size>1500000)throw Error();
        const p=JSON.parse(await f.text());
        if(!valid(p))throw Error();
        if(confirm('用备份替换当前 52 周的勾选和月末复盘？各讲的草稿和学习标记会保留。')){
          apply(p);
          msg.textContent=save('ai:year',JSON.stringify(capture()))?'已导入周进度与复盘。':'已载入当前页面，请在离开前导出备份。';
        }
      }catch{msg.textContent='未能识别备份，保留原有进度。'}
      file.value='';
    };
    download.onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(capture())],{type:'application/json'}));
      a.download='ai-study-progress.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
    restore();
    addEventListener('pageshow',restore);
    addEventListener('storage',e=>{if(e.key===key+'ai:year')restore();else refresh()});
  }
  if(inAI||root.hasAttribute('data-ai-plan')){
    function reveal(){
      const target=document.getElementById(location.hash.slice(1));
      if(!target||!root.contains(target))return;
      const group=target.closest('details.lecture-toc-chapter');
      if(group){group.open=true;target.scrollIntoView({block:'start'})}
    }
    addEventListener('hashchange',reveal);
    reveal();
  }
  const start=root.querySelector('[data-cs-start]');
  if(start){
    const links=[...root.querySelectorAll('[data-cs-lesson]')];
    const done=id=>read('done:'+id)==='yes';
    const original=start.textContent;
    function update(){
      const last=read(lastKey),remaining=links.filter(a=>!done(a.dataset.csLesson));
      const next=remaining.find(a=>a.dataset.csLesson===last)??remaining[0]??links[0];
      start.href=next.href;
      const count=links.length-remaining.length;
      start.textContent=!remaining.length?'从头复习':count||next.dataset.csLesson===last?'继续学习':original;
      const progress=root.querySelector('[data-cs-progress]');
      progress.textContent='已学完 '+count+' / '+links.length+' 讲';
      progress.hidden=!count;
      for(const status of root.querySelectorAll('[data-cs-status]'))status.hidden=!done(status.dataset.csStatus);
    }
    update();
    addEventListener('pageshow',update);
    addEventListener('storage',update);
  }
  const editor=get('editor');
  if(!editor)return;
  const workerUrl=new URL('cs-worker.js',document.currentScript.src);
  const id=root.querySelector('[data-cs-key]').dataset.csKey;
  const stdin=get('input'),example=get('example'),run=get('run'),stop=get('stop');
  const demoEditor=get('demo'),editDemo=get('edit-example');
  const complete=get('complete'),output=get('output'),feedback=get('feedback');
  const expected=get('expected')?.querySelector('pre').textContent;
  const checks=get('checks');
  const cases=[...root.querySelectorAll('#cs-checks li')].map(row=>({
    call:row.querySelector('[data-cs-call]').textContent,
    expected:row.querySelector('[data-cs-want]').textContent
  }));
  const actuals=[...root.querySelectorAll('[data-cs-actual]')];
  function clearChecks(){
    for(const node of actuals){
      node.hidden=true;
      node.textContent='';
    }
  }
  const starter=editor.defaultValue;
  editor.value=read('draft:'+id)??starter;
  if(stdin)stdin.value=read('input:'+id)??'';
  if(complete){
    save(lastKey,id);
    function mark(value){
      complete.setAttribute('aria-pressed',String(value));
      complete.textContent=value?'已学完 · 撤销':'标记学完';
    }
    mark(read('done:'+id)==='yes');
    complete.onclick=()=>{
      const value=complete.getAttribute('aria-pressed')!=='true';
      save('done:'+id,value?'yes':'no');
      mark(value);
    };
  }
  for(const b of root.querySelectorAll('button'))b.disabled=false;
  function changed(){
    clearChecks();
    let saved=save('draft:'+id,editor.value);
    if(stdin)saved=save('input:'+id,stdin.value)&&saved;
    get('save').textContent=saved?'已保存至本机':'未保存';
    feedback.textContent='输出';
    output.textContent='代码或输入已修改，运行后查看结果。';
  }
  editor.oninput=changed;
  if(stdin)stdin.oninput=changed;
  function insert(text){
    editor.setRangeText(text,editor.selectionStart,editor.selectionEnd,'end');
    editor.focus();
    changed();
  }
  get('indent').onclick=()=>insert('    ');
  get('reset').onclick=()=>{
    if(!confirm('恢复初始代码？当前编辑的内容会被替换。'))return;
    editor.value=starter;
    if(stdin)stdin.value='';
    changed();
  };
  get('download').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([editor.value],{type:'text/plain;charset=utf-8'}));
    link.download=(id.split('/').pop()||'main')+'.py';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  };
  editor.onkeydown=event=>{
    if(event.isComposing||event.key!=='Enter')return;
    if(event.ctrlKey||event.metaKey){event.preventDefault();run.click();return}
    const line=editor.value.slice(0,editor.selectionStart).split('\n').pop();
    const pad=line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':'');
    if(pad){event.preventDefault();insert('\n'+pad)}
  };
  if(editDemo){
    editDemo.onclick=()=>{
      const block=root.querySelector('.cs-text .cs-code');
      block.hidden=!block.hidden;
      demoEditor.hidden=!block.hidden;
      editDemo.textContent=block.hidden?'还原示例':'修改示例';
      get('example-result').hidden=true;
      if(block.hidden)demoEditor.focus();
      else demoEditor.value=demoEditor.defaultValue;
    };
    demoEditor.oninput=()=>get('example-result').hidden=true;
  }
  let cancel;
  function execute(demo){
    if(cancel)return;
    const code=demo?demoEditor.value:editor.value;
    const target=demo?get('example-result'):output;
    target.hidden=false;
    target.textContent='正在加载 Python…';
    if(!demo){feedback.textContent='输出';clearChecks()}
    const source=demo?example:run;
    let worker,timer,running=false;
    run.disabled=true;
    if(example)example.disabled=editDemo.disabled=true;
    for(const field of [editor,stdin,demoEditor])if(field)field.readOnly=true;
    get('reset').disabled=get('indent').disabled=true;
    source.after(stop);
    stop.hidden=false;
    function end(text){
      clearTimeout(timer);
      worker?.terminate();
      target.textContent=text;
      stop.hidden=true;
      for(const field of [editor,stdin,demoEditor])if(field)field.readOnly=false;
      for(const b of [run,example,editDemo,get('reset'),get('indent')])if(b)b.disabled=false;
      cancel=null;
    }
    function failed(){
      end(running?'运行环境中断。请减小数据规模后再试。':'Python 加载失败。请检查网络，或下载代码在本机运行。');
    }
    cancel=()=>end('已停止。');
    stop.onclick=cancel;
    try{
      worker=new Worker(workerUrl);
      timer=setTimeout(failed,90000);
      worker.onerror=failed;
      worker.onmessage=({data})=>{
        if(data.type==='running'){
          running=true;
          target.textContent='正在运行…';
          clearTimeout(timer);
          timer=setTimeout(()=>end('已运行 6 秒，自动停止。请检查循环条件。'),6000);
        }else if(data.type==='result'){
          const stdout=data.output.trimEnd();
          if(!demo){
            if(data.error)feedback.textContent='运行出错';
            else if(expected!==undefined){
              const pass=stdout===expected;
              feedback.textContent=pass?'样例通过':'输出与样例不同';
              get('expected').open=!pass;
              if(checks){
                let count=0;
                actuals.forEach((node,i)=>{
                  const result=data.results?.[i];
                  const ok=result?.pass===true;
                  if(ok)count++;
                  node.dataset.pass=String(ok);
                  node.textContent=ok?'通过':result?.error?'调用出错 · '+result.error:
                    result?'实际返回 '+result.value:'未执行，请检查程序是否提前退出。';
                  node.hidden=false;
                });
                checks.open=count!==cases.length;
                feedback.textContent+=(inAI?' · 练习检查 ':' · 函数检查 ')+count+' / '+cases.length;
              }
            }
          }
          const tips={
            IndentationError:'检查冒号下方的缩进层级。每层可以用四个空格。',
            SyntaxError:'检查括号、引号是否成对，分支和循环的行末是否缺少英文冒号。',
            NameError:'检查变量的拼写，以及使用之前是否已经赋值。',
            IndexError:'检查列表的长度。第一个元素的下标是 0。',
            KeyError:'检查字典中是否已有这个键。第一次计数可以用 get(d, 0) 读取初值。',
            ZeroDivisionError:'检查分母，除数不能为零。',
            TypeError:'检查参与运算的数据类型和函数的参数个数。',
            EOFError:'可在 Python 实验室的“标准输入”中预填所需数据。'
          };
          const kind=data.error.match(/^([A-Za-z]+Error):/m)?.[1];
          end([stdout,data.error,tips[kind]].filter(Boolean).join('\n')||'没有输出。可用 print() 显示结果。');
        }else failed();
      };
      worker.postMessage({code,input:stdin?.value??'',checks:demo?[]:cases});
    }catch{failed()}
  }
  run.onclick=()=>execute(false);
  if(example)example.onclick=()=>execute(true);
  addEventListener('pagehide',()=>cancel?.());
})();
