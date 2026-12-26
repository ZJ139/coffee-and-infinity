import {CourseChapter,CourseRow} from './CourseToc';
import {MathLabel} from './MathLabel';
import book from '../assets/yau-algebra/book.json';

export const yauAlgebraUrl='/math/yau/algebra-number-theory/';
export const yauAlgebraReader=yauAlgebraUrl+'reader.html';
const reader=yauAlgebraReader;
const exercises=book.less.reduce((sum,l)=>sum+l.questions.length,0);
const count=book.topics.length+' 章 · '+book.less.length+' 讲';

export function YauAlgebraLinks(){
  return <nav className="knowledge-entry" aria-label="丘赛代数与数论讲义">
    <div className="knowledge-intro">
      <a href={reader} data-open-yau="true" target="_blank" rel="noopener">
        <svg viewBox="0 0 32 32" aria-hidden="true" width="31" height="31">
          <path d="M2 7Q9 5 16 10Q23 5 30 7V25Q23 23 16 28Q9 23 2 25ZM16 10V28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          <path d="M20 5l6-1v14l-3-2.6-3 3Z" fill="#D97757"/>
        </svg>
        在线阅读
      </a>
      <span className="knowledge-count">{count} · {exercises} 道练习 · {book.exam.length} 套综合卷</span>
    </div>
    <a className="knowledge-download" href={reader} download="丘赛代数与数论_自学讲义.html">下载网页版</a>
  </nav>;
}

export function YauAlgebraDirectory(){
  return <article className="wrap article-shell" data-page-style="s">
    <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a><span>/</span><a href="/math/yau/">丘赛专区</a></div>
    <div className="reading-page">
      <header className="article-header">
        <h1>代数与数论</h1>
        <p>丘赛自学讲义　<em lang="en">Algebra and Number Theory</em></p>
      </header>
      <YauAlgebraLinks/>
      <div className="prose na-course">
        <p>从群作用、模的分解和域扩张开始，逐步学习同调代数、交换代数、表示论与 Lie 理论。数论从第 32 讲开始，沿着素数分解、逼近与解析方法，进入数域和局部域。</p>
        <nav className="lecture-toc-shortcuts" aria-label="代数与数论学习入口">
          <a href={reader+'#prep'}>预备知识</a>
          <a href={reader+'#l1'}>从 §1.1 开始</a>
          <a href={reader+'#index'}>大纲索引</a>
          <a href="#chapter-9">数论目录</a>
          <a href={reader+'#exams'}>综合训练</a>
          <a href={reader+'#review'}>复习夹</a>
        </nav>
        <p>每讲有例题和随堂判断，另有 {exercises} 道课后练习与 {book.exam.length} 套综合卷。下载后可离线阅读，学习记录可在复习夹导出。</p>
        <h2>章节目次</h2>
        {book.topics.map((t,k)=><CourseChapter key={t.a} id={'chapter-'+(k+1)} title={'第'+(k+1)+'章　'+t.title} open={k===0}>
          {book.less.slice(t.a-1,t.b).map((lesson,i)=>{
            const n=t.a+i, label=(k+1)+'.'+(i+1);
            return <CourseRow id={'section-'+(k+1)+'-'+(i+1)} key={n} resource={<span>第 {n} 讲</span>}>
              <a href={reader+'#l'+n}>§{label} <MathLabel text={lesson.title}/></a>
            </CourseRow>;
          })}
        </CourseChapter>)}
        <h2>综合训练</h2>
        <nav className="lecture-toc-shortcuts" aria-label="分卷练习">
          {book.exam.map((e,i)=><a href={reader+'#e'+(i+1)} key={i}>卷 {i+1}　{e.title}</a>)}
        </nav>
      </div>
    </div>
  </article>;
}
