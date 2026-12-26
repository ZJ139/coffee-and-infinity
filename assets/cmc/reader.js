'use strict';
// Runs inside the same embedded book shell as /knowledge/*.html.
window.startCompetition=function({DATA,$,all,root,side,shelf,main,pane,dialog,home,icon,esc,eq,act,get,set,fit,keepVisible,modal,toast,settings,choose,showValue,copy,reset,adjust}){
const {rows,stat,train,trends,gaps,pairs,learn,scope,site,fractions}=DATA,A=main;
const hub=home+'math/cmc/';
const mobile=()=>window.innerWidth<780;
const storage='cmc-finals-v1';
const stored=get(storage,{});
const stars=new Set(stored.stars||[]);
const mark=stored.mark||{};
const byId=Object.fromEntries(rows.map(q=>[q.id,q])), yrs=stat.year.map(y=>y.year),lv=['','基础','进阶','挑战'];
const tab={index:'逐题与频次',level:'难度分层',years:'命题变化',read:'完整解答',course:'课程挂靠',plan:'专题训练'};
const norm=s=>String(s).toLowerCase().replace(/[\s$]/g,'').replace(/[—–－]/g,'-');
let current='',qid=byId[stored.id]?stored.id:'5-01',pool=rows.map(q=>q.id),origin='',f={},page=1,mode='rank',courseMode='gaps',hidden=!!stored.hidden,zoom=false,book=null,links=[],lastPage='',previousY=0;
function save(){set(storage,{stars:[...stars],mark,id:qid,hidden})}
function math(src,display=false){return eq(fractions[src]??src,display)}
// Browsers can break after a KaTeX inline-block even at a word joiner.
// Keep CJK punctuation outside MathML but in the same typographic unit.
function M(s){
 const text=String(s).split('$');
 for(let i=1;i<text.length;i+=2){
  const left=text[i-1].match(/[（【《“‘]+$/u)?.[0]||'';
  const right=(text[i+1]||'').match(/^[，。；：、？！）】》”’]+/u)?.[0]||'';
  if(left)text[i-1]=text[i-1].slice(0,-left.length);
  if(right)text[i+1]=text[i+1].slice(right.length);
  let html=math(text[i]);
  if(left||right)html=html.replace('<span class="inline">','<span class="inline cmc-bound">'+left).slice(0,-7)+right+'</span>';
  text[i]=html
 }
 return text.map((part,i)=>i%2?part:esc(part)).join('')
}
function display(tex){
 return math(tex,true)+'<small class="cmc-pan" aria-hidden="true">公式可横向滑动</small>'
}
const paragraph=s=>s.split('\n').filter(Boolean).map(l=>l.startsWith('$$')?display(l.slice(2,-2)):'<p>'+M(l)+'</p>').join('');
const inp=(k,s,opts,val)=>'<select aria-label="'+s+'" data-pick="'+k+'">'+(s.startsWith('全部')?'<option value="">'+s+'</option>':'')+opts.map(a=>{let [v,t]=Array.isArray(a)?a:[a,a];return '<option value="'+esc(v)+'" '+(String(v)===String(val)?'selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select>';
const ref=id=>'<a class="ref" href="#q/'+id+'" title="'+esc(byId[id].clean)+'">'+id+'</a>';
const refs=arr=>'<div class="refs">'+(Array.isArray(arr)?arr:arr.split(' ')).map(ref).join('')+'</div>';
const heading=(label,title,desc='')=>'<div><div class="minor">'+label+'</div><h1>'+title+'</h1>'+(desc?'<p class="sp">'+desc+'</p>':'')+'</div>';
const box=(h,t,cl='')=>'<section class="box '+cl+'"><h3>'+h+'</h3>'+t+'</section>';
const line=(x,cl='')=>'<div class="toolbar '+cl+'">'+x+'</div>';
const bt=(key,v,t,cl='')=>'<button class="'+cl+'" data-'+key+'="'+esc(v)+'">'+t+'</button>';
const sel=(key,v,txt)=>bt('fil',JSON.stringify([key,v]),txt,'bare');
const table=(head,body)=>'<div class="table"><table class="totals"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(c=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const yearPick=(y,all=false)=>inp(all?'year':'jumpYear',all?'全部届次':'选届次',yrs.map(x=>[x,'第 '+x+' 届']),y);
function toc(){
 const done=rows.filter(x=>mark[x.id]==='done').length;
 return '<div class="sprogress"><span>13 届 · 168 题</span><span>已掌握 '+done+' 题</span></div>'+
  '<nav class="sections" aria-label="学习栏目">'+Object.entries(tab).map(([k,label])=>'<a href="#'+k+'" '+(k===current?'aria-current="location"':'')+'>'+label+'</a>').join('')+'</nav>'+
  '<nav class="toc" aria-label="按届次选题">'+stat.year.map(y=>'<details data-year="'+y.year+'" '+(byId[qid].year===y.year?'open':'')+'><summary><span class="chno">第 '+y.year+' 届</span><span>高年级组 · '+y.ids.length+' 题</span>'+icon('down')+'</summary>'+y.ids.map(id=>{
    const q=byId[id];
    return '<button class="row" data-jump="'+id+'" '+(id===qid&&current==='read'?'aria-current="page"':'')+'><span class="num">'+id+'</span><span class="label">'+M(q.title)+(mark[id]==='done'?'<span class="done"> ✓</span>':mark[id]==='again'?' · 复练':'')+'</span></button>'
   }).join('')+'</details>').join('')+'</nav>';
}
function nav(preserve=false){
 const open=preserve?all('details[open]',shelf).map(e=>e.dataset.year):null;
 shelf.innerHTML='<div class="between tocHead"><h2>目次</h2>'+act('fold',icon('panel'),'','aria-label="收起目录" title="收起目录"')+'</div>'+toc()+
 '<div class="sfoot"><a href="'+hub+'">竞赛专区</a>'+act('books',icon('download')+'资料下载')+'</div>';
 if(open)all('details',shelf).forEach(el=>el.open=open.includes(el.dataset.year));
 else if(current==='read'&&!mobile())keepVisible(side);
}
function resources(){
 modal('竞赛资料与下载','<div class="files">'+
  [['cmc-complete.zip','全套备课与训练资料','zip'],['solutions.pdf','168 题完整解答','pdf'],['training.pdf','12 组专题训练','pdf'],['reader.html','离线知识阅读器','html']].map(([file,label,ext])=>'<a class="outline" download="CMC决赛高年级组_'+label+'.'+ext+'" href="'+hub+file+'">'+icon('download')+label+' · '+ext.toUpperCase()+'</a>').join('')+
  '</div><p class="note">全套资料含原卷、解答、训练册、可编辑讲义、逐题备课卡和课程数据。下载及站内链接需要联网。</p><a class="external" href="'+hub+'">返回竞赛专区</a>','books');
}
function saved(){
 const groups=[['star','书签',rows.filter(q=>stars.has(q.id))],['again','需复练',rows.filter(q=>mark[q.id]==='again')],['done','已掌握',rows.filter(q=>mark[q.id]==='done')]];
 modal('书签与复练',groups.map(([id,label,a])=>'<h3>'+label+' · '+a.length+' 题</h3>'+(a.length?refs(a.map(q=>q.id))+bt('review',id,'按顺序复习','bare'):'<p class="note">暂无记录。</p>')).join(''),'saved')
}
function sourceCode(what){
 const q=byId[qid],s=what==='q'?q.question:what==='s'?q.sol:q.id+'　'+q.no+'　'+q.title+'\n\n'+q.question+'\n\n解答\n\n'+q.sol;
 modal('LaTeX 源码','<textarea id="tex" aria-label="LaTeX 源码" readonly spellcheck="false">'+esc(s)+'</textarea><div class="actions">'+act('copy',icon('copy')+'复制 LaTeX','solid')+'<span id="copied" role="status"></span></div>','formula');
}
function picture(q){
 if(!book)book=JSON.parse($('#paper').textContent);
 let target=$('#paperbox');
 for(let [num,r] of q.imgs){
 let [keys,paths]=book[num],defs=keys.map(k=>'<path id="g'+k+'" d="'+book.glyphs[k]+'"/>').join(''),svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+r[2]+'" height="'+r[3]+'" viewBox="'+r.join(' ')+'"><defs>'+defs+'</defs>'+paths+'</svg>';
 let b=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));links.push(b);let im=new Image();im.src=b;im.alt=q.id+' '+q.clean+'，原卷第 '+num+' 页';im.style.aspectRatio=r[2]+'/'+r[3];target.appendChild(im)
 }}
const topicTags=q=>'<div class="tags">'+q.tags.map(t=>bt('tag',t,M(t),'tag')).join('')+'</div>';
const siteLink=(text,url)=>'<a target="_blank" rel="noopener noreferrer" class="site" href="'+esc(url)+'">'+M(text)+'</a>';
function course(q){
 return '<p><b>'+q.use+'</b>　'+M(q.chapter)+'</p><p>'+M(q.advice)+'</p><p class="light">'+q.where+'　'+siteLink(q.course,q.link)+(q.other&&q.olink&&q.olink!==q.link?'<br>交叉阅读　'+siteLink(q.other,q.olink):q.other?'<br>关联内容　'+M(q.other):'')+'</p>'+(q.plus?'<p class="light"><b>建议补讲</b>　'+M(q.plus)+'</p>':'')
}
function turns(q){
 const i=pool.indexOf(q.id);
 return '<nav class="turns" aria-label="前后题目"><button data-step="-1" '+(i<=0?'disabled':'')+'>'+icon('left')+'上一题</button>'+
  '<button data-mark="done" aria-pressed="'+(mark[q.id]==='done')+'">'+icon('check')+(mark[q.id]==='done'?'已掌握':'标记掌握')+'</button>'+
  '<button data-step="1" '+(i>=pool.length-1?'disabled':'')+'>下一题'+icon('right')+'</button></nav>'
}
function read(){
 const q=byId[qid];if(!pool.includes(qid)){pool=rows.map(q=>q.id);origin=''}
 const starred=stars.has(q.id);
 const sub=q.sub+(q.sec?' · 交叉 '+q.sec:'')+'　'+q.lv+(q.top?' · 本届最难':'');
 const bookmark=()=>'<button class="'+(starred?'on':'')+'" data-star="1" aria-label="'+(starred?'取消书签':'加入书签')+'" aria-pressed="'+starred+'">'+icon('mark')+'</button>';
 const fold=(id,label,body,open=false)=>'<details class="proof" id="'+id+'" '+(open?'open':'')+'><summary>'+label+icon('down')+'</summary><div>'+body+'</div></details>';
 const paper=fold('fac','查看原卷第 '+q.page+' 页的题卡','<div class="original'+(zoom?' zoom':'')+'" id="paperbox" data-reader-horizontal tabindex="0" aria-label="原题卡片"></div>'+bt('zoom','1',zoom?'还原原题':'放大原题','bare'));
 const answer=fold('solution',q.form==='填空题'?'答案与推导':'完整解答',(q.warn?'<p class="warn"><b>读题提醒</b>　'+M(q.warn)+'</p>':'')+'<div id="sol">'+paragraph(q.sol)+'</div>'+bt('source','s','解答 LaTeX','bare'),!hidden);
 const header='<h1><span class="secno">'+q.id+'</span>'+M(q.title)+'</h1><div class="byline"><span>'+sub+'</span><span>第 '+(pool.indexOf(qid)+1)+' / '+pool.length+' 题</span></div>';
 A.innerHTML=(origin?line(bt('back','1','返回清单')+'<small>'+esc(origin)+'</small>'+bt('resetPool','1','按届浏览','bare')):'')+
 '<section class="unit" data-current="'+qid+'">'+header+'<article class="read"><section class="card">'+
 '<div class="bar" data-index="'+q.num+'"><h2>第 '+q.year+' 届　'+q.no+'</h2>'+bookmark()+'</div>'+
 '<div class="core"><div id="readQ">'+paragraph(q.question)+'</div><div class="actions">'+bt('source','q','题干 LaTeX','bare')+bt('source','both','题解全文','bare')+'</div></div>'+
 '<div class="lecture">'+paper+fold('clue','解题提示','<div class="reveal">'+paragraph(q.hint)+'</div>')+answer+'</div>'+
 '<div class="actions"><button data-mark="again" aria-pressed="'+(mark[qid]==='again')+'">'+(mark[qid]==='again'?'取消复练':'加入复练')+'</button>'+bt('hide','1',hidden?'默认显示解答':'默认隐藏解答','outline')+'</div></section>'+
 turns(q)+'<section class="quiz lecture"><h3>'+icon('test')+'讲解自测</h3><p>'+M(q.quiz)+'</p>'+fold('self','核对答案',paragraph(q.answer))+'</section>'+
 box('考点与分档',topicTags(q)+'<p>'+M(q.why)+'</p>'+(q.top?'<p><b>为何选为本届最难</b>　'+M(q.top)+'</p>':''))+
 box('课程挂靠',course(q)+'<p>'+bt('train',q.order,'第 '+q.order+' 组 · '+q.unit,'bare')+'</p>')+'</article></section>'+
 '<p class="note">题号沿用原卷卡片顺序。解答依据所附题面编写，供教学参考。</p>';
 save()
}
const filters=[['sub','全部学科'],['lv','全部难度'],['use','全部用途'],['type','全部任务'],['form','全部题型']];
const searchBox=(name='题号、考点、课程或解答')=>'<form class="toolbar" id="search"><input type="search" name="query" value="'+esc(f.text||'')+'" aria-label="搜索" placeholder="'+name+'"><button class="solid">搜索</button><button type="button" data-clear="1">重置</button></form>';
const pager=(n,size)=>n<=size?'':'<div class="pager">'+(page===0?bt('page',1,'恢复分页'):'<button data-page="'+(page-1)+'" '+(page<=1?'disabled':'')+'>上一页</button><small>'+page+' / '+Math.ceil(n/size)+'</small><button data-page="'+(page+1)+'" '+(page*size>=n?'disabled':'')+'>下一页</button>'+bt('page',0,'全部展开'))+'</div>';
const slice=(a,k)=>page?a.slice((page-1)*k,page*k):a;
const getF=()=>rows.filter(q=>Object.entries(f).every(([k,v])=>!v||(k==='tag'?q.tags.includes(v):k==='text'?norm([q.id,'第'+q.year+'届第'+q.num+'题',q.no,q.title,q.sub,q.sec,q.tags.join(' '),q.chapter,q.course,q.module,q.plus,q.question,q.sol,q.use,q.why,q.advice].join(' ')).includes(norm(v)):k==='mark'?mark[q.id]===v:k==='gap'?!!q.plus:k==='top'?!!q.top:String(q[k])===String(v))));
function filterbar(){
 return line(yearPick(f.year,true)+filters.map(([k,t])=>inp(k,t,stat[k].map(x=>x.label),f[k])).join('')+inp('mark','全部进度',[['again','需复练'],['done','已掌握']],f.mark))+
 (f.tag||f.module||f.gap||f.top?line('<b>筛选中　'+M(f.tag||f.module||(f.gap?'建议补讲':'本届最难'))+'</b>'+bt('clear',1,'清除条件','bare')):'')
}
function qrow(q,cls){
 return '<article class="item"><h3>'+ref(q.id)+'<a href="#q/'+q.id+'">'+M(q.title)+'</a></h3><div class="meta">'+q.no+'　·　'+q.sub+(q.sec?' / '+q.sec:'')+'　·　'+q.lv+(q.top?' · 本届最难':'')+'　·　'+q.use+(mark[q.id]?'　·　'+(mark[q.id]==='done'?'已掌握':'需复练'):'')+'</div>'+(cls==='course'?course(q):topicTags(q)+'<p class="light">'+M(q.why)+'</p><div class="light">'+M(q.chapter)+'</div>')+'</article>'
}
function listpart(cls){
 let a=getF();return searchBox()+filterbar()+'<div class="group-title"><h3>共 '+a.length+' 题</h3>'+(a.length?bt('start','query','依次研读','solid'):'')+'</div><div class="list">'+(a.length?slice(a,16).map(q=>qrow(q,cls)).join(''):'<p>没有符合条件的题目。请减少筛选条件。</p>')+'</div>'+pager(a.length,16)
}
function showIndex(){
 let rank=mode==='rank',a=stat.hot.filter(x=>!f.text||norm(x.label).includes(norm(f.text)));
 A.innerHTML=heading('一　/　168 题 · '+stat.hot.length+' 个知识点','逐题标注与考点频次',scope)+line(bt('mode','rank','频次表',rank?'active':'')+bt('mode','list','逐题标注',rank?'':'active')+bt('mode','sub','学科统计',mode==='sub'?'active':''))+
 (rank?searchBox('输入知识点，如二次曲面')+'<p class="note">按题数从高到低排列，同频时覆盖届数多的在前。点击考点筛选同类题，点击题号直达解答。共 '+a.length+' 个考点。</p>'+
 table(['序号','知识点','题数 ↓','届数','对应题号'],slice(a,30).map(t=>[stat.hot.indexOf(t)+1,bt('tag',t.label,M(t.label),'bare'),'<b>'+t.ids.length+'</b>',t.years,refs(t.ids)]))+pager(a.length,30):mode==='sub'?table(['主学科','题数','占比','对应题号'],stat.sub.map(t=>[sel('sub',t.label,t.label),t.ids.length,(t.ids.length/1.68).toFixed(1)+'%',refs(t.ids)])):listpart('index'))
}
function levels(){
 A.innerHTML=heading('二　/　按完整书写的难度分档','难度分层与每届最难题','以数学专业高年级学生已学过相应课程为前提，按方法识别、关键构造和论证长度综合分档。各届只选一道，属于教学判断，没有使用真实得分率。')+
 table(['难度','题数','判断依据'],learn.map(([k,t])=>[sel('lv',k,k),stat.lv.find(x=>x.label===k).ids.length,M(t)]))+
 '<div class="group-title"><h2>各届难题</h2>'+bt('start','hard','连续研读 13 题')+'</div>'+
 table(['届次','基础 / 进阶 / 挑战','最难题','选题理由'],stat.year.map(y=>{let q=byId[y.top];return [y.year,y.levels.join(' / '),ref(y.top)+'<br>'+q.no,'<h3>'+M(q.title)+'</h3>'+M(q.top)]}))+
 '<h2>按档查题</h2>'+learn.map(([l])=>{let t=stat.lv.find(x=>x.label===l);return box(l+' · '+t.ids.length+' 题',refs(t.ids)+sel('lv',l,'查看本档逐题理由'))}).join('')
}
function stage(t,k){
 const ns=[4,4,5],fmt=(n,i)=>n+'　('+Number(n/ns[i]).toFixed(2)+')';
 return '<details class="box" '+(k==='type'||k==='sub'?'open':'')+'><summary>'+t+'</summary>'+table(['分类','第 5–8 届','第 9–12 届','第 13–17 届','合计'],stat[k].map(x=>[(k==='hot'?bt('tag',x.label,M(x.label),'bare'):sel(k,x.label,M(x.label))),...x.phase.map(fmt),x.ids.length]))+'</details>'
}
function years(){
 A.innerHTML=heading('三　/　2013—2025 · 沿用原卷标年','命题变化','按第 5–8 届、第 9–12 届与第 13–17 届分段，分别有 51、52、65 题。括号内为每届平均题数。样本只有 13 套，以下结果只描述这批真题。')+
 trends.map(([h,t,s])=>box(h,'<p>'+M(t)+'</p>'+refs(s))).join('')+
 '<h2>分期对照</h2><p class="note">题型按卷面标注。任务按主要要求归入求值与分类、证明与构造、求证结合或算法推导。主专题按核心知识点归并，每题选一项。</p>'+
 stage('主学科','sub')+stage('卷面题型','form')+stage('主要任务','type')+stage('18 个主专题','module')+stage('全部 '+stat.hot.length+' 个知识点','hot')+
 '<h2>逐届回看</h2>'+table(['届次','主线','代表题与变化'],stat.year.map(y=>[sel('year',y.year,y.year),y.brief[0],M(y.brief[1])+refs(y.ids)]))+
 '<h2>四组同类题</h2>'+pairs.map(([h,s,t])=>box(h,M(t)+refs(s))).join('')
}
function courses(){
 A.innerHTML=heading('五　/　Coffee &amp; Infinity','课程挂靠与补讲建议',site)+line(bt('cm','gaps','课程缺口',courseMode==='gaps'?'active':'')+bt('cm','all','逐题挂靠',courseMode==='all'?'active':'')+bt('cm','extra','只看建议补讲',courseMode==='extra'?'active':''))+
 (courseMode==='gaps'?table(['用法','题数','安排'],['例题','习题','专题'].map((s,i)=>[sel('use',s,s),stat.use.find(x=>x.label===s).ids.length,['放在定义或定理之后，由教师示范如何找到第一步。','留作独立训练，要求写出关键推导和边界条件。','单列一节，比较构造方法、反例或适用范围。'][i]]))+
 gaps.map(([h,t,s])=>box(h,'<p>'+M(t)+'</p>'+refs(s))).join('')+
 '<h2>核对课程来源</h2><p class="light">'+[['数学课程目录','src/StudyDirectory.tsx'],['常微分方程讲义','public/math/ordinary-differential-equations/lecture.tex'],['数值分析目录','src/numericalAnalysisCatalog.json'],['数值分析 §3.2','content/notes/numerical-analysis/ch03-s2.md'],['数值分析 §5.7','content/notes/numerical-analysis/ch05-s7.md'],['微分几何 §5.5','content/notes/differential-geometry/ch05-s5.md'],['抽象代数 §2.5','content/notes/abstract-algebra/ch02-s5.md']].map(([h,x])=>siteLink(h,'https://github.com/ZJ139/coffee-and-infinity/blob/main/'+x)).join('　')+'</p>':listpart('course'))
}
function plan(){
 A.innerHTML=heading('六　/　12 组 · 每题只安排一次','专题训练顺序','兼顾高难题训练和后续授课。排序分为总题数加近五届题数，再加挑战题数的两倍。并列时先练总题量大的组，其余按教学顺序排列。这个分数用于安排训练，不表示命题概率。')+
 box('建议练法','先独立写出四道代表题的关键一步，再对照解答查条件，最后用组末任务复述证明。代表题包含在全组题号中，无需重复计算。同一专题内按基础、进阶、挑战排列。要单练某个细考点，可在频次表点选该考点。','accent')+
 table(['顺序','训练组','题数','近五届','挑战','分数'],train.map((p,i)=>[i+1,'<a href="#group/'+(i+1)+'">'+p.title+'</a>',p.ids.length,p.n,p.h,p.score]))+
 train.map((p,i)=>'<section class="lesson" id="train'+(i+1)+'"><div class="group-title"><h2>'+(i+1)+'　'+p.title+'</h2>'+bt('train',i+1,'按顺序练 '+p.ids.length+' 题')+'</div><p>'+M(p.intro)+'</p><div class="minor">代表题</div>'+refs(p.guide)+[1,2,3].map(j=>{let ids=p.ids.filter(k=>byId[k].level===j);return ids.length?'<div class="sp">'+lv[j]+' · '+ids.length+' 题</div>'+refs(ids):''}).join('')+'<p><b>复盘</b>　'+M(p.task)+'</p></section>').join('')+
 '<h2>按细考点重组</h2><p>各组题号可以重叠。下表在每个考点内按难度、届次排列。</p>'+
 '<details class="box"><summary>展开全部 '+stat.hot.length+' 组</summary>'+table(['知识点','题数','训练顺序'],stat.hot.map(t=>[bt('tag',t.label,M(t.label),'bare'),t.ids.length,refs(t.ids.slice().sort((a,b)=>byId[a].level-byId[b].level))]))+'</details>'
}
function update(top=true){
 links.forEach(x=>URL.revokeObjectURL(x));links=[];if(dialog.open)dialog.close();nav();
 ({index:showIndex,read,level:levels,years,course:courses,plan}[current]||read)();
 const caption=current==='read'?'决赛高年级组 · 第 '+byId[qid].year+' 届':tab[current];
 document.title='CMC · '+(current==='read'?qid+' '+byId[qid].clean:caption)+' · Coffee & Infinity';
 A.insertAdjacentHTML('afterbegin','<div class="metanav"><div class="breadcrumb">'+act('fold',icon('panel'),'reopen','aria-label="展开目录" title="展开目录"')+'<span class="chapter">'+caption+'</span></div><div class="toggles"><a href="'+hub+'">竞赛专区</a>'+act('books',icon('download')+'下载')+'</div></div>');
 if(top)window.scrollTo(0,0);
 fit()
}
function find(){search();$('#search input').focus()}
function toggleFold(){
 document.body.classList.toggle('fold');set('cmc-fold',document.body.classList.contains('fold'));fit();keepVisible(side)
}
function onBookControl(action,btn){
 const [a,x]=action.split(':');
 switch(a){
 case 'fold':toggleFold();break;
 case 'toc':modal('决赛高年级组 · 目次',toc(),'toc');keepVisible(dialog);break;
 case 'close':dialog.close();break;
 case 'settings':settings();break;
 case 'math':case 'font':choose(a,x,btn);break;
 case 'reset':reset();break;
 case 'books':resources();break;
 case 'saved':saved();break;
 case 'find':find();break;
 case 'copy':copy();break;
 }
}
document.addEventListener('input',e=>{if(e.target.dataset.range)adjust(e.target)});
function put(s){try{history.replaceState(null,'','#'+s)}catch{if(location.hash!=='#'+s)location.hash=s}}
function route(){
 let [k,x]=location.hash.slice(1).split('/');
 if(k==='q'&&Object.hasOwn(byId,x)){qid=x;current='read';if(!pool.includes(x)){origin='';pool=rows.map(q=>q.id)}}
 else if(k==='group'){current='plan'}
 else {current=Object.hasOwn(tab,k)?k:'read';if(current==='read'){pool=rows.map(q=>q.id);origin=''}}
 update();if(k==='group'){const el=document.querySelector('#train'+Number(x));el?.classList.add('selected');el?.scrollIntoView({block:'start'})}
}
function jump(id,keep=false){
 if(!byId[id])return;if(!keep){origin='';pool=rows.map(q=>q.id)}
 qid=id;current='read';put('q/'+qid);update()
}
function search(fil={}){
 f=fil;mode='list';page=1;current='index';put('index');update()
}
function begin(ids,desc,first){
 if(!ids.length)return;pool=ids;origin=desc;lastPage=current;previousY=scrollY;jump(first||ids[0],true)
}
function back(){
 let y=previousY;current=lastPage||'index';origin='';pool=rows.map(q=>q.id);put(current);update();window.scrollTo(0,y)
}
function step(d){const k=pool[pool.indexOf(qid)+d];if(k)jump(k,true)}
document.addEventListener('click',e=>{
 let link=e.target.closest('a');
 if(link&&dialog.open)dialog.close();
 if(link&&link.getAttribute('href')?.startsWith('#')&&!e.ctrlKey&&!e.metaKey){
  let dest=link.getAttribute('href').slice(1);
  if(dest.startsWith('q/')){e.preventDefault();let id=dest.slice(2);if(current==='read'){jump(id);return}let filtered=(current==='index'&&mode==='list')||(current==='course'&&courseMode!=='gaps');begin(filtered?getF().map(q=>q.id):rows.map(q=>q.id),filtered?'当前筛选结果':tab[current],id);return}
  if(dest==='index'){f={};mode='rank';page=1}
  if(dest==='course'){f={};courseMode='gaps';page=1}
  if(dest===location.hash.slice(1)){e.preventDefault();route()}return
 }
 let btn=e.target.closest('button');if(!btn||btn.disabled)return;let d=btn.dataset;
 if(d.do)return onBookControl(d.do,btn);
 if(d.source)return sourceCode(d.source);
 if(d.star){
  let on=!stars.has(qid);
  if(on)stars.add(qid);else stars.delete(qid);
  btn.classList.toggle('on',on);btn.setAttribute('aria-label',on?'取消书签':'加入书签');btn.setAttribute('aria-pressed',String(on));
  save();toast(on?'已加入书签':'已取消书签');return
 }
 if(d.review){
  let ids=rows.filter(q=>d.review==='star'?stars.has(q.id):mark[q.id]===d.review).map(q=>q.id);
  begin(ids,'复习清单');return
 }
 if(d.jump)return jump(d.jump);
 if(d.step)return step(Number(d.step));
 if(d.back)return back();
 if(d.resetPool)return jump(qid);
 if(d.mark){
  const v=d.mark;mark[qid]=mark[qid]===v?'':v;save();nav(true);
  for(const el of all('[data-mark]')){
   const done=el.dataset.mark==='done',on=el.dataset.mark===mark[qid];el.setAttribute('aria-pressed',String(on));
   el.innerHTML=done?icon('check')+(on?'已掌握':'标记掌握'):(on?'取消复练':'加入复练')
  }
  return
 }
 if(d.zoom){zoom=!zoom;$('#paperbox').classList.toggle('zoom',zoom);btn.textContent=zoom?'还原原题':'放大原题';return}
 if(d.hide){hidden=!hidden;$('#solution').open=!hidden;btn.textContent=hidden?'默认显示解答':'默认隐藏解答';save();return}


 if(d.mode){mode=d.mode;f={};page=1;update();return}
 if(d.cm){courseMode=d.cm;page=1;f=d.cm==='extra'?{gap:1}:{};update();return}
 if(d.page){page=Number(d.page);update();return}
 if(d.clear){if(current==='course')courseMode='all';f={};page=1;update();return}
 if(d.tag)return search({tag:d.tag})
 if(d.fil){let [k,v]=JSON.parse(d.fil);return search({[k]:v})}
 if(d.start){if(d.start==='hard')begin(stat.year.map(y=>y.top),'各届最难题');else begin(getF().map(q=>q.id),'当前筛选结果');return}
 if(d.train){let p=train[Number(d.train)-1];begin(p.ids,p.title);return}
});
document.addEventListener('change',e=>{let k=e.target.dataset.pick,v=e.target.value;if(k==='jumpYear')return jump(v+'-01');if(k==='jump')return jump(v);if(k){f[k]=v;page=1;update()}});
document.addEventListener('submit',e=>{
 if(e.target.id==='search'){e.preventDefault();f.text=e.target.elements.namedItem('query').value.trim();page=1;update()}
});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('input,select,textarea,[data-reader-horizontal]'))return;
 if(e.key==='/'){e.preventDefault();find();return}
 if(current!=='read')return;
 if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);if(e.key==='Escape'&&origin)back()
});
document.addEventListener('toggle',e=>{
 if(e.target.id==='fac'&&e.target.isConnected&&e.target.open&&!$('#paperbox img'))picture(byId[qid]);
 if(e.target.closest('main'))fit()
},true);
window.addEventListener('hashchange',route);window.addEventListener('resize',fit);document.fonts?.addEventListener?.('loadingdone',fit);
$('#brandname').textContent='数学竞赛';
main.setAttribute('data-lecture','');
if(get('cmc-fold',false))document.body.classList.add('fold');
route();
};
