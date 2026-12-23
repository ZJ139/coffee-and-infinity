import type {PublicEntry} from './content';
import {entryUrl} from './model';
import catalog from './numericalAnalysisCatalog.json';

export const numericalAnalysisUrl='/math/numerical-analysis/';
export const numericalAnalysisTitle='数值分析';

export function NumericalAnalysisDirectory({items}:{items:PublicEntry[]}) {
  const notes=new Map(items.filter(e=>e.sourcePath.startsWith('notes/numerical-analysis/')).map(e=>[e.sourcePath,e]));
  const intro=notes.get('notes/numerical-analysis/introduction.md');
  const review=notes.get('notes/numerical-analysis/review.md');
  const globalNote=notes.get('notes/numerical-analysis/ch01-s7.md');
  const costNote=notes.get('notes/numerical-analysis/ch02-s6.md');
  const sections=catalog.chapters.flatMap(c=>c.sections);
  const published=sections.filter(s=>notes.has(s.sourcePath));
  const next=sections.find(s=>!notes.has(s.sourcePath));
  const first=published.length ? notes.get(published[0].sourcePath) : undefined;
  return <article className="wrap article-shell" data-page-style="s">
    <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a></div>
    <div className="reading-page">
      <header className="article-header">
        <h1>数值分析</h1>
        <p>Endre Süli 与 David F. Mayers 著，<em lang="en">An Introduction to Numerical Analysis</em>，剑桥大学出版社，2003 年。</p>
      </header>
      <div className="prose na-course">
        <p>一台计算器给出十位小数，你能证明其中几位可靠吗？从一个方程的根出发，学习构造近似、估计误差，再比较算法的稳定性和计算量。</p>
        <nav className="lecture-toc-shortcuts" aria-label="数值分析学习入口">
          {intro&&<a href={entryUrl(intro)+'/'}>课程导读</a>}
          {first&&<a href={entryUrl(first)+'/'}>从 §{published[0].number} 开始</a>}
          {intro?.attachmentPath&&<a href={'/files/'+intro.attachmentPath}>导读 PDF</a>}
          {review&&<a href={entryUrl(review)+'/'}>习题索引与教材校注</a>}
        </nav>
        <p><strong>全书 {catalog.chapters.length} 章，已发布 {published.length} / {catalog.total} 节。</strong>{next&&<>下一节为 §{next.number}《{next.title}》。</>}页码均为教材印刷页码。</p>
        <section className="na-demo" id="experiment" aria-label="开方实验">
          <h2>同一个初值，两种开方法</h2>
          <p>从 2 出发求 2 的正平方根。甲用 2 除以当前值，乙取当前值与这个商的平均数。试着往后算几步。</p>
          <div className="na-controls" hidden>
            <button type="button" data-back="">上一步</button>
            <span data-step="">第 0 步</span>
            <button type="button" data-next="">下一步</button>
          </div>
          <div aria-live="polite" aria-atomic="true" data-results="">
            <div>甲　直接取商　<span data-a="">2</span></div>
            <div>乙　取平均数　<span data-b="">2</span></div>
            <div data-error="">乙的绝对误差小于 1。</div>
          </div>
          <noscript>甲在 1 和 2 之间来回跳动，乙经过三步得到 1.414215686…。推导见 §1.1。</noscript>
        </section>
        <script defer src="/numerical-analysis.js"/>
        {globalNote&&<details className="lecture-toc-chapter na-orbits" id="newton-experiment">
          <summary>牛顿法实验　初值只差 0.0000005</summary>
          <p>用<a href={entryUrl(globalNote)+'/'}> §1.7 的方程</a>比较表 1.4 中相邻的两个起点。观察两条轨道何时分开，试着预测它们会到达哪个根。</p>
          <div hidden data-orbit-ui="">
            <label>甲的起点　<select data-start="" defaultValue="3">
              {Array.from({length:12},(_,i)=><option key={i} value={i}>{((4457840+i*5)/1e7).toFixed(7)}</option>)}
            </select></label>
            <div className="na-controls">
              <button type="button" data-prev-step="">上一步</button>
              <span data-count=""></span>
              <button type="button" data-next-step="">下一步</button>
              <button type="button" data-finish="">看结果</button>
            </div>
            <svg viewBox="0 0 360 160" aria-hidden="true" data-trajectory=""></svg>
            <div aria-live="polite" aria-atomic="true">
              <div data-left=""></div>
              <div data-right=""></div>
            </div>
            <p>乙的起点比甲大 0.0000005。横向为步数，纵向为迭代值。每条轨道在距根不超过 0.01 或绝对值达到 5 时停止记录。判据的证明见 §1.7.5。</p>
          </div>
          <noscript>从 0.4457855 和 0.4457860 出发，九步后分别进入根 0 和 1 的邻域。详见 §1.7 表 1.4。</noscript>
          <script defer src="/newton-orbits.js"/>
        </details>}
        {costNote&&<details className="lecture-toc-chapter na-orbits" id="lu-experiment">
          <summary>计算量实验　换了右端项，还要重新消元吗？</summary>
          <p>系数矩阵固定。先猜一猜，右端项足够多时，先求逆会更省吗？以下按<a href={entryUrl(costNote)+'/'}> §2.6 的计数方法</a>，每次加、减、乘、除各计一次，忽略换行和访存。</p>
          <div hidden data-cost-ui="">
            <div className="na-controls">
              <label>矩阵阶数　<select data-order="" defaultValue="3">
                {[2,3,10,100,1000].map(n=><option key={n} value={n}>{n}</option>)}
              </select></label>
              <label>右端项数　<select data-rhs="" defaultValue="2">
                {[1,2,4,8,10,100,1000].map(k=><option key={k} value={k}>{k}</option>)}
              </select></label>
              <button type="button" data-reset-cost="">重置</button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div data-left=""><strong>复用分解</strong>　<span data-reuse=""></span></div>
              <div data-right=""><strong>逐次分解</strong>　<span data-repeat=""></span></div>
              <div><strong>先求逆再相乘</strong>　<span data-invert=""></span></div>
              <p data-saving=""></p>
            </div>
          </div>
          <noscript>三阶矩阵、两列右端项时，复用分解需 43 次，逐次分解需 56 次，先求逆再乘需 78 次。详见 §2.6。</noscript>
          <script defer src="/lu-cost.js"/>
        </details>}
        <h2>章节目次</h2>
        {catalog.chapters.map(c=><details className="lecture-toc-chapter" id={'chapter-'+c.number}
          key={c.number} open={c.sections.some(s=>notes.has(s.sourcePath))}>
          <summary>第{c.number}章　{c.title}</summary>
          {c.sections.map(s=>{
            const note=notes.get(s.sourcePath);
            const title='§'+s.number+' '+s.title;
            return <div key={s.number} id={'section-'+s.number.replace('.','-')} className="na-line">
              <div>{note?<a href={entryUrl(note)+'/'}>{title}</a>:title}
                {s.subsections?.map(sub=><div key={sub.number}>§{sub.number} {sub.title}（第 {sub.page} 页）</div>)}
              </div>
              <div>{note?.attachmentPath&&<a aria-label={'§'+s.number+' PDF'} href={'/files/'+note.attachmentPath}>PDF</a>}第 {s.page} 页</div>
            </div>;
          })}
          <div className="na-line"><span>本章习题</span><span>第 {c.exercises} 页</span></div>
        </details>)}
        <details className="lecture-toc-chapter" id="appendices"><summary>附录与索引</summary>
          {catalog.appendices.map(a=><div className="na-line" key={a.number}><span>附录 {a.number}　{a.title}</span><span>第 {a.page} 页</span></div>)}
          <div className="na-line"><span>参考文献</span><span>第 424 页</span></div>
          <div className="na-line"><span>索引</span><span>第 429 页</span></div>
        </details>
        <p>节数按两级编号统计，含各章注记。§5.7 下的两个小节随该节学习。导读、章末习题和附录另列。带链接的节次可直接阅读。</p>
      </div>
      <div className="article-end"><a href="/math/">返回数学总览</a></div>
    </div>
  </article>;
}
