import {KnowledgeReaderLinks} from './KnowledgeReaderLinks';
import {CourseChapter,CourseRow,CourseSection} from './CourseToc';
import type {PublicEntry} from './content';
import {entryUrl} from './model';
import catalog from './abstractAlgebraCatalog.json';

export const abstractAlgebraUrl = '/math/abstract-algebra/';
export const abstractAlgebraTitle = '抽象代数';

export function AbstractAlgebraDirectory({items}:{items:PublicEntry[]}) {
  const notes = new Map(items.filter(e=>e.sourcePath.startsWith('notes/abstract-algebra/')).map(e=>[e.sourcePath,e]));
  const intro = notes.get(catalog.introduction.sourcePath);
  const review = notes.get('notes/abstract-algebra/review.md');
  const sections = catalog.chapters.map(chapter=>chapter.sections).flat();
  const published = sections.filter(s=>notes.has(s.sourcePath));
  const accepted = published.filter(s=>s.acceptance==='accepted' && notes.get(s.sourcePath)?.attachmentPath);
  const next = sections.find(s=>!notes.has(s.sourcePath));
  return <article className="wrap article-shell" data-page-style="s">
    <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a></div>
    <div className="reading-page">
      <header className="article-header">
        <h1>{abstractAlgebraTitle}</h1>
        <p>从集合与映射到群、环与域</p>
      </header>
      <KnowledgeReaderLinks slug="abstract-algebra"/>
      <div className="prose na-course" data-page-style="s">
        <p>按 Lichao 讲义的六章 30 节顺序研读，选用 Yao 讲义补充证明与练习。页码对应主教材的印刷页，星号沿用原书标记。</p>
        <nav className="lecture-toc-shortcuts" aria-label="课程入口">
          {intro&&<a href={entryUrl(intro)+'/'}>绪论与知识框架</a>}
          {intro?.attachmentPath&&<a href={'/files/'+intro.attachmentPath}>绪论 PDF</a>}
          {review&&<a href={entryUrl(review)+'/'}>数学校审与勘误</a>}
          <a href="https://github.com/ZJ139/coffee-and-infinity/blob/main/docs/abstract-algebra/BUILD-CHECKLIST.md">课程建设清单</a>
        </nav>
        <p><strong>正文验收进度 {accepted.length} / {catalog.total} 节</strong>　已提供 {published.length} 节。{next&&<>下一节 §{next.number} {next.title}。</>}
          {intro&&<>绪论单列，{catalog.introduction.acceptance==='accepted' && intro.attachmentPath?'已验收':'待线上验收'}。</>}
        </p>
        <h2>章节目次</h2>
        <nav className="lecture-toc-shortcuts" aria-label="抽象代数章节目次">
          {catalog.chapters.map(c=><a key={c.number} href={'#chapter-'+c.number}>第{c.number}章</a>)}
        </nav>
        {catalog.chapters.map(chapter=><CourseChapter key={chapter.number} id={'chapter-'+chapter.number}
          title={'第'+chapter.number+'章　'+chapter.title} open={chapter.sections.some(s=>notes.has(s.sourcePath))}>
          {chapter.sections.map(s=>{
            const note=notes.get(s.sourcePath);
            const status=note?(s.acceptance==='accepted'&&note.attachmentPath?'网页与 PDF 已验收':'待线上验收'):'未发布';
            return <CourseSection key={s.number} number={s.number} title={s.title+('starred' in s&&s.starred?' *':'')}
              note={note} page={s.page} status={status}/>;
          })}
          <CourseRow page={chapter.exercisePage}>本章习题</CourseRow>
          <details className="course-supplement">
            <summary>本章问题与习题解答</summary>
            <p>{chapter.question}</p>
            {chapter.sections.map(s=>{
              const note=notes.get(s.sourcePath);
              return <div key={s.number} id={'resources-'+s.number.replace('.','-')}>
                <strong>§{s.number} {s.title}</strong>
                {'exercises' in s&&s.exercises&&<>　习题{'一二三四五六'[chapter.number-1]}第 {s.exercises} 题</>}
                {note&&<nav className="lecture-toc-shortcuts" aria-label={'§'+s.number+' 学习资料'}>
                  {'exerciseAnchor' in s&&s.exerciseAnchor&&<a href={entryUrl(note)+'/#'+s.exerciseAnchor}>{'exerciseLabel' in s?s.exerciseLabel:'教材习题全解'}</a>}
                  {'challengeAnchor' in s&&s.challengeAnchor&&<a href={entryUrl(note)+'/#'+s.challengeAnchor}>原创进阶问题</a>}
                </nav>}
              </div>;
            })}
          </details>
        </CourseChapter>)}
      </div>
      <div className="article-end"><a href="/math/">返回数学总览</a></div>
    </div>
  </article>;
}
