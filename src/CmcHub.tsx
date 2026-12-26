import React from 'react';

export const cmcHubUrl='/math/cmc/';
export const cmcHubTitle='全国大学生数学竞赛专区';
const reader=cmcHubUrl+'reader.html';
const bundle=cmcHubUrl+'cmc-complete.zip';

// Each round starts at card 01. The separate challenge link uses the card
// number, while its label preserves the original paper's question number.
const rounds=[
  [5,11,'5-04','第 4 题','多项式实根与最优常数'],
  [6,14,'6-12','解答题第 8 题','矩阵分裂与能量估计'],
  [7,13,'7-10','解答题第 6 题','测地曲率与平行移动'],
  [8,13,'8-07','解答题第 3 题','傅里叶变换与反演'],
  [9,13,'9-06','解答题第 2 题','矩阵交换子与同时三角化'],
  [10,13,'10-06','解答题第 2 题','迹零矩阵的幂零分解'],
  [11,13,'11-11','解答题第 7 题','等温坐标与高斯曲率'],
  [12,13,'12-07','解答题第 3 题','凹函数与反常积分'],
  [13,13,'13-10','解答题第 6 题','有限群与子群计数'],
  [14,13,'14-07','解答题第 3 题','反函数求导与导数介值性'],
  [15,13,'15-12','解答题第 8 题','泊松过程与扩散极限'],
  [16,13,'16-08','解答题第 4 题','康托集与完全不连通集'],
  [17,13,'17-06','解答题第 2 题','正定矩阵与行列式不等式'],
] as const;

// Hashes use the published training order, starting at one.
const groups=[
  ['极限、微分估计与迭代',22],
  ['矩阵的秩、相似与二次型',27],
  ['数值迭代、逼近与稳定性',13],
  ['概率分布与随机极限',13],
  ['群作用、理想与有限域',13],
  ['积分换序、对称性与不等式',15],
  ['测度构造与积分收敛',13],
  ['曲率、标架与测地线',13],
  ['全纯函数、圆盘映射与零点',13],
  ['空间轨迹与二次曲面',14],
  ['常微分方程与比较法',7],
  ['行列式与多项式的根',5],
] as const;

const sections=[
  ['index','逐题索引与考点频次'],['level','难度分层'],['years','命题变化'],
  ['course','课程挂靠'],['plan','专题训练顺序'],
] as const;

export function CmcEntry({inside=false}:{inside?:boolean}){
  return <nav className="knowledge-entry" aria-label="全国大学生数学竞赛决赛高年级组资料">
    <div className="knowledge-intro">
      <a href={inside?reader+'#q/5-01':cmcHubUrl} target={inside?'_blank':undefined} rel={inside?'noopener':undefined}>
        <svg viewBox="0 0 32 32" aria-hidden="true" width="31" height="31">
          <path d="M2 7Q9 5 16 10Q23 5 30 7V25Q23 23 16 28Q9 23 2 25ZM16 10V28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          <path d="M20 5l6-1v14l-3-2.6-3 3Z" fill="#D97757"/>
        </svg>
        <span>{inside?'在线阅读真题与解答':cmcHubTitle}</span>
      </a>
      <span className="knowledge-count">决赛高年级组 · 第 5—17 届 · 168 题</span>
    </div>
    <a className="knowledge-download" href={bundle} download="CMC决赛高年级组_全套资料.zip">下载全套资料 ZIP</a>
  </nav>;
}

export function CmcHub(){
  return <section className="wrap math-page">
    <header className="page-heading">
      <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a><span>/</span><span>数学竞赛</span></div>
      <h1>{cmcHubTitle}</h1>
      <p>按届次从第一题开始，或按专题集中练习。每题都可以对照原题、解答和对应的课程章节。</p>
    </header>
    <CmcEntry inside/>
    <nav className="section-tabs" aria-label="真题分析与课程安排">
      {sections.map(([id,title])=><a key={id} href={reader+'#'+id} target="_blank" rel="noopener">{title}</a>)}
    </nav>
    <nav className="section-tabs" aria-label="分册下载">
      <a href={cmcHubUrl+'training.pdf'} download="CMC决赛高年级组_训练册.pdf">下载训练册 PDF</a>
      <a href={cmcHubUrl+'solutions.pdf'} download="CMC决赛高年级组_逐题解答.pdf">下载逐题解答 PDF</a>
      <a href={reader} download="CMC决赛高年级组_真题与解答.html">下载离线网页版</a>
    </nav>
    <div className="math-grid">
      <section className="math-shelf" aria-labelledby="cmc-rounds">
        <div className="section-heading"><h2 id="cmc-rounds">按届次读题</h2><span>{rounds.length} 届</span></div>
        <ul>{rounds.map(([edition,count])=><li key={edition}>
          <a href={reader+'#q/'+edition+'-01'} target="_blank" rel="noopener">
            <span>第 {edition} 届 · 决赛高年级组</span><span>{count} 题</span>
          </a>
        </li>)}</ul>
      </section>
      <section className="math-shelf" aria-labelledby="cmc-groups">
        <div className="section-heading"><h2 id="cmc-groups">按专题训练</h2><span>{groups.length} 组</span></div>
        <ul>{groups.map(([title,count],i)=><li key={title}>
          <a href={reader+'#group/'+(i+1)} target="_blank" rel="noopener">
            <span>{String(i+1).padStart(2,'0')}　{title}</span><span style={{whiteSpace:'nowrap'}}>{count} 题</span>
          </a>
        </li>)}</ul>
      </section>
    </div>
    <section className="math-shelf" aria-labelledby="cmc-challenges">
      <div className="section-heading"><h2 id="cmc-challenges">每届一道挑战题</h2><a href={reader+'#level'} target="_blank" rel="noopener">查看选题理由</a></div>
      <ul>{rounds.map(([edition,,id,number,topic])=><li key={id}>
        <a href={reader+'#q/'+id} target="_blank" rel="noopener">
          <span>第 {edition} 届 · {number}</span><span>{topic}</span>
        </a>
      </li>)}</ul>
    </section>
    <nav className="support-links" aria-label="历届试卷与分析">
      <a href="/problems/collections/cmc-mathematics/">第 1—17 届初赛与决赛试卷目录</a>
      <a href="/cmc/senior-finals.html">高年级组真题分析原版</a>
    </nav>
  </section>;
}
