(()=>{
'use strict'
const $=s=>document.querySelector(s), all=(s,r=document)=>Array.from(r.querySelectorAll(s))
const root=document.documentElement, side=$('#side'), shelf=$('#shelf'), main=$('#main'), pane=$('#pane'), dialog=$('#dialog')
const DATA=JSON.parse($('#books').textContent)
const original='<!doctype html>\n'+document.documentElement.outerHTML
const home='https://zj139.github.io/coffee-and-infinity/'
const paths={
 down:'M6 9l6 6 6-6',left:'M14.5 6L8 12l6.5 6',right:'M9.5 6L16 12l-6.5 6',
 search:'M17 17l4.5 4.5 M18.4 10.7a7.7 7.7 0 1 1-15.4 0 7.7 7.7 0 1 1 15.4 0',
 books:'M4 4v16M8 4v16M12 5v15M16 4l5 15',
 mark:'M6 3h12v18l-6-4.7L6 21z',menu:'M3 5h18M3 12h18M3 19h18',
 panel:'M3 4h18v16H3zM10 4v16M6 8h.5M6 12h.5',
 external:'M14 3h7v7M21 3L10 14M10 5H4v15h15v-6',
 test:'M15 5l4 4M4 16l13-13a1.5 1.5 0 0 1 2 0l2 2a1.5 1.5 0 0 1 0 2L8 20l-5 1zM13 21h8',
 check:'M3 12l6 6L21 6',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 scroll:'M5 3h14v18H5zM8.5 8h7M8.5 12h7M8.5 16H13',copy:'M8 8h12v13H8zM4 16V3h12',
}
function icon(id){return `<svg class="ico ${id==='mark'?'bookmark':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`}
for(let i of all('[data-icon]'))i.innerHTML=icon(i.dataset.icon)
const esc=x=>String(x).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))
const flat=x=>x.normalize('NFD').replace(/[\u0300-\u036f\s{}$\\_^]/g,'').toLowerCase()
const cache=new Map()
function eq(src,display=false){
 const key=(display?'b':'i')+src
 if(!cache.has(key)){
  let out=katex.renderToString(src,{throwOnError:true,strict:'error',displayMode:display,output:'htmlAndMathml',trust:false})
  // Keep the KaTeX advance and italic correction for a primed nucleus.
  if(out.includes('′')){
   out=out.replace(/(<span class="mord mathnormal[^"]*")[^>]*>[^<>]+<\/span>(?=<span class="msupsub">(?:(?!msupsub).){0,580}?′)/g,m=>m.replace('mathnormal','mathnormal ci-nucleus')).replace(/(<span class="[^"]*)(">)(′+)(<\/span>)/g,'$1 ci-prime$2$3$4')
  }
  cache.set(key,display?`<div class="formula" data-reader-horizontal>${out}</div>`:`<span class="inline">${out}</span>`)
 }
 return cache.get(key)
}
function tx(str){return str.split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g).map((t,i)=>i%2?(t.startsWith('$$')?eq(t.slice(2,-2),true):eq(t.slice(1,-1))):esc(t)).join('')}
const act=(a,label,c='',x='')=>`<button class="${c}" data-do="${a}" ${x}>${label}</button>`
const link=(href,title)=>`<a class="external" href='${esc(href)}' target="_blank" rel="noopener noreferrer">${title}${icon('external')}</a>`
let storeOk=true
const keyBase='coffee.knowledge.2026.12.'
function get(k,fallback){try{return JSON.parse(localStorage.getItem(keyBase+k))??fallback}catch{storeOk=false;return fallback}}
function set(k,obj){try{localStorage.setItem(keyBase+k,JSON.stringify(obj))}catch{storeOk=false}}
const narrow=()=>window.innerWidth<780
const labels={font:[['fz','方正书宋（本机）'],['song','Fandol 宋体'],['kai','楷体'],['system','系统字体']],math:[['lm','Latin Modern'],['bea','CM bea'],['amm','AMM'],['cm','KaTeX · CM']]}
const weights=['纤细','较细','稍细','标准','稍粗','较粗','加粗']
const defaults=()=>({version:2,font:'fz',math:'lm',fs:narrow()?18:20,eq:narrow()?20:22,lh:1.8,'text-weight':0,'math-weight':0})
function preferences(){
 const saved=get('options',{}),out=defaults()
 for(const k of ['font','math']){
  // The earlier reader saved the implicit CM default even on a size-only change.
  if(k==='math' && saved.version!==2 && saved.math==='cm')continue
  if(labels[k].some(([id])=>id===saved[k]))out[k]=saved[k]
 }
 for(const [k,min,max] of [['fs',15,30],['eq',15,36],['lh',1.5,2.3],['text-weight',-3,3],['math-weight',-3,3]]){
  const n=saved[k]
  if(Number.isFinite(n) && n>=min && n<=max && (k==='lh'||Number.isInteger(n)))out[k]=n
 }
 return out
}
let pref=preferences()
let frame,notifyTimer
// Competition volumes use the book shell and the same typography settings.
if(DATA.kind==='cmc'){
  apply()
  window.startCompetition({DATA,$,all,root,side,shelf,main,pane,dialog,home,icon,esc,eq,act,get,set,
    fit,keepVisible,modal,toast,settings,choose,showValue,copy,
    reset(){pref=defaults();set('options',pref);apply();settings()},
    adjust(el){pref[el.dataset.range]=el.valueAsNumber;apply();set('options',pref);showValue(el);fit()}
  })
  return
}
let b=DATA.find(x=>x.key===get('last',''))||DATA[0],pos=0,mode='single',studyFilter='star',query='',searchAll=false
const states={}
for(let course of DATA){
 states[course.key]=Object.assign({pos:0,star:[],done:[]},get(course.key,{}))
 course.secs.forEach((s,i)=>{s.i=i;s.match=flat([s.n,s.title,course.chapters[s.ch-1],...s.cards.flat(),...(s.lesson||[]).flatMap(d=>Object.values(d))].join(' '))})
}
const st=()=>states[b.key],sec=()=>b.secs[pos],save=()=>set(b.key,st())
function toast(txt){
 const n=$('#notice');n.textContent=txt;n.hidden=false;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>n.hidden=true,1800)
}
function apply(){
 root.dataset.mathFace=pref.math;root.dataset.font=pref.font
 // Most embedded faces have only one weight. Keep glyph advances and TeX metrics unchanged.
 for(const kind of ['text','math']){
  const level=pref[kind+'-weight']
  root.toggleAttribute('data-thin-'+kind,level<0)
  root.style.setProperty('--'+kind+'-edge',(level<0 ? -level*.0035 : level*.008)+'em')
 }
 root.style.setProperty('--fs',pref.fs+'px');root.style.setProperty('--eq',pref.eq+'px');root.style.setProperty('--lh',pref.lh)
}
function fit(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  const wide=[]
  for(let el of all('main .inline,#pane .inline')){el.classList.remove('wide');el.removeAttribute('tabindex');el.removeAttribute('data-reader-horizontal')}
  for(let el of all('main .inline,#pane .inline')){
   let parent=el.parentElement
   if(!parent.clientWidth)continue
   if(el.classList.contains('cmc-bound')&&el.scrollWidth>el.clientWidth+1){wide.push(el);continue}
   let k=el.firstElementChild
   if(Array.from(k.querySelectorAll('.katex-html>.katex-base,.katex-html>.base')).some(x=>x.getBoundingClientRect().width>parent.clientWidth-5))wide.push(el)
  }
  for(let el of wide){el.classList.add('wide');el.tabIndex=0;el.setAttribute('data-reader-horizontal','')}
  for(let el of all('.formula')){
   if(el.scrollWidth>el.clientWidth+1){el.tabIndex=0;el.setAttribute('aria-label','公式可横向滚动')}
   else{el.removeAttribute('tabindex');el.removeAttribute('aria-label')}
  }
 })
}
function toc(){
 let count=st().done.length
 let head=`<div class="sprogress"><span>${b.chapters.length} 章 · ${b.secs.length} 节</span><span>已掌握 ${count} / ${b.secs.length}</span></div>`
 return head+'<nav aria-label="章节目录" class="toc">'+b.chapters.map((ch,j)=>{
   const active=sec().ch===j+1
   return `<details ${active?'open':''}><summary><span class="chno">第 ${j+1} 章</span><span>${tx(ch)}</span>${icon('down')}</summary>`+b.secs.filter(s=>s.ch===j+1).map(s=>act('jump:'+s.i,`<span class="num">§${s.n}</span><span class="label">${tx(s.title)}${st().done.includes(s.n)?'<span class="done"> ✓</span>':''}</span>`,'row',pos===s.i?'aria-current="page"':'')).join('')+'</details>'
 }).join('')+'</nav>'
}
function drawSide(preserve=false){
 let open=preserve?all('details',shelf).map(e=>e.open):null
 shelf.innerHTML=`<div class="between tocHead"><h2>目次</h2>${act('fold',icon('panel'),'','aria-label="收起目录" title="收起目录"')}</div>`+toc()+`<div class="sfoot">${link(home+'math/'+b.key+'/','网站目录')}${act('books',icon('download')+'网页版')}</div>`
 if(open)all('details',shelf).forEach((e,i)=>e.open=open[i])
 else keepVisible(side)
}
function keepVisible(container){
 requestAnimationFrame(()=>{
 const item=container.querySelector('[aria-current="page"]')
 if(item){const r=item.getBoundingClientRect(),c=container.getBoundingClientRect()
 if(r.bottom>c.bottom-30||r.top<c.top+65)container.scrollTop+=r.top-c.top-container.clientHeight*.42}
 })
}
function bookBtn(s,j){
 const id=s.n+'-'+j,star=st().star.includes(id),name=star?'取消书签':'加入书签'
 return act('star:'+id,icon('mark'),star?'on':'',`aria-label="${name}" title="${name}" aria-pressed="${star}"`)
}
function doneBtn(s){
 const done=st().done.includes(s.n)
 return act('done:'+s.i,icon('check')+(done?'已掌握':'标记掌握'),done?'on':'',`aria-pressed="${done}" data-complete="${s.i}"`)
}
function foldButton(id,a,z,cls){
 return act('toggle:'+id,a+icon('down'),cls+' openArrow',`aria-controls="${id}" data-label="${a}" data-alt="${z}" aria-expanded="false"`)
}
// Full-text lectures extend the review cards without changing their saved IDs.
function materials(){
 if(!b.files)return ''
 return '<span class="book-files">'+['pdf','tex'].map((ext,i)=>
  `<a download="${esc(b.name)}专题讲义.${ext}" href='data:${i?'application/x-tex':'application/pdf'};base64,${b.files[ext]}'>${icon('download')}${i?'LaTeX 源码':'PDF 讲义'}</a>`).join('')+'</span>'
}
function passages(raw){
 return raw.split(/(\$\$[\s\S]*?\$\$)/).map((part,index)=>{
  if(index%2){
   const tex=part.slice(2,-2),number=tex.match(/\\tag\{(\d+)\}$/)
   return number?`<div class="numbered">${eq(tex.slice(0,number.index),true)}<span>（${number[1]}）</span></div>`:eq(tex,true)
  }
  const lines=part.split('\n').map(t=>t.trim()).filter(Boolean)
  let html=''
  for(let i=0;i<lines.length;i++){
   if(!lines[i].includes('｜')){html+='<p>'+tx(lines[i])+'</p>';continue}
   const rows=[]
   while(i<lines.length&&lines[i].includes('｜'))rows.push(lines[i++].split('｜'))
   i--
   const row=(r,cell)=>'<tr>'+r.map(x=>'<' + cell + '>'+tx(x)+'</'+cell+'>').join('')+'</tr>'
   html+='<div class="lesson-table" data-reader-horizontal tabindex="0"><table><thead>'+row(rows.shift(),'th')+'</thead><tbody>'+rows.map(r=>row(r,'td')).join('')+'</tbody></table></div>'
  }
  return html
 }).join('')
}
function lecture(s,short){
 const text=s.lesson.map((d,j)=>{
  if(short&&d.kind!=='test')return ''
  const fold=(key,label,content)=>`<details class="proof" data-lesson="${key}"><summary>${label}${icon('down')}</summary><div>${content}</div></details>`
  const content=passages(d.body)
  if(d.kind==='intro')return fold('intro',tx(d.title),content)
  const parts={thm:'定理',ex:'例',test:'章末',lead:'',text:''}
  const title=d.title?`<h3>${parts[d.kind]?`<span>${parts[d.kind]} ${d.n||''}</span>`:''}${tx(d.title)}</h3>`:''
  const fig=d.fig?b.figures[d.fig-1]:null
  const image=fig?`<figure><img alt="${esc(fig.alt)}" src='data:image/svg+xml;base64,${fig.data}' width="${fig.width}"><figcaption>图 ${d.fig}　${tx(fig.caption)}</figcaption></figure>`:''
  return `<section class="part part-${d.kind}">${title}${content}${image}
   ${d.proofidea?fold('proof','证明思路',passages(d.proofidea)):''}
   ${d.hint?fold('hint','怎么想到',passages(d.hint)):''}
   ${d.solution?fold('solution',d.kind==='test'?'查看答案':'完整解答',passages(d.solution)):''}</section>`
 }).join('')
 return '<div class="lecture">'+text+'</div>'
}
main.addEventListener('toggle',event=>{if(event.target.matches('details.proof'))fit()},true)


function article(s,c,j){
 const [name,statement,math,method,pit,q,a]=c
 const id=s.n+'-'+j, short=mode==='test'
 const qhead=`<h3>${icon('test')}${short?'自测 '+(j+1):'闭卷自测'}</h3>`
 let card=`<div class="card"><div class="bar" ${s.lesson?`data-index="${s.n.split('.')[1]}"`:''}>${s.cards.length>1?'<span class="seq">'+(j+1).toString().padStart(2,'0')+'</span>':''}<h2>${tx(name)}</h2>${bookBtn(s,j)}</div>
 <p>${tx(statement)}</p>${eq(math,true)}<p class="tip"><b>注意</b>${tx(pit)}</p>
 <div class="actions">${foldButton('how-'+id,'展开思路','收起思路','solid')}${act('tex:'+s.i+':'+j,icon('copy')+'LaTeX','','title="查看并复制核心公式"')}</div>
 <p class="reveal" id="how-${id}" hidden><b>思路</b>${tx(method)}</p></div>`
 return `<article id="card-${id}" class="read">${short?'':card}${s.lesson?lecture(s,short):''}<section class="quiz ${short?'card quizOnly':''}">
 ${short?'<div class="bar">'+qhead+bookBtn(s,j)+'</div>':qhead}<p>${tx(q)}</p>
 <div class="actions">${foldButton('answer-'+id,'查看解答','收起解答',short?'solid':'outline')}${short?act('jump:'+s.i+':'+j,'回看知识点'):''}</div>
 <p class="answer" id="answer-${id}" hidden><b>解答</b>${tx(a)}</p></section></article>`
}
function heading(s){
 return `<section class="unit" id="unit-${s.n}"><h1><span class="secno">§${s.n}</span>${tx(s.title)}</h1>
 ${s.lesson?`<div class="byline"><span>例 ${s.n}　·　${mode==='test'?'自测':'讲义与自测'}</span>${materials()}${link(home+'math/'+b.key+'/#section-'+s.n.replace('.','-'),'课程目录')}</div>`:`<div class="byline"><span>${s.url?(s.pg?'教材第 '+s.pg+' 页　·　':'')+s.cards.length+(mode==='test'?' 道自测':' 张知识卡'):'按网站目次独立补写，本节尚无站内讲义'}</span>${s.url?link(s.url,'网站讲义'):link(home+'math/'+b.key+'/#section-'+s.n.replace('.','-'),'网站目次')}</div>`}
 ${s.cards.map((c,j)=>article(s,c,j)).join('')}
 ${mode==='all'?'<div class="unitDone">'+doneBtn(s)+'</div>':''}</section>`
}

function render(target=null){
 const s=sec(),multi=mode==='all',test=mode==='test'
 document.title=b.name+' · §'+s.n+' · 知识阅读器'
 $('#brandname').textContent=b.name
 main.toggleAttribute('data-lecture',!!s.lesson)
 const rows=multi?b.secs.filter(x=>x.ch===s.ch):[s]
 const prev=rows[0].i-1,next=rows.at(-1).i+1
 const via=multi?'chapter:':'move:'
 main.innerHTML=`<div class="metanav"><div class="breadcrumb">${act('fold',icon('panel'),'reopen','aria-label="展开目录" title="展开目录"')}<span class="chapter">第 ${s.ch} 章　${tx(b.chapters[s.ch-1])}</span></div>
 <div class="toggles">${act('long',icon('scroll')+(multi?'逐节阅读':'通读本章'),multi?'on':'',`aria-pressed="${multi}"`)}${act('test',icon('test')+(test?'退出自测':'自测'),test?'on':'',`aria-pressed="${test}"`)}</div></div>
 ${rows.map(heading).join('')}
 <nav class="turns" aria-label="前后导航">${prev>=0?act(via+prev,icon('left')+(multi?'上一章':'上一节')):act('toc',icon('menu')+'目次')}
 ${multi?'<span class="current">第 '+s.ch+' 章</span>':doneBtn(s)}
 ${next<b.secs.length?act(via+next,(multi?'下一章':'下一节')+icon('right')):act('notdone','复习清单'+icon('right'))}</nav>
 <footer class="stamp" lang="en">Coffee &amp; Infinity</footer>`
 drawSide()
 main.focus({preventScroll:true})
 window.scrollTo(0,0)
 if(target!=null){
  const dest=document.getElementById('card-'+s.n+'-'+target)
  if(dest)requestAnimationFrame(()=>dest.scrollIntoView({block:'start'}))
 }
 fit()
}
function currentUnit(){
 const top=document.querySelector('.top').getBoundingClientRect().bottom+55
 let selected=b.secs.find(s=>s.ch===sec().ch).i
 for(let unit of all('.unit',main))if(unit.getBoundingClientRect().top<=top){
  const found=b.secs.find(s=>'unit-'+s.n===unit.id)
  if(found)selected=found.i
 }
 return selected
}
function move(n,how='single',target=null){
 if(!b.secs[n])return
 if(dialog.open)dialog.close()
 mode=how;pos=n;st().pos=n;save();set('last',b.key);render(target)
}
function modal(title,html,which){
 dialog.dataset.panel=which
 $('#dtitle').textContent=title;pane.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;fit()
}
function showToc(){modal(b.name+' · 目次',toc()+'<div class="sfoot">'+link(home+'math/'+b.key+'/','网站目录')+act('books',icon('download')+'网页版')+'</div>','toc');keepVisible(dialog)}
function books(){
 modal(DATA.length===1?'课程与下载':'切换课程',DATA.map((course,i)=>{
 const t=course.key===b.key
 return `<div class="bookrow">${act('course:'+i,'<span>'+course.name+'</span><small>'+course.chapters.length+' 章 · '+course.secs.length+' 节　'+course.tag+'</small>','outline '+(t?'on':''),`aria-pressed="${t}"`)}${act('download:'+i,icon('download')+'下载','download',`aria-label="下载${course.name}网页版"`)}</div>`
 }).join('')+'<p class="note">单科 HTML 已内置正文、字体和公式。网站讲义链接需联网。方正书宋调用本机字体，未安装时自动使用内置的 Fandol 宋体。</p><h3>'+b.name+'</h3>'+materials()+'<p class="note">'+b.source+(b.files?'。讲义、图示和两份下载文件均已内置，可离线使用。':'。复习卡按网站目录重新编写，原讲义与习题可从各节进入。')+(b.key==='real-functions-v1'?'第七章依目录补写。':'')+'</p>'+link(home+'math/'+b.key+'/','打开网站课程目录'),'books')
}
function download(i){
 const course=DATA[i]
 const a=document.createElement('a')
 const marker='id="books"',from=original.indexOf('>',original.indexOf(marker))+1
 const end=original.indexOf('</scr'+'ipt>',from)
 const clean=JSON.parse($('#books').textContent)[i]
 const generated=original.slice(0,from).replace(/<title>.*?<\/title>/,'<title>'+course.name+' · 知识阅读器</title>')+JSON.stringify([clean]).replace(/</g,'\\u003c')+original.slice(end)
 a.href=URL.createObjectURL(new Blob([generated],{type:'text/html;charset=utf-8'}))
 a.download=course.name+'_知识阅读器.html'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function option(k,id,label,on){return act(k+':'+id,label,'option outline',`aria-pressed="${on}"`)}
function slider(key,label,low,high,step){
 return `<label class="slider"><span>${label}</span><input type="range" data-range="${key}" min="${low}" max="${high}" step="${step}" value="${pref[key]}" aria-label="${label}"><output id="v-${key}"></output></label>`
}
function showValue(el){
 const key=el.dataset.range
 const fill=(el.value-el.min)/(el.max-el.min)
 el.style.setProperty('--pct','calc('+fill*100+'% + '+(18-36*fill)+'px)')
 const label=key.endsWith('-weight')?weights[el.valueAsNumber+3]:key==='lh'?Number(el.value).toFixed(2):el.value+' px'
 $('#v-'+key).textContent=label
 el.setAttribute('aria-valuetext',label)
}
function options(k){return '<div class="options">'+labels[k].map(([id,label])=>option(k,id,label,pref[k]===id)).join('')+'</div>'}
function settings(){
 modal('阅读设置',`<div class="sample">${tx("设函数 $f$ 可微，若 $f'(x)=2x$，则")}${eq("f(x)=x^2+C,\\quad x\\in\\mathbb R",true)}</div>
 <div class="ink-controls">${slider('text-weight','文字粗细',-3,3,1)}${slider('math-weight','公式粗细',-3,3,1)}</div>
 <h3>公式字体</h3>${options('math')}
 <h3>正文字体</h3>${options('font')}<p class="note">设备上没有方正书宋时，自动使用内置的 Fandol 宋体。</p>
 <h3>字号与行距</h3>${slider('fs','正文大小',15,30,1)}${slider('eq','公式大小',15,36,1)}${slider('lh','正文行距',1.5,2.3,.05)}
 <div class="between">${act('reset','恢复默认','outline')}${act('close','完成','solid')}</div>
 <p class="note">${storeOk?'设置、书签和掌握记录保存在当前浏览器。':'当前浏览器禁止本地存储，设置和记录仅在本次打开期间保留。'}独立公式过宽时可在公式内左右滑动。</p>`,'settings')
 all('[data-range]',pane).forEach(showValue)
}
function row(course,s,j=null){
 return act('hit:'+DATA.indexOf(course)+':'+s.i+(j==null?'':':'+j),`<span class="num">§${s.n}</span><span>${tx(j==null?s.title:s.cards[j][0])}<small>${course.name}　${tx(j==null?s.cards.map(c=>c[0]).join(' · '):s.title)}</small></span>`,'match')
}
function saved(){
 const which=studyFilter
 let hits=[]
 for(let s of b.secs){
  if(which==='star'){s.cards.forEach((c,j)=>{if(st().star.includes(s.n+'-'+j))hits.push(row(b,s,j))})}
  else if(st().done.includes(s.n)===(which==='done'))hits.push(row(b,s))
 }
 const opts=[['star','书签'],['todo','未掌握'],['done','已掌握']].map(([id,t])=>option('filter',id,t,which===id)).join('')
 modal(b.name+' · 复习清单','<div class="options">'+opts+'</div><p class="note">'+(hits.length?'共 '+hits.length+(which==='star'?' 张知识卡':' 节'):({star:'点击知识卡右上角的书签图标，即可在这里找到它。',todo:'所有章节都已标记掌握。',done:'在读完一节后，点击「标记掌握」记录进度。'}[which]))+'</p><div id="results">'+hits.join('')+'</div>','saved')
}
function results(){
 const q=flat(query.trim().replace(/^§/,''))
 let hits=[]
 let number=/^\d+\.\d+$/.test(q)
 for(let course of searchAll?DATA:[b]){
  for(let s of course.secs){
   const norm=flat([s.title,...s.cards.map(c=>c[0])].join(''))
   if(!q||number&&s.n===q||!number&&s.match.includes(q))hits.push({course,s,high:q&&norm.includes(q)})
  }
 }
 hits.sort((u,v)=>Number(v.high)-Number(u.high))
 $('#count').textContent=hits.length?`共 ${hits.length} 节`:'没有找到结果，请尝试节号或更短的关键词。'
 $('#results').innerHTML=hits.map(h=>row(h.course,h.s)).join('')
 $('#results').scrollTop=0
 fit()
}
function finder(){
 modal('搜索知识点','<input id="q" type="search" placeholder="输入定理、方法、公式或节号" aria-label="搜索内容" autocomplete="off">'+(DATA.length>1?'<div class="options scope">'+option('scope','one','当前课程',!searchAll)+option('scope','all','所有课程',searchAll)+'</div>':'')+'<p class="note" role="status" id="count"></p><div id="results"></div>','find')
 $('#q').value=query;results();$('#q').focus();$('#q').select()
}
function changeCourse(i,n=null,j=null){
 b=DATA[i];if(st().pos>=b.secs.length)st().pos=0
 move(n??st().pos,'single',j)
}
function toggleVal(arr,val){
 const i=arr.indexOf(val)
 if(i>=0)arr.splice(i,1);else arr.push(val)
 save();return i<0
}
function formula(s,j){
 const latex=b.secs[s].cards[j][2]
 modal('核心公式',`<div class="sample">${eq(latex,true)}</div><textarea id="tex" aria-label="LaTeX 源码" spellcheck="false" readonly>${esc(latex)}</textarea><div class="actions">${act('copy',icon('copy')+'复制 LaTeX','solid')}<span role="status" id="copied"></span></div>`,'formula')
}
async function copy(){
 const el=$('#tex');el.focus();el.select()
 let ok=false
 try{await navigator.clipboard.writeText(el.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
 if($('#copied'))$('#copied').textContent=ok?'已复制':'请手动复制选中的源码'
}
function choose(k,id,el){
 pref[k]=id;set('options',pref);apply()
 for(const btn of all('button',el.parentElement))btn.setAttribute('aria-pressed',String(btn===el))
 fit()
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.dataset.range){
  const key=el.dataset.range
  pref[key]=el.valueAsNumber;apply();set('options',pref);showValue(el)
  if(!key.endsWith('-weight'))fit()
 }
 else if(el.id==='q'){query=el.value;results()}
})
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-do]')
 if(!el)return
 const [a,x,y,z]=el.dataset.do.split(':')
 switch(a){
 case 'close':dialog.close();break
 case 'fold':document.body.classList.toggle('fold');set('fold',document.body.classList.contains('fold'));fit();keepVisible(side);break
 case 'jump':move(+x,'single',y??null);break
 case 'move':move(+x,mode);break
 case 'chapter':move(b.secs.find(s=>s.ch===b.secs[+x].ch).i,'all');break
 case 'long':
  if(mode==='all'){move(currentUnit());break}
  move(pos,'all')
  if(b.secs[pos-1]?.ch===sec().ch)requestAnimationFrame(()=>document.getElementById('unit-'+sec().n)?.scrollIntoView({block:'start'}))
  break
 case 'test':move(mode==='all'?currentUnit():pos,mode==='test'?'single':'test');break
 case 'toc':showToc();break
 case 'settings':settings();break
 case 'math':case 'font':choose(a,x,el);break
 case 'reset':pref=defaults();set('options',pref);apply();settings();break
 case 'books':books();break
 case 'course':changeCourse(+x);break
 case 'download':download(+x);break
 case 'star':{
  let isOn=toggleVal(st().star,x),name=isOn?'取消书签':'加入书签'
  el.classList.toggle('on',isOn);el.title=name;el.setAttribute('aria-label',name);el.setAttribute('aria-pressed',isOn+'')
  toast(isOn?'已加入书签':'已取消书签');break
 }
 case 'done':{
  let s=b.secs[+x],yes=toggleVal(st().done,s.n)
  el.outerHTML=doneBtn(s);drawSide(true);toast('§'+s.n+(yes?' 已标记掌握':' 已取消掌握'));break
 }
 case 'saved':studyFilter='star';saved();break
 case 'notdone':studyFilter='todo';saved();break
 case 'filter':studyFilter=x;saved();break
 case 'find':finder();break
 case 'scope':searchAll=x==='all';finder();break
 case 'hit':changeCourse(+x,+y,z??null);break
 case 'tex':formula(+x,+y);break
 case 'copy':copy();break
 case 'toggle':{
  const node=document.getElementById(x),willShow=node.hidden
  node.hidden=!willShow;el.setAttribute('aria-expanded',willShow+'');el.innerHTML=(willShow?el.dataset.alt:el.dataset.label)+icon('down')
  el.closest('.card')?.classList.toggle('isopen',willShow);fit();break
 }
 }
})
document.addEventListener('keydown',ev=>{
 if(dialog.open||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey||ev.isComposing)return
 if(ev.key==='/'){ev.preventDefault();finder()}
 else if(['ArrowLeft','ArrowRight'].includes(ev.key)&&!ev.target.closest('input,textarea,[tabindex="0"],[data-reader-horizontal]')){
  const delta=ev.key==='ArrowLeft'?-1:1
  const n=mode==='all'?b.secs.findIndex(s=>s.ch===sec().ch+delta):pos+delta
  if(b.secs[n]){ev.preventDefault();move(n,mode)}
 }
})
window.addEventListener('resize',fit)
window.addEventListener('reader:pause',save)
document.fonts?.addEventListener?.('loadingdone',fit)
if(get('fold',false))document.body.classList.add('fold')
apply()
const entry=new URLSearchParams(location.search).get('section')
const requested=b.secs.find(s=>s.n===entry)
move(requested?.i??(b.secs[st().pos]?st().pos:0))
if(requested)try{history.replaceState(null,'',location.pathname+location.hash)}catch{}
})()
