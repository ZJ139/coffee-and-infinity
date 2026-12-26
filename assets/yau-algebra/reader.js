const $=q=>document.querySelector(q),$$=(q,el=document)=>Array.from(el.querySelectorAll(q)),main=$('#main'),D=JSON.parse($('#data').textContent),{less,exam,pre,topics}=D;
const SKEY='coffee.yau.algebra.nt.v1',state0=()=>({done:{},mark:{},quiz:{},notes:{},saved:{},last:'',size:19,face:'fz',math:'lm',mathVersion:2,reveal:'no',fold:false}),small=matchMedia('(max-width:900px)');
let st=state0(),localOK=true,route='home',timer=0,frame=0,opened=false;
try{
 const previous=JSON.parse(localStorage.getItem(SKEY))||{};
 // Earlier editions saved cm even if the reader never changed any settings.
 if(previous.math==='cm'&&!previous.mathVersion)delete previous.math;
 Object.assign(st,previous);
 if(!['lm','bea','amm','cm'].includes(st.math))st.math='lm';
 localStorage.setItem(SKEY,JSON.stringify(st));
}catch{localOK=false}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(st))}catch{localOK=false}}
function say(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2300)}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),num=n=>('0'+n).slice(-2),letters='ABCDEF',roman=['I','II','III','IV'],docset={},dbkeys=[];
less.forEach((m,i)=>{m.id='l'+(i+1);m.no=num(i+1);m.label='第 '+m.no+' 讲';m.n=i+1});
pre.forEach((m,i)=>{m.id='p'+letters[i];m.no=letters[i];m.label='预备 '+m.no});
exam.forEach((m,i)=>{m.id='e'+(i+1);m.no=roman[i];m.label='卷 '+m.no});
for(let m of [...less,...pre,...exam]){docset[m.id]=m;dbkeys.push(m.id);m.questions.forEach((q,i)=>q.id=m.id+'q'+(i+1))}
const allq=Object.values(docset).flatMap(m=>m.questions),pages={home:'全书',index:'大纲索引',exams:'综合训练',review:'复习夹',prep:'预备知识',refs:'参考书目'};
const mathCache=new Map();
function tex(s,d=false){
 let key=(d?'D':'I')+s;
 if(mathCache.has(key))return mathCache.get(key);
 let out=katex.renderToString(s,{throwOnError:false,displayMode:d,trust:false,strict:'ignore',output:'htmlAndMathml'});
  // Keep the KaTeX advance and italic correction for a primed nucleus.
  if(out.includes('′')){
   out=out.replace(/(<span class="mord mathnormal[^"]*")[^>]*>[^<>]+<\/span>(?=<span class="msupsub">(?:(?!msupsub).){0,580}?′)/g,m=>m.replace('mathnormal','mathnormal ci-nucleus')).replace(/(<span class="[^"]*)(">)(′+)(<\/span>)/g,'$1 ci-prime$2$3$4')
  }
 if(!d)out='<span class="inmath">'+out+'</span>';
 if(mathCache.size>1150)mathCache.clear();
 mathCache.set(key,out);return out
}
function fmt(s){
 let ans='',pos=0;
 for(let a of s.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)){ans+=esc(s.slice(pos,a.index))+tex(a[1]||a[2],!!a[1]);pos=a.index+a[0].length}
 return ans+esc(s.slice(pos))
}
const link=(id,v,cls='')=>`<a class="${cls}" href="#${id}">${v}</a>`,doneN=()=>less.filter(m=>st.done[m.id]).length;
function row(m){return link(m.id,`<span class="num">${m.no}</span><span>${fmt(m.title)}</span><span class="rg">${st.done[m.id]?'✓':'→'}</span>`,'onerow')}
function rowList(ms){return ms.map(row).join('')}
function sectionNumber(m){return m.n?'§'+(m.chapter+1)+'.'+(m.n-topics[m.chapter].a+1):m.no}
function tlink(m){return `<a class="tlink" id="toc-${m.id}" href="#${m.id}"><span class="num">${sectionNumber(m)}</span><span class="ttext">${fmt(m.title)}</span><span class="tick"></span></a>`}
function initToc(){
 let g=(no,name,docs,i)=>`<details data-gr="${i}"><summary><span class="num">${no}</span><span>${name}</span></summary>${docs.map(tlink).join('')}</details>`;
 $('#toc').innerHTML=g('·','预备知识',pre,'p')+topics.map((t,i)=>g(num(i+1),t.title,less.slice(t.a-1,t.b),i)).join('')+g('·','综合训练',exam,'e')+'<div class="tfooter">'+(location.protocol==='https:'?'<a href="./">课程目录</a><a href="reader.html" download="丘赛代数与数论_自学讲义.html">下载网页版</a>':'')+link('index','大纲索引')+link('refs','参考书目')+link('review','复习夹')+'</div>';
 $('#toc details[data-gr="0"]').open=true;
 $('#toc').addEventListener('toggle',()=>{$('#alltoc').textContent=$$('#toc details:not([open])').length?'展开全部':'收起全部'},true);
 $('#alltoc').onclick=()=>{let show=!!$$('#toc details:not([open])').length;$$('#toc details').forEach(c=>c.open=show)}
}
function updateProgress(){
 let n=doneN();$('#pct').style.width=(100*n/less.length)+'%';$('#total').textContent='已掌握 '+n+' / 53 讲　·　练习完成 '+allq.filter(q=>st.mark[q.id]=='ok').length+' / '+allq.length;
 for(let m of Object.values(docset))$('#toc-'+m.id+' .tick').textContent=st.done[m.id]?'✓':''
}
function updateToc(){
 updateProgress();
 $$('.nav a').forEach(e=>e.classList.toggle('active',e.hash==='#'+(route[0]==='e'?'exams':route==='index'||route==='review'?route:'home')));
 $$('.tlink.current').forEach(t=>{t.classList.remove('current');t.removeAttribute('aria-current')});
 let m=docset[route];if(!m)return;
 let el=$('#toc-'+m.id);el.classList.add('current');el.setAttribute('aria-current','page');el.parentElement.open=true;
 focusToc()
}
function focusToc(){
 let el=$('.tlink.current');if(!el)return;
 let r=el.getBoundingClientRect(),a=$('#side'),v=a.getBoundingClientRect();
 if(r.top<v.top+40||r.bottom>v.bottom-50)a.scrollTop+=r.top-(v.top+v.height*.42)
}
function drawer(on){document.body.classList.toggle('drawer',on);$('#menub').setAttribute('aria-expanded',small.matches?on:!st.fold);if(on)focusToc()}
$('#menub').onclick=()=>{if(small.matches)drawer(!document.body.classList.contains('drawer'));else{st.fold=!st.fold;persist();applyPrefs();focusToc()}};
$('#backdrop').onclick=$('#sclose').onclick=()=>drawer(false);
small.addEventListener('change',()=>{drawer(false);applyPrefs()});
function showPrefs(open){$('#prefs').hidden=!open;$('#setting').setAttribute('aria-expanded',open)}
$('#setting').onclick=()=>{drawer(false);showPrefs($('#prefs').hidden)};
function applyPrefs(){
 document.documentElement.style.setProperty('--sz',st.size+'px');
 document.documentElement.dataset.face=st.face;
 document.documentElement.dataset.mathFace=st.math;
 $('#mathface').value=st.math;
 document.body.classList.toggle('fold',st.fold);
 $('#sizeNum').value=st.size+' px';$('#size').value=st.size;$('#face').value=st.face;$('#reveal').value=st.reveal;
 $('#menub').setAttribute('aria-expanded',small.matches?false:!st.fold);scheduleFit()
}
$('#size').oninput=e=>{st.size=Number(e.target.value);applyPrefs();persist()};
$('#mathface').onchange=e=>{st.math=e.target.value;applyPrefs();persist()};
$('#face').onchange=e=>{st.face=e.target.value;applyPrefs();persist()};
$('#reveal').onchange=e=>{st.reveal=e.target.value;persist();$$('.answer').forEach(e=>{e.hidden=st.reveal!=='yes';let b=$('[aria-controls="'+e.id+'"]');if(b){b.setAttribute('aria-expanded',!e.hidden);b.textContent=e.hidden?'看解答':'收起解答'}});scheduleFit()};
function home(){
 let resume=docset[st.last],go=resume||less[0];
 return `<div class="hero"><div><div class="eyebrow">丘赛自学讲义　/　数学</div>
 <h1>代数与数论</h1><div class="latin">ALGEBRA AND NUMBER THEORY</div>
 <p>怎样从正方形的对称走到多项式的根？一个整数分解成素数后，到了更大的数域里又会发生什么？沿着这两个问题，读完 13 章、53 讲。</p>
 <div class="actions">${link(go.id,(resume?'继续 · '+go.label:'开始第 01 讲')+'　→','action')}${link('prep','预备知识','outline')}</div></div>
 <figure id="gauss"></figure></div>
 <div class="bar"><h2>全书目次</h2>${link('index','按英文大纲查找 →','minor')}</div>
 <div class="guide">点章名展开各讲和章末复盘。若已有高等代数基础，可先读第 01–15 讲和第 32–38 讲，再选一条进阶路线。</div>
 ${topics.map((t,i)=>`${({0:'第一篇　代数基础',4:'第二篇　进阶代数',8:'第三篇　初等与解析数论',11:'第四篇　代数数论'})[i]?'<div class="groupname">'+({0:'第一篇　代数基础',4:'第二篇　进阶代数',8:'第三篇　初等与解析数论',11:'第四篇　代数数论'})[i]+'</div>':''}<details class="maprow"><summary><span class="num">${num(i+1)}</span><span class="rtitle">${t.title}</span><span class="rg">第 ${num(t.a)}–${num(t.b)} 讲</span><span class="desc">${t.desc}</span></summary><div class="sublist">${rowList(less.slice(t.a-1,t.b))}${mastery(t)}</div></details>`).join('')}
 <h2>怎样用这本讲义</h2>
 <p>每次先试答讲首的问题。读完例题，把页面滚回题目处，合上解答重做一次。若只能复述结论，先把关键假设去掉一个，试着找反例。隔一天再做一遍被标为“待复习”的题，能独立写完证明，再标记掌握。</p>
 <div class="box"><div class="boxtitle">一周的学习节奏</div><p>前五天每天一讲，第六天回做错题，第七天尝试一道跨章题。第一次通读约需 11 周，证明较长的章节可拆成两天。练习和综合卷均为配套自拟题。</p></div>
 <h3>路线一　从模到表示与几何</h3><p>第 07、10 讲先练熟商模与张量积。第 16–19 讲学会沿图找原像，再读第 20–25 讲的局部化方法。表示论从第 26 讲另起一条线，Lie 群之前可补读预备 D。</p>
 <h3>路线二　从同余到数域</h3><p>第 33–35 讲解决模素数的问题。学完域论与 Galois 理论，再用第 22、25 讲过渡到第 43–53 讲。想先进入解析数论，可从第 32 讲转到预备 E 和第 39 讲。</p>
 <div class="subnav">${link('exams','四套综合训练 →')}${link('review','查看复习夹 →')}${link('refs','大纲参考书目 →')}</div>`
}
function syllabus(){
 return `<div class="eyebrow">SYLLABUS　/　考点对照</div><h1>大纲索引</h1><p>按所附《代数与数论大纲》的英文条目定位讲次。代数沿用原来的八个方向，数论条目按学习顺序分成五章。点击编号可读相应讲解。</p>
 <div class="minor">原文未指明 eta functions 的含义，第 41、42 讲分别讲两种常见函数。第 49 讲将第 39 讲的 Euler 乘积推广到数域。</div>
 ${topics.map((t,i)=>`<h2><span class="num">${num(i+1)}</span>${t.title}</h2><div class="minor">${t.en}</div><table><tbody>${t.items.map(([en,ns])=>`<tr><td style="width:68%">${esc(en)}</td><td>${ns.map(n=>link('l'+n,num(n))).join(' ')}</td></tr>`).join('')}</tbody></table>`).join('')}
 <h2>可直接操作的例子</h2>
 <div class="actions">${Object.entries(labs).map(([n,o])=>link('l'+n+'/lab',num(n)+'　'+o.title,'outline')).join('')}</div>
 <div class="subnav">${link('prep','预备知识')}${link('refs','参考书目')}${link('home','全书目次')}</div>`
}
function refs(){
 return `<div class="eyebrow">READING　/　延伸阅读</div><h1>参考书目</h1><p>以下六种书列于所附英文大纲。右栏是本书建议的查阅方向。需要补足某个长定理的完整证明时，可从这里继续阅读。</p>
 <table><thead><tr><th>作者与书名</th><th>适合查阅</th></tr></thead><tbody>
 ${[['Dummit & Foote','Abstract Algebra, 2nd ed.','群、模、域与 Galois 理论'],['J.-P. Serre','Linear Representations of Finite Groups','特征标、诱导与群代数'],['W. Fulton & J. Harris','Representation Theory: A First Course','有限群表示与 Lie 理论'],['S. Lang','Algebra','同调、交换代数与域论'],['Z. I. Borevich & I. R. Shafarevich','Number Theory','数域、格与局部方法'],['S. Lang','Algebraic Number Theory','理想类群、单位与分歧']].map(t=>`<tr><td>${esc(t[0])}<br><i>${esc(t[1])}</i></td><td>${t[2]}</td></tr>`).join('')}</tbody></table>
 <h2>证明的范围</h2><p>本讲义按考点组织，默认读者有本科数学分析和高等代数基础。部分深层结果作为已知定理调用，例如 Cartan 可解性判据、素数定理、Dedekind ${tex("\\zeta")} 函数的整体延拓和完备离散赋值域的延拓定理。阅读时应区分本讲证明的命题与调用的结论。</p>
 <div class="subnav">${link('home','全书目次')}${link('index','大纲索引')}${link('prep','预备知识')}</div>`
}
function prepare(){
 return `<div class="eyebrow">PRELIMINARIES　/　工具</div><h1>预备知识</h1><p>先试着解释每篇开头的问题。有把握的部分可以跳过，各讲开头也列出了相关的预备篇与先修讲次。</p>
 ${pre.map(m=>`<section class="maprow">${row(m)}<div class="guide">${fmt(m.intro)}</div></section>`).join('')}
 <div class="subnav">${link('l1','进入第 01 讲 →')}${link('home','全书目次')}</div>`
}
function exams(){
 const spans=['01–15','16–31','32–42，另用第 51 讲','43–53'];
 return `<div class="eyebrow">PROBLEM SETS　/　跨章训练</div><h1>综合训练</h1><p>四套自拟题，每卷 5 题。建议先用 120 分钟独立完成一卷，每题按 20 分自评。复盘时分别写出选方法的依据、证明里最容易断掉的一步和能迁移到别题的结论。</p>
 ${exam.map((m,i)=>`<div class="maprow">${row(m)}<div class="minor">涉及第 ${spans[i]} 讲　·　已解决 ${m.questions.filter(q=>st.mark[q.id]==='ok').length} / 5 题</div></div>`).join('')}
 <div class="subnav">${link('review','查看复习夹 →')}${link('home','全书目次')}</div>`
}
function lineHTML(line,no){
 if(line.startsWith('## '))return `<h2 class="${line.includes('例题 ·')?'example':''}" id="sec${no}"><span class="num">${num(no)}</span>${fmt(line.slice(3))}</h2>`;
 let special=line.match(/^【([^|]*)\|(.+?)】(.*)$/);
 if(special){let [_,t,a,b]=special;return `<div class="${t==='提醒'?'call':'box'}"><div class="boxtitle"><span class="label">${esc(t)}</span>${fmt(a)}</div><p>${fmt(b)}</p></div>`}
 if(line.startsWith('$$'))return fmt(line);
 return `<p>${fmt(line)}</p>`
}
function actBtn(a,key,t,css=''){return `<button class="${css}" data-act="${a}" data-key="${key}">${t}</button>`}
function toggleBtn(id,hid,name){return `<button data-act="reveal" data-key="${id}" data-title="${name}" aria-controls="${id}" aria-expanded="${!hid}">${hid?'看':'收起'}${name}</button>`}
function markButtons(q){let v=st.mark[q.id];return actBtn('redo',q.id,'待复习',v==='redo'?'on':'')+actBtn('ok',q.id,'已解决',v==='ok'?'on':'')}
function question(m,q,i){
 let show=st.reveal==='yes',type=m.id.startsWith('e')?'综合题　·　20 分':['基础','进阶','拓展'][i];
 return `<section class="question" id="${q.id}"><div class="qtitle"><span class="num">${m.no}.${i+1}</span>${type}</div><p>${fmt(q.q)}</p>
 <div class="tipbar">${toggleBtn(q.id+'h',true,'提示')}${toggleBtn(q.id+'a',!show,'解答')}<div class="marks">${markButtons(q)}</div></div>
 <div id="${q.id}h" hidden class="solution"><span class="accent">提示</span><p>${fmt(q.hint)}</p></div>
 <div id="${q.id}a" ${show?'':'hidden'} class="solution answer"><span class="accent">解答</span>${q.ans.map(x=>lineHTML(x,0)).join('')}</div></section>`
}
function quiz(m){
 const [ans,s,why]=m.quiz,v=st.quiz[m.id],has=v===1||v===0;
 return `<div class="boxtitle"><span class="label">随堂判断</span>检验条件</div><p>${fmt(s)}</p><div class="actions">
 ${[1,0].map((a,i)=>actBtn('pick',a,(v===a?'✓ ':'')+(a?'成立':'不成立'),'outline '+(v===a?'on':''))).join('')}
 ${has?actBtn('retry',m.id,'重新判断'):''}</div><div class="feedback" ${has?'':'hidden'}><strong>${v===ans?'判断正确。':'再想一步。'}${ans?'命题成立。':'命题不成立。'}</strong>${fmt(why)}</div>`
}
function doneLabel(m){return st.done[m.id]?'✓ 已掌握':'标为已掌握'}
function saveLabel(m){return st.saved[m.id]?'✓ 已收藏':'＋ 收藏'}
function prevnext(m){
 let a=m.n?less:m.id[0]==='p'?pre:exam,i=a.indexOf(m);
 let to=(other,nxt)=>other?link(other.id,`<small>${nxt?'下一篇 →':'← 上一篇'}　${other.label}</small>${fmt(other.title)}`):link(nxt?(m.n?'exams':m.id[0]==='p'?'l1':'review'):'home',nxt?(m.n?'综合训练 →':m.id[0]==='p'?'进入第 01 讲 →':'复习夹 →'):'← 全书目次');
 return `<div class="navend">${to(a[i-1],false)}${to(a[i+1],true)}</div>`
}
function mastery(t){
 let qid=t.qid,doc=qid.split('q')[0],n=qid.split('q')[1];
 return `<section class="call"><div class="boxtitle"><span class="label">章末复盘</span>${t.title}</div><p>${fmt(t.goal)}</p>
 <div class="actions" style="margin-top:10px">回看 ${t.review.map(i=>link('l'+i,'第 '+num(i)+' 讲')).join(' ')}${link(doc+'/'+qid,docset[doc].label+' · 第 '+n+' 题 →')}</div></section>`
}
function bookPage(m){
 let t=topics[m.chapter],k=0,e=m.id[0]==='e',h=m.n?`第 ${num(m.chapter+1)} 章　${t.title}`:e?'综合训练':'预备知识';
 return `<div class="meta"><div class="crumb">${link(m.n?'home':e?'exams':'prep',h)}<span>/</span>${m.label}</div>${actBtn('save',m.id,saveLabel(m))}</div>
 <h1>${fmt(m.title)}</h1>
 ${m.intro?`<div class="intro">${fmt(m.intro)}</div>`:`<p class="guide">自拟训练　·　共 5 题，满分 100 分。建议独立作答后再展开提示。${m.id==='e3'?'第 1 题可回看第 51 讲的单根提升。':''}</p>`}
 ${m.needs?`<div class="needs"><span>先修与回看</span>${m.needs.map(u=>{let a=Number(u)?less[Number(u)-1]:docset['p'+u];return link(a.id,a.no+'　'+fmt(a.title))}).join('')}${labs[m.n]?link(m.id+'/lab','动手算 ↓'):''}${link(m.id+'/practice','习题 ↓')}</div>`:''}
 <article class="read">${m.txt.map(s=>lineHTML(s,s.startsWith('## ')?++k:k)).join('')}</article>
 ${labs[m.n]?`<section class="lab box" id="lab"><div class="boxtitle"><span class="label">动手算</span>${labs[m.n].title}</div>${labs[m.n].ui}<div id="labout" aria-live="polite"></div></section>`:''}
 ${m.quiz?`<section class="box" id="quiz">${quiz(m)}</section>`:''}
 ${m.questions.length?`<section class="exercises" id="practice">${!e?'<h2>课后练习</h2>':''}${m.questions.map((q,i)=>question(m,q,i)).join('')}</section>`:''}
 ${t&&m.n===t.b?mastery(t):""}\n <div class="bar printskip"><h3 style="margin:0">学习笔记</h3><span class="minor" id="notices">${localOK?'保存在本浏览器':'仅本次打开有效，请导出备份'}</span></div>
 <textarea id="notes" aria-label="本页笔记" placeholder="写下最关键的一步，或一个还需要复习的问题。">${esc(st.notes[m.id]||'')}</textarea>
 <div class="statusline">${actBtn('done',m.id,doneLabel(m),'action')}${link('review','复习夹与备份 →')}</div>
 ${prevnext(m)}`
}
function review(){
 let saved=Object.values(docset).filter(m=>st.saved[m.id]),redo=allq.filter(q=>st.mark[q.id]==='redo'),wrong=less.filter(m=>m.quiz&&[0,1].includes(st.quiz[m.id])&&st.quiz[m.id]!==m.quiz[0]),notes=Object.values(docset).filter(m=>st.notes[m.id]);
 return `<div class="eyebrow">REVIEW　/　重做与回看</div><h1>复习夹</h1>
 <p>已掌握 ${doneN()} / 53 讲，已独立解决 ${allq.filter(q=>st.mark[q.id]==='ok').length} / ${allq.length} 道书面题。随堂判断已答对 ${less.filter(m=>st.quiz[m.id]===m.quiz[0]).length} / 53 道。</p>
 <div class="box"><div class="boxtitle">学习记录</div><p class="guide">${localOK?'进度和笔记保存在当前浏览器。移动文件、换设备或清理浏览数据前，请先导出记录。':'当前浏览器没有开放本地存储，请在关闭页面前导出记录。'}</p>
 <div class="actions" style="margin-top:12px">${actBtn('export','','导出记录','outline')}${actBtn('import','','导入记录','outline')}<input id="upload" type="file" accept=".json,application/json" hidden></div></div>
 <h2>待复习的题目</h2>
 ${redo.length?redo.map(q=>{let m=docset[q.id.split('q')[0]];return `<div class="onerow" style="display:block">${link(m.id+'/'+q.id,`<span class="num">${m.no}.${q.id.split('q')[1]}</span>　${fmt(m.title)}　→<div class="guide" style="color:var(--ink)">${fmt(q.q)}</div>`)}</div>`}).join(''):'<p class="guide">在练习下点击“待复习”，题目会收在这里。重做后标为“已解决”即可移出。</p>'}
 <h2>需要再判断</h2>${wrong.length?wrong.map(m=>link(m.id+'/quiz','<span class="num">'+m.no+'</span><span>'+fmt(m.title)+'</span><span>→</span>','onerow')).join(''):'<p class="guide">答错的随堂判断会自动列在这里。</p>'}
 <h2>收藏</h2>${saved.length?rowList(saved):'<p class="guide">点击讲次或试卷右上角的“收藏”保留入口。</p>'}
 <h2>笔记</h2>${notes.length?notes.map(m=>`<h3>${link(m.id+'/notes',m.label+'　'+fmt(m.title)+' →')}</h3><p class="reviewnote">${esc(st.notes[m.id])}</p>`).join(''):'<p class="guide">每讲和每套卷末尾都可以写笔记。</p>'}
 <div class="subnav">${link('home','全书目次')}${link('exams','综合训练')}</div>`
}
function importData(file){
 if(!file)return;
 let r=new FileReader();
 r.onload=()=>{try{
 let v=JSON.parse(r.result);if(v.book!==SKEY||!v.records)throw Error();
 let o=state0(),src=v.records;
 for(let id of dbkeys){
 if(src.done?.[id]===true)o.done[id]=true;
 if(src.saved?.[id]===true)o.saved[id]=true;
 if([0,1].includes(src.quiz?.[id]))o.quiz[id]=src.quiz[id];
 if(typeof src.notes?.[id]==='string')o.notes[id]=src.notes[id];
 }
 for(let q of allq)if(['redo','ok'].includes(src.mark?.[q.id]))o.mark[q.id]=src.mark[q.id];
 if(dbkeys.includes(src.last))o.last=src.last;
 if(!confirm('导入会替换当前学习记录和笔记。确定继续吗？'))return;
 for(let k of ['notes','done','quiz','saved','mark','last'])st[k]=o[k];persist();render();say('记录已导入')
 }catch{say('无法读取，请选择本书导出的记录。')}};
 r.readAsText(file)
}
function exportData(){
 let blob=new Blob([JSON.stringify({book:SKEY,records:st})],{type:'application/json'});
 let a=document.createElement('a');a.download='代数与数论_学习记录.json';a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
main.addEventListener('click',ev=>{
 let b=ev.target.closest('button[data-act]');if(!b)return;let {act:a,key:k}=b.dataset,m=docset[route];
 if(a==='reveal'){let block=document.getElementById(k);block.hidden=!block.hidden;b.setAttribute('aria-expanded',!block.hidden);b.textContent=(block.hidden?'看':'收起')+b.dataset.title}
 else if(a==='save'){st.saved[k]=!st.saved[k];b.textContent=saveLabel(m);say(st.saved[k]?'已加入复习夹':'已取消收藏')}
 else if(a==='done'){st.done[k]=!st.done[k];b.textContent=doneLabel(m);say(st.done[k]?'已记录掌握进度':'已取消掌握标记')}
 else if(a==='redo'||a==='ok'){let q=m.questions.find(q=>q.id===k);st.mark[k]=st.mark[k]===a?'':a;b.closest('.marks').innerHTML=markButtons(q);if(st.mark[k]==='redo')say('已加入复习夹')}
 else if(a==='pick'||a==='retry'){if(a==='pick')st.quiz[m.id]=Number(k);else delete st.quiz[m.id];$('#quiz').innerHTML=quiz(m)}
 else if(a==='export')exportData();
 else if(a==='import'){$('#upload').value='';$('#upload').click()}
 else if(a==='gauss'){gaussian(+k);return}
 else if(a==='lab'){labChoice=+k;updateLab();return}
 persist();updateProgress();scheduleFit()
});
main.addEventListener('input',e=>{
 if(e.target.id==='notes'){
 st.notes[route]=e.target.value;persist();$('#notices').textContent=localOK?'已自动保存':'仅本次有效，请导出备份'
 }
 if(e.target.closest('.lab'))updateLab()
});
main.addEventListener('change',e=>{if(e.target.id==='upload')importData(e.target.files[0])});
document.fonts.addEventListener('loadingdone',scheduleFit);
function fit(){
 let ms=$$('.inmath',main).filter(el=>el.offsetWidth&&el.parentElement.closest('p,.intro,.guide,.minor,td,.feedback,.boxtitle,.needs,.read,.box,.lab,.solution,.onerow'));
 ms.forEach(x=>x.classList.remove('big'));
 let out=ms.filter(el=>el.getBoundingClientRect().width>el.parentElement.getBoundingClientRect().width-5);
 out.forEach(x=>x.classList.add('big'));scrollBar()
}
function scheduleFit(){cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)}
function scrollBar(){let h=document.documentElement.scrollHeight-innerHeight;$('#scrollmeter').style.width=(h>0?Math.min(100,Math.max(0,scrollY/h*100)):0)+'%'}
window.addEventListener('scroll',scrollBar,{passive:true});window.addEventListener('resize',scheduleFit);
function render(){
 const [key,where]=location.hash.slice(1).split('/');route=Object.hasOwn(docset,key)||Object.hasOwn(pages,key)?key:'home';
 const m=docset[route];drawer(false);showPrefs(false);if($('#search').open)$('#search').close();
 if(m){if(m.n){st.last=m.id;persist()}main.innerHTML=bookPage(m);if(labs[m.n]){labChoice=0;updateLab()}}
 else{main.innerHTML=({home,index:syllabus,review,prep:prepare,exams,refs})[route]();if(route==='home')gaussian(5)}
 document.title=(m?m.label+' '+m.title.replaceAll('$',''):pages[route])+' · 代数与数论';
 updateToc();main.focus({preventScroll:true});window.scrollTo(0,0);scheduleFit();
 let to=where?document.getElementById(where):null;
 if(to&&main.contains(to))requestAnimationFrame(()=>to.scrollIntoView({block:'start'}));
 document.fonts.ready.then(scheduleFit)
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#prefs,#setting'))showPrefs(false);
 let a=e.target.closest('a[href^="#"]');if(!a)return;drawer(false);if($('#search').open)$('#search').close();
 if(a.hash===location.hash){e.preventDefault();render()}
});
function norm(s){return s.toLowerCase().replace(/[\s\\{}$^_【】·’'\-]/g,'').replaceAll('ζ','zeta').replaceAll('η','eta')}
const searchDocs=Object.values(docset).map(m=>{
 let en=topics.flatMap(t=>t.items.filter(x=>x[1].includes(m.n)).map(x=>x[0]+' '+t.en));
 let lines=[{txt:m.title},...en.map(txt=>({txt})),{txt:m.intro||''}],dest='',z=0;
 for(let s of m.txt){if(s.startsWith('## '))dest='sec'+(++z);lines.push({txt:s.replace('## ',''),dest})}
 m.questions.forEach(q=>lines.push({txt:q.q,dest:q.id},{txt:q.hint+' '+q.ans.join(' '),dest:q.id}));
 return {m,lines:lines.map(l=>({...l,n:norm(l.txt)}))}
});
function excerpt(txt,val){
 let s=txt.replace('## ','').replace(/^【([^|]*)\|(.+?)】/,'$1 · $2　');
 let focus=Math.max(0,s.toLowerCase().indexOf(val.toLowerCase())-20),end=focus+65;
 for(let a of s.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)){
  let last=a.index+a[0].length;
  if(a.index<focus&&last>focus)focus=a.index;if(a.index<end&&last>end)end=last
 }
 return (focus>0?'…':'')+fmt(s.slice(focus,end).replaceAll('$$',()=>'$'))+(s.length>end?'…':'')
}
function searchNow(){
 let val=$('#query').value.trim(),key=norm(val),hits=[];
 if(!key){$('#result').innerHTML='<p class="minor">输入关键词或讲次，可查找正文、定理、练习和英文考点。</p><div class="actions">'+['Sylow','Jordan','蛇引理','零点定理','Frobenius','二次互反律','eta','分歧','类群'].map(s=>actBtn('find',s,s,'outline')).join('')+'</div>';return}
 searchDocs.forEach(({m,lines})=>{
 let l=lines.find(l=>l.n.includes(key)),byNum=/^\d+$/.test(key)&&Number(key)===m.n;
 if(l||byNum)hits.push({m,l:byNum?lines[0]:l,w:byNum?0:l===lines[0]?1:2})
 });
 hits.sort((a,b)=>a.w-b.w);
 $('#result').innerHTML=`<div class="minor">${hits.length?'找到 '+hits.length+' 个相关页面':'没有匹配项，请试试更短的关键词。'}</div>`+hits.map(({m,l})=>{let sample=l===searchDocs.find(z=>z.m===m).lines[0]?(m.intro||m.questions[0].q):l.txt;
 return link(m.id+(l.dest?'/'+l.dest:''),`<span class="num">${m.no}</span>　${fmt(m.title)}<span class="minor">${excerpt(sample,val)}</span>`)}).join('')
}
function openSearch(){drawer(false);showPrefs(false);$('#search').showModal();$('#query').value='';searchNow();$('#query').focus()}
$('#searchb').onclick=openSearch;$('#query').oninput=searchNow;
$('#result').onclick=e=>{let b=e.target.closest('button');if(b){$('#query').value=b.dataset.key;searchNow()}};
$('#query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#result a')?.click()}};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){showPrefs(false);drawer(false)}
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||$('#search').open)return;
 if(e.key==='/'||(e.key==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();openSearch()}
});
history.scrollRestoration='manual';
initToc();applyPrefs();render();window.addEventListener('hashchange',render);
