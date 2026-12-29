import fs from 'node:fs/promises';
import path from 'node:path';
import config from '../site.config.json' with {type:'json'};
import {tsImport} from 'tsx/esm/api';
let onlineExam;
const root=path.resolve('dist');
const base=new URL(config.siteUrl);
let pages=0,links=0;
let mathPages=0,formulas=0;
const fragmentTargets=new Map();
async function verifyReference(ref,from){
  if(!ref || /^mailto:/.test(ref))return;
  const url=new URL(ref,new URL(from,base));
  if(url.origin!==base.origin)return;
  if(!url.pathname.startsWith(base.pathname))throw new Error(`资源未使用仓库路径：${ref}`);
  let target=path.join(root,decodeURIComponent(url.pathname.slice(base.pathname.length)));
  let info=await fs.stat(target).catch(()=>null);
  if(info?.isDirectory()){target=path.join(target,'index.html');info=await fs.stat(target).catch(()=>null);}
  if(!info?.isFile())throw new Error(`链接目标不存在：${from} → ${ref}`);
  if(url.hash && target.endsWith('.html')){
    if(!fragmentTargets.has(target)){
      const html=await fs.readFile(target,'utf8');
      fragmentTargets.set(target,new Set([...html.matchAll(/\sid="([^"<>]+)"/g)].map(match=>match[1])));
    }
    const id=decodeURIComponent(url.hash.slice(1));
    if(!fragmentTargets.get(target).has(id))throw new Error(`页内锚点不存在：${from} → ${ref}`);
  }
  links++;
}
async function walk(dir){
  for(const item of await fs.readdir(dir,{withFileTypes:true})){
    const file=path.join(dir,item.name);
    if(item.isDirectory()){await walk(file);continue;}
    const relative=path.relative(root,file).split(path.sep).join('/');
    if(/^coffee-time(?:\.[a-f0-9]+)?\.(?:js|css)$/i.test(item.name))throw new Error(`已停用的咖啡计时器资源仍在发布产物中：${relative}`);
    if(item.name.endsWith('.html')){
      pages++;
      // 小说阅读器是自包含的独立页面（public/reader/），不套站点分享元数据，
      // 其 JS 模板里的 src="..." 也不是真实链接，跳过站点页面检查。
      if(relative==='reader/index.html' || relative==='reader-pdf/index.html')continue;
      const html=await fs.readFile(file,'utf8');
      const head=html.slice(0, html.indexOf('</head>'));
      for(const key of ['og:title','og:description','og:url','og:image','twitter:title','twitter:description','twitter:image','twitter:card']){
        const tags=[...head.matchAll(new RegExp('<meta (?:property|name)="'+key+'" content="([^"]+)"','g'))];
        if(tags.length!==1)throw new Error('分享元数据缺失或重复 '+relative+' '+key);
        if(key.endsWith(':image') && tags[0][1]!==new URL('icons/share.png',base).href)throw new Error('分享图地址错误 '+relative);
      }
      const count=(html.match(/class="katex"/g)||[]).length;
      // These Yau readers ship a native KaTeX no-script edition.
      // Its visual DOM must pair one-to-one with MathML and a TeX annotation.
      const physics=relative==='math/yau/mathematical-physics.html';
      const analysis=relative==='math/yau/analysis-differential-equations/reader.html';
      if(analysis && count<3649)throw new Error('分析与微分方程静态讲义公式不完整');
      if(physics && count<3246)throw new Error('数学物理静态讲义公式不完整');
      if(count || html.includes('class="katex-error"')){
        if(html.includes('class="katex-error"') ||
          (html.match((physics||analysis)?/class="katex-html"/g:/class="latex-svg"/g)||[]).length!==count ||
          (html.match(/class="katex-mathml"/g)||[]).length!==count ||
          (html.match(/<annotation encoding="application\/x-tex">/g)||[]).length!==count)
          throw new Error('公式、原稿图和数学标记数量不符：'+relative);
        if(/<(?:mi|mo|mn|ms|mtext)\b[^>]*>\s*<[a-z]/i.test(html))
          throw new Error('MathML 符号节点中仍嵌套了排版结构：'+relative);
        mathPages++;
        formulas+=count;
      }
      if(/\bid="coffee-time(?:-[^"]+)?"|\bdata-coffee-[\w-]+(?:=|\s|>)|\b(?:src|href)="(?:[^"]*\/)?coffee-time(?:\.[a-f0-9]+)?\.(?:js|css)(?:[?#][^"]*)?"/i.test(html))
        throw new Error(`页面仍包含已停用的咖啡计时器入口：${relative}`);
      const exam=/^english\/full-exams\/(?:index|20\d{2})\.html$/.test(relative);
      if(exam || html.includes('class="site-header wrap"')){
        if(html.split('id="study-menu"').length!==2 || html.split('aria-label="打开学习目录"').length!==2 ||
           html.split('aria-label="关闭学习目录"').length!==2)
          throw new Error('学习目录入口或关闭按钮缺失或重复：'+relative);
      }
      if(exam){
        onlineExam ??= (await tsImport('./study-menu.tsx',import.meta.url)).onlineExam;
        const css=html.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1]||'';
        for(const selector of [':root','body']){
          const rules=[...css.matchAll(new RegExp('(?:^|[}\\n])\\s*'+selector+'\\s*\\{([^}]*)\\}','g'))];
          if(!rules.some(rule=>/\bbackground(?:-color)?\s*:\s*(?:#fff(?:fff)?|white)\s*(?:;|$)/i.test(rule[1])))
            throw new Error(`独立英语练习页面缺少纯白底色：${relative} (${selector})`);
        }
        if(html!==onlineExam(await fs.readFile(path.join('public',relative),'utf8'),item.name))
          throw new Error(`整卷练习页面与含学习目录的原稿不一致：${relative}`);
      }
      if(/chatgpt\.site|cloudflare:workers|OWNER_EMAIL|\/api\/entries|\/api\/files/.test(html))throw new Error(`旧平台依赖：${relative}`);
      if(/<(?:script|link)[^>]+(?:src|href)="https?:\/\//.test(html.replace(/<link rel="canonical"[^>]+>/g,'')))throw new Error('存在外部运行时依赖');
      for(const match of html.matchAll(/(?:href|src|action)="([^"<>]+)"/g))await verifyReference(match[1].replaceAll('&amp;','&'),relative);
    }
    if(item.name.endsWith('.css')){
      for(const match of (await fs.readFile(file,'utf8')).matchAll(/url\(['"]?([^'"()]+)['"]?\)/g))await verifyReference(match[1],relative);
    }
  }
}
await walk(root);
console.log('Verified paired TeX, MathML and visual formulas on',mathPages,'pages with',formulas,'formulas.');
// Keep the new batch's complete formula rendering and cross-section navigation verifiable.
if ((await fs.stat('content/problems/lou-analysis-b-23.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-23.md','utf8');
  const route='/problems/07a9f1208dd119dd666e6278/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||display===0||rendered!==inline+display
     ||renderedDisplay!==display||/katex-error/.test(html))
    throw new Error('楼分析 B155–B161 公式未全部渲染：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/6/index.html'),'utf8');
  for(const [number,section,original,pdfPages] of [
    [155,'6.5',2,[37]],[156,'6.5',3,[37]],[157,'6.5',4,[37]],[158,'6.5',5,[37]],
    [159,'6.6',1,[38]],[160,'6.6',2,[38,39]],[161,'6.6',3,[39]],
  ]){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!chapter.includes(`${route}#问题-b${number}`)
       ||pdfPages.some(page=>!problem.includes(`楼分析习题-v1.pdf#page=${page}`)))
      throw new Error('第二十三批原题、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/cc82a0d37091875a19e034ec/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十三批未接入总目录或上一批：'+file);
  }
  if(!html.includes('/problems/cc82a0d37091875a19e034ec/')
     ||!source.includes('习题 6.6.B 第 4 题')||!source.includes('对应 B162'))
    throw new Error('第二十三批前后批次衔接错误');
  console.log(`Verified Lou analysis B155–B161: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, chapter entries and batch links.`);
}
// The full-site batch checks must remain absent from minimal test fixtures.
if ((await fs.stat('content/problems/lou-analysis-b-24.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-24.md','utf8');
  const route='/problems/a0a262f9a6114b75980fa4f7/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||rendered!==inline+display||renderedDisplay!==display||/katex-error/.test(html))
    throw new Error('楼分析 B162–B168 公式未全部渲染：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  const mapping=[
    [162,'6.6',4,[38,39]],[163,'6.6',5,[39]],[164,'6.6',6,[39]],
    [165,'6.6',7,[39]],[166,'6.6',8,[39]],[167,'7.1',1,[40]],[168,'7.2',1,[41]],
  ];
  for(const [number,section,original,pdfPages] of mapping){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    const chapter=await fs.readFile(path.join(root,`problems/collections/lou-analysis/chapters/${section.split('.')[0]}/index.html`),'utf8');
    if(!html.includes(`id="问题-b${number}"`)||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!chapter.includes(`${route}#问题-b${number}`)
       ||pdfPages.some(page=>!problem.includes(`楼分析习题-v1.pdf#page=${page}`)))
      throw new Error('第二十四批原题、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/07a9f1208dd119dd666e6278/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十四批未接入总目录或上一批：'+file);
  }
  if(!html.includes('/problems/07a9f1208dd119dd666e6278/')
     ||!source.includes('习题 7.2.B 第 2 题')||!source.includes('对应 B169'))
    throw new Error('第二十四批前后批次衔接错误');
  console.log(`Verified Lou analysis B162–B168: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, both chapter entries and batch links.`);
}
for(const p of ['search','manage'])if(!(await fs.readFile(path.join(root,p,'index.html'),'utf8')).includes('noindex,follow'))throw new Error(`缺少 noindex：${p}`);
if ((await fs.stat('content/problems/lou-analysis-b-02.md').catch(()=>null))?.isFile()) {
  // Guard against publishing source math syntax as literal text, as happened
  // when the second Lou analysis B-group batch used \( \) and \[ \].
  const louSource=await fs.readFile('content/problems/lou-analysis-b-02.md','utf8');
  const louPage=await fs.readFile(path.join(root,'problems','eda7c983a174784902028698','index.html'),'utf8');
  const louInline=(louSource.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const louDisplay=(louSource.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const louMath=(louPage.match(/class="latex-svg"/g)||[]).length;
  const louDisplayMath=(louPage.match(/class="katex-display"/g)||[]).length;
  if(louInline!==237||louDisplay!==196||louMath!==louInline+louDisplay||louDisplayMath!==louDisplay)
    throw new Error('楼分析 B08–B14 公式未全部渲染：'
      +JSON.stringify({sourceInline:louInline,sourceDisplay:louDisplay,rendered:louMath,renderedDisplay:louDisplayMath}));
  console.log('Verified Lou analysis B08–B14: all 237 inline and 196 display formulas rendered.');
}
if ((await fs.stat('content/problems/lou-analysis-b-25.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-25.md','utf8');
  const route='/problems/f5ad6d5a3d50a93ac170639e/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||rendered!==inline+display||renderedDisplay!==display||/katex-error/.test(html))
    throw new Error('楼分析 B169–B175 公式未全部渲染：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/7/index.html'),'utf8');
  const mapping=[
    ...Array.from({length:5},(_,i)=>[169+i,'7.2',i+2,41]),
    [174,'7.3',1,43],[175,'7.3',2,43],
  ];
  for(const [number,section,original,page] of mapping){
    const problem=source.split('## 问题 B'+number+'\n')[1]?.split(/^## /m)[0];
    if(!html.includes('id="问题-b'+number+'"')||!problem?.includes('习题 '+section+'.B 第 '+original+' 题')
       ||!chapter.includes(route+'#问题-b'+number)
       ||!problem.includes('楼分析习题-v1.pdf#page='+page))
      throw new Error('第二十五批原题、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/a0a262f9a6114b75980fa4f7/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十五批未接入总目录或上一批：'+file);
  }
  if(!html.includes('/problems/a0a262f9a6114b75980fa4f7/')
     ||!source.includes('习题 7.4.B 第 1 题')||!source.includes('B176')
     ||!chapter.includes('习题 7.3.B'))
    throw new Error('第二十五批前后批次或第七章进度错误');
  console.log('Verified Lou analysis B169–B175: '+inline+' inline and '+display+' display formulas; seven original numbers, PDF pages, chapter entries and batch links.');
}


if ((await fs.stat('content/problems/lou-analysis-b-26.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-26.md','utf8');
  const route='/problems/145412fe0d79fadb3bb3f7c0/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if((html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第二十六批公式未全部渲染');
  const mapping=[
    [176,'7.4',1,1,43],[177,'7.4',2,1,43],[178,'8.1',1,2,3],
    [179,'8.2',1,2,5],[180,'8.2',2,2,5],[181,'8.2',3,2,5],
    [182,'8.3',1,2,6],[183,'8.3',2,2,6],
  ];
  for(const [number,section,original,volume,page] of mapping){
    const problem=source.split('## 问题 B'+number+'\n')[1]?.split(/^## /m)[0];
    const chapter=await fs.readFile(path.join(root,`problems/collections/lou-analysis/chapters/${section.split('.')[0]}/index.html`),'utf8');
    if(!html.includes('id="问题-b'+number+'"')
       ||!problem?.includes('习题 '+section+'.B 第 '+original+' 题')
       ||!problem.includes('楼分析习题-v'+volume+'.pdf#page='+page)
       ||!chapter.includes(route+'#问题-b'+number))
      throw new Error('第二十六批原题、册别页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/f5ad6d5a3d50a93ac170639e/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十六批未接入两册资料页、总目录或上一批：'+file);
  }
  if((source.match(/^\*\*作答状态：\*\* 暂跳过/gm)||[]).length!==1
     ||!source.includes('B184')||!source.includes('8.3.B 第 3 题'))
    throw new Error('第二十六批完成数、待核状态或下一题错误');
  console.log(`Verified Lou analysis B176–B183: seven completed, one reference pending; ${inline} inline and ${display} display formulas; cross-volume navigation.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-27.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-27.md','utf8');
  const route='/problems/a75cad9ae49e9fdb13396620/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第二十七批公式未全部渲染');
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/8/index.html'),'utf8');
  for(const [number,section,original,page] of [
    ...Array.from({length:5},(_,i)=>[184+i,'8.3',i+3,6]),
    [189,'8.4',1,8],[190,'8.4',2,8],
  ]){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!problem.includes(`楼分析习题-v2.pdf#page=${page}`)
       ||!problem.includes('**方法总结：**')||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第二十七批原题、方法总结、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/145412fe0d79fadb3bb3f7c0/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十七批未接入资料页、总目录或上一批：'+file);
  }
  if(!source.includes('**B191**')||!source.includes('**8.4.B 第 3 题**')
     ||!html.includes('/problems/145412fe0d79fadb3bb3f7c0/'))
    throw new Error('第二十七批历史下一题或上一批入口错误');
  console.log(`Verified Lou analysis B184–B190: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, methods and batch links.`);
}


if ((await fs.stat('content/problems/lou-analysis-b-28.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-28.md','utf8');
  const route='/problems/3394284a188dfc847fd02679/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第二十八批公式未全部渲染');
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/8/index.html'),'utf8');
  for(let number=191;number<=197;number++){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 8.4.B 第 ${number-188} 题`)
       ||!problem.includes(`楼分析习题-v2.pdf#page=${number===197?9:8}`)
       ||!problem.includes('**方法总结：**')||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第二十八批原题、方法总结、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/a75cad9ae49e9fdb13396620/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十八批未接入资料页、总目录或上一批：'+file);
  }
  if(!source.includes('**B198**')||!source.includes('**8.5.B 第 1 题**')
     ||!html.includes('/problems/a75cad9ae49e9fdb13396620/'))
    throw new Error('第二十八批历史下一题或上一批入口错误');
  console.log(`Verified Lou analysis B191–B197: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, methods and batch links.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-29.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-29.md','utf8');
  const route='/problems/7eefe730d0abc9edb8bf7c08/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第二十九批公式未全部渲染');
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/8/index.html'),'utf8');
  const mapping=[[198,'8.5',1,10],[199,'8.5',2,10],[200,'8.5',3,10],[201,'8.5',4,10],[202,'8.6',1,11],[203,'8.6',2,11],[204,'8.7',1,11]];
  for(const [number,section,original,page]of mapping){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!problem.includes(`楼分析习题-v2.pdf#page=${page}`)
       ||!problem.includes('**方法总结：**')||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第二十九批原题、方法总结、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/3394284a188dfc847fd02679/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第二十九批未接入资料页、总目录或上一批：'+file);
  }
  if(!source.includes('**B205**')||!source.includes('**8.7.B 第 2 题**')
     ||!html.includes('/problems/3394284a188dfc847fd02679/'))
    throw new Error('第二十九批历史下一题或上一批入口错误');
  console.log(`Verified Lou analysis B198–B204: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, methods and batch links.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-30.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-30.md','utf8');
  const route='/problems/aeb90646cd67124999a7cba3/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第三十批公式未全部渲染');
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/8/index.html'),'utf8');
  const mapping=Array.from({length:7},(_,i)=>[205+i,'8.7',i+2,i<2?11:12]);
  for(const [number,section,original,page]of mapping){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!problem.includes(`楼分析习题-v2.pdf#page=${page}`)
       ||!problem.includes('**方法总结：**')||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第三十批原题、方法总结、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/7eefe730d0abc9edb8bf7c08/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第三十批未接入资料页、总目录或上一批：'+file);
  }
  if(!source.includes('**B212**')||!source.includes('**8.8.B 第 1 题**')
     ||!html.includes('/problems/7eefe730d0abc9edb8bf7c08/'))
    throw new Error('第三十批历史下一题或上一批入口错误');
  console.log(`Verified Lou analysis B205–B211: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, methods and batch links.`);
}


if ((await fs.stat('content/problems/lou-analysis-b-31.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-31.md','utf8');
  const route='/problems/276de8e86ac38b40563aa582/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第三十一批公式未全部渲染');
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/8/index.html'),'utf8');
  for(let i=0;i<7;i++){
    const number=212+i,original=i+1;
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 8.8.B 第 ${original} 题`)
       ||!problem.includes('楼分析习题-v2.pdf#page=14')
       ||!problem.includes('**方法总结：**')||!problem.includes('**思路来源：**')
       ||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第三十一批原题、思路、方法、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/aeb90646cd67124999a7cba3/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第三十一批未接入资料页、总目录或上一批：'+file);
  }
  if(!source.includes('**B219**')||!source.includes('**8.9.B 第 1 题**')
     ||!source.includes('215 道已作答、3 道暂跳过')
     ||!html.includes('/problems/aeb90646cd67124999a7cba3/'))
    throw new Error('第三十一批历史累计数量、上一批或历史下一题错误');
  console.log(`Verified Lou analysis B212–B218: ${inline} inline and ${display} display formulas; seven original numbers, methods, PDF pages and batch links.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-32.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-32.md','utf8');
  const route='/problems/f22fb7377267be47a9e8df4f/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第三十二批公式未全部渲染');
  const eighth=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/8/index.html'),'utf8');
  const ninth=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/9/index.html'),'utf8');
  const mapping=[[219,'8.9',1,15],[220,'9.1',1,16],[221,'9.1',2,16],...Array.from({length:4},(_,i)=>[222+i,'9.1',3+i,17])];
  for(const [number,section,original,page]of mapping){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    const chapter=number===219?eighth:ninth;
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!problem.includes(`楼分析习题-v2.pdf#page=${page}`)
       ||!problem.includes('**思路来源：**')||!problem.includes('**方法总结：**')
       ||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第三十二批原题、思路、方法、PDF 页码或跨章导航缺失：B'+number);
  }
  const finalProblem=source.split('## 问题 B225\n')[1]?.split('## 七题方法总结')[0];
  if((finalProblem?.match(/^### （[一二三四五六]）/gm)||[]).length!==6)
    throw new Error('B225 未覆盖六类运算交换');
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/276de8e86ac38b40563aa582/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第三十二批未接入资料页、总目录或上一批：'+file);
  }
  // The article retains its historical totals; current totals are checked with the newest batch below.
  if(!eighth.includes('9 节 · 41 道已作答 · 1 道暂跳过')
     ||!eighth.includes('本章当前收录至习题 8.9.B 第 1 题')
     ||!ninth.includes('第九章 函数列与函数项级数')
     ||!source.includes('222 道已作答、3 道暂跳过')
     ||!source.includes('**B226**')||!source.includes('**9.1.B 第 7 题**')
     ||!html.includes('/problems/276de8e86ac38b40563aa582/'))
    throw new Error('第三十二批历史进度、跨章名称、前后批次或下一题错误');
  console.log(`Verified Lou analysis B219–B225: ${inline} inline and ${display} display formulas; seven source mappings, six operations, chapter 8/9 navigation; historical totals preserved.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-33.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-33.md','utf8');
  const route='/problems/41a8fc025daa4bef6a32b3d1/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第三十三批公式未全部渲染');
  const ninth=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/9/index.html'),'utf8');
  const mapping=[[226,'9.1',7,17],[227,'9.1',8,17],[228,'9.2',1,18],[229,'9.2',2,18],...Array.from({length:3},(_,i)=>[230+i,'9.3',i+1,20])];
  for(const [number,section,original,page]of mapping){
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)
       ||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!problem.includes(`楼分析习题-v2.pdf#page=${page}`)
       ||!problem.includes('**思路来源：**')||!problem.includes('**方法总结：**')
       ||!ninth.includes(`${route}#问题-b${number}`))
      throw new Error('第三十三批原题、思路、方法、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/149ff60b32b01ff69feab8a4/index.html','problems/f22fb7377267be47a9e8df4f/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第三十三批未接入资料页、总目录或上一批：'+file);
  }
  if(!source.includes('**B233**')||!source.includes('**9.3.B 第 4 题**')
     ||!html.includes('/problems/f22fb7377267be47a9e8df4f/'))
    throw new Error('第三十三批累计数量、三节映射、前后批次或下一题错误');
  console.log(`Verified Lou analysis B226–B232: ${inline} inline and ${display} display formulas; seven source mappings, three sections and batch links; 229 solved, three pending.`);
}


if ((await fs.stat('content/problems/lou-analysis-b-34.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-34.md','utf8');
  const route='/problems/ec0113af0ec041be81b6f081/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||display===0
     ||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||/katex-error/.test(html))
    throw new Error('第三十四批公式未全部渲染');
  const ninth=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/9/index.html'),'utf8');
  const mapping=[[233,'9.3',4,20],[234,'9.3',5,20],[235,'9.3',6,20],[236,'9.3',7,20],
                 [237,'9.4',1,21],[238,'9.4',2,21],[239,'9.4',3,21]];
  for(const [number,section,original,page]of mapping){
    const problem=source.split('## 问题 B'+number+'\n')[1]?.split(/^## /m)[0];
    if(!html.includes('id="问题-b'+number+'"')
       ||!problem?.includes('习题 '+section+'.B 第 '+original+' 题')
       ||!problem.includes('楼分析习题-v2.pdf#page='+page)
       ||!problem.includes('**思路来源：**')||!problem.includes('**方法总结：**')
       ||!problem.includes('**条件核查：**')
       ||!ninth.includes(route+'#问题-b'+number))
      throw new Error('第三十四批题面、数学条件、PDF 页码或章节导航缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html',
                     'problems/149ff60b32b01ff69feab8a4/index.html',
                     'problems/41a8fc025daa4bef6a32b3d1/index.html',
                     'problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第三十四批未接入两册资料页、上一批或总目录：'+file);
  }
  const older=await fs.readFile('content/problems/lou-analysis-b-33.md','utf8');
  if(!older.includes('229 道已作答、3 道暂跳过')
     ||!older.includes(route)
     ||!source.includes('**236 道已作答**')
     ||!source.includes('**B116、B148、B180**'))
    throw new Error('第三十四批累计数、待核题、四节索引、历史进度或下一题不一致');
  console.log('Verified Lou analysis B233–B239: '+inline+' inline and '+display+
              ' display formulas; seven mappings, four sections, links; 236 solved, three pending.');
}

// Preserve batch 35’s historical totals and incoming links.
if ((await fs.stat('content/problems/lou-analysis-b-35.md').catch(()=>null))?.isFile()) {
  const route='/problems/f9511a07a0549fd8dfe204f6/';
  const readPage=url=>fs.readFile(path.join(root,url,'index.html'),'utf8');
  const source=await fs.readFile('content/problems/lou-analysis-b-35.md','utf8');
  const html=await readPage(route);
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  if(!display||(html.match(/class="latex-svg"/g)||[]).length!==inline+display
     ||(html.match(/class="katex-display"/g)||[]).length!==display||html.includes('katex-error'))
    throw new Error('第三十五批公式有遗漏');
  const chapter=await readPage('/problems/collections/lou-analysis/chapters/9/');
  const directory=await readPage('/problems/collections/lou-analysis/');
  const previous=await readPage('/problems/ec0113af0ec041be81b6f081/');
  const upper=await readPage('/problems/41e85e430c9d7f84a0863658/');
  const lower=await readPage('/problems/149ff60b32b01ff69feab8a4/');
  for(const page of [chapter,directory,previous,upper,lower]){
    if(!page.includes(route))throw new Error('第三十五批缺少目录或相邻页面入口');
  }
  if(!html.includes('/problems/ec0113af0ec041be81b6f081/')||!html.includes('243 道已作答')
     ||!html.includes('下册 68 道')||!html.includes('第九章已完成 27 道')
     ||!previous.includes('236 道已作答'))
    throw new Error('第三十五批或上一批历史进度错误');
  const pagesByProblem=[[21,22],[22],[22],[22],[22],[22,23],[23]];
  for(const [i,pages] of pagesByProblem.entries()){
    const number=240+i;
    const part=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0]||'';
    if(!html.includes(`id="问题-b${number}"`)||!chapter.includes(`${route}#问题-b${number}`)
       ||!part.includes(`习题 9.4.B 第 ${i+4} 题`)||!part.includes('**思路来源**')||!part.includes('**方法总结**')
       ||pages.some(page=>!part.includes(`楼分析习题-v2.pdf#page=${page}`)))
      throw new Error(`第三十五批题号、原页、证明结构或索引错误：B${number}`);
  }
  console.log(`Verified Lou analysis B240–B246: ${inline} inline and ${display} display formulas; seven source mappings, chapter and batch navigation; 243 solved, three pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-36.md').catch(() => null))?.isFile()) {
  const route = '/problems/618570a832067bb616fcf965/';
  const previousRoute = '/problems/f9511a07a0549fd8dfe204f6/';
  const chapterRoute = '/problems/collections/lou-analysis/chapters/9/';
  const directoryRoute = '/problems/collections/lou-analysis/';
  const lowerRoute = '/problems/149ff60b32b01ff69feab8a4/';
  const upperRoute = '/problems/41e85e430c9d7f84a0863658/';
  const readPage = url => fs.readFile(path.join(root, url, 'index.html'), 'utf8');
  const [html, previous, chapter, directory, lower, upper, source] = await Promise.all([
    ...[route, previousRoute, chapterRoute, directoryRoute, lowerRoute, upperRoute].map(readPage),
    fs.readFile('content/problems/lou-analysis-b-36.md', 'utf8'),
  ]);
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if (!display || (html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第三十六批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper]) {
    if (!page.includes(route)) throw new Error('第三十六批缺少入口');
  }
  for (const url of [previousRoute, chapterRoute, directoryRoute, lowerRoute]) {
    if (!html.includes(url)) throw new Error('第三十六批缺少返回链接：' + url);
  }
  if (![directory, upper].every(page => page.includes('317 道已作答 · 5 道暂跳过'))
      || !chapter.includes('5 节 · 34 道已作答 · 1 道暂跳过')
      || !chapter.includes('本章当前收录至习题 9.5.B 第 5 题')
      || !lower.includes('142 道已作答、3 道暂跳过') || !lower.includes('B322＝12.4.B 第 1 题')
      || !html.includes('B116、B148、B180、B247') || !previous.includes('243 道已作答'))
    throw new Error('第三十六批计数、待核名单或前后批次进度不符');
  const mapping = [[247,'9.4',11,23], [248,'9.4',12,23], [249,'9.4',13,23],
                   [250,'9.5',1,24], [251,'9.5',2,24], [252,'9.5',3,25], [253,'9.5',4,25]];
  for (const [number, section, original, page] of mapping) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`) || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`))
      throw new Error(`第三十六批原题、题解或章节链接不符：B${number}`);
  }
  console.log(`Verified Lou analysis B247–B253: ${inline} inline and ${display} display formulas; seven mappings, six solved, B247 pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-37.md').catch(() => null))?.isFile()) {
  const route = '/problems/5ff5a4cc0558cb29daadc77e/';
  const previousRoute = '/problems/618570a832067bb616fcf965/';
  const chapterRoutes = ['/problems/collections/lou-analysis/chapters/9/', '/problems/collections/lou-analysis/chapters/10/'];
  const directoryRoute = '/problems/collections/lou-analysis/';
  const lowerRoute = '/problems/149ff60b32b01ff69feab8a4/';
  const upperRoute = '/problems/41e85e430c9d7f84a0863658/';
  const readPage = url => fs.readFile(path.join(root, url, 'index.html'), 'utf8');
  const [html, previous, ninth, tenth, directory, lower, upper, source] = await Promise.all([
    ...[route, previousRoute, ...chapterRoutes, directoryRoute, lowerRoute, upperRoute].map(readPage),
    fs.readFile('content/problems/lou-analysis-b-37.md', 'utf8'),
  ]);
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第三十七批公式渲染不完整');
  for (const page of [previous, ninth, tenth, directory, lower, upper]) {
    if (!page.includes(route)) throw new Error('第三十七批缺少入口');
  }
  for (const url of [previousRoute, ...chapterRoutes, directoryRoute, lowerRoute]) {
    if (!html.includes(url)) throw new Error('第三十七批缺少返回链接：' + url);
  }
  if (!directory.includes('12 章 · 317 道已作答 · 5 道暂跳过')
      || !ninth.includes('5 节 · 34 道已作答 · 1 道暂跳过')
      || !tenth.includes('第十章 反常积分与含参变量积分')
      || !tenth.includes('5 节 · 33 道已作答 · 1 道暂跳过')
      || !lower.includes('142 道已作答、3 道暂跳过')
      || !html.includes('B116、B148、B180、B247')
      || !lower.includes('B322＝12.4.B 第 1 题') || !previous.includes('249 道已作答'))
    throw new Error('第三十七批计数、待核名单或前后批次进度不符');
  for (let number = 254; number <= 260; number++) {
    const original = number === 254 ? 5 : number - 254;
    const section = number === 254 ? '9.5' : '10.1';
    const page = number === 254 ? 25 : 27;
    const chapter = number === 254 ? ninth : tenth;
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`) || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`))
      throw new Error(`第三十七批原题、题解或章节链接不符：B${number}`);
  }
  console.log(`Verified Lou analysis B254–B260: ${inline} inline and ${display} display formulas; seven solved, 256 solved in total, four pending.`);
}


if ((await fs.stat('content/problems/lou-analysis-b-38.md').catch(() => null))?.isFile()) {
  const route = '/problems/828b0451ccb21ab4009c6025/';
  const urls = [route, '/problems/5ff5a4cc0558cb29daadc77e/',
    '/problems/collections/lou-analysis/chapters/10/', '/problems/collections/lou-analysis/',
    '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-38.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第三十八批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第三十八批缺少入口');
  for (const url of urls.slice(1, 5))
    if (!html.includes(url)) throw new Error('第三十八批缺少返回链接：' + url);
  if (!directory.includes('317 道已作答 · 5 道暂跳过')
      || !chapter.includes('33 道已作答 · 1 道暂跳过')
      || !chapter.includes('本章当前收录至习题 10.5.B 第 1 题')
      || !chapter.includes('原书第 7 题 · 暂跳过')
      || !lower.includes('142 道已作答、3 道暂跳过')
      || !html.includes('B116、B148、B180、B247、B261')
      || !lower.includes('B322＝12.4.B 第 1 题')
      || !previous.includes('256 道已作答'))
    throw new Error('第三十八批当前计数、待核状态或历史进度错误');
  for (let number = 261; number <= 267; number++) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    const page = number <= 262 ? 27 : 28;
    if (!part.includes(`习题 10.1.B 第 ${number - 254} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**基础知识**') || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`)
        || part.includes('**作答状态：** 暂跳过') !== (number === 261))
      throw new Error(`第三十八批题面映射、解答结构或状态错误：B${number}`);
  }
  console.log(`Verified Lou analysis B261–B267: ${inline} inline and ${display} display formulas; six answered, B261 pending; 262 answered in total.`);
}


if ((await fs.stat('content/problems/lou-analysis-b-39.md').catch(() => null))?.isFile()) {
  const route = '/problems/e1a5de9d7c2acd69fcf10aad/';
  const urls = [route, '/problems/828b0451ccb21ab4009c6025/',
    '/problems/collections/lou-analysis/chapters/10/', '/problems/collections/lou-analysis/',
    '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-39.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第三十九批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第三十九批缺少入口');
  for (const url of urls.slice(1, 5))
    if (!html.includes(url)) throw new Error('第三十九批缺少返回链接：' + url);
  if (!directory.includes('317 道已作答 · 5 道暂跳过')
      || !chapter.includes('5 节 · 33 道已作答 · 1 道暂跳过')
      || !chapter.includes('本章当前收录至习题 10.5.B 第 1 题')
      || !chapter.includes('原书第 7 题 · 暂跳过')
      || !lower.includes('142 道已作答、3 道暂跳过')
      || !html.includes('B116、B148、B180、B247、B261')
      || !lower.includes('B322＝12.4.B 第 1 题') || !previous.includes('262 道已作答'))
    throw new Error('第三十九批当前计数、待核状态或历史进度错误');
  const mapping = [[268,'10.1',14,28],[269,'10.2',1,29],[270,'10.2',2,29],
    [271,'10.3',1,31],[272,'10.3',2,31],[273,'10.3',3,31],[274,'10.3',4,31]];
  for (const [number, section, original, page] of mapping) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**基础知识**') || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`)
        || part.includes('**作答状态：** 暂跳过'))
      throw new Error(`第三十九批题面映射、解答结构或状态错误：B${number}`);
  }
  console.log(`Verified Lou analysis B268–B274: ${inline} inline and ${display} display formulas; seven answered; 269 answered in total, five pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-40.md').catch(() => null))?.isFile()) {
  const route = '/problems/e6503f7c7939cbf34595fdd1/';
  const urls = [route, '/problems/e1a5de9d7c2acd69fcf10aad/',
    '/problems/collections/lou-analysis/chapters/10/', '/problems/collections/lou-analysis/',
    '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-40.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第四十批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第四十批缺少入口');
  for (const url of urls.slice(1, 5))
    if (!html.includes(url)) throw new Error('第四十批缺少返回链接：' + url);
  if (!directory.includes('317 道已作答 · 5 道暂跳过')
      || !chapter.includes('5 节 · 33 道已作答 · 1 道暂跳过')
      || !chapter.includes('本章当前收录至习题 10.5.B 第 1 题')
      || !chapter.includes('原书第 7 题 · 暂跳过')
      || !lower.includes('142 道已作答、3 道暂跳过')
      || !html.includes('B116、B148、B180、B247、B261')
      || !lower.includes('B322＝12.4.B 第 1 题') || !previous.includes('269 道已作答'))
    throw new Error('第四十批当前计数、待核状态或历史进度错误');
  const mapping = [[275,'10.3',5,31],[276,'10.3',6,31],[277,'10.3',7,31],
    [278,'10.3',8,31],[279,'10.4',1,32],[280,'10.4',2,32],[281,'10.4',3,32]];
  for (const [number, section, original, page] of mapping) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**易错条件**') || !part.includes('**基础知识**') || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`)
        || part.includes('**作答状态：** 暂跳过'))
      throw new Error(`第四十批题面映射、解答结构或状态错误：B${number}`);
  }
  console.log(`Verified Lou analysis B275–B281: ${inline} inline and ${display} display formulas; seven answered; 276 answered in total, five pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-41.md').catch(() => null))?.isFile()) {
  const route = '/problems/4befc8c3dd054a194653ad14/';
  const urls = [route, '/problems/e6503f7c7939cbf34595fdd1/',
    '/problems/collections/lou-analysis/chapters/10/', '/problems/collections/lou-analysis/',
    '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-41.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第四十一批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第四十一批缺少入口');
  for (const url of urls.slice(1, 5))
    if (!html.includes(url)) throw new Error('第四十一批缺少返回链接：' + url);
  if (!directory.includes('317 道已作答 · 5 道暂跳过')
      || !chapter.includes('5 节 · 33 道已作答 · 1 道暂跳过')
      || !chapter.includes('本章当前收录至习题 10.5.B 第 1 题')
      || !chapter.includes('原书第 7 题 · 暂跳过')
      || !lower.includes('142 道已作答、3 道暂跳过')
      || !html.includes('B116、B148、B180、B247、B261')
      || !lower.includes('B322＝12.4.B 第 1 题') || !previous.includes('276 道已作答'))
    throw new Error('第四十一批当前计数、待核状态或历史进度错误');
  const mapping = [[282,'10.4',4,32],[283,'10.4',5,32],[284,'10.4',6,32],
    [285,'10.4',7,33],[286,'10.4',8,33],[287,'10.4',9,33],[288,'10.5',1,33]];
  for (const [number, section, original, page] of mapping) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**易错条件**') || !part.includes('**基础知识**') || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`)
        || part.includes('**作答状态：** 暂跳过'))
      throw new Error(`第四十一批题面映射、解答结构或状态错误：B${number}`);
  }
  if (!html.includes('/files/problems/lou-analysis-b-41-cm-bea.pdf') || !html.includes('B289＝11.1.B 第 1 题'))
    throw new Error('第四十一批 PDF 附件或下一题错误');
  console.log(`Verified Lou analysis B282–B288: ${inline} inline and ${display} display formulas; seven answered; 283 answered in total, five pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-42.md').catch(() => null))?.isFile()) {
  const route = '/problems/b4a16b6f4b1d292220be481a/';
  const urls = [route, '/problems/4befc8c3dd054a194653ad14/',
    '/problems/collections/lou-analysis/chapters/11/', '/problems/collections/lou-analysis/',
    '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-42.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第四十二批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第四十二批缺少入口');
  for (const url of urls.slice(1, 5))
    if (!html.includes(url)) throw new Error('第四十二批缺少返回链接：' + url);
  if (!directory.includes('317 道已作答 · 5 道暂跳过')
      || !chapter.includes('7 节 · 12 道已作答')
      || !chapter.includes('本章当前收录至习题 11.7.B 第 1 题')
      || !lower.includes('142 道已作答、3 道暂跳过')
      || !html.includes('B116、B148、B180、B247、B261')
      || !lower.includes('B322＝12.4.B 第 1 题') || !previous.includes('283 道已作答'))
    throw new Error('第四十二批当前计数、待核状态或历史进度错误');
  const mapping = [[289,'11.1',1,34],[290,'11.2',1,35],[291,'11.3',1,35],
    [292,'11.4',1,36],[293,'11.5',1,37],[294,'11.5',2,37],[295,'11.5',3,38]];
  for (const [number, section, original, page] of mapping) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !part.includes('**易错条件**') || !part.includes('**基础知识**') || !part.includes('**思路来源**') || !part.includes('**方法总结**')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`)
        || part.includes('**作答状态：** 暂跳过'))
      throw new Error(`第四十二批题面映射、解答结构或状态错误：B${number}`);
  }
  if (!html.includes('/files/problems/lou-analysis-b-42-cm-bea.pdf') || !html.includes('B296＝11.5.B 第 4 题'))
    throw new Error('第四十二批 PDF 附件或下一题错误');
  console.log(`Verified Lou analysis B289–B295: ${inline} inline and ${display} display formulas; seven answered; 290 answered in total, five pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-43.md').catch(() => null))?.isFile()) {
  const route = '/problems/fc3fd711670bf3b3606e6b81/';
  const urls = [route, '/problems/b4a16b6f4b1d292220be481a/',
    '/problems/collections/lou-analysis/chapters/11/', '/problems/collections/lou-analysis/chapters/12/',
    '/problems/collections/lou-analysis/', '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter11, chapter12, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-43.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第四十三批公式渲染不完整');
  for (const page of [previous, chapter11, chapter12, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第四十三批缺少入口');
  if (!directory.includes('12 章 · 317 道已作答 · 5 道暂跳过')
      || !chapter11.includes('7 节 · 12 道已作答') || !chapter12.includes('4 节 · 22 道已作答')
      || !lower.includes('142 道已作答、3 道暂跳过') || !previous.includes('290 道已作答')
      || !html.includes('B116、B148、B180、B247、B261'))
    throw new Error('第四十三批当前或历史进度错误');
  const mapping = [[296,'11.5',4,38],[297,'11.6',1,38],[298,'11.6',2,38],
    [299,'11.6',3,39],[300,'11.7',1,39],[301,'12.1',1,40],[302,'12.1',2,41]];
  for (const [number, section, original, page] of mapping) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    const chapter = section.startsWith('11.') ? chapter11 : chapter12;
    if (!part.includes(`习题 ${section}.B 第 ${original} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${page}`)
        || !/\*\*(?:解|证明(?:一|二)?[^*]*)\*\*/.test(part)
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`)
        || part.includes('**作答状态：** 暂跳过'))
      throw new Error(`第四十三批题面映射、证明或状态错误：B${number}`);
  }
  const tags = [...source.matchAll(/\\qquad\\text\{\((\d+)\)\}/g)].map(m => Number(m[1]));
  if (tags.length !== 37 || tags.some((tag, index) => tag !== index + 1))
    throw new Error('第四十三批公式编号不连续');
  if (!html.includes('/files/problems/lou-analysis-b-43-cm-bea.pdf') || !html.includes('B303＝12.2.B 第 1 题'))
    throw new Error('第四十三批 PDF 附件或下一题错误');
  console.log(`Verified Lou analysis B296–B302: ${inline} inline and ${display} display formulas; seven answered; 297 answered in total, five pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-03.md').catch(()=>null))?.isFile()) {
  // Third batch: ensure every source $...$ and $...$ becomes rendered SVG.
  const src=await fs.readFile('content/problems/lou-analysis-b-03.md','utf8');
  const html=await fs.readFile(path.join(root,'problems','77b1e8aaed293f3c77005e6f','index.html'),'utf8');
  const inline=(src.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(src.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||inline<50||display<20
    ||rendered!==inline+display||renderedDisplay!==display)
    throw new Error('楼分析 B15–B21 公式未全部渲染：'
      +JSON.stringify({inline,display,rendered,renderedDisplay}));
  for(const heading of ['问题 B15','问题 B16','问题 B17','问题 B18','问题 B19','问题 B20','问题 B21']){
    if(!html.includes(heading))throw new Error('题解页面缺少题号：'+heading);
  }
  console.log('Verified Lou analysis B15–B21: all '+(inline+display)+' math expressions rendered.');
}


if ((await fs.stat('content/problems/lou-analysis-b-04.md').catch(()=>null))?.isFile()) {
  // Fourth batch: prohibit raw/unrendered math and verify complete B22–B28 navigation.
  const src=await fs.readFile('content/problems/lou-analysis-b-04.md','utf8');
  const html=await fs.readFile(path.join(root,'problems','73fb9e5f1d74f40bed927fb9','index.html'),'utf8');
  const directory=await fs.readFile(path.join(root,'problems','41e85e430c9d7f84a0863658','index.html'),'utf8');
  const inline=(src.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(src.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(inline!==296||display!==61||rendered!==inline+display||renderedDisplay!==display)
    throw new Error('楼分析 B22–B28 公式未全部渲染：'
      +JSON.stringify({inline,display,rendered,renderedDisplay}));
  for(const heading of ['问题 B22','问题 B23','问题 B24','问题 B25','问题 B26','问题 B27','问题 B28']){
    if(!html.includes(heading))throw new Error('第四批页面缺少题号：'+heading);
  }
  if(!directory.includes('/problems/73fb9e5f1d74f40bed927fb9/'))
    throw new Error('楼分析 B22–B28 未写入题库目录');
  console.log('Verified Lou analysis B22–B28: all '+(inline+display)+' math expressions rendered.');
}

console.log(`Verified ${pages} HTML pages and ${links} local links/assets. No old-host or external runtime dependencies.`);

// Sixth Lou batch: compare source math with rendered output and check navigation.
if ((await fs.stat('content/problems/lou-analysis-b-06.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-06.md','utf8');
  const html=await fs.readFile(path.join(root,'problems','0ce2ad9c1d045270806e755b','index.html'),'utf8');
  const directory=await fs.readFile(path.join(root,'problems','41e85e430c9d7f84a0863658','index.html'),'utf8');
  const previous=await fs.readFile(path.join(root,'problems','e7f87e98efda5bacdd444c79','index.html'),'utf8');
  const prose=source.replace(/```[\s\S]*?```/g,'');
  const inline=(prose.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(prose.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||!Number.isInteger(display)||inline<50||display<20
     ||rendered!==inline+display||renderedDisplay!==display||/katex-error/.test(html))
    throw new Error('楼分析 B36–B42 公式渲染不完整：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  for(let number=36;number<=42;number++){
    if(!html.includes(`id="问题-b${number}"`)||!source.includes(`习题 2.4.B 第 ${number-31} 题`))
      throw new Error('第六批题号或原题映射缺失：B'+number);
  }
  for(const page of [directory,previous])if(!page.includes('/problems/0ce2ad9c1d045270806e755b/'))
    throw new Error('第六批未接入总目录或上一批导航');
  if(!source.includes('下一批起点：习题 2.4.B 第 12 题'))throw new Error('第六批后续起点错误');
  console.log(`Verified Lou analysis B36–B42: ${inline} inline and ${display} display formulas; all seven headings and batch links.`);
}

// Seventh Lou batch: verify every formula, original problem and navigation route.
if ((await fs.stat('content/problems/lou-analysis-b-07.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-07.md','utf8');
  const route='/problems/8bf5d892fb2fadbffdaa8f2b/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const prose=source.replace(/```[\s\S]*?```/g,'');
  const inline=(prose.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(prose.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||display!==27||rendered!==inline+display
     ||renderedDisplay!==display||/katex-error/.test(html))
    throw new Error('楼分析 B43–B49 公式渲染不完整：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/2/index.html'),'utf8');
  for(let n=43;n<=49;n++){
    if(!html.includes(`id="问题-b${n}"`)||!source.includes(`习题 2.4.B 第 ${n-31} 题`)
       ||!chapter.includes(`${route}#问题-b${n}`))
      throw new Error('第七批题号、原题映射或章节入口缺失：B'+n);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/0ce2ad9c1d045270806e755b/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第七批未接入资料页、上一批或批次目录：'+file);
  }
  if(!source.includes('下一批从习题 2.4.B 第 19 题开始'))throw new Error('第七批后续起点错误');
  console.log(`Verified Lou analysis B43–B49: ${inline} inline and ${display} display formulas; seven original numbers, chapter entries and batch links.`);
}

// Eighth Lou batch crosses sections; check rendered math and both navigation levels.
if ((await fs.stat('content/problems/lou-analysis-b-08.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-08.md','utf8');
  const route='/problems/6e82c6e274a8f219f40720c7/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||display===0||rendered!==inline+display
     ||renderedDisplay!==display||/katex-error/.test(html)||/\\[\[\]()]/.test(source))
    throw new Error('楼分析 B50–B56 公式渲染不完整：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/2/index.html'),'utf8');
  for(let n=50;n<=56;n++){
    const section=n<=51?'2.4':'2.5',original=n<=51?n-31:n-51;
    if(!html.includes('id="问题-b'+n+'"')||!source.includes('习题 '+section+'.B 第 '+original+' 题')
       ||!chapter.includes(route+'#问题-b'+n))
      throw new Error('第八批题号、原题映射或章节入口缺失：B'+n);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/8bf5d892fb2fadbffdaa8f2b/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第八批未接入资料页、上一批或批次目录：'+file);
  }
  if(!source.includes('下一批从习题 2.6.B 第 1 题开始'))throw new Error('第八批后续起点错误');
  console.log('Verified Lou analysis B50–B56: '+inline+' inline and '+display+' display formulas; seven original numbers, chapter entries and batch links.');
}

// Ninth Lou batch crosses from positive series to general series.
if ((await fs.stat('content/problems/lou-analysis-b-09.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-09.md','utf8');
  const route='/problems/66783d8d0bfbf0815b31a433/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||display===0||rendered!==inline+display
     ||renderedDisplay!==display||/katex-error/.test(html)||/\\[\[\]()]/.test(source))
    throw new Error('楼分析 B57–B63 公式渲染不完整：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  const chapter=await fs.readFile(path.join(root,'problems/collections/lou-analysis/chapters/2/index.html'),'utf8');
  for(let n=57;n<=63;n++){
    const section=n<=59?'2.6':'2.7',original=n<=59?n-56:n-59;
    if(!html.includes('id="问题-b'+n+'"')||!source.includes('习题 '+section+'.B 第 '+original+' 题')
       ||!chapter.includes(route+'#问题-b'+n))
      throw new Error('第九批题号、原题映射或章节入口缺失：B'+n);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/6e82c6e274a8f219f40720c7/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第九批未接入资料页、上一批或批次目录：'+file);
  }
  if(!source.includes('下一批从习题 2.7.B 第 5 题开始'))throw new Error('第九批后续起点错误');
  console.log('Verified Lou analysis B57–B63: '+inline+' inline and '+display+' display formulas; seven original numbers, chapter entries and batch links.');
}

// Tenth Lou batch crosses chapters; all seven proofs must render and be indexed.
if ((await fs.stat('content/problems/lou-analysis-b-10.md').catch(()=>null))?.isFile()) {
  const source=await fs.readFile('content/problems/lou-analysis-b-10.md','utf8');
  const route='/problems/bba0529edd7210df6fd8f51a/';
  const html=await fs.readFile(path.join(root,route,'index.html'),'utf8');
  const inline=(source.match(/(?<!\$)\$(?!\$)/g)||[]).length/2;
  const display=(source.match(/^\s*\$\$\s*$/gm)||[]).length/2;
  const rendered=(html.match(/class="latex-svg"/g)||[]).length;
  const renderedDisplay=(html.match(/class="katex-display"/g)||[]).length;
  if(!Number.isInteger(inline)||display===0||rendered!==inline+display
     ||renderedDisplay!==display||/katex-error/.test(html)||/\\[\[\]()]/.test(source))
    throw new Error('楼分析 B64–B70 公式渲染不完整：'+JSON.stringify({inline,display,rendered,renderedDisplay}));
  for(const [number,section,original,page] of [[64,'2.7',5,15],[65,'2.7',6,15],[66,'3.1',1,16],[67,'3.1',2,16],[68,'3.1',3,16],[69,'3.1',4,17],[70,'3.2',1,18]]){
    const chapter=await fs.readFile(path.join(root,`problems/collections/lou-analysis/chapters/${section[0]}/index.html`),'utf8');
    const problem=source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0];
    if(!html.includes(`id="问题-b${number}"`)||!problem?.includes(`习题 ${section}.B 第 ${original} 题`)
       ||!problem.includes(`楼分析习题-v1.pdf#page=${page}`)||!chapter.includes(`${route}#问题-b${number}`))
      throw new Error('第十批题号、原题页码或章节入口缺失：B'+number);
  }
  for(const file of ['problems/41e85e430c9d7f84a0863658/index.html','problems/66783d8d0bfbf0815b31a433/index.html','problems/collections/lou-analysis/index.html']){
    if(!(await fs.readFile(path.join(root,file),'utf8')).includes(route))
      throw new Error('第十批未接入资料页、上一批或总目录：'+file);
  }
  if(!source.includes('下一批从习题 3.2.B 第 2 题开始'))throw new Error('第十批后续起点错误');
  for(const chapter of [2,3])if(!html.includes(`/problems/collections/lou-analysis/chapters/${chapter}/`))throw new Error('第十批缺少跨章导航');
  console.log(`Verified Lou analysis B64–B70: ${inline} inline and ${display} display formulas; seven original numbers, PDF pages, both chapters and batch links.`);
}


if ((await fs.stat('content/problems/lou-analysis-b-44.md').catch(() => null))?.isFile()) {
  const route = '/problems/d56adfe81ae76fbd7cfa394a/';
  const urls = [route, '/problems/fc3fd711670bf3b3606e6b81/',
    '/problems/collections/lou-analysis/chapters/12/', '/problems/collections/lou-analysis/',
    '/problems/149ff60b32b01ff69feab8a4/', '/problems/41e85e430c9d7f84a0863658/'];
  const [html, previous, chapter, directory, lower, upper] = await Promise.all(
    urls.map(url => fs.readFile(path.join(root, url, 'index.html'), 'utf8')));
  const source = await fs.readFile('content/problems/lou-analysis-b-44.md', 'utf8');
  const inline = (source.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
  const display = (source.match(/^\s*\$\$\s*$/gm) || []).length / 2;
  if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
      || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
    throw new Error('第四十四批公式渲染不完整');
  for (const page of [previous, chapter, directory, lower, upper])
    if (!page.includes(route)) throw new Error('第四十四批缺少入口');
  if (!directory.includes('12 章 · 317 道已作答 · 5 道暂跳过')
      || !chapter.includes('4 节 · 22 道已作答') || !lower.includes('142 道已作答、3 道暂跳过')
      || !previous.includes('297 道已作答') || !html.includes('B116、B148、B180、B247、B261'))
    throw new Error('第四十四批当前或历史进度错误');
  for (let number = 303; number <= 309; number++) {
    const part = source.split(`## 问题 B${number}\n`)[1]?.split(/^## /m)[0] || '';
    if (!part.includes(`习题 12.2.B 第 ${number - 302} 题`)
        || !part.includes(`楼分析习题-v2.pdf#page=${number === 303 ? 41 : 42}`)
        || !['**题目**', '**基础知识**', '**思路来源**', '**易错条件**'].every(label => part.includes(label))
        || !/\*\*(?:解|证明)\*\*/.test(part) || part.includes('**作答状态：** 暂跳过')
        || !html.includes(`id="问题-b${number}"`) || !chapter.includes(`${route}#问题-b${number}`))
      throw new Error(`第四十四批题面映射、证明结构或目录错误：B${number}`);
  }
  const tags = [...source.matchAll(/\\qquad\\text\{\((\d+)\)\}/g)].map(m => Number(m[1]));
  if (tags.length !== 34 || tags.some((tag, index) => tag !== index + 1))
    throw new Error('第四十四批公式编号不连续');
  if (!html.includes('/files/problems/lou-analysis-b-44.pdf') || !html.includes('B310＝12.2.B 第 8 题'))
    throw new Error('第四十四批 PDF 附件或下一题错误');
  const [pdf, emitted] = await Promise.all([
    fs.readFile('content/problems/lou-analysis-b-44.pdf'),
    fs.readFile(path.join(root, 'files/problems/lou-analysis-b-44.pdf')),
  ]);
  if (!pdf.equals(emitted)) throw new Error('第四十四批发布 PDF 与验收文件不同');
  console.log(`Verified Lou analysis B303–B309: ${inline} inline and ${display} display formulas; seven source mappings, PDF and navigation; 304 answered, five pending.`);
}

if ((await fs.stat('content/problems/lou-analysis-b-46.md').catch(() => null))?.isFile()) {
  const chapter = await fs.readFile(path.join(root, 'problems/collections/lou-analysis/chapters/12/index.html'), 'utf8');
  for (const [batch, id, first, last] of [
    [45, '47f7713369374b8cd908a494', 310, 316],
    [46, '1ab60d9cf10947ee785448c1', 317, 322],
  ]) {
    const route = '/problems/' + id + '/';
    const stem = 'problems/lou-analysis-b-' + batch;
    const html = await fs.readFile(path.join(root, route, 'index.html'), 'utf8');
    const md = await fs.readFile('content/' + stem + '.md', 'utf8');
    const inline = (md.match(/(?<!\$)\$(?!\$)/g) || []).length / 2;
    const display = (md.match(/^\s*\$\$\s*$/gm) || []).length / 2;
    if ((html.match(/class="latex-svg"/g) || []).length !== inline + display
        || (html.match(/class="katex-display"/g) || []).length !== display || html.includes('katex-error'))
      throw new Error('公式渲染数量不符：' + stem);
    for (let n = first; n <= last; n++) {
      if (!html.includes('id="问题-b' + n + '"') || !chapter.includes(route + '#问题-b' + n))
        throw new Error('章节目录或题号锚点缺失：B' + n);
    }
    const pdf = await fs.readFile('content/' + stem + '.pdf');
    const emitted = await fs.readFile(path.join(root, 'files', stem + '.pdf'));
    if (!html.includes('/files/' + stem + '.pdf') || !pdf.equals(emitted))
      throw new Error('PDF 下载链接或发布文件错误：' + stem);
    console.log('Verified Lou B' + first + '–B' + last + ': ' + (inline + display) + ' formulas, anchors and PDF.');
  }
}

// Pages runs on Ubuntu with Chrome preinstalled. The offline readers are
// validated on the rendered directory pages before upload, then again live.
if(process.env.GITHUB_ACTIONS==='true' || process.env.PLAYWRIGHT_MODULE){
  await import('./preflight-knowledge-readers.mjs');
}
