// Add static backlinks to the generated HTML only. The article paths, prose,
// course controls and exercise anchors remain owned by the source courses.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import config from '../site.config.json' with {type:'json'};

const site=new URL(config.siteUrl);
const reader='math/cmc/reader.html';
const directory=new Map([
  ['实变函数','real-functions'],['复变函数','complex-functions'],
  ['抽象代数','abstract-algebra'],['数值分析','numerical-analysis'],
  ['微分几何','differential-geometry']
]);
// Section numbers and titles from ordinary-differential-equations.json.
const ode=new Map([
  ['5-05','§1.2 初值误差与唯一性'],['6-08','§3.3 能量耗散与不变集'],
  ['13-04','§1.2 初值误差与唯一性'],['14-04','§1.1 积分方程与局部存在性'],
  ['15-04','§1.3 解的延拓与有限时间爆破'],['16-04','§1.3 解的延拓与有限时间爆破'],
  ['17-04','§2.3 变系数线性方程组']
]);
// Short labels keep the site navigation free of raw LaTeX and avoid loading
// a second math renderer on existing pages. The reader keeps the full titles.
const concise={
  '6-02':'由几何级数求带权和','6-07':'振荡函数的最优赫尔德指数',
  '7-11':'单侧约束下的最佳积分平均逼近','8-06':'由秩判定交换乘积次序后的相似性',
  '9-01':'递推分块矩阵的秩','9-09':'范数上极限控制下的平方平均收敛',
  '11-10':'排除 180 阶单群','13-02':'二元函数的幂指型极限',
  '13-03':'由矩阵平移后的幂零性求行列式','13-10':'素数幂阶子群的计数同余',
  '13-13':'求特征值的 QR 迭代及收敛前提','14-01':'参数曲线在指定点的切线',
  '14-06':'矩阵多项式的局部逆构造','14-13':'LU 分解的代价及唯一性判据',
  '15-06':'用秩之和刻画四次幂为单位阵的矩阵','15-10':'素数幂阶群中各阶正规子群的存在性'
};
const shortSections={
  '实变函数 §1.4':'欧氏空间中的拓扑与博雷尔集',
  '实变函数 §4.1':'幂次可积函数空间','实变函数 §4.2':'平方可积函数空间',
  '高代绿皮 §1.3':'行列式的定义','数值分析 §2.3':'LU 分解','数值分析 §5.7':'QR 算法'
};
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const style='<style id="cmc-chapter-style">'+
  '.cmc-chapter{margin:1.5em 0 1em;padding:.28em .85em;box-sizing:border-box;max-width:100%;border:2px solid #D97757;border-radius:var(--corner-radius,8px);background:#fff;color:#141413;font:inherit;font-size:var(--reading-size,20px);line-height:var(--reader-line,1.6);overflow-wrap:anywhere}'+
  '.cmc-chapter>summary{cursor:pointer;color:#10136B;min-height:44px;align-content:center;font:inherit}'+
  '.cmc-chapter>summary:focus-visible{outline:2px solid #D97757;outline-offset:2px;border-radius:var(--corner-radius,8px)}'+
  '.cmc-chapter .cmc-unit{padding:.55em 0 .3em;break-inside:avoid}'+
  '.cmc-chapter .cmc-name{color:#10136B;line-height:1.45}'+
  '.cmc-chapter .cmc-unit>a{display:block;box-sizing:border-box;min-height:44px;align-content:center;padding:.3em 0;font:inherit;color:#141413}'+
  '.cmc-chapter .cmc-unit>a:is(:hover,:focus-visible){color:#A9482A}'+
  '.cmc-chapter .cmc-where{color:#A9482A}'+
  '@media print{.cmc-chapter{display:none}}</style>';

function chapterTitle(label,id){
  if(label.startsWith('常微分方程') && ode.has(id))return ode.get(id);
  const m=label.match(/^(\S+).*?(§\d+\.\d+)\s*(.*)$/u);
  assert(m,'无法识别竞赛课程节号 '+label);
  return m[2]+' '+(shortSections[m[1]+' '+m[2]]||m[3]);
}
function target(link){
  const u=new URL(link,site);
  assert(u.origin===site.origin&&u.pathname.startsWith(site.pathname),'非本站课程地址 '+link);
  const dir=u.pathname.slice(site.pathname.length);
  assert(/^(?:(?:notes|problems)\/[a-f0-9]{24}|math\/[a-z-]+)\/$/.test(dir),'未知课程路径 '+link);
  return [dir,decodeURIComponent(u.hash.slice(1))];
}
function collect(rows){
  const pages=new Map();
  function add(dir,section,anchor,q,secondary){
    if(!pages.has(dir))pages.set(dir,{groups:new Map(),anchors:new Set(),ids:new Set()});
    const {groups,anchors,ids}=pages.get(dir);
    if(anchor)anchors.add(anchor);
    ids.add(q.id);
    if(!groups.has(section))groups.set(section,new Map());
    const group=groups.get(section);
    if(!group.has(q.id))group.set(q.id,{q,secondary});
  }
  for(const q of rows){
    assert(/^\d{1,2}-\d{2}$/.test(q.id)&&q.link&&q.course,'缺少竞赛题号或章节点 '+q.id);
    for(const [link,label,secondary] of [[q.link,q.course,false],[q.olink,q.other,true]]){
      if(!link)continue;
      const [dir,anchor]=target(link);
      const section=chapterTitle(label,q.id);
      const sectionId='section-'+section.match(/^§(\d+\.\d+)/)[1].replace('.','-');
      add(dir,section,anchor|| (dir==='math/ordinary-differential-equations/'?sectionId:''),q,secondary);
      const slug=directory.get(label.split(/\s+/)[0]);
      if(slug && dir.startsWith('notes/'))add('math/'+slug+'/',section,sectionId,q,secondary);
    }
  }
  return pages;
}
function panel(dir,{groups,ids}){
  const src=path.posix.relative(dir,reader);
  const sorted=[...groups].sort(([a],[b])=>a.localeCompare(b,'zh-CN',{numeric:true}));
  const parts=sorted.map(([name,group])=>{
    const entries=[...group.values()].map(({q,secondary})=>{
      const where=q.where==='先修章节'?'概率论先修':secondary?'关联知识':q.where==='相关章'?'相关章节':'';
      const tag=where?'<span class="cmc-where">'+where+' · </span>':'';
      const title=concise[q.id]||q.title;
      assert(!title.includes('$')&&!name.includes('$'),'竞赛导航含未排版公式 '+q.id);
      const href=src+'#q/'+q.id;
      assert.equal(new URL(href,new URL(dir,site)).href,new URL(reader+'#q/'+q.id,site).href);
      return '<a data-cmc-question="'+q.id+'" href="'+href+'">'+tag+
        escape('第'+q.year+'届 · '+q.no+' · '+q.use+'　'+title)+'</a>';
    });
    return '<div class="cmc-unit"><div class="cmc-name">'+escape(name)+'</div>'+entries.join('')+'</div>';
  });
  const label=groups.size>1?'按章节查阅竞赛真题':'本章竞赛真题';
  return '<!--cmc-chapter:start--><details class="cmc-chapter"'+(ids.size<=3?' open':'')+'><summary>'+
    label+' · CMC 决赛高年级组 · '+ids.size+' 题</summary>'+parts.join('')+
    '</details><!--cmc-chapter:end-->';
}

export async function attachCmcCourses(root,rows){
  assert(path.isAbsolute(root),'请提供构建输出的绝对路径');
  assert.equal(new Set(rows.map(q=>q.id)).size,rows.length,'竞赛题号重复');
  const pages=collect(rows);
  const linked=new Set();
  let links=0;
  for(const [dir,page] of pages){
    const file=path.join(root,dir,'index.html');
    const old=await readFile(file,'utf8');
    let html=old.replace(/<!--cmc-chapter:start-->[\s\S]*?<!--cmc-chapter:end-->/g,'')
      .replace(/<style id="cmc-chapter-style">[\s\S]*?<\/style>/g,'');
    for(const anchor of page.anchors)assert(html.includes('id="'+anchor+'"'),'未找到章节 '+dir+'#'+anchor);
    const start=html.indexOf('<div class="reading-page">');
    let at=html.lastIndexOf('<div class="article-end">');
    // Some textbook directories close their reading-page directly after the TOC.
    if(at<0)at=html.lastIndexOf('</div></article>');
    assert(start>=0&&at>start&&html.includes('</head>'),'课程页面结构不符 '+dir);
    const block=panel(dir,page);
    html=(html.slice(0,at)+block+html.slice(at)).replace('</head>',style+'</head>');
    for(const id of page.ids){
      assert(html.includes('data-cmc-question="'+id+'"'),'缺少反向链接 '+dir+' '+id);
      linked.add(id);
    }
    links+=(block.match(/data-cmc-question=/g)||[]).length;
    if(old!==html)await writeFile(file,html);
  }
  assert.equal(linked.size,rows.length);
  console.log('CMC 课程反向链接已生成，'+pages.size+' 页，'+links+' 条，覆盖 '+linked.size+' 题。');
  return {pages:pages.size,links,questions:linked.size};
}
