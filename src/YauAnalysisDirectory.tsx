import React from 'react';
import {CourseChapter,CourseRow} from './CourseToc';
import {MathLabel} from './MathLabel';
import lessons from '../assets/yau/analysis/book.json';
import guide from '../assets/yau/analysis/guide.json';

export const yauAnalysisUrl='/math/yau/analysis-differential-equations/';
const reader=yauAnalysisUrl+'reader.html';
const exercises=lessons.reduce((sum,l)=>sum+l.blocks.filter(([tag])=>tag==='练习').length,0);
const exams=guide.parts.length-1;

function AnalysisLinks(){
  return <nav className="knowledge-entry" aria-label="丘赛分析与微分方程讲义">
    <div className="knowledge-intro">
      <a data-open-analysis="true" href={reader} target="_blank" rel="noopener">
        <svg viewBox="0 0 32 32" aria-hidden="true" width="31" height="31">
          <path d="M2 7Q9 5 16 10Q23 5 30 7V25Q23 23 16 28Q9 23 2 25ZM16 10V28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          <path d="M20 5l6-1v14l-3-2.6-3 3Z" fill="#D97757"/>
        </svg>
        在线阅读
      </a>
      <span className="knowledge-count">{lessons.length} 讲 · {lessons.length} 道例题 · {exercises} 道练习 · {exams} 套自测</span>
    </div>
    <a className="knowledge-download" href={reader} download="丘赛分析与微分方程_自学讲义.html">下载网页版</a>
  </nav>;
}

export function YauAnalysisEntry(){
  return <section aria-labelledby="yau-ade-title">
    <div className="section-heading"><h2 id="yau-ade-title"><a href={yauAnalysisUrl}>分析与微分方程 · 自学讲义</a></h2></div>
    <p>热核的峰值在下降，热量去了哪里？从这个问题出发，依次学习实分析、复分析与微分方程，再用五讲综合研习串联三编的方法。</p>
    <AnalysisLinks/>
    <nav className="section-tabs" aria-label="分析与微分方程学习工具">
      <a href={yauAnalysisUrl}>章节目次</a>
      {([['test','入门自测'],['plan','十二周计划'],['R01','实分析'],['C01','复分析'],['D01','微分方程'],['S01','综合研习'],['map','大纲对照'],['final','闭卷自测']] as const).map(([id,label])=>
        <a key={id} href={reader+'#'+id} target="_blank" rel="noopener">{label}</a>)}
    </nav>
  </section>;
}

export function YauAnalysisDirectory(){
  return <article className="wrap article-shell" data-page-style="s">
    <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a><span>/</span><a href="/math/yau/">丘赛专区</a></div>
    <div className="reading-page">
      <header className="article-header">
        <h1>分析与微分方程</h1>
        <p>丘赛自学讲义　<em lang="en">Analysis and Differential Equations</em></p>
      </header>
      <AnalysisLinks/>
      <div className="prose na-course">
        <p>先做九道入门题，找出需要补习的工具。初学可按十二周计划读完三编，复习时可按大纲逐项回到对应讲次。每讲先遮住例题解答独立推导，再做两道练习。</p>
        <nav className="lecture-toc-shortcuts" aria-label="分析与微分方程学习入口">
          <a href={reader+'#test'}>入门自测</a>
          <a href={reader+'#plan'}>十二周计划</a>
          <a href={reader+'#R01'}>从 §1.1 开始</a>
          <a href={reader+'#map'}>大纲对照与书目</a>
          <a href={reader+'#final'}>闭卷自测</a>
          <a href={reader+'#review'}>复习册</a>
        </nav>
        <p>下载的网页可离线阅读。进度、错题和笔记保存在当前浏览器。换设备或切换在线与离线版本时，可在复习册导出并导入学习记录。</p>
        <h2>章节目次</h2>
        {guide.parts.map((name,p)=><CourseChapter key={name} id={'chapter-'+(p+1)} title={guide.cn[p]+'　'+name} open={p===0}>
          {lessons.filter(l=>l.p===p).map((l,i)=>
            <CourseRow key={l.id} id={'section-'+(p+1)+'-'+(i+1)} resource={<span>第 {lessons.indexOf(l)+1} 讲</span>}>
              <a href={reader+'#'+l.id}>§{p+1}.{i+1} <MathLabel text={l.title}/></a>
            </CourseRow>)}
        </CourseChapter>)}
        <h2>分编闭卷自测</h2>
        <p>每编两道题，共 20 分，建议用时 60 分钟。先写出完整证明，再展开评分标准核对。</p>
        <nav className="lecture-toc-shortcuts" aria-label="分编闭卷自测">
          {guide.parts.slice(0,exams).map((name,i)=><a key={name} href={reader+'#final:g'+i}>{name}卷</a>)}
        </nav>
      </div>
    </div>
  </article>;
}
