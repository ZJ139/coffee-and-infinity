import {KnowledgeReaderLinks} from './KnowledgeReaderLinks';
import {CourseChapter,CourseRow} from './CourseToc';
import book from '../assets/knowledge-readers/ordinary-differential-equations.json';

export const odeUrl='/math/'+book.key+'/';
export function OdeDirectory(){
  return <article className="wrap article-shell" data-page-style="s">
    <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a></div>
    <div className="reading-page">
      <header className="article-header">
        <h1>{book.name}</h1>
        <p>五个专题 · 19 条定理 · 15 道例题 · 20 道自测</p>
      </header>
      <KnowledgeReaderLinks slug="ordinary-differential-equations"/>
      <div className="prose na-course">
        <p>为什么给定振子的初始位置和速度，运动就唯一确定了，而给定两个时刻的位置却可能无解？从这个问题出发，逐步学习怎样求解、判断稳定性和读相图。</p>
        <nav className="lecture-toc-shortcuts" aria-label="讲义与源码下载">
          <a href={odeUrl+'lecture.pdf'} download="常微分方程专题讲义.pdf">下载 PDF 讲义</a>
          <a href={odeUrl+'lecture.tex'} download="常微分方程专题讲义.tex">下载 LaTeX 源码</a>
          <a href={odeUrl+'lecture.pdf'} target="_blank" rel="noopener">预览 PDF</a>
        </nav>
        <h2>章节目次</h2>
        {book.chapters.map((ch,i)=><CourseChapter key={ch} id={'chapter-'+(i+1)}
          title={'第'+(i+1)+'章　'+ch} open>
          {book.secs.filter(s=>s.ch===i+1).map(s=>
            <CourseRow key={s.n} id={'section-'+s.n.replace('.','-')} resource={'例 '+s.n}>
              <a href={'/knowledge/'+book.key+'.html?section='+s.n} target="_blank" rel="noopener">§{s.n} {s.title}</a>
            </CourseRow>)}
        </CourseChapter>)}
      </div>
      <div className="article-end"><a href="/math/">返回数学总览</a></div>
    </div>
  </article>;
}

