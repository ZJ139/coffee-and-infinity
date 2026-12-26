import {KnowledgeReaderLinks} from './KnowledgeReaderLinks';
import {InlineMath,MathLabel} from './MathLabel';
import {CourseChapter,CourseRow,CourseSection} from './CourseToc';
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
  const conditionNote=notes.get('notes/numerical-analysis/ch02-s7.md');
  const greenNote=notes.get('notes/numerical-analysis/ch03-s4.md');
  const tangentNote=notes.get('notes/numerical-analysis/ch04-s3.md');
  const secantNote=notes.get('notes/numerical-analysis/ch04-s4.md');
  const rotationNote=notes.get('notes/numerical-analysis/ch05-s3.md');
  const shiftNote=notes.get('notes/numerical-analysis/ch05-s7.md');
  const rungeNote=notes.get('notes/numerical-analysis/ch06-s3.md');
  const rombergNote=notes.get('notes/numerical-analysis/ch07-s7.md');
  const aliasNote=notes.get('notes/numerical-analysis/ch07-s8.md');
  const bestNote=notes.get('notes/numerical-analysis/ch08-s3.md');
  const chebNote=notes.get('notes/numerical-analysis/ch08-s4.md');
  const weightNote=notes.get('notes/numerical-analysis/ch09-s1.md');
  const projectionNote=notes.get('notes/numerical-analysis/ch09-s5.md');
  const gaussIntro=notes.get('notes/numerical-analysis/ch10-s1.md');
  const gaussDirect=notes.get('notes/numerical-analysis/ch10-s3.md');
  const splineIntro=notes.get('notes/numerical-analysis/ch11-s1.md');
  const cubicNote=notes.get('notes/numerical-analysis/ch11-s4.md');
  const eulerNote=notes.get('notes/numerical-analysis/ch12-s2.md');
  const rkNote=notes.get('notes/numerical-analysis/ch12-s5.md');
  const stiffNote=notes.get('notes/numerical-analysis/ch12-s11.md');
  const implicitNote=notes.get('notes/numerical-analysis/ch12-s12.md');
  const errorNote=notes.get('notes/numerical-analysis/ch13-s3.md');
  const numerovNote=notes.get('notes/numerical-analysis/ch13-s8.md');
  const dualNote=notes.get('notes/numerical-analysis/ch14-s5.md');
  const finalNote=notes.get('notes/numerical-analysis/ch14-s6.md');
  const exerciseIds=review?.body.match(/^## 第[一二三四五六七八九十]+章　.*习题索引$/gm)?.map(h=>h.slice(3).replace('　','-'));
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
      <KnowledgeReaderLinks slug="numerical-analysis"/>
      <div className="prose na-course">
        <p>一台计算器给出十位小数，你能证明其中几位可靠吗？从一个方程的根出发，学习构造近似、估计误差，再比较算法的稳定性和计算量。</p>
        <nav className="lecture-toc-shortcuts" aria-label="数值分析学习入口">
          {intro&&<a href={entryUrl(intro)+'/'}>课程导读</a>}
          {first&&<a href={entryUrl(first)+'/'}>从 §{published[0].number} 开始</a>}
          {intro?.attachmentPath&&<a href={'/files/'+intro.attachmentPath}>导读 PDF</a>}
          {review&&<a href={entryUrl(review)+'/'}>习题索引与教材校注</a>}
          {finalNote&&<a href={entryUrl(finalNote)+'/'}>全书回顾</a>}
          <a href="#chapter-1">章节目次</a>
          {dualNote&&finalNote&&<a href="#fem-experiment">自适应网格实验</a>}
        </nav>
        <p><strong>全书 {catalog.chapters.length} 章，已发布 {published.length} / {catalog.total} 节。</strong>{next&&<>下一节为 §{next.number}《{next.title}》。</>}{!next&&<>正文已完结。各章末尾可查阅教材习题解答。</>}页码均为教材印刷页码。</p>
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
        {conditionNote&&<details className="lecture-toc-chapter na-orbits" id="condition-experiment">
          <summary>残差实验　同样的偏差，解会差多少？</summary>
          <p>在<a href={entryUrl(conditionNote)+'/'}> §2.7 的方程组</a>中，第一行是 <InlineMath tex="x_1=1"/>，第二行是 <InlineMath tex="t x_2=0"/>。把一个右端项增加 <InlineMath tex="\delta"/>。甲只改第一行，乙只改第二行。两人的解代回原方程，相对残差都是 <InlineMath tex="\delta"/>。</p>
          <div hidden data-condition-ui="">
            <div className="na-controls" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 9em),1fr))"}}>
              <label>系数 <InlineMath tex="t"/>　<select data-scale="" defaultValue="6">
                {['1','10⁻²','10⁻⁴','10⁻⁶','10⁻⁸'].map((v,i)=><option key={i} value={2*i}>{v}</option>)}
              </select></label>
              <label>偏差 <InlineMath tex="\delta"/>　<select data-noise="" defaultValue="6">
                {['10⁻²','10⁻⁴','10⁻⁶','10⁻⁸','10⁻¹⁰'].map((v,i)=><option key={i} value={2*i+2}>{v}</option>)}
              </select></label>
              <button type="button" data-reset-condition="">重置</button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div data-left="">甲　相对误差 <span data-first-error=""/></div>
              <div data-right="">乙　相对误差 <span data-second-error=""/></div>
              <div>二范数条件数　<span data-condition=""/></div>
              <p data-explanation=""/>
            </div>
            <svg viewBox="0 0 354 112" data-trajectory="" aria-hidden="true">
              {['10⁻¹⁰','10⁻⁶','10⁻²','10²','10⁶'].map((v,i)=><g key={v}>
                <path d={'M'+(44+70*i)+' 12v70'} stroke="currentColor" opacity=".25"/>
                <text x={44+70*i} y="104" fontSize="16" textAnchor="middle" fill="currentColor">{v}</text>
              </g>)}
              <path d="M219 12v70" stroke="currentColor" strokeWidth="1.2"/>
              <text x="219" y="104" textAnchor="middle" fontSize="16" fill="currentColor">1</text>
              {['甲','乙'].map((v,i)=><g key={v}>
                <text x="4" y={35+i*36} fontSize="17" fill="currentColor">{v}</text>
                <path d={'M44 '+(29+i*36)+'h280'} stroke="currentColor" opacity=".55"/>
                <circle data-point="" cy={29+i*36} r="6" fill={i?'#D97757':'#10136B'}/>
              </g>)}
            </svg>
            <p>横轴为相对误差，每向右一大格增大一万倍。竖线处的误差恰好等于真解的长度。先固定 <InlineMath tex="\delta"/>，逐次减小 <InlineMath tex="t"/>，再试试让两者一起减小。</p>
          </div>
          <noscript>当 <InlineMath tex="t"/> 和 <InlineMath tex="\delta"/> 都是百万分之一时，甲的相对误差是百万分之一，乙的相对误差是 1。见 §2.7。</noscript>
          <script defer src="/condition-number.js"/>
        </details>}
        {greenNote&&<details className="lecture-toc-chapter na-orbits" id="green-experiment">
          <summary>点载荷实验　折线为什么只在一点转弯？</summary>
          <p>取<a href={entryUrl(greenNote)+'/'}> §3.4 习题 3.4 的三对角矩阵</a>，两端固定为零。右端项只在第 <InlineMath tex="k"/> 点取 1，其余取 0。把载荷从中点移向端点，猜猜峰值和两侧的斜率会怎样变。</p>
          <div hidden data-green-ui="">
            <div className="na-controls" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 9em),1fr))"}}>
              <label>内点数 <InlineMath tex="n"/>　<select data-green-order="" defaultValue="5">
                {[3,4,5,6,7,10,15].map(n=><option key={n} value={n}>{n}</option>)}
              </select></label>
              <label>载荷点 <InlineMath tex="k"/>　<select data-green-index="" defaultValue="3">
                {[1,2,3,4,5].map(k=><option key={k} value={k}>{k}</option>)}
              </select></label>
              <button type="button" data-reset-green="">重置</button>
            </div>
            <svg viewBox="0 0 360 196" data-trajectory="" aria-hidden="true"/>
            <div aria-live="polite" aria-atomic="true" style={{display:'flex',flexWrap:'wrap',gap:'.55em 1.2em',alignItems:'center'}}>
              <div>峰值　<output data-peak=""/></div>
              <div>左斜率　<output data-slope-left=""/></div>
              <div>右斜率　<output data-slope-right=""/></div>
              <div>左减右　<output data-slope-drop=""/></div>
            </div>
            <p>横轴是网格编号，纵轴是解的分量。橙点对应单位载荷。每个内点的左斜率减去右斜率，恰好等于那一点的载荷。因此只有橙点处的斜率改变，且总是减小 1。</p>
          </div>
          <noscript>内点数为 5、载荷在第 3 点时，峰值为二分之三。左斜率为二分之一，右斜率为负二分之一，两者之差为 1。</noscript>
          <script defer src="/green-column.js"/>
        </details>}
        {secantNote&&tangentNote&&<details className="lecture-toc-chapter na-orbits" id="circle-experiment">
          <summary>牛顿法实验　直线与圆相切时，为什么慢了？</summary>
          <p>固定圆 <InlineMath tex="x^2+y^2=2"/>。从同一点出发，甲求圆与直线 <InlineMath tex="x=y"/> 的交点，乙求圆与直线 <InlineMath tex="x+y=2"/> 的切点。先算一步，再猜哪一边的误差会先降到千分之一以下。</p>
          <div data-circle-ui="" hidden>
            <label>共同起点　<select data-circle-start="" defaultValue="2,0">
              {[[2,0],[0,2],[3,1],[-2,0],[1,-1],[2,2],[0,0],[1,1]].map(([x,y])=>
                <option key={[x,y].join()} value={[x,y].join()}>({x}, {y})</option>)}
            </select></label>
            <div className="na-controls">
              <button type="button" data-circle-back="">上一步</button>
              <span data-count="" aria-live="polite"/>
              <button type="button" data-circle-next="">下一步</button>
              <button type="button" data-circle-reset="">重置</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 15em),1fr))',alignItems:'center',gap:'0 1em'}}>
              <svg viewBox="0 0 300 300" data-trajectory="" aria-hidden="true" style={{maxWidth:'19em',justifySelf:'center'}}/>
              <div aria-live="polite" aria-atomic="true">
                <div data-left=""><strong>甲　相交</strong>
                  <div data-intersection-point=""/><div data-intersection-error=""/><div data-intersection-status=""/>
                </div>
                <div data-right=""><strong>乙　相切</strong>
                  <div data-tangent-point=""/><div data-tangent-error=""/><div data-tangent-status=""/>
                </div>
              </div>
            </div>
            <p>空心圆标出起点，蓝点和橙方块分别标出甲、乙走到的位置。误差取两个坐标绝对误差的较大值，按误差递推式计算，坐标只显示到小数点后六位。试试起点 (1, −1) 和 (2, 2)，哪一组方程无法起步？</p>
          </div>
          <noscript>从 (2, 0) 出发，第一步的误差均为 0.5，第二步分别约为 0.08333 和 0.25。此后甲二次收敛，乙每一步误差减半。</noscript>
          <p>比较<a href={entryUrl(secantNote)+'/'}> §4.4 习题 4.7</a> 与<a href={entryUrl(tangentNote)+'/'}> §4.3 习题 4.8</a>，检查两条曲线在解处的法向量是否线性无关。</p>
          <script defer src="/newton-circle.js"/>
        </details>}
        {rotationNote&&<details className="lecture-toc-chapter na-orbits" id="jacobi-experiment">
          <summary>雅可比旋转实验　先消去哪一对元素？</summary>
          <p>对<a href={entryUrl(rotationNote)+'/'}>例 5.3 的五阶矩阵</a>，甲每次找绝对值最大的非对角元，乙按行扫过上三角的十个位置。试着算到第十步，看看哪种选法的非对角元平方和更小。</p>
          <div data-jacobi-ui="" hidden>
            <div className="na-controls">
              <button type="button" data-jacobi-back="">上一步</button>
              <span data-count="" aria-live="polite"/>
              <button type="button" data-jacobi-next="">下一步</button>
              <button type="button" data-jacobi-round="">到轮末</button>
              <button type="button" data-jacobi-reset="" style={{gridColumn:"1 / -1"}}>重置</button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 13em),1fr))',gap:'0 .7em'}} aria-live="polite" aria-atomic="true">
              {['甲　经典法','乙　串行法'].map((name,i)=>
                <div key={name} data-left={i?undefined:''} data-right={i?'':undefined} data-method={i}>
                  <strong>{name}</strong>
                  <div data-pair=""/>
                  <div>平方和　<output data-energy=""/></div>
                  <div>最大绝对值　<output data-largest=""/></div>
                  <div>对角元　<output data-diagonal=""/></div>
                </div>)}
            </div>
            <svg viewBox="0 0 360 206" data-trajectory="" aria-hidden="true" style={{marginInline:"auto"}}>
              {['10²','10⁻⁴','10⁻¹⁰','10⁻¹⁶','10⁻²²','10⁻²⁸'].map((v,i)=><g key={v}>
                <text x="48" y={23+i*30} fontSize="15" textAnchor="end" fill="currentColor">{v}</text>
                <path d={'M56 '+(18+i*30)+'h288'} stroke="currentColor" opacity=".22"/>
              </g>)}
              {[0,10,20,30].map((v,i)=><g key={v}>
                <path d={'M'+(56+96*i)+' 18v150'} stroke="currentColor" opacity=".22"/>
                <text x={56+i*96} y="193" fontSize="15" textAnchor="middle" fill="currentColor">{v}</text>
              </g>)}
              <polyline fill="none" stroke="#10136B" strokeWidth="2.4"/>
              <polyline fill="none" stroke="#D97757" strokeWidth="2.4"/>
              <circle r="4" fill="#10136B"/>
              <rect width="12" height="12" fill="none" stroke="#D97757" strokeWidth="2.2"/>
            </svg>
            <p>横轴每十步为一轮。纵轴为所有非对角元的平方和，每下降一格缩小一百万倍。蓝色圆点标出甲，橙色方框标出乙。看第三轮末的乙，平方和保留八位小数已是零，最大的非对角元能小到百万分之一吗？</p>
          </div>
          <noscript>第一步甲消去第 2 行第 5 列的 4，乙消去第 1 行第 2 列的 1。平方和从 88 分别降到 56 和 86。完整曲线见 §5.3。</noscript>
          <script defer src="/jacobi-rotation.js"/>
        </details>}
        {shiftNote&&<details className="lecture-toc-chapter na-orbits" id="shift-experiment">
          <summary><InlineMath tex="QR"/> 移位实验　第一步降得快，是否先收敛？</summary>
          <p>对同一个二阶对称矩阵，甲每步取右下角的数作移位，乙始终用同一个数。观察副对角元 <InlineMath tex="b"/> 的正负和大小。若只看右下角，能发现两步一循环吗？</p>
          <div data-shift-ui="" hidden>
            <label>初始矩阵　<select data-shift-case="" defaultValue="0">
              <option value="0">习题 5.8　交换矩阵</option>
              <option value="1">习题 5.9　首行为 13，4</option>
            </select></label>
            <p data-shift-start=""/>
            <div className="na-controls">
              <button type="button" data-shift-back="">上一步</button>
              <span data-count="" aria-live="polite"/>
              <button type="button" data-shift-next="">下一步</button>
              <button type="button" data-shift-end="">看终点</button>
              <button type="button" data-shift-reset="" style={{gridColumn:'1 / -1'}}>重置</button>
            </div>
            <div aria-live="polite" aria-atomic="true" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 13em),1fr))',gap:'0 .7em'}}>
              {['甲　末元移位','乙　固定移位'].map((name,i)=>
                <div key={name} data-shift-side={i} data-left={i?undefined:''} data-right={i?'':undefined}>
                  <strong>{name}</strong>
                  <div>本步移位　<output data-mu=""/></div>
                  <div>副对角元　<output data-off=""/></div>
                  <div>右下角　<output data-last=""/></div>
                  <div data-reason=""/>
                </div>)}
            </div>
            <svg viewBox="0 0 360 224" data-trajectory="" aria-hidden="true" style={{marginInline:"auto"}}>
              {[0,-3,-6,-9,-12].map((v,i)=><g key={v}>
                <text x="48" y={37+36*i} fontSize="15" textAnchor="end" fill="currentColor">{['1','10⁻³','10⁻⁶','10⁻⁹','10⁻¹²'][i]}</text>
                <path d={'M56 '+(32+36*i)+'h280'} stroke="currentColor" opacity={i===2?'.65':'.2'}/>
              </g>)}
              {[0,2,4,6,8,10,12,14].map(k=><g key={k}>
                <text x={56+20*k} y="205" fontSize="15" textAnchor="middle" fill="currentColor">{k}</text>
              </g>)}
              <polyline fill="none" stroke="#10136B" strokeWidth="2.4"/>
              <polyline fill="none" stroke="#D97757" strokeWidth="2.4"/>
              <circle r="4" fill="#10136B"/>
              <rect width="12" height="12" fill="none" stroke="#D97757" strokeWidth="2.2"/>
            </svg>
            <p>横轴为步数，纵轴为 <InlineMath tex="b"/> 的绝对值。蓝色圆点和橙色方框分别标记甲、乙。每下降一格缩小一千倍。按双精度计算，首次低于百万分之一即停，最多走十四步。停止后保留该步读数。</p>
          </div>
          <noscript>习题 5.8 的末元移位令副对角元在 1 和 −1 之间交替。改为固定移位 0.5，第十四步便小于百万分之一。习题 5.9 的对比曲线见图 5.5。</noscript>
          <p>对照<a href={entryUrl(shiftNote)+'/'}> §5.7 的习题 5.8、5.9 和问题 A</a>，用末元移位的精确递推解释两次实验的差别。</p>
          <script defer src="/qr-shift.js"/>
        </details>}
        {rungeNote&&<details className="lecture-toc-chapter na-orbits" id="runge-experiment">
          <summary>龙格现象　检查了 21 个点，为什么没发现误差？</summary>
          <p>在 <InlineMath tex="[-5,5]"/> 上，用 <InlineMath tex="n+1"/> 个节点插值龙格函数。先保留 <InlineMath tex="n=20"/>，对照橙色一栏的两个读数。把检查点增至 101 个，哪一个数变了？</p>
          <div data-runge-ui="" hidden>
            <div className="na-controls">
              <button type="button" data-lower="">降 2 次</button>
              <span data-count="" aria-live="polite"/>
              <button type="button" data-higher="">升 2 次</button>
              <button type="button" data-reset="">重置</button>
            </div>
            <label>等距检查点　<select data-samples="" defaultValue="21">
              {[21,101,1001].map(n=><option key={n} value={n}>{n} 个</option>)}
            </select></label>
            <div aria-live="polite" aria-atomic="true" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 13em),1fr))',gap:'0 .7em'}}>
              {['切比雪夫零点','等距节点'].map((name,i)=>
                <div key={name} data-grid={i} data-left={i?undefined:''} data-right={i?'':undefined}>
                  <strong>{name}</strong>
                  <div>抽查最大值　<output data-sample=""/></div>
                  <div>全段最大值　<output data-peak=""/></div>
                  <div>右侧峰位　<output data-x=""/></div>
                </div>)}
            </div>
            <p data-explain=""/>
            <svg viewBox="0 0 360 223" data-trajectory="" aria-hidden="true" style={{marginInline:"auto"}}>
              {[3,2,1,0,-1,-2,-3].map((e,i)=><g key={e}>
                <text x="53" y={23+28*i} fontSize="14" textAnchor="end" fill="currentColor">{10**e}</text>
                <path d={'M60 '+(18+28*i)+'h278'} stroke="currentColor" opacity={e===0?'.6':'.18'}/>
              </g>)}
              {[2,6,10,14,18,22,24].map(n=><text key={n} x={62+(n-2)*12.4} y="210" fontSize="14" textAnchor="middle" fill="currentColor">{n}</text>)}
              <polyline fill="none" stroke="#10136B" strokeWidth="2.3"/>
              <polyline fill="none" stroke="#D97757" strokeWidth="2.3"/>
              <circle r="4.5" fill="#10136B"/>
              <rect width="10" height="10" fill="none" stroke="#D97757" strokeWidth="2.3"/>
            </svg>
            <p>横轴是次数 <InlineMath tex="n"/>，纵轴是全区间最大绝对误差，每升一格扩大十倍。蓝色圆点代表切比雪夫零点，橙色方框代表等距节点。试把次数从 10 提高到 20，比较两条曲线。</p>
            <p>抽查包含两个端点。全段最大值用双精度计算，逐段二分误差对数的导数，至多 60 次，另查两端。读数保留六位小数。极值点左右对称，只列正值。</p>
          </div>
          <noscript>次数为 20 时，21 个等距检查点就是全部等距插值节点，抽查误差为零。两点之间的误差却能达到 59.822309。</noscript>
          <p>见<a href={entryUrl(rungeNote)+'/'}> §6.3 收敛性</a>，从零点推导误差乘积，复算教材表 6.1。</p>
          <script defer src="/runge-nodes.js"/>
        </details>}
        {rombergNote&&aliasNote&&<details className="lecture-toc-chapter na-orbits" id="romberg-experiment">
          <summary>外推实验　五次求积都得 1，真值是多少？</summary>
          <p>在区间 [0, 1] 上依次加密网格。先看每秒振荡 64 次的余弦波，猜猜把 64 段加到 128 段时会发生什么。</p>
          <div hidden data-romberg-ui="">
            <label>被积函数　<select data-integrand="" defaultValue="wave" style={{maxWidth:'100%'}}>
              <option value="wave">余弦波 · 64 个周期</option>
              <option value="smooth">表 7.3 · 光滑函数</option>
              <option value="root">表 7.4 · 立方根</option>
              <option value="cubic">立方根 · 换元后</option>
            </select></label>
            <div className="na-controls">
              <button type="button" data-coarser="">减半</button>
              <span data-count=""/>
              <button type="button" data-finer="">加倍</button>
              <button type="button" data-reset="">重置</button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div data-function=""/>
              <div data-sampling=""/>
              <div data-left="">复化梯形　<output data-trap=""/><br/>绝对误差　<output data-trap-error=""/></div>
              <div data-right="">龙贝格外推　<output data-result=""/><br/>绝对误差　<output data-result-error=""/></div>
              <div data-ratio=""/>
              <p data-reason=""/>
            </div>
            <details>
              <summary>逐列查看同一批读数的结果</summary>
              <p>每行给出用到当前最细网格的一格，从梯形值向右上方读。括号中的数为起始段数。</p>
              <ol data-diagonal="" start={0} style={{fontVariantNumeric:'tabular-nums'}}/>
            </details>
            <p>从 4 段开始，每次只补中点，按式 (7.21) 用双精度递推。求积值保留九位小数，误差用未舍入的结果与参照值比较。显示为零时仍需检查采样位置。</p>
          </div>
          <noscript>前五层网格全部采在波峰，求积值恒为 1。加到 128 段后，新点全是波谷，梯形值回到 0，外推却还会使用此前的错误读数。</noscript>
          <p>参看<a href={entryUrl(rombergNote)+'/'}> §7.7 外推法</a>与<a href={entryUrl(aliasNote)+'/'}> §7.8 采样反例</a>。</p>
          <script defer src="/romberg.js"/>
        </details>}
        {bestNote&&chebNote&&<details className="lecture-toc-chapter na-orbits" id="minimax-experiment">
          <summary>最佳直线实验　两端都准确，为什么还能改进？</summary>
          <p>用直线 <InlineMath tex="y=ax+b"/> 逼近区间 <InlineMath tex="[-1,2]"/> 上的绝对值函数。初始直线连接两个端点。调节斜率和截距，让深蓝色误差折线落在两条橙线之间。</p>
          <div hidden data-minimax-ui="">
            <svg data-trajectory="" viewBox="0 0 368 258" role="img" aria-label="横轴为位置，纵轴为函数值减去直线值。橙线在正负三分之二处。">
              <path d="M42 22H345 M42 91H345 M42 160H345 M42 229H345 M143 14V235" stroke="currentColor" opacity=".28" fill="none"/>
              <path d="M42 137H345 M42 183H345" stroke="#D97757" strokeWidth="2" fill="none"/>
              <g textAnchor="end" fill="currentColor" fontSize="15">
                {['4','2','⅔','0','−⅔','−2'].map((s,i)=><text key={s} x="32" y={[27,96,142,165,188,234][i]}>{s}</text>)}
              </g>
              <g textAnchor="middle" fill="currentColor" fontSize="16">
                {[-1,0,1,2].map((x,i)=><text key={i} x={42+101*i} y="254">{x}</text>)}
              </g>
              <polyline data-curve="" stroke="#10136B" strokeWidth="2.8" strokeLinejoin="round" fill="none"/>
              {[42,143,345].map(x=><circle key={x} cx={x} r="5" fill="#10136B" stroke="white" strokeWidth="1.2"/>)}
            </svg>
            <div data-minimax-controls="">
              <label>斜率 <InlineMath tex="a"/>　<output data-a=""/><input type="range" min="-6" max="6" step="1" defaultValue="2" data-slope="" aria-label="斜率 a"/></label>
              <label>截距 <InlineMath tex="b"/>　<output data-b=""/><input type="range" min="0" max="24" step="1" defaultValue="16" data-intercept="" aria-label="截距 b"/></label>
            </div>
            <div className="na-controls">
              <button type="button" data-equalize="">两端等高</button>
              <button type="button" data-center="">上下配平</button>
              <button type="button" data-reset="">重置</button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div data-left="">左端、折点、右端的误差<br/><output data-errors=""/></div>
              <div data-right="">最大绝对误差　<strong data-maximum=""/></div>
              <p data-hint=""/>
            </div>
            <details>
              <summary>为什么只检查三个点就够了？</summary>
              <p>误差在折点两侧都是一次函数或常数，绝对值在各段端点达到最大值。把左端误差乘二，减去折点误差的三倍，再加右端误差，直线的贡献恰好消去，结果恒为 4。因此三个绝对值中至少有一个不小于三分之二。</p>
              <p>斜率每格为六分之一，截距每格为十二分之一。计算以十二分之一为单位，显示值四舍五入到四位小数。</p>
            </details>
          </div>
          <noscript>把端点连线下移三分之二，三处误差等大，符号依次为正、负、正。此时最大绝对误差最小。</noscript>
          <p>参看<a href={entryUrl(bestNote)+'/'}> §8.3 习题 8.9</a>与<a href={entryUrl(chebNote)+'/'}> §8.4 切比雪夫多项式</a>。</p>
          <script defer src="/minimax.js"/>
        </details>}
        {weightNote&&projectionNote&&<details className="lecture-toc-chapter na-orbits" id="projection-experiment">
          <summary>加权投影实验　右边用得多，直线会怎样倾斜？</summary>
          <p>在区间 <InlineMath tex="[-1,1]"/> 上用直线代替黑色曲线 <InlineMath tex="y=x^2"/>。权函数为 <InlineMath tex="1+tx"/>。把 <InlineMath tex="t"/> 从 0 调到 1，观察左端读数和两项误差各自怎样变化。</p>
          <div hidden data-projection-ui="">
            <svg viewBox="0 0 340 218" data-trajectory="" role="img" aria-labelledby="project-title project-description">
              <title id="project-title">抛物线与三条最佳直线</title>
              <desc id="project-description">黑色虚线为一致最佳，深蓝点线为等权投影，橙色实线为随权重改变的投影。各条直线的数值见图下。</desc>
              <path d="M22 166H318 M170 14V198" stroke="currentColor" strokeWidth=".8" fill="none"/>
              <path d="M36 34 Q170 298 304 34" stroke="currentColor" strokeWidth="2" fill="none"/>
              <path d="M36 100H304" stroke="currentColor" strokeWidth="1.7" strokeDasharray="8 5"/>
              <path d="M36 122H304" stroke="#10136B" strokeWidth="2.5" strokeDasharray="3 3"/>
              <g stroke="#D97757" strokeWidth="2.8">
                <line data-fit="" x1="36" x2="304" y1="122" y2="122"/>
                <circle data-pivot="" fill="#FFFDF9" cx="170" cy="122" r="4"/>
              </g>
              <g fill="currentColor" fontSize="15" textAnchor="middle">
                <text x="36" y="212">−1</text><text x="170" y="212">0</text><text x="304" y="212">1</text>
                <text x="158" y="38">1</text><text x="325" y="171">x</text>
              </g>
            </svg>
            <div className="na-controls">
              <label>权重参数 <InlineMath tex="t"/>　<output data-weight-value=""/><input type="range" min="-20" max="20" step="1" defaultValue="0" data-weight="" aria-label="权重参数 t"/></label>
              <button type="button" data-reverse="">左右互换</button>
              <button type="button" data-reset="">恢复等权</button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <p data-formula=""/>
              <div data-results="">
                <div>直线</div><div>左端值</div><div>平方积分</div><div>最大误差</div>
                <strong>一致最佳</strong><span data-uniform="">0.5000</span><span>0.2333</span><span>0.5000</span>
                <strong>等权投影</strong><span data-flat="">0.3333</span><span>0.1778</span><span>0.6667</span>
                <strong>加权投影</strong><span data-left-value=""/><span data-loss=""/><span data-peak=""/>
              </div>
              <p data-hint=""/>
            </div>
            <details>
              <summary>图上的空心圆为什么只沿水平线移动？</summary>
              <p>最佳直线经过平均输入与平均输出构成的点。平均输入为 <InlineMath tex="t"/> 的三分之一，平均输出始终为三分之一。空心圆标出这个点。</p>
              <p>三行都按当前权函数计算误差平方的积分。总权重为 2，除以 2 才是平均损失。前两条直线的误差平方为偶函数，其中带 <InlineMath tex="tx"/> 的积分恒为零。最大误差取自整个区间，与权值无关。每格改变 0.05，表中数值保留四位小数。</p>
            </details>
          </div>
          <noscript>取 <InlineMath tex="t=1"/>，加权投影的斜率为 0.4，截距为 0.2。加权平方误差积分降到约 0.1067，左端的绝对误差却升到 1.2。</noscript>
          <p>参看<a href={entryUrl(weightNote)+'/'}> §9.1 直线的支点</a>与<a href={entryUrl(projectionNote)+'/'}> §9.5 两种逼近的比较</a>。</p>
          <script defer src="/weighted-projection.js"/>
        </details>}
        {gaussIntro&&gaussDirect&&<details className="lecture-toc-chapter na-orbits" id="gauss-experiment">
          <summary>两点求积实验　两次测速应选在哪一秒？</summary>
          <p>在一分钟内选两个关于第 30 秒对称的时刻，取两次读数的平均。把两点从端点移向中间，试着让二次和三次曲线的误差同时消失。</p>
          <div hidden data-gauss-ui="">
            <svg viewBox="0 0 340 199" data-trajectory="" role="img" aria-labelledby="gauss-title gauss-desc">
              <title id="gauss-title">对称两点的读数与平均高度</title>
              <desc id="gauss-desc">深蓝曲线是时间偏离中点的平方，时间以分钟计。橙点标出两次读数，虚线为全程平均高度。下方列出时刻与求积误差。</desc>
              <path d="M38 16V166H316" stroke="currentColor" fill="none" strokeWidth=".8"/>
              <path d="M38 22Q177 310 316 22" fill="none" stroke="#10136B" strokeWidth="2.6"/>
              <path d="M38 118H316" stroke="currentColor" strokeWidth="1.4" strokeDasharray="6 4"/>
              <g fill="currentColor" fontSize="14" textAnchor="middle">
                <text x="17" y="27">1/4</text><text x="17" y="123">1/12</text>
                <text x="38" y="187">0</text><text x="177" y="187">30 秒</text><text x="308" y="187">60</text>
              </g>
              <g stroke="#D97757" strokeWidth="1.6" fill="none">
                <path data-guides=""/>
                <path data-level="" strokeWidth="2.4"/>
              </g>
              <g fill="#D97757" stroke="#FFFDF9" strokeWidth="1.25">
                <circle data-first="" r="5"/><circle data-second="" r="5"/>
              </g>
            </svg>
            <div className="na-controls">
              <label><output data-times=""/><input type="range" min="0" max="60" step="1" defaultValue="60" data-spacing="" aria-label="选择两个对称的测速时刻"/></label>
              <div className="na-controls">
                <button type="button" data-middle="">中点</button>
                <button type="button" data-optimal="">高斯点</button>
                <button type="button" data-reset="">两端点</button>
              </div>
            </div>
            <p>半间距的平方为 <InlineMath tex="\frac{k}{240}"/>，<InlineMath tex="k"/> = <output data-step=""/>。</p>
            <div aria-live="polite" aria-atomic="true">
              <p data-verdict=""/>
              <table aria-label="两点等权求积值及准确积分减去求积值的误差">
                <thead><tr><th scope="col">函数</th><th scope="col">求积值</th><th scope="col">积分减求积</th></tr></thead>
                <tbody>{['x^2','x^3','x^4','e^x'].map((name,i)=><tr key={i}><th scope="row"><InlineMath tex={name}/></th><td data-estimate={i}/><td data-difference={i}/></tr>)}</tbody>
              </table>
            </div>
            <details>
              <summary>为什么两个误差同时变成零？</summary>
              <p>横坐标按秒标记。把一分钟记作一个单位，令 <InlineMath tex="x"/> 为经过的分钟数，<InlineMath tex="d"/> 为读数时刻到中点的距离。图中的抛物线是 <InlineMath tex="\left(x-\frac{1}{2}\right)^2"/>，橙线高度为 <InlineMath tex="d^2"/>，虚线高度为 <InlineMath tex="\frac{1}{12}"/>。用 <InlineMath tex="k"/> 表示滑块读数，每格让 <InlineMath tex="d^2"/> 改变 <InlineMath tex="\frac{1}{240}"/>，取 <InlineMath tex="k=20"/> 时恰好得到高斯点。</p>
              <p>关于中点的奇次项都相消，常数项总能算准。橙线到达虚线时，二次项也算准了，所以任意三次多项式都能算准。四次项还差 <InlineMath tex="\frac{1}{180}"/>。</p>
              <p>计算用未舍入的时刻，每点权重均为 <InlineMath tex="\frac{1}{2}"/>。表中积分区间为 <InlineMath tex="[0,1]"/>，误差为正表示少算。结果保留六位小数。</p>
            </details>
          </div>
          <noscript>两个高斯点约在第 12.68 秒和第 47.32 秒。取精确的两个时刻，三次及以下多项式都能算准，四次单项式的积分会少算 <InlineMath tex="\frac{1}{180}"/>。</noscript>
          <p>参看<a href={entryUrl(gaussIntro)+'/'}> §10.1 两次测速</a>与<a href={entryUrl(gaussDirect)+'/'}> §10.3 从矩条件求节点</a>。</p>
          <script defer src="/gauss-nodes.js"/>
        </details>}
        {splineIntro&&cubicNote&&<details className="lecture-toc-chapter na-orbits" id="spline-experiment">
          <summary>样条端点实验　里程表怎么会倒退？</summary>
          <p>时间和路程都以全程为单位。出发、半程时刻、结束时的里程是 0、<InlineMath tex="\frac{1}{8}"/>、1。固定起点加速度为零，只调终点加速度 <InlineMath tex="r"/>。试着让橙线从一开始就向上走。</p>
          <div hidden data-spline-ui="">
            <svg viewBox="0 0 340 226" data-trajectory="" role="img" aria-labelledby="spline-title spline-reading">
              <title id="spline-title">出发后前三分之一时间的里程。蓝线为时间的三次方，橙线为调整后的样条，圆点是四分之一时刻的读数。</title>
              <path d="M48 18V192M48 144H316M44 24H48M44 84H48M44 192H48" fill="none" stroke="currentColor"/>
              <path d="M249 18V192" stroke="currentColor" strokeWidth=".8" opacity=".6"/>
              <g fill="currentColor" fontSize="14">
                <g textAnchor="end"><text x="41" y="29">0.05</text><text x="41" y="89">0.025</text><text x="41" y="149">0</text><text x="41" y="197">−0.02</text></g>
                <g textAnchor="middle"><text x="48" y="216">0</text><text x="182" y="216">1/6</text><text x="249" y="216">1/4</text><text x="316" y="216">1/3</text></g>
              </g>
              <g fill="none" strokeLinecap="round">
                <path data-reference="" stroke="#10136B" strokeWidth="3"/>
                <path data-motion="" stroke="#D97757" strokeWidth="2.8"/>
              </g>
              <circle data-quarter="" cx="249" r="5" fill="#D97757" stroke="#fff" strokeWidth="1.4"/>
            </svg>
            <p>横轴为时间，纵轴为里程。图中只放大最初三分之一段时间。蓝线是 <InlineMath tex="x^3"/>，橙线是当前样条，圆点标出四分之一时刻。</p>
            <div className="na-controls">
              <label>终点加速度 <InlineMath tex="r"/> = <output data-end-value=""/><input type="range" min="0" max="80" step="1" defaultValue="0" data-end="" aria-label="终点加速度"/></label>
              <div className="na-controls">
                <button type="button" data-natural="">自然边界</button>
                <button type="button" data-zero="">圆点归零</button>
                <button type="button" data-match="">还原原曲线</button>
              </div>
            </div>
            <div id="spline-reading" aria-live="polite" aria-atomic="true">
              <p>出发速度为 <strong data-speed=""/>，四分之一时刻的里程为 <strong data-distance=""/>。</p>
              <p data-observation=""/>
            </div>
            <details>
              <summary>怎样判断全程都没有倒退？</summary>
              <p>每段加速度都是直线。中点加速度为 <InlineMath tex="\frac{18-r}{4}"/>，滑块范围内它始终为正。两个端点的加速度也非负，所以速度最低时就是出发时。</p>
              <p>出发速度是 <InlineMath tex="\frac{r-6}{48}"/>。圆点归零只需 <InlineMath tex="r=2"/>，直到 <InlineMath tex="r=6"/>，速度才不再为负。滑块每格为 0.1，显示值保留六位小数，判定使用未舍入值。</p>
            </details>
          </div>
          <noscript>自然边界下，出发速度为 <InlineMath tex="-\frac{1}{8}"/>，里程在六分之一时刻降至 <InlineMath tex="-\frac{1}{72}"/>。把终点加速度改成 6，就能还原 <InlineMath tex="x^3"/>。</noscript>
          <p>参看<a href={entryUrl(splineIntro)+'/'}> §11.1 三个里程读数</a>与<a href={entryUrl(cubicNote)+'/'}> §11.4 自然三次样条</a>。</p>
          <script defer src="/spline-endpoints.js"/>
        </details>}
        {eulerNote&&rkNote&&<details className="lecture-toc-chapter na-orbits" id="ode-experiment">
          <summary>单步法实验　一直在衰减的量，为什么越算越大？</summary>
          <p>一杯热水与室温的温差从 1 开始，满足 <InlineMath tex="y'=-8y"/>。把一小时等分成 <InlineMath tex="N"/> 步。先让显式欧拉法走 4 步，再试 3 步、8 步和 32 步。哪一次温差始终为正？</p>
          <div hidden data-ode-ui="">
            <div className="na-controls">
              <label>图中方法　<select data-method="" defaultValue="0"><option value="0">显式欧拉</option><option value="1">隐式梯形</option><option value="2">经典四阶</option></select></label>
              <label>步数 <InlineMath tex="N"/> = <output data-size=""/><input type="range" min="3" max="64" step="1" defaultValue="4" data-steps="" aria-label="一小时内的步数"/></label>
              <div className="na-controls">
                {[3,4,8,32].map(n=><button key={n} type="button" {...{['data-n'+n]:''}}>{n} 步</button>)}
              </div>
            </div>
            <svg viewBox="0 0 340 218" data-trajectory="" role="img" aria-labelledby="ode-title ode-reading">
              <title id="ode-title">横轴是时间，纵轴是温差。蓝线为精确解，橙色折线连接各步的数值结果。</title>
              <path d="M40 16V184H324" stroke="currentColor" fill="none"/>
              <line x1="40" x2="324" data-axis="" stroke="currentColor" strokeWidth=".8"/>
              <g fill="currentColor" fontSize="15">
                <g textAnchor="end"><text x="32" y="25" data-top=""/><text x="32" y="107" data-origin=""/><text x="32" y="189" data-low=""/></g>
                <g textAnchor="middle"><text x="40" y="208">0</text><text x="111" y="208">1/4</text><text x="182" y="208">1/2</text><text x="253" y="208">3/4</text><text x="324" y="208">1</text></g>
              </g>
              <polyline data-truth="" stroke="#10136B" strokeWidth="3.5" fill="none"/>
              <polyline data-approx="" stroke="#D97757" strokeWidth="2.2" fill="none" strokeLinejoin="round"/>
            </svg>
            <p>横轴为时间（小时），纵轴为温差。蓝线给出精确解，橙线依次连接数值解的节点。纵轴随取值范围调整。</p>
            <div id="ode-reading" aria-live="polite" aria-atomic="true">
              <p>每步乘以 <strong data-factor=""/>。<span data-behavior=""/></p>
              <table>
                <thead><tr><th scope="col">方法</th><th scope="col">终值</th><th scope="col">最大误差</th></tr></thead>
                <tbody>{['欧拉','梯形','四阶'].map((name,i)=><tr key={i}><th scope="row">{name}</th>
                  <td {...{['data-last-'+i]:''}}/><td {...{['data-max-'+i]:''}}/></tr>)}</tbody>
              </table>
            </div>
            <details>
              <summary>终值接近零，为什么仍要检查中间各步？</summary>
              <p>精确解在一小时后约为 0.00033546。走 8 步时，显式欧拉法第一步就把温差算成零，但此时真值还约有 0.36787944。只比较终值就会漏掉这个偏差。</p>
              <p>显式欧拉法每一步乘以 <InlineMath tex="1-\frac{8}{N}"/>。步数大于 4 才能让振幅缩小，大于 8 才始终为正。隐式梯形法每一步乘以 <InlineMath tex="\frac{N-4}{N+4}"/>，振幅总会缩小，取 3 步仍会变号。</p>
              <p>最大误差取全部节点上近似值与真值之差的绝对值的最大值。按双精度计算，最后显示八位小数。同样的步数下，经典四阶法每步需算四次斜率。</p>
            </details>
          </div>
          <noscript>显式欧拉法走 4 步时，温差在 1 与 −1 之间来回变化。增加到 8 步时，第一步就算出了零。</noscript>
          <p>参看<a href={entryUrl(eulerNote)+'/'}> §12.2 单步法</a>、<a href={entryUrl(rkNote)+'/'}> §12.5 龙格–库塔法</a>。</p>
          <script defer src="/ode-steps.js"/>
        </details>}
        {stiffNote&&implicitNote&&<details className="lecture-toc-chapter na-orbits" id="stiff-experiment">
          <summary>刚性实验　真值还有 0.715，为什么会算出 −27776？</summary>
          <p>表 12.1 的方程组有快慢两种衰减速度。慢分量起初是 1，快分量起初只有 <InlineMath tex="\delta"/>。先看第 8 步，再往前走到第 12 步。把扰动关掉，再看两种方法的第一读数。</p>
          <div hidden data-stiff-ui="">
            <div className="na-controls">
              <label>步长 <InlineMath tex="h"/>　<select data-scale="" defaultValue="56">
                <option value="56">0.004（教材）</option><option value="2">1 / 7000（临界）</option><option value="1.4">0.0001（衰减）</option>
              </select></label>
              <label>初始扰动 <InlineMath tex="\delta"/>　<select data-noise="" defaultValue="fit">
                <option value="fit">由表末值反推</option><option value="none">无扰动</option><option value="tiny">正的万亿分之一</option>
              </select></label>
              <label>第 <output data-index=""/> 步<input data-step="" type="range" min="0" max="12" step="1" defaultValue="8" aria-label="观察第几步"/></label>
              <div className="na-controls">{[0,8,10,12].map(n=><button key={n} type="button" data-jump={n}>第 {n} 步</button>)}</div>
            </div>
            <svg viewBox="0 0 340 222" data-trajectory="" role="img" aria-labelledby="stiff-title stiff-reading">
              <title id="stiff-title">各步快分量绝对值的常用对数。橙线为显式欧拉，蓝线为隐式欧拉，竖线标记所选步。</title>
              <g fontSize="15" fill="currentColor">
                {[10,0,-10,-20,-30,-40].map((y,i)=><g key={y}>
                  <text x="35" y={22+i*34} textAnchor="end">{String(y).replace('-','−')}</text>
                  <path d={'M42 '+(17+i*34)+'h282'} stroke="currentColor" opacity={i===1 ? .75 : .18}/>
                </g>)}
                {[0,3,6,9,12].map(j=><text key={j} x={42+j*23.5} y="211" textAnchor="middle">{j}</text>)}
              </g>
              <path data-cursor="" stroke="currentColor" strokeWidth="1.2" opacity=".7"/>
              {[0,1].map(i=><g key={i} color={i?'#10136B':'#D97757'}>
                <polyline data-trace={i} stroke="currentColor" strokeWidth="2.5" fill="none"/>
                <circle data-dot={i} r="4.5" fill="currentColor" stroke="white" strokeWidth="1.2"/>
              </g>)}
              <text x="183" y="116" fontSize="16" fill="currentColor" textAnchor="middle" data-zero=""/>
            </svg>
            <p>横轴为步数，纵轴为快分量绝对值的常用对数。橙线表示显式欧拉，蓝线表示隐式欧拉。纵坐标到达 0 时，快分量的绝对值已达到 1。</p>
            <div id="stiff-reading" aria-live="polite" aria-atomic="true">
              <p><InlineMath tex="\delta"/> = <strong data-delta=""/>。第 <strong data-now=""/> 步，时间为 <strong data-x=""/>。<span data-verdict=""/></p>
              <table>
                <thead><tr><th scope="col">方法</th><th scope="col">快分量</th><th scope="col">第一读数</th></tr></thead>
                <tbody>{['显式','隐式','真解'].map((name,i)=><tr key={name}><th scope="row">{name}</th>
                  <td data-fast={i}/><td data-total={i}/></tr>)}</tbody>
              </table>
            </div>
            <details>
              <summary>如何复算图中的数？</summary>
              <p>第一读数等于慢、快两项之和，两项分别满足 <InlineMath tex="y'=-7y"/> 和 <InlineMath tex="y'=-14000y"/>。每走一步，把衰减率乘步长记作 <InlineMath tex="q"/>，显式法乘 <InlineMath tex="1-q"/>，隐式法乘 <InlineMath tex="\frac{1}{1+q}"/>，真解乘 <InlineMath tex="\exp(-q)"/>。改变步长后，同一步数对应的实际时间也会改变。</p>
              <p>教材步长下，令显式法第 12 步等于表末的 −27776.357，便可反推 <InlineMath tex="\delta"/>。这个假设能解释表中读数，原机各次舍入的细节仍未知。切换步长会保留同一个 <InlineMath tex="\delta"/>。分开计算两项可避免初始加法把微小扰动舍掉。</p>
              <p>使用双精度递推，不在中途取整。快分量用科学记数法，第一读数保留六位小数。<InlineMath tex="\delta"/> 为零时快分量始终为零，对数无定义，因此不画曲线。</p>
            </details>
          </div>
          <noscript>在教材的步长下，显式法每步把快分量乘以 −55，隐式法则乘以 <InlineMath tex="\frac{1}{57}"/>。没有快分量时，两法都只看到缓慢衰减。</noscript>
          <p>参看<a href={entryUrl(stiffNote)+'/'}> §12.11 刚性方程组</a>、<a href={entryUrl(implicitNote)+'/'}> §12.12 隐式龙格–库塔法</a>。</p>
          <script defer src="/stiff-modes.js"/>
        </details>}
        {errorNote&&numerovNote&&<details className="lecture-toc-chapter na-orbits" id="boundary-experiment">
          <summary>边值问题实验　三点公式能算到四阶吗？</summary>
          <p>两端固定为零，在单位区间解 <InlineMath tex="-y''=g"/>。先用四次真解，再换成六次真解。将网格加密一倍，比较两种方法的最大误差缩小了几倍。</p>
          <div hidden data-boundary-ui="">
            <div className="na-controls">
              <label>真解　<select data-case="" defaultValue="4">
                <option value="4">x²(1 − x)²</option><option value="6">x⁶ − x</option>
              </select></label>
              <label>等分数 <InlineMath tex="n"/> = <output data-size=""/><input data-mesh="" type="range" min="2" max="64" step="2" defaultValue="8" aria-label="网格等分数"/></label>
              <div className="na-controls">{[2,8,16,32,64].map(n=><button key={n} type="button" data-jump={n}>{n} 段</button>)}</div>
            </div>
            <svg viewBox="0 0 340 222" data-trajectory="" role="img" aria-labelledby="boundary-title boundary-reading">
              <title id="boundary-title">横轴为位置，纵轴为绝对误差除以相应的步长幂。蓝色实线为中心差分，橙色虚线为四阶法。</title>
              <g fontSize="15" fill="currentColor">
                {[0,1,2,3,4,5].map(i=><g key={i}>
                  <path d={'M47 '+(185-i*32)+'H323'} stroke="currentColor" opacity={i ? .17 : .65}/>
                  <text data-tick={i} x="39" y={190-i*32} textAnchor="end"/>
                </g>)}
                {[0,.25,.5,.75,1].map(x=><text key={x} x={47+x*276} y="209" textAnchor="middle">{x}</text>)}
              </g>
              <polyline data-curve="0" fill="none" stroke="#10136B" strokeWidth="2.5"/>
              <polyline data-curve="1" fill="none" stroke="#D97757" strokeWidth="2.5" strokeDasharray="6 4"/>
              {['#10136B','#D97757'].map((color,i)=><circle key={i} data-mid={i} cx="185" r="4.5" fill={color} stroke="white"/>)}
            </svg>
            <p>横轴是位置，圆点标记中点。纵轴将每个节点的绝对误差除以步长的相应次幂，蓝实线除以 <InlineMath tex="h^2"/>，橙虚线除以 <InlineMath tex="h^4"/>。表中列出未经缩放的最大绝对误差。</p>
            <div id="boundary-reading" aria-live="polite" aria-atomic="true">
              <table>
                <thead><tr><th scope="col">网格</th><th scope="col">中心差分</th><th scope="col">四阶法</th></tr></thead>
                <tbody>{[0,1].map(i=><tr key={i}><th scope="row" data-n={i}/><td data-low={i}/><td data-high={i}/></tr>)}
                  <tr><th scope="row">误差比</th><td data-ratio="0"/><td data-ratio="1"/></tr>
                </tbody>
              </table>
              <p data-conclusion=""/>
            </div>
            <details>
              <summary>怎样从原方程算出图中的点？</summary>
              <p>四次与六次两例的 <InlineMath tex="g"/> 分别为 <InlineMath tex="-2+12x-12x^2"/> 和 <InlineMath tex="-30x^4"/>。三对角矩阵主对角为 2，两条邻对角为 −1。中心差分在右端填入 <InlineMath tex="h^2"/> 乘以该点的 <InlineMath tex="g"/>。四阶法先把左、中、右的 <InlineMath tex="g"/> 按 1、10、1 加权求和再除以 12。</p>
              <p>对 <InlineMath tex="n"/> 段和 <InlineMath tex="2n"/> 段分别用追赶法求解，每次用时与存储量都随段数线性增长。使用双精度，中途不取整。误差比取粗网格最大误差除以细网格最大误差。理论误差为零时保留浮点计算值，不给误差比。</p>
            </details>
          </div>
          <noscript>四次真解下，中心差分最大误差为 <InlineMath tex="h^2"/> 的四分之一，四阶法在精确运算下没有误差。换成六次真解，四阶法最大误差等于 <InlineMath tex="h^4"/> 的八分之三。</noscript>
          <p>参看<a href={entryUrl(errorNote)+'/'}> §13.3 误差分析</a>、<a href={entryUrl(numerovNote)+'/'}> §13.8 注记</a>。</p>
          <script defer src="/boundary-mesh.js"/>
        </details>}
        {dualNote&&finalNote&&<details className="lecture-toc-chapter na-orbits" id="fem-experiment">
          <summary>自适应网格实验　该把哪一段再分成两半</summary>
          <p>例 14.1 中，弦的两端取零，方程为 <InlineMath tex="-u''+20u'+10u=1"/>。从十等分开始，先找出变化最剧烈的地方，再看误差上界选中了哪些单元。</p>
          <div hidden data-fem-ui="">
            <div className="na-controls">
              <label>容许误差　<select data-tol="" defaultValue="0.0001">
                <option value="0.001">0.001</option>
                <option value="0.0001">0.0001</option>
                <option value="0.00001">0.00001</option>
              </select></label>
              <label><output data-stage=""/><input data-round="" type="range" min="1" max="6" step="1" defaultValue="1" aria-label="网格加密轮次"/></label>
              <div className="na-controls">
                <button data-back="" type="button">上一轮</button>
                <button data-next="" type="button">下一轮</button>
                <button data-reset="" type="button">重置</button>
              </div>
            </div>
            <svg viewBox="0 0 340 245" data-trajectory="" role="img" aria-labelledby="fem-title fem-reading">
              <title id="fem-title">真解与线性有限元解，底部刻度表示当前节点，橙色粗线表示本轮要对分的单元。</title>
              <g fontSize="14" fill="currentColor">
                {[0,1,2,3,4].map(j=><g key={j}>
                  <path d={'M44 '+(186-40*j)+'H326'} stroke="currentColor" opacity={j ? .16 : .65}/>
                  <text x="38" y={191-40*j} textAnchor="end">{j/100}</text>
                </g>)}
                {[0,.25,.5,.75,1].map(x=><text key={x} x={44+282*x} y="207" textAnchor="middle">{x}</text>)}
              </g>
              <polyline data-exact="" fill="none" stroke="#10136B" strokeWidth="2.4"/>
              <polyline data-solution="" fill="none" stroke="#D97757" strokeDasharray="6 4" strokeWidth="2.4"/>
              <path data-marks="" fill="none" stroke="#D97757" strokeWidth="7"/>
              <path data-nodes="" fill="none" stroke="#10136B" strokeWidth=".8"/>
            </svg>
            <p>蓝实线是真解，橙虚线是有限元解。下方短线标出节点，橙色横条标出即将加密的区间。</p>
            <div aria-live="polite" aria-atomic="true" id="fem-reading">
              <table>
                <thead><tr><th scope="col">网格</th><th scope="col">误差上界</th><th scope="col">真误差</th></tr></thead>
                <tbody><tr><th scope="row" data-n=""/><td data-bound=""/><td data-error=""/></tr></tbody>
              </table>
              <p data-status=""/>
            </div>
            <details>
              <summary>真误差已足够小，为什么还在加点？</summary>
              <p>停止条件只看全局上界。若还未达标，就把局部上界的平方超过容差平方除以当前段数的单元对分。真误差用解析解与折线之差的平方逐段作六点高斯求积，求和后开方，只供对照。</p>
              <p>每轮按单元精确积分组装三对角方程，用追赶法求解。残差平方也按多项式精确积分。采用双精度，中间不取整，时间与存储量均随段数线性增长。数值上界仅涉及离散误差。</p>
            </details>
          </div>
          <noscript>容差为万分之一时，六轮分别有 10、20、40、51、67、86 段。第四轮真误差已达标，第六轮上界才达到要求。</noscript>
          <p>参看<a href={entryUrl(dualNote)+'/'}> §14.5 对偶与后验误差</a>、<a href={entryUrl(finalNote)+'/'}> §14.6 注记与全书回顾</a>。</p>
          <script defer src="/fem-mesh.js"/>
        </details>}
        <h2>章节目次</h2>
        {catalog.chapters.map(c=><CourseChapter key={c.number} id={'chapter-'+c.number}
          title={'第'+c.number+'章　'+c.title} open={c.sections.some(s=>notes.has(s.sourcePath))}>
          {c.sections.map(s=><CourseSection key={s.number} number={s.number} title={s.title}
            page={s.page} note={notes.get(s.sourcePath)}>
            {s.subsections?.map(sub=><div key={sub.number}>§{sub.number} <MathLabel text={sub.title}/>（第 {sub.page} 页）</div>)}
          </CourseSection>)}
          <CourseRow page={c.exercises}>
            {review&&exerciseIds?.[c.number-1]?<a href={entryUrl(review)+'/#'+exerciseIds[c.number-1]}>本章习题与解答</a>:'本章习题'}
          </CourseRow>
        </CourseChapter>)}
        <CourseChapter id="appendices" title="附录与索引">
          {catalog.appendices.map(a=><CourseRow key={a.number} page={a.page}>
            {review&&finalNote?<a href={entryUrl(review)+'/#附录-'+a.number.toLowerCase()+'-'+a.title}>附录 {a.number}　{a.title}</a>:<>附录 {a.number}　{a.title}</>}
          </CourseRow>)}
          <CourseRow page={424}>参考文献</CourseRow>
          <CourseRow page={429}>索引</CourseRow>
        </CourseChapter>
        <p>节数按两级编号统计，含各章注记。§5.7 下的两个小节随该节学习。导读、章末习题和附录另列。带链接的节次可直接阅读。</p>
      </div>
      <div className="article-end"><a href="/math/">返回数学总览</a></div>
    </div>
  </article>;
}
