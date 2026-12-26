import React from 'react';

export const proofHubUrl='/math/proof-methods/';
export const proofHubTitle='数学证明方法专区';
const bookTitle='数学证明的妙法与创造性思路';
const reader=proofHubUrl+'reader.html';
const bundle=proofHubUrl+'proof-methods.zip';

// The reader and the book share the same two-digit section numbers.
const parts=[
  {title:'构造、变换与计数',methods:[
    '直接构造','极端原理','不变量与染色',
    '单调量与势函数','抽屉原理','双计数',
    '概率方法','生成函数','容斥原理',
    '双射与配对','图论建模','随机排列与期望',
  ]},
  {title:'递推、数论与代数',methods:[
    '归纳与加强命题','递推与状态划分','最小反例与无穷递降',
    '韦达跳跃','同余与剩余类','整除与素因子指数',
    '换元与参数化','因式分解与配方','多项式与插值',
    '线性代数的维数法','矩阵的迹与秩','群作用与轨道',
  ]},
  {title:'几何、对称与逻辑',methods:[
    '几何化与反射','坐标化与消元','旋转与相似变换',
    '反演与圆直线互化','对偶与极点极线','对称性与成对消去',
    '排序与局部交换','柯西不等式与正交投影','逆向分析与等价变形',
    '反证法','反例与边界检验','对角线法',
  ]},
  {title:'分析、极限与逼近',methods:[
    '估计与放缩','分割与夹逼','凸性与切线',
    '辅助函数与求导','零点与中值定理','积分表示与换序',
    '望远镜求和与分部求和','紧致性与有限子覆盖','子列与极限点',
    '一致收敛与交换极限','完备性与压缩映射','稠密性与逼近',
  ]},
  {title:'代数与分析的综合方法',methods:[
    '谱分解与不变子空间','选基与分块消元','商结构与核像稳定',
    '利用幂零性作有限展开','测度控制与几乎处处收敛','覆盖与零测集',
    '局部化与拼接','微分不等式与比较','最大模原理与消去零点',
    '归一化与圆盘自同构','正交性与系数提取','边界比较与零点稳定性',
  ]},
];
const methodNames=parts.flatMap(part=>part.methods);

const sections=[
  ['find','检索题目与方法'],['saved','我的收藏'],['quick','方法速查表'],
  ['paths','按题目条件选方法'],['guide','方法联系与尝试顺序'],['answers','练习解答'],['sources','题源与参考书'],
] as const;

const examples=[
  ['01','一百万个位置中的平移','IMO 2003'],
  ['04','五边形上的负数操作','IMO 1986'],
  ['06','评委意见的一致率','IMO 1998'],
  ['16','平方商问题','IMO 1988'],
  ['19','消去循环乘积条件','IMO 2000'],
  ['26','球面截出定长弦','CMC 第 6 届'],
  ['30','对角线上被迫出现的数字','CMC 第 12 届'],
  ['39','根式分母的共同切点','IMO 2001'],
  ['45','步长趋零的迭代','CMC 第 16 届'],
  ['49','两个投影之和的行列式','CMC 第 11 届'],
  ['54','临界点的像有多大','CMC 第 15 届'],
  ['60','单叶函数的极限','CMC 第 12 届'],
] as const;

export function ProofEntry({inside=false}:{inside?:boolean}){
  return <nav className="knowledge-entry" aria-label={bookTitle}>
    <div className="knowledge-intro">
      <a href={inside?reader+'#m/01':proofHubUrl} target={inside?'_blank':undefined} rel={inside?'noopener':undefined}>
        <svg viewBox="0 0 32 32" aria-hidden="true" width="31" height="31">
          <path d="M2 7Q9 5 16 10Q23 5 30 7V25Q23 23 16 28Q9 23 2 25ZM16 10V28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          <path d="M20 5l6-1v14l-3-2.6-3 3Z" fill="#D97757"/>
        </svg>
        <span>{inside?'从第一节开始阅读':proofHubTitle}</span>
      </a>
      <span className="knowledge-count">60 种方法 · 120 道例题 · 60 道练习</span>
    </div>
    <a className="knowledge-download" href={bundle} download={bookTitle+'.zip'}>下载全套资料 ZIP</a>
  </nav>;
}

export function ProofHub(){
  return <section className="wrap math-page">
    <header className="page-heading">
      <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a><span>/</span><span>证明方法</span></div>
      <h1>{proofHubTitle}</h1>
      <p>《{bookTitle}》按思路分为五编。每节先讲如何从题目条件想到一种方法，再用两道例题说明。可以先试做，再展开证明。</p>
    </header>
    <ProofEntry inside/>
    <nav className="section-tabs" aria-label="检索与查阅">
      {sections.map(([id,title])=><a key={id} href={reader+'#'+id} target="_blank" rel="noopener">{title}</a>)}
    </nav>
    <nav className="section-tabs" aria-label="单独下载">
      <a href={proofHubUrl+'proof-methods.pdf'} download={bookTitle+'.pdf'}>下载 PDF</a>
      <a href={proofHubUrl+'proof-methods.tex'} download={bookTitle+'.tex'}>下载 LaTeX 源码</a>
      <a href={reader} download={bookTitle+'_知识阅读器.html'}>下载离线知识阅读器</a>
    </nav>
    <p className="muted">全套资料 ZIP 包含 PDF、LaTeX 源码和原版离线检索网页。</p>
    <div className="math-grid">
      {parts.map(({title,methods},i)=><section className="math-shelf" key={title} aria-labelledby={'proof-part-'+i}>
        <div className="section-heading"><h2 id={'proof-part-'+i}>{title}</h2><span>第{'一二三四五'[i]}编</span></div>
        <ul>{methods.map((name,j)=>{
          const number=String(12*i+j+1).padStart(2,'0');
          return <li key={name}>
            <a href={reader+'#m/'+number} target="_blank" rel="noopener"><span>§{number}　{name}</span></a>
          </li>;
        })}</ul>
      </section>)}
      <section className="math-shelf" aria-labelledby="proof-examples">
        <div className="section-heading"><h2 id="proof-examples">从竞赛例题入手</h2><a href={reader+'#sources'} target="_blank" rel="noopener">核对题源</a></div>
        <ul>{examples.map(([id,title,source])=><li key={id}>
          <a href={reader+'#m/'+id} target="_blank" rel="noopener">
            <span>{title}</span><span style={{whiteSpace:'nowrap'}}>{source}</span>
          </a>
        </li>)}</ul>
      </section>
    </div>
    <nav className="support-links" aria-label="练习与复习">
      <a href={reader+'#a/01'} target="_blank" rel="noopener">从第一道练习解答开始</a>
      <a href={reader+'#quick'} target="_blank" rel="noopener">查看全部方法速查表</a>
    </nav>
  </section>;
}

// Count the book once in the global results. Individual problems are searchable in the reader.
export const proofSearchEntry={id:'math/proof-methods',category:'math/proof-methods',text:[proofHubTitle,bookTitle,'构造法 数学归纳法 代换 代数化 分析方法 速查表 竞赛 练习解答',
    ...parts.map(part=>part.title),...methodNames,...examples.flat()].join(' ').toLowerCase()};
export function ProofSearchRow(){
  return <article className="entry-row" data-entry="" data-entry-id={proofSearchEntry.id} data-category={proofSearchEntry.category}
      data-reading-topics="[]">
      <div className="entry-meta"><span>数学</span><span>{proofHubTitle}</span></div>
      <h2><a href={proofHubUrl}>{bookTitle}</a></h2>
      <p>60 种证明方法，含适用信号、120 道例题、60 道练习与解答。可按题目条件选方法或查阅速查表。</p>
    </article>;
}
