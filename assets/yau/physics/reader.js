"use strict";
const DB=JSON.parse(document.getElementById('physics-book').textContent);
const $=s=>document.querySelector(s),all=(s,d=document)=>[...d.querySelectorAll(s)],esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=$('#panel'),page=$('#page'),toc=$('#toc'),n2=n=>String(n).padStart(2,'0'),icon=(id)=>`<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`
const get=id=>DB.find(x=>x.id===id),isLesson=r=>!r.exam,core=DB.filter(r=>!r.exam&&r.v>0&&r.v<7),lessons=DB.filter(isLesson),part=i=>DB.filter(r=>(r.exam?7:r.v)===i),pid=(v,n)=>v+'.'+n2(n),ch=['预备篇','第一篇','第二篇','第三篇','第四篇','第五篇','第六篇','自测','拓展篇'],fixed=['guide','map','review','methods']
const order=[...part(0),...[1,2,3,4,5,6].flatMap(v=>[...part(v),get('E'+v)]),...part(8)].map(r=>r.id)
const key='ci.mp.2026.3',base=()=>({done:{},bookmarks:{},notes:{},checks:{},marks:{},last:'1.01',scroll:{},pref:{size:19,gap:1.92,factor:1.08,width:820,font:'fz',math:'lm',mathVersion:2}})
let state=base(),current='1.01',r,volOpen=new Set(),tab='review',revV=0,quiz=null,quizMark=0,saveok=true
const compact=()=>matchMedia('(max-width:860px)').matches
function accept(x){
  if(!x||typeof x!=='object'||!x.pref||!x.notes||!x.done||!x.checks)throw Error('记录格式不匹配')
  let d=base()
  for(let b of DB){
    let k=b.id
    for(let p of ['done','bookmarks'])if(x[p]?.[k]===true)d[p][k]=true
    if(typeof x.notes[k]==='string')d.notes[k]=x.notes[k].slice(0,24000)
    if(Number.isFinite(x.scroll?.[k]))d.scroll[k]=Math.max(0,x.scroll[k])
    b.qs.forEach((q,i)=>{let a=k+'/'+i
      if([-1,1].includes(x.checks[a]))d.checks[a]=x.checks[a]
      if(b.exam&&Number.isInteger(x.marks?.[a])&&x.marks[a]>=0&&x.marks[a]<=10)d.marks[a]=x.marks[a]
    })
  }
  if(get(x.last))d.last=x.last
  for(let [p,min,max] of [['size',16,27],['gap',1.55,2.35],['factor',.95,1.25],['width',650,1000]])if(x.pref[p]>=min&&x.pref[p]<=max)d.pref[p]=+x.pref[p]
  if(['fz','song','kai','system'].includes(x.pref.font))d.pref.font=x.pref.font
  // Earlier editions saved cm automatically. Keep explicit choices made since the change.
  if(['lm','bea','amm'].includes(x.pref.math)||(x.pref.math==='cm'&&x.pref.mathVersion===2))d.pref.math=x.pref.math
  return d
}
try{let prev=localStorage.getItem(key);if(prev)state=accept(JSON.parse(prev));localStorage.setItem(key,JSON.stringify(state))}catch(e){saveok=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state));saveok=true}catch{saveok=false}}
let toTimer
function toast(s){let x=$('#toast');x.textContent=s;x.style.display='block';clearTimeout(toTimer);toTimer=setTimeout(()=>x.style.display='none',2300)}
function prefs(){
 let doc=document.documentElement,p=state.pref
 for(const k of ['size','gap','width','factor'])doc.style.setProperty('--'+k,p[k]+(['size','width'].includes(k)?'px':''))
 doc.dataset.font=p.font;doc.dataset.mathFace=p.math
 if(p.size===19)doc.style.removeProperty('--size')
}
function math(src){
  const list=String(src).split(/(\$\$.*?\$\$|\$[^$]*?\$)/g)
  return list.map((f,i)=>{
   if(i%2===0)return esc(f)
   let display=f.startsWith('$$'),s=display?f.slice(2,-2):f.slice(1,-1)
   let k=katex.renderToString(s,{displayMode:display,throwOnError:true,strict:'error',trust:false,output:'htmlAndMathml'})
   // Keep the nucleus and its prime in one set of TeX metrics.
   if(k.includes('′'))k=k.replace(/(<span class="mord mathnormal[^"]*")[^>]*>[^<>]+<\/span>(?=<span class="msupsub">(?:(?!msupsub).){0,580}?′)/g,m=>m.replace('mathnormal','mathnormal ci-nucleus')).replace(/(<span class="[^"]*)(">)(′+)(<\/span>)/g,'$1 ci-prime$2$3$4')
   return display?`<span class="mathblock">${k}</span>`:`<span class="imath">${k}</span>`
  }).join('')
}
function responsive(el=page){
  for(const e of all('.overflowmath',el))e.classList.remove('overflowmath')
  const list=all('.imath',el).filter(e=>e.offsetWidth)
  let wide=list.filter(e=>{
    const p=e.closest('p,.key,.caution,.answer,.qno,.examstmt,h3,figcaption,.notice')||e.parentElement
    if(!p?.clientWidth)return false
    const st=getComputedStyle(p),width=p.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)
    return all('.katex-html>.base,.katex-html>.katex-base',e).some(b=>b.getBoundingClientRect().width>width-5)
  })
  for(let e of wide)e.classList.add('overflowmath')
  for(const e of all('.mathblock',el)){
    if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+3){e.tabIndex=0;e.title='可横向滑动查看整式'}
    else e.removeAttribute('tabindex')
  }
}
const link=(id,txt,cl='link')=>`<button class="${cl}" data-to="${id}">${txt}</button>`
const taglist=(ids)=>`<div class="taglist">${ids.map(id=>{let x=get(id);return link(id,`<span class="n">${id}</span>${esc(x.title)}`)}).join('')}</div>`
const cmd=(what,txt,cl='btn',more='')=>`<button class="${cl}" data-do="${what}" ${more}>${txt}</button>`
function syncMenu(){
 $('header [data-do="menu"]').setAttribute('aria-expanded',String(compact()?document.body.classList.contains('drawer'):!document.body.classList.contains('folded')))
}
function drawToc(reset=false){
 syncMenu()
 if(reset&&r){volOpen.clear();volOpen.add(r.exam?7:r.v)}
 let y=toc.scrollTop,done=core.filter(x=>state.done[x.id]).length
 const navitem=(id,t)=>link(id,t,'toclead '+(id===current?'active':''))
 toc.innerHTML=`<div class="spread"><span class="toctop">目次</span><span class="progress">正文　${done} / ${core.length} 讲</span></div><div class="bar"><i style="width:${100*done/core.length}%"></i></div>${navitem('guide','自学导读与路线')}${navitem('methods','解题方法速查')}${[0,1,2,3,4,5,6,7,8].map(i=>{
  let expanded=volOpen.has(i),xs=part(i)
  return `<div class="vol ${expanded?'open':''}"><button data-vol="${i}" aria-expanded="${expanded}"><em>${i===0?'00':i<7?n2(i):i===7?'A':'B'}</em>${titles[i]}${icon('arrow')}</button>${!expanded?'':`<div class="subs">${xs.map(t=>link(t.id,`<span class="n">${n2(t.n)}</span><span>${esc(t.title)}</span>${state.done[t.id]?icon('tick'):state.bookmarks[t.id]?icon('pin'):''}`,t.id===current?'active':'')).join('')}${i>0&&i<7?link('E'+i,'<span class="n">✧</span>篇末自测',''):''}</div>`}</div>`
 }).join('')}<div class="vol"></div>${navitem('map','大纲对照与参考书')}${navitem('review','复习簿与练习记录')}`
 toc.scrollTop=y
 const active=toc.querySelector('button.active')
 if(active){
   active.setAttribute('aria-current','page')
   if(reset){let a=active.getBoundingClientRect(),box=toc.getBoundingClientRect();if(a.bottom>box.bottom-25||a.top<box.top+10)toc.scrollTop+=a.top-box.top-box.height*.4}
 }
}
function heading(label,title,lead='',tools=''){
 return `<div class="spread headerline"><div class="eyebrow"><span class="dash"></span>${label}</div>${tools}</div><h1>${title}</h1>${lead?' <p class="intro">'+lead+'</p>':''}`
}
function guide(){
 const count=lessons.length,examples=lessons.reduce((t,b)=>t+b.body.filter(l=>l.startsWith('= ')).length,0)
 return heading('<span class="n">VI</span>　Mathematical Physics','数学物理 · 自学导读','从一条粒子的轨迹出发，逐步学会描述场、概率、时空与量子散射。全书按所给丘赛数学物理大纲编排，预备篇和跨篇专题可按需选读。')+
 `<div class="stats"><div><span>${count}</span>讲正文与选读</div><div><span>${examples}</span>道讲解例题</div><div><span>${2*count}</span>道分层练习</div></div>
 <div class="row">${link(state.last,'继续阅读　'+state.last,'fill')}${link('0.01','从预备篇开始','btn')}${link('map','查看考点与书目','btn')}${link('methods','解题方法速查','btn')}</div>
 <h2>如何读完一讲</h2><p>读标题下的问题，先写出你会选的变量和预计的极限。读到独立公式时，遮住下一步，在纸上补齐省略的求导、积分或换元。最后合上推导，尝试回答开头的问题。</p>
 <p>每讲第一题检查基本操作，第二题要求改变条件或迁移方法。卡住时先展开提示。能独立复算再标为“已掌握”，仍需看答案的题加入“待复习”。完成整篇后，用约 40 分钟独立做三问综合题，按评分点核算 30 分。</p>
 <div class="plate"><h3>先做四个判断</h3>${['能从力的方向和量纲检验一条方程吗？','能解释反平方场为何在原点出现点源吗？','能从周期盒计数推导三维态密度吗？','能从四动量守恒推导反应阈值吗？'].map((q,i)=>`<p>${q}　${link(pid(0,i+1),'回看 0.0'+(i+1))}</p>`).join('')}</div>
 <h2>十二周参考进度</h2><p>每篇用两周，前一周侧重定义和推导，后一周完成模型、变式与自测。这是一条可调整的学习路线。若量子力学尚未入门，学到量子统计时可先补读 4.01、4.05、4.09。</p>
 ${[1,2,3,4,5,6].map(v=>{let a=part(v),half=Math.ceil(a.length/2);return `<section class="chapter"><h3><span class="n">第 ${v*2-1}、${v*2} 周</span>　${titles[v]}</h3><p>${targets[v]}</p><p class="small">${math(units[v])}</p><div class="row">${link(a[0].id,'前半篇　'+a[0].id+'–'+a[half-1].id,'ghost')}${link(a[half].id,'后半篇　'+a[half].id+'–'+a.at(-1).id,'ghost')}${link('E'+v,'综合自测','btn')}</div></section>`}).join('')}
 <h2>按方法串读</h2>${connections.map(([name,intro,ids])=>`<section class="chapter"><h3>${name}</h3><p>${intro}</p>${taglist(ids)}</section>`).join('')}
 <h2>阅读记录</h2><p>目录中的进度只统计六篇正文的 ${core.length} 讲。书签、随讲笔记、自评分和待复习题保存在当前浏览器中。换设备或移动文件前，可在“复习簿”导出记录。浏览器禁用本地存储时，请在关闭前导出。</p><p>本讲义依据上传的大纲组织，讲解、习题、建议用时和评分点均为自学设计。高级主题会注明采用的假设与近似，完整的公理化论证和更多模型可沿书目继续深读。</p>${link('1.01','开始第一讲　→','fill')}`
}
function mapPage(){
 return heading('<span class="n">VI</span>　Syllabus on Mathematical Physics','大纲对照与参考书','按原 PDF 的六个板块核对考点。点讲次可直接阅读，篇末附原大纲书目和建议精读的内容。')+
 `<div class="chips">${[1,2,3,4,5,6].map(i=>cmd('jump',titles[i],'ghost','data-anchor="m'+i+'"')).join('')}</div>${[1,2,3,4,5,6].map(v=>`<section class="sectionline" id="m${v}"><h2><span class="n">${n2(v)}</span>${titles[v]}</h2><div class="eyebrow">${names[v]}　·　原大纲第 ${v<=3?'1':v<6?'2':'2–3'} 页</div><p>${math(units[v])}</p>${outline[v].map(([en,zh,ns])=>`<div class="chapter"><h3>${en}</h3><p>${zh}</p>${taglist(ns.map(i=>pid(v,i)))}</div>`).join('')}
 <h3>原大纲参考书</h3>${refs[v].map(([a,t,h])=>`<div class="bookref"><p>${esc(a)}，<i>${esc(t)}</i>。${h}</p></div>`).join('')}<div class="row">${link('E'+v,'篇末题　'+get('E'+v).title,'btn')}</div></section>`).join('')}<p class="notice">书目按通行拼写整理。原大纲未限定教材版次，部分新版有合著者。预备篇与跨篇专题是本书补充内容。习题为随讲编写，未标作历届真题。</p>`
}
function chapterText(b){
 let section=0,ex=0,body='',exOpen=false
 for(let l of b.body){
   let type=l.split(' ')[0],x=l.slice(type.length+1)
   if(exOpen&&['##','=','~'].includes(type)){body+='</section>';exOpen=false}
   if(type==='##')body+=`<h2><span class="n">${n2(++section)}</span><span>${math(x)}</span></h2>`
   else if(type==='='){exOpen=true;body+=`<section class="example"><h3><span class="exno">例 ${b.id}${++ex>1?' · '+ex:''}</span><span>${math(x)}</span></h3>`}
   else if(type==='!')body+=`<div class="key"><span class="tag">关键结论</span>${math(x)}</div>`
   else if(type==='~')body+=`<div class="caution"><span class="tag">易错处</span>${math(x)}</div>`
   else if(type==='%')body+=lab(x)
   else body+= /^(\$\$).*\$\$$/.test(l)?math(l):`<p>${math(l)}</p>`
 }
 return body+(exOpen?'</section>':'')
}
function statusButtons(id){
 return [-1,1].map((v,i)=>cmd('mark',i?'已掌握':'待复习','statusbtn '+(i?'':'again ')+(state.checks[id]===v?'chosen':''),'data-q="'+id+'" data-v="'+v+'" aria-pressed="'+(state.checks[id]===v)+'"')).join('')
}
function question(b,i,drill=false){
 let q=b.qs[i],k=b.id+'/'+i,score=state.marks[k],num=drill?b.id+' · '+(i+1):b.exam?'第 '+(i+1)+' 问　·　10 分':i?'迁移练习':'基础练习'
 const d=(label,body)=>`<details><summary>${icon('arrow')}${label}</summary><div class="answer">${body}</div></details>`
 return `<section class="q" id="q-${b.id}-${i}"><div class="qno"><span>${n2(i+1)}</span>${num}</div><p>${math(q[0])}</p><div class="qdetails">${d('提示',math(q[1]))}${d('完整解答',math(q[2])+(b.exam?`<p class="small"><span class="tag">评分</span>${math(q[3])}</p>`:''))}</div><div class="markrow">${statusButtons(k)}${b.exam?`<label class="small">自评　<select data-score="${k}"><option value="">未评分</option>${Array.from({length:11},(_,n)=>`<option value="${n}" ${score===n?'selected':''}>${n} 分</option>`).join('')}</select></label>`:''}</div></section>`
}
function getscore(b){let a=b.qs.map((q,i)=>state.marks[b.id+'/'+i]).filter(Number.isFinite);return a.length?`已评 ${a.length} / 3 问　合计 ${a.reduce((a,b)=>a+b,0)} / 30 分`:'尚未自评　·　总分 30 分'}
function toolsbar(b){return `<div class="tools">${cmd('pin',icon('pin')+'<span>书签</span>',state.bookmarks[b.id]?'active':'','aria-label="书签" aria-pressed="'+!!state.bookmarks[b.id]+'"')}${cmd('note',icon('note')+'<span>笔记</span>',state.notes[b.id]?'active':'','aria-label="笔记"')}</div>`}
function doneButton(b){
 return cmd('done',state.done[b.id]?icon('tick')+'已完成'+(b.exam?'自测':'本讲'):'标记'+(b.exam?'自测':'本讲')+'完成',state.done[b.id]?'btn chosen':'fill','aria-pressed="'+!!state.done[b.id]+'"')
}
function lesson(b,print=false){
 const i=order.indexOf(b.id),next=get(order[i+1]),prev=get(order[i-1])
 let name=b.exam?'篇末综合题　·　'+titles[b.v]:ch[b.v]+'　'+titles[b.v]
 let body=heading(`<span class="n">${b.id}</span>${name}`,math(b.title),b.exam?'':math(b.hook),print?'':toolsbar(b))
 if(b.exam){body+=`<p class="small">建议用时 40 分钟　·　共三问　·　满分 30 分</p><div class="examstmt">${math(b.hook)}</div>`}
 else {body+=chapterText(b)}
 body+=`<section class="questions"><h2>${b.exam?'分步自测':'独立练习'}</h2>${b.qs.map((q,i)=>question(b,i)).join('')}</section>`
 if(print)return body
 body+=b.exam?`<div class="plate"><h3 id="score">${getscore(b)}</h3><p>完成自评后，试着从第一处失分的步骤重新推导。若更换参数还能独立解出，再将对应小问标为已掌握。</p>${taglist(examBack[b.v])}</div>`:
 `<div class="notice"><span class="tag">本讲考点</span>${math(b.tags)}<p>${math(units[b.v])}</p></div>`
 body+=`<div class="row">${doneButton(b)}${cmd('note',state.notes[b.id]?'查看本讲笔记':'写笔记','ghost')}${cmd('print','打印本页','ghost')}</div>`
 function foot(t,prev){return `<button data-to="${t.id}">${prev?'<span style="transform:rotate(180deg)">'+icon('arrow')+'</span>':''}<span><small>${prev?'上一节':'下一节'}　${t.id}</small>${esc(t.title)}</span>${prev?'':icon('arrow')}</button>`}
 body+=`<div class="footer">${prev?foot(prev,true):link('guide','自学导读')}${next?foot(next,false):link('review','复习簿　→')}</div>`
 return body
}
const examBack=[[],['1.01','1.02','1.03','1.10'],['2.03','2.04','2.06','2.11'],['3.06','3.08','3.10','4.05'],['4.01','4.03','4.05','4.07'],['5.05','5.06','5.09','5.10'],['6.08','6.09','6.10','6.12']]
function questionsFor(v){
 return DB.filter(b=>!v||b.v===v-1).flatMap(b=>b.qs.map((q,i)=>({b,i,k:b.id+'/'+i})))
}
function chooseQuiz(){
 let pool=questionsFor(revV).filter(z=>!z.b.exam)
 if(pool.length>1)pool=pool.filter(z=>z.k!==quiz?.k)
 let retry=pool.filter(z=>state.checks[z.k]===-1),fresh=pool.filter(z=>!state.checks[z.k])
 let a=retry.length?retry:fresh.length?fresh:pool
 quiz=a[Math.floor(Math.random()*a.length)]
}
function review(){
 let pool=questionsFor(revV),n=pool.filter(z=>state.checks[z.k]===1).length,flags=pool.filter(z=>state.checks[z.k]===-1),vols=DB.filter(b=>!revV||b.v===revV-1)
 let s=heading('<span class="n">Review</span>　学习记录','复习簿','按篇查漏补缺。随机练习优先抽取标为“待复习”的随讲题，再抽取未做的题。')+
 `<div class="row"><select id="reviewFilter" aria-label="选择复习范围"><option value="0">全书</option>${[0,1,2,3,4,5,6,8].map(v=>`<option value="${v+1}" ${revV===v+1?'selected':''}>${titles[v]}</option>`).join('')}</select>${cmd('random','抽一道练习','fill')}</div>
 <div class="stats" id="stats"><div><span>${n}</span>已掌握</div><div><span>${flags.length}</span>待复习</div><div><span>${pool.length-n-flags.length}</span>未标记</div></div>
 <div class="chips">${[['review','待复习'],['favs','书签'],['notes','笔记'],['exams','综合自测'],['history','进度']].map(([k,t])=>cmd('tab',t,'chip '+(tab===k?'chosen':''),'data-tab="'+k+'"')).join('')}</div>`
 const blank=text=>`<p class="notice">${text}</p>`
 if(tab==='review')s+=flags.length?flags.map(z=>`<section class="chapter">${link(z.b.id,z.b.id+'　'+esc(z.b.title))}　${cmd('retry','重做第 '+(z.i+1)+' 题','ghost','data-q="'+z.k+'"')}</section>`).join(''):blank('这个范围还没有待复习题。在习题下面点“待复习”，即可加入这里。')
 if(tab==='favs'){let a=vols.filter(b=>state.bookmarks[b.id]);s+=a.length?a.map(b=>`<div class="chapter">${link(b.id,b.id+'　'+esc(b.title))}</div>`).join(''):blank('讲题右上角的书签，可以把常用推导留在这里。')}
 if(tab==='notes'){let a=vols.filter(b=>state.notes[b.id]);s+=a.length?a.map(b=>`<section class="chapter">${link(b.id,b.id+'　'+esc(b.title))}<p class="notecontent">${esc(state.notes[b.id])}</p></section>`).join(''):blank('本范围内还没有笔记。可以先记下哪一个等号最难独立补出。')}
 if(tab==='exams'){let a=vols.filter(b=>b.exam);s+=a.length?a.map(b=>`<div class="chapter">${link(b.id,b.id+'　'+esc(b.title))}<p class="small">${getscore(b)}</p></div>`).join(''):blank('六篇正文各设一份综合题。请切换到正文或全书查看。')}
 if(tab==='history'){s+=vols.filter(isLesson).map(b=>`<div class="chapter status">${link(b.id,b.id+'　'+esc(b.title))}<span style="flex-shrink:0">${state.done[b.id]?'已完成':'未完成'}</span></div>`).join('')}
 return s+`<h2>备份与恢复</h2><p class="small">${saveok?'记录仅保存在此浏览器。移动文件、更换设备或清理浏览器前，请先导出记录。':'此环境未能写入本地记录。请在关闭讲义之前导出记录。'}记录包括阅读位置、字体设置、书签、笔记、习题标记与自评。</p><div class="row">${cmd('backup','导出记录')}${cmd('restore','导入记录')}</div>`
}
function dialog(title,content){
 panel.innerHTML=`<div class="spread dialogtitle"><h2>${title}</h2>${cmd('close',icon('close')+'关闭','close')}</div>${content}`
 if(!panel.open)panel.showModal()
 panel.scrollTop=0;all('input[type=range]',panel).forEach(fillRange);responsive(panel)
}
function showquiz(){
 let b=quiz.b,i=quiz.i
 dialog('复习练习',`<div>${link(b.id,b.id+'　'+esc(b.title))}${b.exam?'<p>'+math(b.hook)+'</p>':''}${question(b,i,true)}<div class="row">${cmd('random','再抽一题','fill')}${link(b.id,'回到原讲','ghost')}</div></div>`)
}
const normalize=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s\-–—·（）(){}\\$]/g,'')
const ix=DB.map(b=>[b,[b.id,b.title,titles[b.v],b.tags,alias[b.id]||'',b.hook,b.body.join(' '),b.qs.flat().join(' ')].map(normalize)])
function results(){
 let t=$('#search').value.trim(),terms=t.split(/\s+/).map(normalize).filter(Boolean)
 const hits=ix.map(([b,a])=>[b,terms.map(q=>a.findIndex(v=>v.includes(q)))]).filter(([b,ls])=>ls.every(n=>n>=0)).sort((a,b)=>a[1].reduce((s,n)=>s+n,0)-b[1].reduce((s,n)=>s+n,0))
 $('#hits').innerHTML=`<p class="small">共 ${hits.length} 项${t?'':'　·　按讲次、术语或正文搜索'}</p>`+hits.map(([b])=>link(b.id,`${b.id}　${esc(b.title)}<small>${esc(b.exam?'篇末综合自测　·　'+titles[b.v]:b.tags)}</small>`,'hit')).join('')
 $('#hits').scrollTop=0
}
function openSearch(){
 dialog('搜索全书',`<input id="search" type="search" autocomplete="off" aria-label="搜索讲义" placeholder="试试「守恒」「LSZ」或「5.10」"><div class="row">${['作用量','配分函数','角动量','黑洞','重整化'].map(s=>cmd('word',s,'ghost','data-word="'+s+'"')).join('')}</div><div id="hits"></div>`)
 $('#search').focus();results()
}
function changeFace(k,v){
 const y=$('header').getBoundingClientRect().bottom
 const a=all('#page>p,#page>h2,#page>section,#page>.lab,#page>.key').find(e=>e.getBoundingClientRect().bottom>y)
 const top=a?.getBoundingClientRect().top
 state.pref[k]=v;prefs();save();settings();relayout()
 document.fonts.ready.then(()=>{relayout();if(a?.isConnected)window.scrollBy(0,a.getBoundingClientRect().top-top)})
}
function settings(){
 const p=state.pref
 const slider=(code,title,min,max,step)=>`<div class="labslider"><label for="set-${code}">${title}</label><input type="range" id="set-${code}" data-pref="${code}" min="${min}" max="${max}" step="${step}" value="${p[code]}"><output>${p[code]}</output></div>`
 const choices=(key,list)=>list.map(([id,name])=>cmd(key,name,'btn '+(p[key]===id?'chosen':''),'data-'+key+'="'+id+'" aria-pressed="'+(p[key]===id)+'"')).join('')
 dialog('阅读设置','<div class="prefs"><h3>正文字体</h3><div class="row">'+choices('font',[['fz','方正书宋'],['song','Fandol 宋体'],['kai','Fandol 楷体'],['system','系统字体']])+'</div><h3>数学字体</h3><div class="row">'+choices('math',[['lm','Latin Modern'],['bea','CM bea'],['amm','AMM'],['cm','KaTeX · CM']])+'</div>'+
 '<div class="plate" style="font-size:var(--size);line-height:var(--gap)">'+math("设 $t$ 为时间，比较函数与导数。$$f'(t)=\\frac{d}{dt}\\sin(\\omega t)=\\omega\\cos(\\omega t).$$")+'</div>'+
 slider('size','正文字号',16,27,.5)+slider('gap','正文行距',1.55,2.35,.01)+slider('factor','公式比例',.95,1.25,.01)+slider('width','最大行宽',650,1000,10)+
 ` <div class="row">${cmd('resetPrefs','恢复默认','ghost')}${cmd('print','打印当前页','btn')}${r&&!r.exam?cmd('printpart','打印本篇','btn'):''}</div>
 <p class="small">公式与字体已嵌入文件。按 / 搜索，按左右方向键切换讲次。打印时展开解答，长公式可在屏幕上横向滑动。</p></div>`)
}
function note(){
 dialog('随讲笔记',`<p>${r.id}　${esc(r.title)}</p><textarea maxlength="24000" id="note" aria-label="笔记" placeholder="记下关键条件、卡住的步骤和下次要重算的问题。">${esc(state.notes[r.id]||'')}</textarea><div class="spread"><small id="noteState">${saveok?'更改自动保存在本机':'当前仅保留在内存中'}</small>${cmd('close','完成','fill')}</div>`)
 $('#note').focus()
}
function backup(){
 let obj={type:'coffee-infinity-mp',version:1,data:state},a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}));a.download='数学物理_学习记录.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
let incoming=null
async function restore(file){
 if(!file)return
 try{
 let o=JSON.parse(await file.text());if(o.type!=='coffee-infinity-mp'||o.version!==1)throw Error()
 incoming=accept(o.data)
 dialog('导入学习记录',`<p>备份中有 ${Object.keys(incoming.done).length} 个完成标记和 ${Object.keys(incoming.notes).length} 条笔记。导入会替换当前阅读记录和设置。</p><div class="row">${cmd('accept','确认导入','fill')}${cmd('close','取消','ghost')}</div>`)
 }catch{toast('文件格式不匹配，当前记录未改变。')}
 $('#restore').value=''
}
let lineTimer,layoutTimer
function line(){
 $('#readLine').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%'
}
function remember(){
 if(r){state.last=r.id;state.scroll[r.id]=Math.round(scrollY);save()}
}
function relayout(){
 for(const f of all('.lab',page))plot(f)
 responsive();if(panel.open)responsive(panel);line()
}
function show(target,keep=false){
 if(!fixed.includes(target)&&!get(target))target='1.01'
 clearTimeout(lineTimer);if(panel.open)panel.close();document.body.classList.remove('drawer')
 current=target;r=get(target)
 const y=keep?(state.scroll[target]||0):0
 if(r){state.last=r.id;save()}
 document.title=(r?r.title:{guide:'自学导读',map:'大纲对照',review:'复习簿',methods:'解题方法'}[target])+' · 丘赛数学物理'
 page.innerHTML=r?lesson(r):target==='guide'?guide():target==='map'?mapPage():target==='methods'?methodGuide():review()
 drawToc(true)
 for(const b of all('nav [data-to]'))b.classList.toggle('active',b.dataset.to===current)
 page.focus({preventScroll:true});relayout();window.scrollTo(0,y)
 document.fonts.ready.then(()=>{if(current===target){relayout();if(keep&&y>0)window.scrollTo(0,y)}})
}
function go(target,keep=false){
 remember();if(location.hash!=='#'+target){try{history.pushState({},'','#'+target)}catch{}}show(target,keep)
}
function paintMarks(){
 if(r){
   $('.headerline .tools').outerHTML=toolsbar(r)
   $('[data-do="done"]').outerHTML=doneButton(r)
   drawToc()
 }
}
function printPage(many){
 if(panel.open)panel.close()
 if(!r){window.print();return}
 const a=many?[...part(r.v),...((r.v>=1&&r.v<=6)?[get('E'+r.v)]:[])]:[r]
 let paper=$('#paper');paper.innerHTML=a.map(t=>`<div class="printed">${lesson(t,true)}</div>`).join('')
 document.body.classList.add('printing')
 for(let e of all('details',paper))e.open=true
 for(let f of all('.lab',paper))plot(f)
 for(let d of all('.mathblock',paper)){
   let k=d.querySelector('.katex-display')
   if(k.offsetWidth>d.clientWidth)d.style.fontSize=(.98*d.clientWidth/k.offsetWidth)+'em'
 }
 document.fonts.ready.then(()=>setTimeout(()=>window.print(),100))
}
let closeAfter=[]
addEventListener('beforeprint',()=>{closeAfter=all('details:not([open])',page);for(let e of closeAfter)e.open=true})
addEventListener('afterprint',()=>{document.body.classList.remove('printing');$('#paper').replaceChildren();for(let e of closeAfter)e.open=false})
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 let d=b.dataset
 if(d.to){go(d.to,current==='guide'&&d.to===state.last);return}
 if(d.vol!==undefined){let v=+d.vol;volOpen.has(v)?volOpen.delete(v):volOpen.add(v);drawToc();let j=toc.querySelector('[data-vol="'+v+'"]');if(volOpen.has(v)&&j.getBoundingClientRect().top>innerHeight-125)toc.scrollTop+=j.getBoundingClientRect().top-115;return}
 switch(d.do){
 case 'menu':document.body.classList.toggle(compact()?'drawer':'folded');drawToc(true);requestAnimationFrame(relayout);break
 case 'pin':state.bookmarks[r.id]=!state.bookmarks[r.id];save();paintMarks();toast(state.bookmarks[r.id]?'已加入复习簿的书签':'已移除书签');break
 case 'note':note();break
 case 'done':state.done[r.id]=!state.done[r.id];save();paintMarks();toast(state.done[r.id]?'已记录完成进度':'已撤销完成标记');break
 case 'mark':{let k=d.q,v=+d.v;if(state.checks[k]===v)delete state.checks[k];else state.checks[k]=v;save()
 let group=b.parentElement;group.querySelectorAll('button').forEach(x=>x.remove());group.insertAdjacentHTML('afterbegin',statusButtons(k))
 if(current==='review')page.innerHTML=review()
 break}
 case 'jump':document.getElementById(d.anchor)?.scrollIntoView();break
 case 'tab':tab=d.tab;page.innerHTML=review();break
 case 'random':chooseQuiz();showquiz();break
 case 'retry':quiz=questionsFor(0).find(z=>z.k===d.q);showquiz();break
 case 'prefs':settings();break
 case 'font':case 'math':changeFace(d.do,d[d.do]);break
 case 'leave':if(location.protocol==='https:'||location.protocol==='http:'){window.close();setTimeout(()=>location.assign('./'),120)}else go('guide');break
 case 'resetPrefs':state.pref=base().pref;save();prefs();settings();relayout();break
 case 'resetlab':{let f=b.closest('.lab');f.querySelector('input').value=visuals[f.dataset.lab][5];plot(f);break}
 case 'search':openSearch();break
 case 'word':$('#search').value=d.word;results();break
 case 'close':panel.close();break
 case 'backup':backup();break
 case 'restore':$('#restore').click();break
 case 'accept':if(incoming){state=incoming;incoming=null;save();prefs();show('review');toast('已导入学习记录')}break
 case 'print':case 'printpart':printPage(d.do==='printpart');break
 }
})
panel.addEventListener('click',e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)panel.close()}})
panel.addEventListener('close',()=>{if(r&&$('#note')){paintMarks();for(let btn of all('.row [data-do="note"]'))btn.textContent=state.notes[r.id]?'查看本讲笔记':'写笔记'}if(!panel.open)panel.replaceChildren()})
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open){responsive(e.target);document.fonts.ready.then(()=>{responsive(e.target);line()})}},true)
document.addEventListener('input',e=>{
 const t=e.target,d=t.dataset
 if(t.id==='search')results()
 if(t.id==='note'){if(t.value.trim())state.notes[r.id]=t.value;else delete state.notes[r.id];save();$('#noteState').textContent=saveok?'已保存在本机':'当前仅保留在内存中'}
 if(t.closest('.lab')){plot(t.closest('.lab'));line()}
 if(d.pref){state.pref[d.pref]=+t.value;fillRange(t);t.nextElementSibling.textContent=t.value;prefs();save();clearTimeout(layoutTimer);layoutTimer=setTimeout(relayout,60)}
})
document.addEventListener('change',e=>{
 const t=e.target,d=t.dataset
 if(t.id==='restore')restore(t.files[0])
 if(t.id==='reviewFilter'){revV=+t.value;quiz=null;page.innerHTML=review()}
 if(d.score){if(t.value==='')delete state.marks[d.score];else state.marks[d.score]=+t.value;save();if(r?.exam)$('#score').textContent=getscore(r);if(current==='review')page.innerHTML=review()}
})
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
 if(e.key==='Escape'&&!panel.open){document.body.classList.remove('drawer');syncMenu()}
 if(e.key==='Enter'&&e.target.id==='search'){$('#hits button')?.click();return}
 if(panel.open||e.target.closest('textarea,select,input,.mathblock,.overflowmath'))return
 if(e.key==='/'){e.preventDefault();openSearch()}
 if(r&&['ArrowLeft','ArrowRight'].includes(e.key)&&!window.getSelection().toString()){let t=order[order.indexOf(current)+(e.key==='ArrowLeft'?-1:1)];if(t){e.preventDefault();go(t)}}
})
window.addEventListener('scroll',()=>{line();clearTimeout(lineTimer);lineTimer=setTimeout(remember,180)},{passive:true})
window.addEventListener('pagehide',remember)
window.addEventListener('resize',()=>{if(!compact())document.body.classList.remove('drawer');else document.body.classList.remove('folded');clearTimeout(layoutTimer);layoutTimer=setTimeout(()=>{syncMenu();relayout();const active=toc.querySelector('.active');if(active&&toc.clientWidth&&active.offsetTop>toc.scrollTop+toc.clientHeight-50)toc.scrollTop=active.offsetTop-70},90)})
window.addEventListener('popstate',()=>show(location.hash.slice(1)||'1.01',true))
if('scrollRestoration' in history)history.scrollRestoration='manual'
$('#leave').hidden=!/^https?:$/.test(location.protocol)
prefs()
const startId=location.hash.slice(1)||state.last
show(startId,startId===state.last)
if(!saveok)toast('浏览器未启用本地存储，可在复习簿导出记录。')
function methodGuide(){
 return heading('<span class="n">24</span>　解题方法','看到题目，第一步怎么选','先把题目的已知条件和待求量写成一句话。找到对应情形后，试着写出第一条等式，再回原讲核对推导。')+
 '<div class="chips">'+[1,2,3,4,5,6].map(i=>cmd('jump',titles[i],'ghost','data-anchor="method'+i+'"')).join('')+'</div>'+
 methods.slice(1).map((group,i)=>'<section class="sectionline" id="method'+(i+1)+'"><h2><span class="n">'+n2(i+1)+'</span>'+titles[i+1]+'</h2>'+group.map(([name,id,s])=>'<div class="chapter"><h3>'+name+'</h3><p>'+math(s)+'</p>'+taglist([id])+'</div>').join('')+'</section>').join('')
}
