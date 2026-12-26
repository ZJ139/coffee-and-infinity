import React from 'react';
import {YauAnalysisEntry} from './YauAnalysisDirectory';
import {YauAlgebraLinks,yauAlgebraReader,yauAlgebraUrl} from './YauAlgebraDirectory';

export const yauUrl='/math/yau/';
const reader=yauUrl+'mathematical-physics.html';
const parts=[
  ['1.01','经典力学','驻作用量、对称性、正则变换',10],
  ['2.01','电动力学','边值问题、介质、电磁波与辐射',11],
  ['3.01','热力学与统计物理','热力学势、系综、量子气体',11],
  ['4.01','量子力学','量子态、角动量、近似与散射',12],
  ['5.01','广义相对论','曲率、引力场方程、黑洞与因果结构',12],
  ['6.01','量子场论','量子化、散射振幅与重整化',13],
] as const;

export function YauDirectory() {
  return <section className="wrap math-page yau-page">
    <header className="page-heading">
      <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a><span>/</span><span>丘赛专区</span></div>
      <h1>丘赛专区</h1>
    </header>
    <nav className="section-tabs" aria-label="丘赛科目">
      <a href="#yau-ant-title">代数与数论</a>
      <a href="#yau-ade-title">分析与微分方程</a>
      <a href="#yau-mp-title">数学物理</a>
    </nav>
    <section aria-labelledby="yau-ant-title">
      <div className="section-heading"><h2 id="yau-ant-title"><a href={yauAlgebraUrl}>代数与数论 · 自学讲义</a></h2></div>
      <p>从群作用、环与模出发，学习域扩张、同调代数、表示论与 Lie 理论。数论从整数与同余起步，逐步进入解析数论、数域与局部域。</p>
      <YauAlgebraLinks/>
      <nav className="section-tabs" aria-label="代数与数论学习工具">
        <a href={yauAlgebraUrl}>章节目次</a>
        {([['prep','预备知识'],['l1','代数第一讲'],['l32','数论第一讲'],['index','大纲索引'],['exams','综合训练']] as const).map(([id,label])=>
          <a key={id} href={yauAlgebraReader+'#'+id} target="_blank" rel="noopener">{label}</a>)}
      </nav>
    </section>
    <YauAnalysisEntry/>
    <section aria-labelledby="yau-mp-title">
      <div className="section-heading"><h2 id="yau-mp-title">数学物理 · 自学讲义</h2></div>
      <p>从自由粒子的轨迹出发，沿着作用量、对称性与守恒律，读到黑洞与量子场的散射。六篇正文另配预备知识和跨篇专题。</p>
      <nav className="knowledge-entry" data-yau-reader="physics" aria-label="数学物理讲义">
        <div className="knowledge-intro">
          <a data-open-reader="true" href={reader} target="_blank" rel="noopener">
            <svg viewBox="0 0 32 32" aria-hidden="true" width="31" height="31">
              <path d="M2 7Q9 5 16 10Q23 5 30 7V25Q23 23 16 28Q9 23 2 25ZM16 10V28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
              <path d="M20 5l6-1v14l-3-2.6-3 3Z" fill="#D97757"/>
            </svg>在线阅读
          </a>
          <span className="knowledge-count">76 讲 · 77 道例题 · 152 道练习 · 6 套自测</span>
        </div>
        <a className="knowledge-download" href={reader} download="丘赛数学物理_自学讲义.html">下载网页版</a>
      </nav>
      <nav className="section-tabs" aria-label="数学物理学习工具">
        {([['guide','自学导读'],['0.01','预备知识'],['map','大纲对照与书目'],['methods','解题方法速查'],['8.01','跨篇专题'],['E1','篇末自测']] as const).map(([id,label])=>
          <a key={id} href={reader+'#'+id} target="_blank" rel="noopener">{label}</a>)}
      </nav>
      <div className="math-grid">{parts.map(([id,name,topics,count],i)=>
        <section className="math-shelf" key={id}>
          <div className="section-heading"><h2><a href={reader+'#'+id} target="_blank" rel="noopener">{name}</a></h2><span>{count} 讲</span></div>
          <p>{topics}</p>
          <a className="room-more" href={reader+'#E'+(i+1)} target="_blank" rel="noopener">{name}自测</a>
        </section>)}</div>
      <p>下载后用浏览器打开即可离线阅读。笔记与进度由当前浏览器保存，可在复习簿中导出或导入。</p>
    </section>
  </section>;
}
