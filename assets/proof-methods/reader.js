'use strict';
window.startProofMethods=function({DATA,$,all,side,shelf,main,pane,dialog,home,icon,esc,eq,act,get,set,fit,keepVisible,modal,toast,settings,choose,reset,adjust}){
  const {methods,groups,related,paths,guide,refs,reading,imo,cmc,fractions}=DATA;
  const title='数学证明的妙法与创造性思路', hub=home+'math/proof-methods/';
  const num=n=>String(n).padStart(2,'0');
  const valid=id=>/^(0[1-9]|[1-5]\d|60)$/.test(id);
  const sections={paths:'按题选法',quick:'方法速查表',guide:'联系与顺序',sources:'题源与文献',answers:'练习解答',saved:'我的收藏'};
  const key='proof-methods-v1', initial=get(key,{});
  const stars=new Set((Array.isArray(initial.stars)?initial.stars:[]).filter(valid));
  let id=valid(initial.id)?initial.id:'01',mode=['idea','both','none'].includes(initial.mode)?initial.mode:'idea';
  let page='m',query='',onlySaved=false;
  const store=()=>set(key,{stars:[...stars],id,mode});
  const group=n=>Math.floor((n-1)/12);
  const part=g=>'第'+'一二三四五'[g]+'编';
  const link=(n,label='',kind='m')=>'<a href="#'+kind+'/'+num(n)+'">'+(label||num(n)+'　'+esc(methods[n-1][0]))+'</a>';
  const navLinks=ns=>'<nav class="pm-links">'+ns.map(n=>link(n)).join('')+'</nav>';
  const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s$]/g,'');
  const searchText=methods.map((m,i)=>norm([num(i+1),groups[group(i+1)],...m,related[i][2]].join('｜')));
  const math=(s,block=false)=>eq(fractions[s]??s,block);
  // Bind punctuation outside the formula's MathML. Long units still pan locally.
  function inline(s){
    const parts=s.split('$');
    for(let i=1;i<parts.length;i+=2){
      const left=parts[i-1].match(/[（【《“‘]+$/u)?.[0]||'';
      const right=parts[i+1].match(/^[，。；：、？！）】》”’]+/u)?.[0]||'';
      if(left)parts[i-1]=parts[i-1].slice(0,-left.length);
      if(right)parts[i+1]=parts[i+1].slice(right.length);
      let html=math(parts[i]);
      if(left||right)html=html.replace('<span class="inline">','<span class="inline cmc-bound">'+left).slice(0,-7)+right+'</span>';
      parts[i]=html;
    }
    return parts.map((t,i)=>i%2?t:esc(t).replace(/第 (\d\d) 节/g,(label,n)=>valid(n)?link(n,label):label)).join('');
  }
  const prose=s=>s.split('¶').map(p=>p.split('$$').map((v,i)=>i%2?
    math(v,true)+'<small class="cmc-pan" aria-hidden="true">公式可横向滑动</small>':
    v.trim()?'<p>'+inline(v)+'</p>':'').join('')).join('');
  const source=s=>'<div class="pm-source"><b>题源　</b>'+inline(s)+'</div>';
  const heading=(h,no='')=>'<h1>'+(no?'<span class="secno">'+no+'</span>':'')+esc(h)+'</h1>';
  const fold=()=>{document.body.classList.toggle('fold');set('proof-methods-fold',document.body.classList.contains('fold'));fit();keepVisible(side)};
  function toc(){
    return '<div class="sprogress"><span>60 种方法</span><span>已收藏 '+stars.size+' 节</span></div>'+
      '<nav class="sections" aria-label="手册栏目">'+Object.entries(sections).map(([k,label])=>'<a href="#'+k+'" '+(page===k||page==='a'&&k==='answers'?'aria-current="location"':'')+'>'+label+'</a>').join('')+'</nav>'+
      '<nav class="toc" aria-label="证明方法目录">'+groups.map((name,g)=>'<details '+(group(id)===g?'open':'')+'><summary><span class="chno">'+part(g)+'</span><span>'+esc(name)+'</span>'+icon('down')+'</summary>'+
      methods.slice(12*g,12*g+12).map((m,i)=>{
        const n=num(12*g+i+1);
        return '<a class="row" href="#m/'+n+'" '+(id===n&&['m','a'].includes(page)?'aria-current="page"':'')+'><span class="num">'+n+'</span><span class="label">'+esc(m[0])+(stars.has(n)?'<span class="done" aria-label="已收藏"> ★</span>':'')+'</span></a>';
      }).join('')+'</details>').join('')+'</nav>';
  }
  function sidebar(preserve=false){
    const open=preserve?all('details',shelf).map(el=>el.open):null;
    shelf.innerHTML='<div class="between tocHead"><h2>目次</h2>'+act('fold',icon('panel'),'','aria-label="收起目录" title="收起目录"')+'</div>'+toc()+
      '<div class="sfoot"><a href="'+hub+'">证明方法专区</a>'+act('books',icon('download')+'资料下载')+'</div>';
    if(open)all('details',shelf).forEach((el,j)=>el.open=open[j]);
    else keepVisible(side);
  }
  function resources(){
    const downloads=[['proof-methods.zip','全套资料','ZIP'],['proof-methods.pdf','打印版','PDF'],['proof-methods.tex','LaTeX 源码','TeX'],['reader.html','离线知识阅读器','HTML']];
    modal('手册与下载','<div class="files">'+downloads.map(([file,name,ext])=>'<a class="outline" download="'+title+(ext==='HTML'?'_知识阅读器':'')+'.'+ext.toLowerCase()+'" href="'+hub+file+'">'+icon('download')+name+' · '+ext+'</a>').join('')+
      '</div><p class="note">全套资料含 PDF、LaTeX 源码和原版离线检索页。单独下载的知识阅读器沿用本站版式，正文、公式和字体均已内置。下载和访问题源链接需要联网。</p><a class="external" href="'+hub+'">返回证明方法专区</a>','books');
  }
  function list(words=[],favorite=false){
    const found=[];
    methods.forEach((m,i)=>{
      const n=num(i+1);
      if(favorite&&!stars.has(n)||!words.every(w=>searchText[i].includes(w)))return;
      found.push('<a class="match" href="#m/'+n+'"><span class="num">'+n+'</span><span>'+esc(m[0])+(stars.has(n)?' ★':'')+'<small>'+esc(m[4])+'　·　'+esc(m[9])+'</small></span></a>');
    });
    return '<p class="note">'+(found.length?'共 '+found.length+' 节':favorite&&!stars.size?'尚未收藏方法。打开任一节，点击「收藏本节」。':'没有匹配的内容。可试试“单调”“构造”或“CMC”。')+'</p>'+found.join('');
  }
  function results(){
    const terms=query.trim().split(/\s+/).filter(Boolean).map(norm);
    $('#pm-results').innerHTML=list(terms,onlySaved);
  }
  function find(){
    modal('检索手册','<form id="pm-find"><input type="search" maxlength="180" aria-label="搜索方法、例题、证明和题源" placeholder="输入关键词，多个词用空格分开" value="'+esc(query)+'"><div class="between"><label><input type="checkbox" '+(onlySaved?'checked':'')+'> 只看收藏</label>'+act('clear','重置')+'</div></form><div id="pm-results" aria-live="polite"></div>','find');
    results();$('#pm-find input').focus();
  }
  function saved(){modal('我的收藏',list([],true)+'<p class="note">收藏保存在当前浏览器中。</p>','saved')}
  function starLabel(){
    const btn=$('#main [data-star]'),on=stars.has(id);
    btn.setAttribute('aria-pressed',String(on));btn.classList.toggle('on',on);
    btn.innerHTML=icon('mark')+(on?'已收藏':'收藏本节');
    btn.title=on?'取消本节收藏':'收藏本节';
  }
  function study(next){
    mode=next;store();
    for(const el of all('.pm-example details',main))el.open=mode==='both'||(mode==='idea'&&el.classList.contains('pm-idea'));
    buttons();fit();
  }
  function buttons(){
    const proofs=all('details.proof',main),ideas=all('details.pm-idea',main);
    if(!proofs.length)return;
    const full=proofs.every(el=>el.open),hasIdeas=ideas.every(el=>el.open);
    const btn=$('[data-reveal]');
    btn.innerHTML=full?'收起全部证明':'展开全部证明';
    btn.setAttribute('aria-expanded',String(full));
    for(const b of all('[data-mode]',main))b.setAttribute('aria-pressed',String((b.dataset.mode==='idea'?hasIdeas:ideas.every(el=>!el.open))&&proofs.every(el=>!el.open)));
  }
  function example(m,k,seq){
    return '<article class="card pm-example"><div class="bar" data-index="'+seq+'"><h2>'+inline(m[k])+'</h2></div><div class="core">'+prose(m[k+2])+source(m[k+1])+'</div><div class="lecture">'+
      '<details class="pm-idea" '+(mode!=='none'?'open':'')+'><summary>'+icon('down')+'想法是怎么来的</summary><div>'+prose(m[k+3])+'</div></details>'+
      '<details class="proof" '+(mode==='both'?'open':'')+'><summary>'+icon('down')+'完整证明</summary><div>'+prose(m[k+4])+'</div></details></div></article>';
  }
  function method(){
    const n=Number(id),m=methods[n-1],[x,y,cmp]=related[n-1];
    return '<div class="between pm-title">'+heading(m[0],id)+'<button data-star class="outline" aria-pressed="false">收藏本节</button></div>'+
      '<div class="read"><section class="box pm-core">'+['核心想法','适用信号','注意'].map((t,j)=>'<p><b>'+t+'　</b>'+inline(m[j+1])+'</p>').join('')+'</section>'+
      '<div class="actions pm-controls"><button class="outline" data-mode="none">只看题目</button><button class="outline" data-mode="idea">只看想法</button><button class="outline" data-reveal>展开全部证明</button></div>'+
      example(m,4,1)+example(m,9,2)+'<section class="quiz"><h3>'+icon('test')+'练习 '+id+'</h3>'+prose(m[14])+source(m[15])+
      '<div class="actions">'+link(n,'查阅书末解答','a')+'</div></section><section class="pm-compare"><h3>对照阅读</h3>'+prose(cmp)+navLinks([x,y])+'</section></div>'+
      '<nav class="turns" aria-label="前后节">'+(n===1?'<a href="#paths">按题选法</a>':link(n-1,'上一节　'+num(n-1)))+'<a href="#quick">速查表</a>'+(n===60?'<a href="#guide">方法的联系</a>':link(n+1,'下一节　'+num(n+1)))+'</nav>';
  }
const jumpNav=names=>'<nav class="pm-links pm-jumps">'+names.map((s,i)=>'<button data-jump="'+i+'">'+esc(s)+'</button>').join('')+'</nav>';
  function quick(){
    return heading('方法速查表')+jumpNav(groups)+'<div class="read lecture">'+groups.map((s,g)=>
      '<section data-part="'+g+'"><h3>'+part(g)+'　'+esc(s)+'</h3><div class="lesson-table" data-reader-horizontal tabindex="0"><table><thead><tr><th>方法</th><th>核心想法</th><th>适用信号</th></tr></thead><tbody>'+
      methods.slice(g*12,g*12+12).map((m,j)=>'<tr><td>'+link(12*g+j+1)+'</td><td>'+inline(m[1])+'</td><td>'+inline(m[2])+'</td></tr>').join('')+'</tbody></table></div></section>').join('')+'</div>';
  }
  function directions(){
    return heading('从题目条件选方法')+'<div class="read lecture"><p>先判断题目要求证明什么，再检查看到的条件。每组列出几种可以先试的方法。</p>'+
      paths.map(([h,t,ns],i)=>'<section class="box"><h3><span>'+num(i+1)+'</span>'+esc(h)+'</h3>'+prose(t)+navLinks(ns)+'</section>').join('')+'</div>';
  }
  const pairs=rows=>rows.map(([h,t])=>'<div class="pm-pair"><h4>'+esc(h)+'</h4>'+prose(t)+'</div>').join('');
  function connections(){
    return heading('方法之间的联系与尝试顺序')+jumpNav(guide.map(([h])=>h))+'<div class="read lecture">'+guide.map(([h,rows],i)=>'<section data-part="'+i+'"><h3><span>'+num(i+1)+'</span>'+esc(h)+'</h3>'+pairs(rows)+'</section>').join('')+'</div>';
  }
  function sources(){
    return heading('题源与文献')+jumpNav(['题源说明','国际数学奥林匹克','全国大学生数学竞赛','延伸阅读'])+'<div class="read lecture"><section data-part="0">'+pairs(refs)+'</section>'+
      '<section data-part="1"><h3>国际数学奥林匹克</h3><a class="external" href="https://www.imo-official.org/problems.aspx" target="_blank" rel="noopener">历年试题官网'+icon('external')+'</a>'+
      imo.map(([year,q,n,b])=>'<p>'+link(n,year+' 年第 '+q+' 题　'+num(n)+' '+esc(methods[n-1][0])+' · '+esc(b))+'</p>').join('')+'</section>'+
      '<section data-part="2"><h3>全国大学生数学竞赛</h3><p>按届次和卡片号列出方法，含分问、改编和相关变式。点击方法名回到本书，点击卡片号对照竞赛专区中的原题。第 7 届卡片 06 另见综合章的矩阵题。</p>'+
      Object.entries(cmc).map(([year,rows])=>'<h4>第 '+year+' 届</h4>'+rows.map(([no,n,b])=>'<div class="pm-cmc"><a class="external" target="_blank" rel="noopener" href="'+home+'math/cmc/reader.html#q/'+year+'-'+no+'">卡片 '+no+icon('external')+'</a>'+link(n,num(n)+' '+esc(methods[n-1][0])+' · '+esc(b))+'</div>').join('')).join('')+'</section>'+
      '<section data-part="3"><h3>延伸阅读</h3>'+pairs(reading)+'</section></div>';
  }
  function answers(){
    return heading('练习解答')+jumpNav(groups)+'<div class="read lecture">'+groups.map((s,g)=>'<section data-part="'+g+'"><h3>'+part(g)+'　'+esc(s)+'</h3><nav class="pm-answers">'+methods.slice(12*g,12*g+12).map((m,i)=>link(12*g+i+1,'','a')).join('')+'</nav></section>').join('')+'</div>';
  }
  function answer(){
    const n=Number(id),m=methods[n-1];
    return heading(m[0],'练习 '+id)+'<div class="read"><div class="core">'+prose(m[14])+source(m[15])+'</div><h3>解答</h3>'+prose(m[16])+'<div class="actions">'+link(id,'返回方法 '+id)+'</div></div>'+
      '<nav class="turns">'+(n>1?link(n-1,'上一题','a'):'')+'<a href="#answers">解答目录</a>'+(n<60?link(n+1,'下一题','a'):'')+'</nav>';
  }
  function render(){
    if(dialog.open)dialog.close();
    const caption=page==='m'?part(group(id))+'　'+groups[group(id)]:page==='a'?'书末练习解答':sections[page];
    const body=({m:method,a:answer,paths:directions,quick,guide:connections,sources,answers,saved:()=>heading(sections.saved)+list([],true)})[page]();
    document.title=(page==='m'||page==='a'?(page==='a'?'练习 ':'')+id+' '+methods[id-1][0]:caption)+' · '+title+' · Coffee & Infinity';
    sidebar();
    main.innerHTML='<div class="metanav"><div class="breadcrumb">'+act('fold',icon('panel'),'reopen','aria-label="展开目录" title="展开目录"')+'<span class="chapter">'+esc(caption)+'</span></div><div class="toggles"><a href="'+hub+'">证明方法专区</a>'+act('books',icon('download')+'下载')+'</div></div>'+
      '<section class="unit">'+body+'</section>';
    if(page==='m'){starLabel();buttons()}
    window.scrollTo(0,0);fit();
  }
  function route(){
    const [p,x]=location.hash.slice(1).split('/');
    if((p==='m'||p==='a')&&valid(x)){id=x;page=p;store()}
    else if(Object.hasOwn(sections,p))page=p;
    else page='m';
    render();
    if(p==='find')find();
  }
  function step(delta){
    const n=Number(id)+delta;
    if(n>=1&&n<=60)location.hash=page+'/'+num(n);
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
      if(dialog.open)dialog.close();
      if(a.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}
      return;
    }
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if('star' in d){
      stars.has(id)?stars.delete(id):stars.add(id);
      store();starLabel();sidebar(true);toast(stars.has(id)?'已收藏第 '+id+' 节':'已取消收藏');return;
    }
    if('reveal' in d){study(all('details.proof',main).every(el=>el.open)?'idea':'both');return}
    if(d.mode){study(d.mode);return}
    if(d.jump!==undefined){main.querySelector('[data-part="'+d.jump+'"]')?.scrollIntoView({block:'start'});return}
    if(!d.do)return;
    const [action,value]=d.do.split(':');
    switch(action){
      case 'toc':modal('证明方法 · 目次',toc(),'toc');keepVisible(dialog);break;
      case 'fold':fold();break;
      case 'close':dialog.close();break;
      case 'settings':settings();break;
      case 'font':case 'math':choose(action,value,b);break;
      case 'reset':reset();break;
      case 'books':resources();break;
      case 'find':find();break;
      case 'saved':saved();break;
      case 'clear':e.preventDefault();query='';onlySaved=false;find();break;
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.dataset.range)adjust(e.target);
    else if(e.target.closest('#pm-find')){
      if(e.target.type==='search')query=e.target.value;
      else onlySaved=e.target.checked;
      results();
    }
  });
  document.addEventListener('submit',e=>{
    if(e.target.id==='pm-find'){e.preventDefault();$('#pm-results a')?.click()}
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('input,textarea,select,[data-reader-horizontal]'))return;
    if(e.key==='/'){e.preventDefault();find();return}
    if(!['m','a'].includes(page))return;
    if(e.key==='ArrowLeft')step(-1);
    if(e.key==='ArrowRight')step(1);
  });
  document.addEventListener('toggle',e=>{if(e.target.closest('main')){buttons();fit()}},true);
  window.addEventListener('hashchange',route);
  window.addEventListener('resize',fit);
  document.fonts?.addEventListener?.('loadingdone',fit);
  $('#brandname').textContent='数学证明';
  main.setAttribute('data-lecture','');
  if(get('proof-methods-fold',false))document.body.classList.add('fold');
  route();
};
