import {KnowledgeReaderLinks} from './KnowledgeReaderLinks';
import {MathLabel} from './MathLabel';
import {CourseChapter,CourseRow,CourseSection} from './CourseToc';
import type {PublicEntry} from './content';
import {entryUrl} from './model';
import catalog from './differentialGeometryCatalog.json';
export const differentialGeometryUrl='/math/differential-geometry/';
export const differentialGeometryTitle='微分几何';
export function DifferentialGeometryDirectory({items}:{items:PublicEntry[]}) {
  const notes=new Map(items.filter(e=>e.sourcePath.startsWith('notes/differential-geometry/')).map(e=>[e.sourcePath,e]));
  const sections=catalog.chapters.flatMap(c=>c.sections);
  const accepted=sections.filter(s=>s.acceptance==='accepted'&&notes.has(s.sourcePath));
  const next=sections.find(s=>!notes.has(s.sourcePath));
  const intro=notes.get(catalog.introduction.sourcePath);
  const review=notes.get('notes/differential-geometry/review.md');
  return <article className="wrap article-shell" data-page-style="s">
    <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a></div>
    <div className="reading-page">
      <header className="article-header"><h1>微分几何</h1><p>从标架与不变量，走向曲线、曲面和内蕴几何</p></header>
      <KnowledgeReaderLinks slug="differential-geometry"/>
      <div className="prose na-course">
        <p>依据《微分几何1.pdf》的原章节次序，逐节建立定义、完整证明、思想分析、例题与习题解答。网页和 A4 PDF 使用同一数学正文。网页沿用 S 样式。绪论、§1.1 和 §2.2 使用 CM bea，§1.2 使用 NT，§2.1、§2.3—§2.8、§3.1—§3.6、§4.1—§4.6、§5.1—§5.5、§6.1—§6.9 和 §7.1—§7.6 使用标准 Computer Modern。第二章起已发布各节的 PDF 均沿用指定参考讲义版式。</p>
        <p><strong>正文验收进度：{accepted.length} / {catalog.total} 节</strong>。已编写并提供入口：{sections.filter(s=>notes.has(s.sourcePath)).length} 节。{next?<>下一节：§{next.number}《{next.title}》。</>:accepted.length===catalog.total?<>七章正文均已验收。</>:<>七章正文已提供，待验收 {catalog.total-accepted.length} 节。</>}</p>
        <p>绪论单独记录：{intro?(catalog.introduction.acceptance==='accepted'?'已验收':'已提供，待线上验收'):'未发布'}；附录 0 / 3。未发布条目没有空页面链接。</p>
        <nav className="lecture-toc-shortcuts" aria-label="课程入口">{intro&&<a href={entryUrl(intro)+'/'}>绪论与知识框架</a>}{intro?.attachmentPath&&<a href={'/files/'+intro.attachmentPath}>绪论 PDF</a>}{review&&<a href={entryUrl(review)+'/'}>数学校审与勘误</a>}<a href="https://github.com/ZJ139/coffee-and-infinity/blob/main/docs/differential-geometry/BUILD-CHECKLIST.md">课程建设清单</a></nav>
        <h2>知识框架</h2>
        <p>标架与向量函数建立语言；曲线论用 Frenet 方程联系曲率、挠率与存在唯一性；曲面两基本形式分别记录度量和弯曲；Gauss–Codazzi 方程检验可积性；测地线、平行移动和 Gauss–Bonnet 转向内蕴与整体；活动标架和外微分统一这些计算。</p>
        <h2>章节目次</h2>
        <nav className="lecture-toc-shortcuts" aria-label="微分几何章节目次">{catalog.chapters.map(c=><a key={c.number} href={'#chapter-'+c.number}>第{c.number}章</a>)}<a href="#appendices">附录</a></nav>
        {catalog.chapters.map(chapter=><CourseChapter key={chapter.number} id={'chapter-'+chapter.number}
          title={'第'+chapter.number+'章　'+chapter.title} open={chapter.sections.some(s=>notes.has(s.sourcePath))}>
          {chapter.sections.map(s=>{
            const note=notes.get(s.sourcePath);
            const status=note?(s.acceptance==='accepted'?'网页与 PDF 已验收':'已提供，待线上验收'):'未发布';
            return <CourseSection key={s.number} number={s.number} title={s.title}
              note={note} page={s.page} status={status}/>;
          })}
        </CourseChapter>)}
        <CourseChapter id="appendices" title="附录">
          {catalog.appendices.map(a=><CourseRow key={a.number} page={a.page}>附录 {a.number}　{a.title}</CourseRow>)}
        </CourseChapter>
        <p>§7.3 的“三维欧氏空间”对应教材标题中的 <MathLabel text="E³"/>；附录 C 的教材原题为“用 MATHEMATICA 做的课件”。只规范显示文字，保留原章、节顺序与内容范围。</p>
      </div>
    </div>
  </article>;
}
