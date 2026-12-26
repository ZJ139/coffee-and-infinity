const q=(s,root=document)=>root.querySelector(s),qa=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const pad=n=>('0'+n).slice(-2),byId=Object.fromEntries(lessons.map(l=>[l.id,l])),group=p=>lessons.filter(l=>l.p===p),ids=Object.keys(byId),key='ci.qsy.analysis.2026.v1';
const searchSvg='<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>',markSvg='<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4.5L6 21Z"/></svg>';
const displayCache=new Map();
function M(t){
 let k=0,out='',re=/\$\$([^$]+)\$\$|\$([^$]+)\$/g;
 for(const a of String(t).matchAll(re)){
  out+=esc(t.slice(k,a.index));k=a.index+a[0].length;
  if(!displayCache.has(a[0])){
   let d=!!a[1];let html;
   try{html=katex.renderToString(a[1]||a[2],{displayMode:d,throwOnError:true,strict:'ignore',trust:false,output:'htmlAndMathml'})}
   catch(e){console.error(a[0],e);html=`<code class="mathError">${esc(a[0])}</code>`}
   // Keep a primed variable and its superscript on KaTeX's original metrics.
   if(html.includes('′'))html=html.replace(/(<span class="mord mathnormal[^"]*")[^>]*>[^<>]+<\/span>(?=<span class="msupsub">(?:(?!msupsub).){0,580}?′)/g,m=>m.replace('mathnormal','mathnormal ci-nucleus')).replace(/(<span class="[^"]*)(">)(′+)(<\/span>)/g,'$1 ci-prime$2$3$4');
   if(displayCache.size>1300)displayCache.clear();
   displayCache.set(a[0],`<span class="${d?'eq':'math'}"${d?' data-reader-horizontal':''}>${html}</span>`);
  }
  out+=displayCache.get(a[0]);
 }
 return out+esc(String(t).slice(k))
}
const paragraphs=(s,prefix='')=>s.split('~~').map((x,i)=>'<p>'+(i===0?prefix:'')+M(x)+'</p>').join('');
const defaultStyle={size:19,line:1.98,scale:1.08,width:810,font:'fz',math:'lm',mathVersion:2,collapse:false};
const typefaces={font:{fz:'方正书宋',song:'Fandol 宋体',kai:'Fandol 楷体',sys:'系统字体'},math:{lm:'Latin Modern',bea:'CM bea',amm:'AMM',cm:'KaTeX · CM'}};
let db={done:{},marks:{},notes:{},tasks:{},test:{},positions:{},last:'',...defaultStyle},persistent=true;
function restore(d){
 const D={};for(const id of ids){if(d.done?.[id]===true)D[id]=true}db.done=D;
 for(const prop of ['marks','notes','positions','tasks','test'])db[prop]={};
 for(const id of ids){
  if(d.marks?.[id]===true)db.marks[id]=true;
  if(typeof d.notes?.[id]==='string')db.notes[id]=d.notes[id].slice(0,30000);
  if(Number.isFinite(d.positions?.[id]))db.positions[id]=Math.max(0,d.positions[id]);
  for(const j of [1,2]){const tid=id+'-'+j,v=d.tasks?.[tid];if(['ok','redo'].includes(v))db.tasks[tid]=v}
 }
 for(let i=0;i<entry.length;i++)if([0,1,2].includes(d.test?.[i]))db.test[i]=d.test[i];
 for(const [n,a,b] of [['size',16,26],['line',1.55,2.3],['scale',.95,1.28],['width',650,990]])if(Number.isFinite(d[n]))db[n]=Math.min(b,Math.max(a,d[n]));
 // Older exports used "song" for BookSong and had no separate math preference.
 const face=d.font==='system'?'sys':d.font==='song'&&d.math==null?'fz':d.font;
 db.font=Object.keys(typefaces.font).includes(face)?face:defaultStyle.font;
 // Earlier editions saved cm automatically, even for untouched preferences.
 const oldDefault=d.math==='cm'&&!d.mathVersion;
 db.math=!oldDefault&&Object.keys(typefaces.math).includes(d.math)?d.math:defaultStyle.math;
 db.collapse=d.collapse===true;
 db.last=ids.includes(d.last)?d.last:'';
}
try{let d=JSON.parse(localStorage.getItem(key));if(d)restore(d);localStorage.setItem(key,JSON.stringify(db))}catch{persistent=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{persistent=false}}
let tim;
function toast(t){clearTimeout(tim);q('#toast').textContent=t;q('#toast').classList.add('show');tim=setTimeout(()=>q('#toast').classList.remove('show'),2200)}
function appearance(){
 const s=document.documentElement.style;
 s.setProperty('--base',db.size+'px');s.setProperty('--leading',db.line);s.setProperty('--form',db.scale);s.setProperty('--width',db.width+'px');
 document.documentElement.dataset.font=db.font;
 document.documentElement.dataset.mathFace=db.math;
}
const main=q('#page'),side=q('#side'),panel=q('#tool'),mobile=matchMedia('(max-width:900px)');
let current='',anchor='',expanded=new Set([0]),frame,homeTab=0;
function switchSide(){
 if(mobile.matches){document.body.classList.toggle('open')}else{document.body.classList.toggle('fold');fit()}
 visibleSide()
}
function visibleSide(){
 const shown=mobile.matches?document.body.classList.contains('open'):!document.body.classList.contains('fold');
 q('#mask').hidden=!(mobile.matches&&shown);q('#menu').setAttribute('aria-expanded',shown);side.inert=!shown;main.inert=mobile.matches&&shown
}
function closeSide(){document.body.classList.remove('open');visibleSide()}
mobile.addEventListener('change',()=>{document.body.classList.remove('fold');closeSide();fit()});
q('#menu').onclick=switchSide;q('#mask').onclick=closeSide;
function renderSide(focus=false){
 let old=q('#tree')?.scrollTop||0,l=byId[current],p=l?.p;
 if(current.startsWith('part'))p=Number(current.slice(4));
 if(p!==undefined&&focus){expanded.clear();expanded.add(p)}
 side.innerHTML=`<div id="sideTop"><div class="row"><a href="#home" class="sideTitle">目次</a><button onclick="toggleAll()" class="smallLine" id="expandAll">${expanded.size===4?'收起全部':'展开全部'}</button></div><button class="searchBox" onclick="searchBook()">${searchSvg}搜索全书<span>/</span></button></div>
 <div id="tree">
 <a class="indexLink ${current==='home'?'now':''}" href="#home"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/></svg>讲义首页</a>
 <a class="indexLink ${current==='plan'?'now':''}" href="#plan"><svg viewBox="0 0 24 24"><path d="M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M7 15h3m4 0h3"/></svg>学习路线</a>
 <a class="indexLink ${current==='test'?'now':''}" href="#test"><svg viewBox="0 0 24 24"><path d="M8 5H4v16h16V5h-4M8 3h8v4H8ZM8 14l3 3 5-6"/></svg>入门自测</a>
 ${parts.map((name,i)=>`<details ${expanded.has(i)?'open':''} data-part="${i}"><summary><span class="roman">${roman[i]}</span>${name}<small>${group(i).length} 讲</small></summary><div class="ls">${group(i).map(x=>`<a href="#${x.id}" class="${x.id===current?'now':''}" ${x.id===current?'aria-current="page"':''}><span class="n">${x.id.slice(1)}</span><span>${M(x.title)}</span>${db.done[x.id]?'<em aria-label="已掌握">✓</em>':''}</a>`).join('')}</div></details>`).join('')}
 <a class="indexLink" href="#final"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4ZM7 9h10M7 13h6M7 17h4"/></svg>分编闭卷自测</a><a class="indexLink" href="#map:refs"><svg viewBox="0 0 24 24"><path d="M4 3v18h6V3Zm9 1 5-1 3 17-5 1Z"/></svg>参考书目</a></div>
 <div id="sideFoot"><div class="row"><a href="#review">掌握进度</a><span>${Object.keys(db.done).length} / ${lessons.length} 讲</span></div><div class="track"><div style="width:${100*Object.keys(db.done).length/lessons.length}%"></div></div></div>`;
 qa('#tree details').forEach(d=>d.ontoggle=()=>{if(!d.isConnected)return;let j=+d.dataset.part;if(d.open)expanded.add(j);else expanded.delete(j);q('#expandAll').textContent=expanded.size===4?'收起全部':'展开全部'});
 let box=q('#tree');box.scrollTop=old;let link=q('#tree a.now');if(link&&focus){let y=link.getBoundingClientRect().top-box.getBoundingClientRect().top;if(y<0||y+link.offsetHeight>box.clientHeight)box.scrollTop+=y-box.clientHeight*.38}
}
function toggleAll(){expanded=expanded.size===4?new Set():new Set([0,1,2,3]);renderSide()}
const linkTo=(id,s='',at='')=>byId[id]?`<a href="#${id}${at?':'+at:''}">${s||id+'　'+M(byId[id].title)}</a>`:'';
const cat=(l,desc=l.ask,at='')=>`<a class="catalog" href="#${l.id}${at?':'+at:''}"><span class="code">${l.id}</span><span><span class="title">${M(l.title)}${db.done[l.id]?'　✓':''}</span><span class="q">${M(desc)}</span></span></a>`;
const subhead=(s,t,d='')=>`<div class="head"><div class="kicker">${s}</div><h1>${t}</h1>${d?'<p class="lead">'+M(d)+'</p>':''}</div>`;
function home(){
 return `<div class="home"><section class="cover"><div><div class="kicker">丘成桐大学生数学竞赛 · 自学讲义</div><h1>分析与微分方程</h1><p class="sub" lang="en">Analysis and Differential Equations</p><div class="counts"><span><b>53</b> 讲正文</span><i></i><span><b>5</b> 讲综合研习</span><i></i><span><b>116</b> 道练习</span></div><div class="actions"><a class="primary" href="#${db.last?db.last+':resume':'R01'}">${db.last?'继续阅读 · '+db.last:'开始第一讲'}</a><a class="textLink" href="#plan">学习路线</a></div></div>
 <figure class="coverPlot"><svg role="img" aria-label="二维热核随时间扩散的曲面图" viewBox="0 0 448 260"></svg>${slider('热核　$t$',.32,1.28,.01,.38,'surface')}</figure></section>
 <div class="row rule"><h2>全书目录</h2><a href="#map" class="minor">大纲对照 · 22 项</a></div>
 <div>${parts.map((p,i)=>`<a class="part" href="#part${i}"><span class="roman">${roman[i]}</span><span class="title">${p}<i lang="en">${en[i]}</i></span><p>${leads[i]}</p><span class="total"><b>${group(i).length}</b> 讲</span></a>`).join('')}</div>
 <section class="opening rule"><div class="kicker">开卷问题</div><h2 style="margin-top:13px">峰值在下降，热量去了哪里？</h2><div class="prose"><p>${M('拖动上图的时间滑块。图中是平面上一个单位点热源在时刻 $t>0$ 产生的温度分布。峰值在下降，但整个平面上的积分始终等于 $1$。$$G_t(x)=\\frac{1}{4\\pi t}\\exp\\left(-\\frac{|x|^2}{4t}\\right),\\qquad x\\in\\mathbb R^2.$$')}</p><div id="homeProof"></div></div></section>
 <footer class="homeEnd"><span>据《分析与微分方程大纲》编写 · 非官方讲义</span><a href="#map:refs">参考书目与记号</a></footer></div>`
}
function showOpening(i){
 homeTab=i;
 const content=[
  ['令 $x=\\sqrt t\\,y$，二维面积元满足 $dx=t\\,dy$，恰好消去峰值前的 $t^{-1}$。再用极坐标，$$\\int_{\\mathbb R^2}G_t\\,dx=\\frac12\\int_0^\\infty r e^{-r^2/4}\\,dr=1.$$ 宽度按 $\\sqrt t$ 增长，面积尺度按 $t$ 增长。注意图像仅截取了有限视窗。','R04','R15'],
  ['对热方程 $u_t=\\Delta u$ 作空间 Fourier 变换，得到 $\\partial_t\\widehat u=-|\\xi|^2\\widehat u$。解出 $\\widehat u(\\xi,t)=e^{-t|\\xi|^2}\\widehat u(\\xi,0)$。取 $\\xi=0$，得到 $\\int u(x,t)\\,dx=\\int u(x,0)\\,dx$。对点源，初态的变换恒为 $1$，零频分量始终保留。','R17','D17'],
  ['在半径 $R$ 的圆盘上积分，再用散度定理。$$\\frac d{dt}\\int_{B_R}G_t\\,dx=\\int_{\\partial B_R}\\partial_\\nu G_t\\,dS=-\\frac{R^2}{4t^2}e^{-R^2/(4t)}.$$ 对任意固定的正时间区间 $[a,b]$，右端的绝对值不超过 $R^2e^{-R^2/(4b)}/(4a^2)$，趋于零。先在时间上积分，再令 $R\\to\\infty$，可知总热量不变。','D12','D13']
 ][i];
 q('#homeProof').innerHTML=`<div class="tools">${['变量代换','频率视角','边界通量'].map((x,j)=>`<button class="${i===j?'selected':''}" aria-pressed="${i===j}" onclick="showOpening(${j})">${x}</button>`).join('')}</div><div class="block">${paragraphs(content[0])}</div><div class="tools">${content.slice(1).map(x=>linkTo(x)).join('')}</div>`;fit()
}
function showPart(i){
 return `<article class="paper">${subhead(cn[i]+'　'+en[i],parts[i],leads[i])}<div class="tools">${i<3?'<a href="#final:g'+i+'">分编自测</a>':''}<a href="#${group(i)[0].id}">读本编首讲</a><a href="#${i===3?'plan':'map:g'+i}">${i===3?'学习路线':'对应大纲'}</a><a href="#review:part${i}">本编练习</a></div><h2>分讲目录</h2>${group(i).map(l=>cat(l)).join('')}</article>`
}
function showMap(){
 return `<article class="paper">${subhead('Syllabus','大纲对照','保留原大纲的 22 组条目，按原顺序列出。讲次按学习所需的先后关系编排，综合研习为补充内容。')}<div class="tools">${parts.slice(0,3).map((p,i)=>`<a href="#map:g${i}">${p}</a>`).join('')}<a href="#map:refs">参考书目</a></div>
 ${topics.map((arr,p)=>`<section id="g${p}"><h2>${roman[p]}　${parts[p]}</h2>${arr.map((s,i)=>{let related=group(p).filter(l=>l.topic===i+1);if(p===2&&i===0)related.push(byId.D06);return `<div class="unit anchor" id="m${p}-${i+1}"><p><span class="idx">${roman[p]}.${i+1}</span>${M(s)}</p><div class="tools">${related.map(l=>linkTo(l.id)).join('')}</div></div>`}).join('')}</section>`).join('')}
 <section id="refs"><h2>参考书目与记号</h2><div class="prose"><p>下列书目来自所附大纲。各条后的阅读建议为本讲义补充。讲义中的例题、练习与自测用于配套训练，未标作历届真题。</p>
 ${refs.map((arr,i)=>`<h3>${parts[i]}</h3>${arr.map(r=>`<div class="ref"><p>${r[0]} · <i>${r[1]}</i></p><p>${r[2]}</p></div>`).join('')}`).join('')}
 <h3>使用约定</h3>${paragraphs('各讲以内文的假设为准。未特别说明时，$B_r(x)$ 是欧氏开球，$\\mathbf1_E$ 是示性函数，$\\delta_a$ 是点质量。复内积第一变量线性。圆周积分常按 $dt/(2\\pi)$ 归一。实线与欧氏空间用 $\\widehat f(\\xi)=\\int f(x)e^{-ix\\cdot\\xi}\\,dx$，逆变换系数为 $(2\\pi)^{-d}$。势方程注意区分 $-\\Delta$ 和 $\\Delta$，外法向导数记作 $\\partial_\\nu$。')}<p>证明中标为“引用”的定理可先当作已知结果使用。遇到证明路线，先复述各步的输入和结论，再查相应的参考书补足所需背景。</p></div></section></article>`
}
function showPlan(){
 return `<article class="paper">${subhead('Study guide','十二周学习路线','以已学过数学分析和高等代数为起点。每周安排 3 至 6 讲，按掌握情况调整。遇到变量代换、重积分或线性代数不熟时，先补相应的本科内容。')}
 <div class="prose"><div class="noteBox">每讲建议分两次学。首次用 45 至 60 分钟读定义、重做例题，再合上证明写出关键步骤。次日留 30 至 45 分钟做两道练习，做错的题点“待重做”。能说清定理条件、给出反例并独立作答后，再标记本讲已掌握。</div></div><div class="tools" style="margin:18px 0"><a href="#test">先做 9 道入门自测</a><a href="#final">分编闭卷自测</a><a href="#map:refs">记号与书目</a><a href="#review">查看待重做的题</a></div>
 ${weeks.map(([name,links,h],i)=>{let group=links.split(' ');return `<section class="unit"><div class="row"><h3><span class="accent">第 ${i+1} 周</span>　${name}</h3><span class="stat">${group.filter(x=>db.done[x]).length}/${group.length}</span></div><p>${h}</p><div class="tools">${group.map(x=>linkTo(x)).join('')}</div></section>`}).join('')}
 <div class="end tools"><a class="outline" href="#final">分编闭卷自测</a><a class="primary" href="#${ids.find(x=>!db.done[x])||'review'}">${ids.every(x=>db.done[x])?'回顾全书':'读下一讲未掌握的内容'}</a></div></article>`
}


function exHtml(l,i,only=false){
 let b=l.blocks,i0=b.findIndex(r=>r[0]==='练习')+3*(i-1),tid=l.id+'-'+i;
 return `<section class="exercise" id="ex${tid}"><div class="block">${paragraphs(b[i0][1],`<span class="label">${only?linkTo(l.id,l.id):'练习'}<i>${only?'· ':''}${i}</i></span>`)}</div>
 ${[1,2].map(k=>`<details class="foldAnswer" id="b-${l.id}-${k+i0}"><summary>${k===1?'提示':'完整题解'}</summary><div>${paragraphs(b[k+i0][1])}</div></details>`).join('')}<div class="actions" id="status${tid}">${exButtons(tid)}</div></section>`
}
function exButtons(tid){
 return [['redo','待重做'],['ok','已独立完成']].map(([k,v])=>`<button aria-pressed="${db.tasks[tid]===k}" class="pill ${db.tasks[tid]===k?'act':''}" onclick="assess('${tid}','${k}')">${db.tasks[tid]===k?'✓ ':''}${v}</button>`).join('')
}
function assess(tid,k){if(db.tasks[tid]===k)delete db.tasks[tid];else db.tasks[tid]=k;save();q('#status'+tid).innerHTML=exButtons(tid);if(current==='review'){q('#recap').innerHTML=recap();if((!anchor||anchor==='redo')&&db.tasks[tid]!=='redo'){toast('已移出待重做，重新进入复习册时更新列表')}}}
function starTitle(l){return markSvg+(db.marks[l.id]?'已收藏':'收藏')}
function bookmark(){
 let l=byId[current],t=q('#star');if(db.marks[l.id])delete db.marks[l.id];else db.marks[l.id]=true;
 t.classList.toggle('act',!!db.marks[l.id]);t.setAttribute('aria-pressed',!!db.marks[l.id]);t.innerHTML=starTitle(l);save()
}
function markDone(){
 if(db.done[current])delete db.done[current];else db.done[current]=true;
 q('#done').textContent=db.done[current]?'✓ 已掌握本讲':'标记本讲已掌握';q('#done').setAttribute('aria-pressed',!!db.done[current]);renderSide();save()
}
function goNext(n){let k=ids.indexOf(current)+n;if(k>=0&&k<ids.length)location.hash=ids[k]}
function showLesson(l){
 const n=ids.indexOf(l.id),prev=lessons[n-1],next=lessons[n+1],p=l.p;
 let body='',counts={},hasPlot=false;
 l.blocks.forEach(([k,s],j)=>{
  if(['练习','题解','提示'].includes(k))return;
  let at='b-'+l.id+'-'+j;
  if(k==='节'){body+=`<h2 id="${at}">${M(s)}</h2>`;return}
  if(k==='例题'&&place[l.id]&&!hasPlot){body+=plot(place[l.id]);hasPlot=true}
  if(k==='解答'||k==='证明'){body+=`<details class="foldAnswer ${k==='证明'?'proofDetails':''}" ${k==='证明'&&!db.collapse?'open':''} id="${at}"><summary>${k==='解答'?'例题解答':'证明'}</summary><div>${paragraphs(s)}</div></details>`;return}
  counts[k]=(counts[k]||0)+1;
  let cls=['定理','命题','引理'].includes(k)?'law':k==='辨析'?'warn':k==='证明'?'proof':k==='例题'?'example':'';
  let label=['导入','段'].includes(k)?'':`<span class="label">${k}${['定理','命题','引理','定义'].includes(k)&&l.blocks.filter(x=>x[0]===k).length>1?'<i>'+counts[k]+'</i>':''}</span>`;
  body+=`<div class="block ${cls}" id="${at}">${paragraphs(s,label)}</div>`
 });
 let related=p===3?synth[l.topic-1]:synth.map((a,i)=>a.includes(l.id)?'S0'+(i+1):null).filter(Boolean);
 return `<article class="paper"><div class="head"><div class="row"><div class="kicker"><a href="#part${p}">${parts[p]}</a><span class="accent">/</span>第 ${+l.id.slice(1)} 讲</div><button class="iconLabel ${db.marks[l.id]?'act':''}" id="star" aria-pressed="${!!db.marks[l.id]}" onclick="bookmark()">${starTitle(l)}</button></div><h1>${M(l.title)}</h1><p class="question">${M(l.ask)}</p>
 <div class="tools">${p<3?`<a href="#map:m${p}-${l.topic}">大纲 ${roman[p]}.${l.topic}</a>`:''}<a href="#${l.id}:b-${l.id}-${l.blocks.findIndex(x=>x[0]==='例题')}">例题</a><a href="#${l.id}:practice">随堂练习</a><a href="#${l.id}:notes">笔记</a></div></div>
 ${p===3?`<div class="tools" style="margin-bottom:23px">先修讲次　${related.map(x=>linkTo(x,x)).join('')}</div>`:''}
 ${showPriors(l)}<div class="prose">${body}<section class="exercises" id="practice"><h2>随堂练习</h2>${exHtml(l,1)}${exHtml(l,2)}</section></div>
 <section id="notes"><h2>本讲笔记</h2><textarea aria-label="本讲笔记" class="noteArea" maxlength="30000" placeholder="记下最容易漏掉的条件，或试着用自己的话复述证明。">${esc(db.notes[l.id]||'')}</textarea><p class="smallLine" id="saveNote">${persistNote()}</p></section>
 ${p!==3&&related.length?`<div class="tools" style="margin-top:22px">综合应用　${related.map(x=>linkTo(x)).join('')}</div>`:''}
 <div class="end"><div class="actions">${prev?linkTo(prev.id,'上一讲'):'<a href="#home">回到首页</a>'}<button class="outline" id="done" aria-pressed="${!!db.done[l.id]}" onclick="markDone()">${db.done[l.id]?'✓ 已掌握本讲':'标记本讲已掌握'}</button><a class="primary" href="#${next?.id||'review'}">${next?'下一讲':'打开复习册'}</a></div>${next?`<div class="nextTitle"><span>下一讲</span>${linkTo(next.id)}</div>`:''}</div></article>`
}
function persistNote(){return persistent?'进度与笔记保存在当前浏览器，可在复习册中导出。':'当前环境限制了本地存储，离开前请在复习册导出记录。'}
function testScore(){
 let n=Object.keys(db.test).length,m=entry.filter((x,i)=>db.test[i]===x[2]).length;
 return `已答 ${n} / 9　答对 ${m} 题${n===9?'　'+(m===9?'可从任一编开始。':'请重读错题下方的关联讲次。'):''}`
}
function question(i){
 let [stem,choices,good,reason,id]=entry[i],a=db.test[i],given=a!==undefined;
 return `<p><span class="idx">${pad(i+1)}</span>${M(stem)}</p><div class="choices">${choices.map((c,j)=>`<button class="pill ${given&&j===good?'correct':''}" aria-pressed="${a===j}" onclick="answer(${i},${j})">${M(c)}</button>`).join('')}</div>
 ${given?`<div class="feedback"><p>${a===good?'正确。':'再想一步。'}${M(reason)}</p>${linkTo(id)}</div>`:''}`
}
function answer(i,j){db.test[i]=j;save();q('#item'+i).innerHTML=question(i);qa('.score').forEach(el=>el.textContent=testScore());fit()}
function showTest(){
 return `<article class="paper">${subhead('Self-assessment','入门自测','每编 3 题。先独立判断，再选择答案，查看推导和对应讲次。可以改选，也可以清空本页答案。')}<div class="row"><p class="score">${testScore()}</p><button class="pill" onclick="db.test={};save();route()">重新自测</button></div>${entry.map((_,i)=>(i%3===0?`<h2>${parts[i/3]}</h2>`:'')+`<section class="unit" id="item${i}">${question(i)}</section>`).join('')}<div class="end"><p class="score">${testScore()}</p><br><a href="#plan" class="primary">查看学习路线</a></div></article>`
}
function recap(){let a=Object.values(db.tasks);return `已掌握 ${Object.keys(db.done).length} / 58 讲　独立完成 ${a.filter(t=>t==='ok').length} 题　待重做 ${a.filter(t=>t==='redo').length} 题`}
let batch=0;
function review(){
 let a=anchor||'redo',tabs=[['redo','待重做'],['marks','收藏'],['notes','笔记'],['part0','实分析'],['part1','复分析'],['part2','微分方程'],['part3','综合研习']],out='';
 if(a==='marks'||a==='notes'){
  let ls=lessons.filter(l=>db[a][l.id]);
  out=ls.map(l=>a==='marks'?cat(l):`<div class="unit"><h3>${linkTo(l.id,'','notes')}</h3><p class="noteText">${esc(db.notes[l.id])}</p></div>`).join('');
  if(!ls.length)out=`<p class="lead">${a==='marks'?'在讲次标题旁点“收藏”，方便下次直接找到。':'在每讲末尾写下笔记，即可在这里汇总查看。'}</p>`
 }else{
  let arr=lessons.flatMap(l=>[1,2].map(i=>[l,i])).filter(([l,i])=>a==='redo'?db.tasks[l.id+'-'+i]==='redo':a==='part'+l.p);
  batch=Math.max(0,Math.min(Math.ceil(arr.length/6)-1,batch));
  const pages=arr.length>6?`<div class="row"><button class="pill" onclick="pageBatch(-1)" ${batch?'':'disabled'}>上一组</button><span>第 ${batch+1} / ${Math.ceil(arr.length/6)} 组</span><button class="pill" onclick="pageBatch(1)" ${(batch+1)*6>=arr.length?'disabled':''}>下一组</button></div>`:'';
  out=arr.length?`${pages}<div class="prose">${arr.slice(batch*6,batch*6+6).map(([l,i])=>exHtml(l,i,true)).join('')}</div>${pages}`:`<p class="lead">目前没有待重做的题。在每道练习下方点“待重做”，或直接从上面选择一编开始练习。</p><a class="outline" href="#R01:practice">试做第一讲练习</a>`
 }
 return `<article class="paper">${subhead('Review','复习册')}<div class="tools"><a href="#final">分编闭卷自测 · 6 题</a></div><div class="summaryLine" id="recap">${recap()}</div><div class="tools" style="margin:12px 0 28px">${tabs.map(([k,v])=>`<a class="${a===k?'selected':''}" href="#review:${k}">${v}</a>`).join('')}</div>${out}<div class="end"><p>${persistNote()}</p><p class="smallLine">不同设备及离线文件之间不会自动同步。导入会用所选备份替换本浏览器内本书的进度、笔记和设置。</p><div class="tools" style="margin-top:15px"><button class="outline" onclick="backup()">导出记录</button><button class="outline" onclick="q('#importFile').click()">导入记录</button><input type="file" hidden id="importFile" accept=".json,application/json" onchange="loadRecord(this)"></div></div></article>`
}
function pageBatch(d){batch+=d;main.innerHTML=review();window.scrollTo(0,0);fit()}
function backup(){
 const href=URL.createObjectURL(new Blob([JSON.stringify({key,db},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=href;a.download='分析与微分方程_学习记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),5000)
}
async function loadRecord(input){
 const f=input.files[0];if(!f)return;
 try{if(f.size>15000000)throw Error();let o=JSON.parse(await f.text());if(o?.key!==key||!o.db?.done||!o.db?.notes)throw Error();
 if(!confirm('用这份记录覆盖当前进度、笔记和设置？')){input.value='';return}
 restore(o.db);save();appearance();route();toast('已导入学习记录')}catch{input.value='';toast('无法导入，请选用这本讲义导出的 JSON 记录。')}
}


function dialog(title,html){
 q('#toolTitle').textContent=title;q('#toolbody').innerHTML=html;panel.setAttribute('aria-labelledby','toolTitle');if(!panel.open)panel.showModal()
}
function norm(s){return s.normalize('NFKD').replace(/[\u0300-\u036f\s$\\^_{}–—\-]/g,'').toLowerCase()}
const aliases=[['柯西','cauchy'],['黎曼','riemann'],['狄利克雷','dirichlet'],['傅里叶','fourier'],['勒贝格','lebesgue'],['黎斯','riesz'],['里斯','riesz'],['格林','green'],['索伯列夫','sobolev'],['施瓦茨','schwarz'],['皮卡','picard'],['希尔伯特','hilbert'],['巴拿赫','banach'],['泊松','poisson'],['伽马','gamma'],['ζ','zeta'],['斯图姆','sturm'],['汉密尔顿','hamilton'],['哈密顿','hamilton'],['博雷尔','borel'],['纽曼','neumann'],['詹森','jensen'],['法图','fatou'],['支配收敛','控制收敛'],['极大值','最大值'],['贝尔','baire'],['伯格斯','burgers']];
function searchBook(){
 dialog('搜索全书',`<input autocomplete="off" type="search" id="find" aria-label="搜索讲义" placeholder="输入定理、讲次或关键词"><div id="result"></div>`);
 let input=q('#find');input.focus();input.oninput=()=>{results(input.value);fit()};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)q('#result a')?.click()};results('')
}
function results(raw){
 let s=norm(raw);for(const [a,b] of aliases)s=s.replaceAll(a,b);
 let found=[];
 if(s){
  for(let l of lessons){
   let a=[l.id+' '+l.title,l.ask,...l.blocks.map(([k,t])=>t),...priors.filter(b=>b[0].split(' ').includes(l.id)).map(b=>b[1]+b[2])];
   let j=a.findIndex(t=>norm(t).includes(s));
   if(j<0)continue;let at='',desc=l.ask;
   if(j>=l.blocks.length+2){at='prior-'+l.id+'-'+(j-l.blocks.length-2);desc='先修工具 · '+l.ask}else if(j>1){let k=l.blocks[j-2][0];desc='命中'+(k==='段'?'正文':k)+' · '+l.ask;at='b-'+l.id+'-'+(j-2);if(['练习','题解','提示'].includes(k))at='ex'+l.id+'-'+(1+Math.floor((j-2-l.blocks.findIndex(x=>x[0]==='练习'))/3))}
   found.push([j>1?2:j,cat(l,desc,at)])
  }
  for(let [j,z] of finals.entries()){if(norm(z.slice(1).join('')).includes(s)){found.push([3,'<a class="catalog" href="#final:exam'+j+'"><span class="code">'+z[0]+(j%2+1)+'</span><span class="title">闭卷自测 · '+M(z[1])+'</span></a>'])}}
  q('#result').innerHTML=`<div class="summaryLine">${found.length?'共 '+found.length+' 处匹配':'没有匹配的内容，试试更短的关键词。'}</div>`+found.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('')
 }else{
  q('#result').innerHTML=`<div class="summaryLine">常查主题</div><div class="tools">${['换序','Riesz','紧算子','留数','Picard','特征线','能量法','Sobolev'].map(s=>`<button class="pill" onclick="q('#find').value='${s}';results('${s}')">${s}</button>`).join('')}</div>`
 }
}
let styleVersion=0;
function changeStyle(update){
 // Keep the first visible paragraph in view even if downloaded fonts change the line breaks.
 const serial=++styleVersion, edge=q('#bar').getBoundingClientRect().bottom;
 const a=qa('.paper p,.paper h2,.paper h1,.paper summary,.paper .catalog,.paper .plot',main).find(x=>x.getBoundingClientRect().bottom>edge);
 const top=a?.getBoundingClientRect().top;
 Object.assign(db,update);appearance();save();fit();
 requestAnimationFrame(()=>{
  if(serial!==styleVersion)return;
  document.fonts.ready.then(()=>{
   if(serial!==styleVersion)return;
   fit();
   requestAnimationFrame(()=>{
    if(serial===styleVersion&&a?.isConnected)window.scrollBy(0,a.getBoundingClientRect().top-top)
   })
  })
 })
}
function settings(){
 const choices=(k,title)=>`<fieldset class="faceSet"><legend>${title}</legend><div class="faceOptions">${Object.entries(typefaces[k]).map(([v,label])=>`<button class="pill ${db[k]===v?'act':''}" data-${k}="${v}" aria-pressed="${db[k]===v}">${label}</button>`).join('')}</div></fieldset>`;
 dialog('阅读设置',`${choices('font','正文字体')}${choices('math','数学字体')}
 <div class="prose stylePreview">${M("设 $f(x)=\\sin x$，由求导公式得$$f'(x)=\\cos x,\\qquad f''(x)=-\\sin x.$$")}</div>
 ${[['字号','size',16,26,1],['行距','line',1.55,2.3,.01],['公式大小','scale',.95,1.28,.01],['正文宽度','width',650,990,10]].map(([s,k,a,b,d])=>`<div class="row"><label for="opt${k}">${s}</label><input type="range" data-setting="${k}" id="opt${k}" min="${a}" max="${b}" step="${d}" value="${db[k]}"><output for="opt${k}">${db[k]}</output></div>`).join('')}
 <div class="row"><label><input type="checkbox" id="foldProof" ${db.collapse?'checked':''}> 初读时折叠证明</label></div>
 <div class="row"><button class="outline" id="restoreStyle">恢复默认</button><button class="primary" onclick="panel.close()">完成</button></div>`);
 qa('[data-setting]',panel).forEach(el=>{paint(el);el.oninput=()=>{paint(el);el.nextElementSibling.value=el.value;changeStyle({[el.dataset.setting]:+el.value})}});
 for(const k of ['font','math']){
  const buttons=qa('button[data-'+k+']',panel);
  for(const el of buttons)el.onclick=()=>{
   for(const x of buttons){x.classList.toggle('act',x===el);x.setAttribute('aria-pressed',x===el)}
   changeStyle({[k]:el.dataset[k]})
  }
 }
 q('#foldProof').onchange=e=>{db.collapse=e.target.checked;save();qa('.proofDetails').forEach(el=>el.open=!db.collapse)};
 q('#restoreStyle').onclick=()=>{
  changeStyle(defaultStyle);qa('.proofDetails').forEach(el=>el.open=true);
  settings();panel.scrollTop=0
 };
 fit()
}
function fit(){
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
  const roots=panel.open?[main,panel]:[main];
  const math=roots.flatMap(root=>qa('.math',root));
  for(const el of math)if(el.classList.contains('huge')){
   el.classList.remove('huge');el.removeAttribute('data-reader-horizontal');el.removeAttribute('tabindex');el.removeAttribute('title')
  }
  const widths=new Map();
  const big=math.filter(el=>{
   let p=el.parentElement;
   while(p&&p.clientWidth===0&&getComputedStyle(p).display==='inline')p=p.parentElement;
   if(!p?.clientWidth)return false;
   if(!widths.has(p)){
    const s=getComputedStyle(p);
    widths.set(p,p.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-5)
   }
   return qa('.katex-html>.base,.katex-html>.katex-base',el).some(b=>b.getBoundingClientRect().width>widths.get(p))
  });
  for(const el of big){el.classList.add('huge');el.setAttribute('data-reader-horizontal','')}
  for(const root of roots)for(const el of qa('.eq,.math.huge',root)){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+1){el.tabIndex=0;el.title='可横向滑动查看完整公式'}
   else{el.removeAttribute('tabindex');el.removeAttribute('title')}
  }
 })
}
function remember(){
 if(byId[current]){db.positions[current]=Math.round(window.scrollY);save()}
}
function route(){
 let [raw='',a='']=location.hash.slice(1).split(':');if(!/^[a-zA-Z0-9-]+$/.test(a))a='';
 const next=ids.includes(raw)||['final','plan','home','test','map','review','part0','part1','part2','part3'].includes(raw)?raw:'home';
 if(panel.open)panel.close();closeSide();
 const prev=current;current=next;anchor=a;batch=0;let l=byId[next];
 if(l&&a&&prev===next&&a!=='resume'){jump();fit();return}
 renderSide(true);qa('#bar nav a').forEach(x=>x.classList.toggle('on',x.dataset.nav===current));
 if(l){db.last=l.id;save();main.innerHTML=showLesson(l)}
 else if(current.startsWith('part'))main.innerHTML=showPart(+current.slice(4));
 else main.innerHTML=({home,final:showFinals,plan:showPlan,test:showTest,map:showMap,review})[current]();
 document.title=(l?l.id+' · '+l.title.replaceAll('$','')+' | ':'')+'分析与微分方程 · 丘赛自学讲义';
 if(current==='home')showOpening(homeTab);
 qa('input[data-model]',main).forEach(r=>{r.oninput=()=>redraw(r);redraw(r)});
 let ta=q('.noteArea');if(ta)ta.oninput=()=>{if(ta.value.trim())db.notes[current]=ta.value;else delete db.notes[current];save();q('#saveNote').textContent=persistNote()};
 main.focus({preventScroll:true});fit();jump()
}
function jump(){
 const el=anchor&&document.getElementById(anchor);
 if(anchor==='resume'){let y=db.positions[current]||0;window.scrollTo(0,y);return}
 if(el&&main.contains(el)){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({block:'start'});return}
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 let link=e.target.closest('a[href^="#"]');if(!link||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 remember();closeSide();if(panel.open)panel.close();if(link.hash===location.hash){e.preventDefault();route()}
});
q('#type').onclick=settings;
document.addEventListener('keydown',e=>{
 if(panel.open||q('#reader-paused')?.open||e.isComposing)return;
 if(e.key==='Escape'){closeSide();return}
 if(e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();searchBook()}
});
document.fonts?.addEventListener?.('loadingdone',fit);
let st=0;window.addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(remember,250)},{passive:true});
window.addEventListener('resize',fit);window.addEventListener('pagehide',remember);window.addEventListener('reader:pause',remember);window.addEventListener('hashchange',route);
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open&&main.contains(e.target))fit()},true);
let toShut=[];window.addEventListener('beforeprint',()=>{toShut=qa('details:not([open])',main);toShut.forEach(x=>x.open=true)});window.addEventListener('afterprint',()=>toShut.forEach(x=>x.open=false));


function showPriors(l){
 let boxes=priors.filter(a=>a[0].split(' ').includes(l.id));
 if(!boxes.length)return '';
 return `<div class="preIcons">${boxes.map((a,i)=>`<details id="prior-${l.id}-${i}" class="toggle"><summary>先修工具　${M(a[1])}</summary><div class="prose">${paragraphs(a[2])}</div></details>`).join('')}</div>`
}
function showFinals(){
 return `<article class="paper">${subhead('Written assessment','分编闭卷自测','每编两道原创综合题，共 20 分，建议每编独立用时 60 分钟。先在纸上写完两题，再打开解答对照评分。若用了提示，请隔天不看提示重做。')}<div class="tools">${parts.slice(0,3).map((p,i)=>`<a href="#final:g${i}">${p}</a>`).join('')}</div>
 ${parts.slice(0,3).map((p,i)=>`<section id="g${i}"><h2>${roman[i]}　${p}</h2>${finals.filter(a=>a[0]===codes[i]).map(([code,t,pre,s,h,sol,score],j)=>`<section class="unit" id="exam${2*i+j}"><h3><span class="accent">${j+1}.</span>　${t}</h3><div class="finalBody prose">${paragraphs(s)}
 <details class="toggle"><summary>提示</summary><div>${paragraphs(h)}</div></details>
 <details class="foldAnswer"><summary>参考解答与评分</summary><div>${paragraphs(sol)}<div class="block warn">${paragraphs(score,'<span class="label">评分</span>')}</div><div class="tools">回到讲次　${pre.split(' ').map(k=>linkTo(k,k)).join('')}</div></div></details></div></section>`).join('')}</section>`).join('')}
 <div class="end"><a class="primary" href="#review">回到复习册</a></div></article>`
}

history.scrollRestoration='manual';appearance();route();document.fonts.ready.then(()=>{fit();if(anchor&&window.scrollY<5)jump()});