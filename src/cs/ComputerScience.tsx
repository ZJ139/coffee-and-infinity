import React from 'react';
import {MathLabel} from '../MathLabel';
import {aiIndex,aiLessons,aiUrl,aiTitle,monthUrl} from './ai/course';
import {AiMonth} from './ai/AiRoute';
import {CourseChapter,CourseRow} from '../CourseToc';
import {tracks,lessons,projects,projectFor,checksFor,motionLessons,motionTitle,weatherLessons,weatherTitle,campusLessons,campusTitle,budgetLessons,budgetTitle,type Chapter,type Track} from './catalog';
import {MotionPlot} from './MotionPlot';
import {BudgetLab,budgetProgram} from './BudgetLab';
import {CampusMap,campusProgram} from './CampusMap';
import {WeatherPlot,weatherProgram} from './WeatherPlot';

export const csSearchEntries = [
  ...aiIndex.map(row=>({
    id:'cs/'+row.id, category:'cs/ai', label:'AI 学习路线', title:row.title, summary:row.summary, url:row.url,
    text:['计算机科学 人工智能 AI Python',row.title,row.summary,row.keywords].join(' ').toLowerCase(),
  })),
  ...[...lessons,...aiLessons].map(l=>({
    id:'cs/'+l.key, category:'cs/'+l.track.id, label:l.track.title, title:l.title, summary:l.summary, url:l.url,
    text:['计算机科学 Python 编程',l.key.startsWith('ai/')?'数学转 AI 人工智能':'',projectFor(l.key)?.title,projectFor(l.key)?.stage,l.track.title,l.title,l.summary,...l.paragraphs,l.example,l.explanation,l.task,l.review?.question,l.review?.answer,l.extension].join(' ').toLowerCase(),
  })),
];
export const csEntryCount=csSearchEntries.length;

export function CsSearchRow({row}:{row:typeof csSearchEntries[number]}) {
  return <article className="entry-row" data-entry="" data-entry-id={row.id} data-category={row.category} data-reading-topics="[]">
    <div className="entry-meta"><span>计算机科学</span><span>{row.label}</span></div>
    <h2><a href={row.url}>{row.title}</a></h2><p>{row.summary}</p>
  </article>;
}

export function CsSearchRows() {
  return <div className="entry-list">{csSearchEntries.map(row=><CsSearchRow key={row.id} row={row}/>)}</div>;
}

function Trail({track,page}:{track?:Track;page?:string}){
  return <nav className="breadcrumb" aria-label="当前位置"><a href="/">首页</a><span>/</span>
    {track||page?<a href="/cs/">计算机科学</a>:<span>计算机科学</span>}
    {track&&<><span>/</span><a href={track.url}>{track.title}</a></>}
    {page&&<><span>/</span><span>{page}</span></>}
  </nav>;
}

function Start({track}:{track?:Track}){
  const list=track?.lessons??lessons;
  return <div className="cs-start">
    <a className="button primary" href={list[0].url} data-cs-start="">{track?'开始第一讲':'从 Python 开始'}</a>
    <a className="button" href="/cs/lab/">Python 实验室</a>
    <span data-cs-progress="" hidden/>
  </div>;
}
function Status({id}:{id:string}){
  return <span className="cs-status" data-cs-status={id} hidden>已学完</span>;
}
function Notice(){
  return <><p className="cs-warning" role="status" hidden/>
    <noscript><p>可直接阅读讲解和参考程序。启用 JavaScript 后可以运行代码并保存进度。</p></noscript></>;
}

function Squares(){
  return <figure className="cs-squares">
    <div className="cs-grid" aria-hidden="true">
      {Array.from({length:16},(_,i)=><i key={i} className={i>=12||i%4===3?'added':''}/>)}
    </div>
    <figcaption>
      <div className="cs-caption">第一讲 · 平方差</div>
      <p>边长增加 1，要补多少格？</p>
      <output id="cs-difference" htmlFor="cs-side">4² − 3² = 7</output>
      <label htmlFor="cs-side">原边长 <span id="cs-length">3</span></label>
      <input id="cs-side" type="range" min="1" max="10" defaultValue="3" disabled/>
    </figcaption>
  </figure>;
}

export function CsHome(){
  return <section className="wrap cs cs-home"><Trail/>
    <header className="cs-hero">
      <div><h1>计算机科学</h1>
        <p>用 Python 做数学实验。先猜一猜结果，再改几行代码，看看你的判断能否经得住检验。</p>
        <Start/>
        <nav className="cs-stage-links ai-entry" aria-label="人工智能">
          <a href={aiUrl}>{aiTitle}</a><a href={monthUrl}>第 1 月实训</a>
        </nav>
        <nav className="cs-projects" aria-label="综合实验">{projects.map(p=>
          <a className="cs-project-link" key={p.url} href={p.url}>{p.stage} · {p.title}（{p.units.length} 讲）</a>)}</nav>
      </div>
      <Squares/>
    </header>
    <Notice/>
    <div className="cs-tracks">{tracks.map((t,i)=>
      <section key={t.id} className="cs-track">
        <div className="cs-meta"><span>0{i+1}</span>{t.lessons.length} 讲 · 约 {t.minutes} 分钟</div>
        <h2><a href={t.url}>{t.title}</a></h2>
        <p>{t.description}</p>
        <nav aria-label={t.title}>{t.lessons.map(l=>
          <a key={l.key} href={l.url} data-cs-lesson={l.key}>
            <span className="cs-num">{String(l.number).padStart(2,'0')}</span>
            <span>{l.title}</span><Status id={l.key}/>
          </a>)}</nav>
      </section>)}</div>
    <details id="cs-plan" className="cs-plan">
      <summary>入门课程 · 已发布 {lessons.length} / 45 讲</summary>
      <p>沿一门课的目录学习，或按项目交叉阅读。前两阶段共 18 讲，从基本语法到小车行程中的差分与累加。后三个项目各有 9 讲。</p>
      <p><strong>CS03　{weatherTitle}</strong>　从原始记录估算缺失的气温，检验插值误差。</p>
      <p><strong>CS04　{campusTitle}</strong>　用图搜索比较路段最少和距离最短的走法，封路后再检验。</p>
      <p><strong>CS05　{budgetTitle}</strong>　用动态规划选出器材，再用穷举和误差分析检验选择。</p>
    </details>
    <p className="cs-note">初学可按顺序阅读。熟悉 Python 函数后，可以任选算法或科学计算。草稿与进度仅保存在当前浏览器。</p>
  </section>;
}

const pythonUnits=[
  {first:1,id:'lessons',label:'算式与判断',title:'先会算，再做判断'},
  {first:4,id:'python-functions',label:'循环与函数',title:'用循环处理列表，把计算写成函数'},
  {first:7,id:'python-motion',label:'小车',title:'小车行程 · 相邻差与字典计数'},
  {first:9,id:'python-weather',label:'气象站',title:'气象站 · 读取、检查和合并数据'},
  {first:12,id:'python-campus',label:'校园地图',title:'校园地图 · 邻接表、队列与递归'},
  {first:15,id:'python-budget',label:'采购清单',title:'器材采购 · 枚举方案和自动测试'}
];

export function CsCourse({track:t}:{track:Track}){
  const index=tracks.indexOf(t)+1;
  const python=t.id==='python';
  const units=python?pythonUnits:[{first:1,id:'lessons',label:'',title:'课程目录'}];
  return <section className="wrap cs cs-course"><Trail/>
    <header><h1>{t.title}</h1><p>{t.description}</p>
      <p className="cs-note">共 {t.lessons.length} 讲 · 约 {t.minutes} 分钟 · {index===1?'零基础起步':<>先修 <a href="/cs/python/">Python 基础</a></>}</p>
      <Start track={t}/>
      {python&&<nav className="cs-stage-links ai-entry" aria-label="Python 实训">
        <a href={aiUrl}>{aiTitle}</a><a href={monthUrl}>用 Python 做第一份数据报告</a>
      </nav>}</header>
    <Notice/>
    <nav className="na-course lecture-toc" aria-label={t.title+'目录'}>
      {python&&<>
        <h2>从哪里开始？</h2>
        <p>第一次写程序，先用前 3 讲学会计算和判断。已经会写函数，可以直接选一个项目。复习时，先答每讲的自测题，再回看示例。</p>
        <div className="lecture-toc-shortcuts">{units.map(u=><a key={u.id} href={'#'+u.id}>{u.label}</a>)}</div>
      </>}
      {units.map((unit,i)=>{
        const last=units[i+1]?units[i+1].first-1:t.lessons.length;
        const rows=t.lessons.slice(unit.first-1,last);
        const title=python?'第 '+unit.first+'–'+last+' 讲　'+unit.title:unit.title;
        return <CourseChapter key={unit.id} id={unit.id} title={title} open>
          {rows.map(l=>
            <CourseRow key={l.key} id={'section-'+l.number} resource={<><Status id={l.key}/>{l.minutes} 分钟</>}>
              <a href={l.url} data-cs-lesson={l.key}>§{index}.{l.number} {l.title}</a>
              <p>{l.summary}</p>
            </CourseRow>)}
        </CourseChapter>;
      })}
    </nav>
    <nav className="cs-bottom" aria-label="相关课程">
      {projects.map(p=><a key={p.url} href={p.url}>{p.title}</a>)}
      {tracks.filter(course=>course!==t).map(other=><a key={other.id} href={other.url}>{other.title}</a>)}
      {t.id==='computing'&&<a href="/math/numerical-analysis/">数值分析讲义</a>}
    </nav>
  </section>;
}

function ProjectRoute({units,children}:{units:Chapter[];children:React.ReactNode}){
  const minutes=units.reduce((total,l)=>total+l.minutes,0);
  return <section className="cs-route">
      <h2>用 Python 检验你的判断</h2>
      <p>{children}</p>
      <div className="cs-start">
        <a className="button primary" href={units[0].url} data-cs-start="">开始实验</a>
        <span>{units.length} 讲 · 约 {minutes} 分钟</span><span data-cs-progress="" hidden/>
      </div>
      <nav className="cs-tracks" aria-label="实验路线">{tracks.map(t=>
        <section className="cs-track" key={t.id}>
          <h2><a href={t.url}>{t.title}</a></h2>
          <nav aria-label={t.title}>{units.filter(l=>l.track===t).map(l=>
            <a key={l.key} href={l.url} data-cs-lesson={l.key}>
              <span className="cs-num">{String(units.indexOf(l)+1).padStart(2,'0')}</span>
              <span>{l.title}</span><Status id={l.key}/>
            </a>)}</nav>
        </section>)}</nav>
  </section>;
}

export function CsMotion(){
  return <article className="wrap cs cs-motion"><Trail page={motionTitle}/><Notice/>
    <header>
      <div className="cs-caption">第二阶段 · 综合实验</div>
      <h1>{motionTitle}</h1>
      <p>小车沿直线开了五秒，中途倒退了一米。选出连续两秒，怎样让它向右的净位移最大？</p>
    </header>
    <MotionPlot/>
    <ProjectRoute units={motionLessons}>会写函数就可以开始。前五讲用同一组位置记录，最后一讲换用测速仪的读数，反过来估计位移。</ProjectRoute>
    <section className="cs-more"><h2>再做一次实验</h2>
      <p>把记录仪的零点挪到出发点左边 7 米，六个读数都加 7。先预测哪些结果会变，再去 <a href="/cs/lab/">Python 实验室</a> 把差分、前缀和和滑动窗口三个函数连起来检验。</p>
      <details><summary>核对推理</summary>
        <p>相邻两次读数都增加 7，相减时正好抵消。因此逐秒位移和次数表不变，任意窗口的净位移、最优起点和中心差分也不变。从 0 累加位移得到的是相对出发点的位置。要恢复新读数，得给每个前缀和加上新的初始位置 7。</p>
      </details>
    </section>
  </article>;
}

export function CsWeather(){
  return <article className="wrap cs cs-motion cs-weather"><Trail page={weatherTitle}/><Notice/>
    <header>
      <div className="cs-caption">第三阶段 · 综合实验</div>
      <h1>{weatherTitle}</h1>
      <p>气象站在 2 时测得 6 ℃，5 时测得 3 ℃。如果气温在这三小时内匀速下降，4 时应该填多少？试着藏起一条已知记录，看看这个假设有多可靠。</p>
    </header>
    <WeatherPlot/>
    <ProjectRoute units={weatherLessons}>先把两份记录整理成按时间排列的表，再找出夹住查询时刻的两条读数。最后三讲用这张表估算气温、计算时间平均值、检验误差。</ProjectRoute>
    <section className="cs-more">
      <h2>一条直线能告诉我们多少？</h2>
      <p>在图上隐去 5 时的记录，模型给出 7.5 ℃，原读数却是 3 ℃。这个误差能保证 4 时的估计最多也只差 4.5 ℃ 吗？</p>
      <details><summary>用两条可能的温度曲线检验</summary>
        <p>原折线在 4 时经过 4 ℃。也可以从 2 时的 6 ℃ 先升到 4 时的 9 ℃，再降到 5 时的 3 ℃。两条折线都经过全部四个观测点，对 4 时的判断却相差 5 ℃。如果没有额外的变化率限制，留出一个时刻得到的误差无法给出其他时刻的误差上界。</p>
        <p>如果还知道二阶导数的上界，能否把估计误差限制在一个确定的范围里？见<a href="/notes/14b65821d7bb9fcd7c8dc47d/">《数值分析》§6.1 的两点插值误差界</a>。</p>
      </details>
      <details className="cs-report" id="cs-report">
        <summary>综合编程 · 从两份原始记录生成气温报告</summary>
        <p>程序把九讲的函数连起来。第一份记录格式已核对，第二份有一条坏记录，还有一个时刻重复。先运行，再把开头的 <code>target</code> 改成 5 或 9，观察命中观测值和超出范围时的区别。编辑器与上方图表各自独立。</p>
        <Editor program={{source:weatherProgram,key:"weather-report",title:"气温报告"}}/>
      </details>
    </section>
  </article>;
}

export function CsCampus(){
  return <article className="wrap cs cs-motion cs-campus"><Trail page={campusTitle}/><Notice/>
    <header>
      <div className="cs-caption">第四阶段 · 综合实验</div>
      <h1>{campusTitle}</h1>
      <p>从南门去图书馆，经钟楼只要走两段路。假定步速相同，途中不停留，多走一段、改经花园和食堂，能不能更早到？先看地图猜一猜，再切换两种走法。</p>
    </header>
    <CampusMap/>
    <ProjectRoute units={campusLessons}>先把地图写成 Python 字典，再沿路搜索，记下每个地点是从哪里到达的。最后用坐标复算路长，判断测量误差会不会改变选择。</ProjectRoute>
    <section className="cs-more">
      <h2>封闭一段路，试着预判结果</h2>
      <p>保持南门 A 和图书馆 E 不变。若花园到食堂的 CD 路段正在施工，经过球场和经过钟楼，哪一条更短？再封闭 CF，看看两种算法的答案是否一致。</p>
      <details><summary>核对三种走法与误差界</summary>
        <p>经钟楼走 AB、BE，各 150 米，共 300 米。直走 AC、CD、DE 共 180 米。封闭 CD 后，从花园绕球场到食堂要走两个 50 米，前后各走 60 米，共 220 米，仍比经钟楼少 80 米。再封闭 CF 后，从花园无法继续走向食堂，只剩经钟楼这一条不重复经过地点的走法。</p>
        <p>把路长看作测量值，每段误差至多 10 米。比较直走和绕球场时，AC 和 DE 都用同一份读数，相减时消去。只剩 CD、CF、DF 三项，差值的误差至多 30 米，小于实测的 40 米。即使把误差都往不利的方向推，直走依然至少短 10 米。</p>
      </details>
      <details className="cs-report" id="cs-report">
        <summary>综合编程 · 复算校园路线</summary>
        <p>初始程序从 A 到 E，输出两条路线、路长和绕行比。点击“填入地图设置”只替换开头的起终点和封路列表，其他代码会保留。回到初始程序，把每段误差上界 <code>eps</code> 改成 24，再运行一次，看看相差 120 米的两条路线还能否分出长短。</p>
        <div className="cs-toolbar">
          <button className="button" type="button" id="cs-use-map" disabled>填入地图设置</button>
          <span id="cs-map-message" role="status"/>
        </div>
        <Editor program={{source:campusProgram,key:"campus-route",title:"校园路线"}}/>
      </details>
    </section>
  </article>;
}

export function CsBudget(){
  return <article className="wrap cs cs-motion cs-budget"><Trail page={budgetTitle}/><Notice/>
    <header>
      <div className="cs-caption">第五阶段 · 综合实验</div>
      <h1>{budgetTitle}</h1>
      <p>校园广播社要买器材。支架每花一个预算单位能换来 3 分，比话筒和录音机都划算。手上有 7 个单位，先买支架一定好吗？</p>
    </header>
    <BudgetLab/>
    <ProjectRoute units={budgetLessons}>把采购方案写成下标元组，先用八种组合检验贪心法，再用 0/1 背包找出所有最优方案。最后改变预算单位和评分，看看结论能否保留。</ProjectRoute>
    <section className="cs-more">
      <h2>一次采购，两种误差</h2>
      <p>恢复初值。预算从 7 增加到 8，并没有多得一分。把预算调回 7。如果每两个预算单位记作一格，或者每件器材的评分可能上下浮动 1 分，原来的最优选择还可靠吗？</p>
      <details><summary>比较可行性和最优性</summary>
        <p>若每件的成本向上取整、预算向下取整，三件器材分别占 1、2、2 格，手里只有 3 格。原来刚好买得起的 B+C 要占 4 格，被排除了。此时 A+C 得 16 分，比原来的 18 分少 2 分。这样取整可以保证不超支，却可能错过最优方案。</p>
        <p>恢复原始成本。比较 B+C 与 A+C 时，共用的 C 恰好抵消。若 B 从 8 分降到 7 分，A 从 6 分升到 7 分，保持 C 为 10 分，两种方案就都得 17 分。再看下方程序，试着把 <code>eps</code> 改成 0.5，检查所有竞争方案。</p>
      </details>
      <details className="cs-report" id="cs-report">
        <summary>综合编程 · 用穷举检验动态规划</summary>
        <p>程序串起九讲的函数，分别计算最优值和全部最优方案。先运行初值，再点“试试并列最优”和“填入实验设置”，观察输出的方案数。填入只替换开头的器材数据和预算，不改误差设置与函数。</p>
        <div className="cs-toolbar">
          <button id="cs-use-budget" className="button" type="button" disabled>填入实验设置</button>
          <span id="cs-budget-message" role="status"/>
        </div>
        <Editor program={{source:budgetProgram,key:"budget-plan",title:"器材采购报告"}}/>
      </details>
    </section>
  </article>;
}

function rich(text:string){
  return text.split('`').map((part,i)=>i%2?<code key={i}>{part}</code>:part.includes('$')?<MathLabel key={i} text={part}/>:part);
}
function PythonCode({code}:{code:string}){
  const tokens=code.split(/("[^"\n]*"|'[^'\n]*'|#[^\n]*|\b(?:def|return|yield|assert|lambda|from|import|break|continue|if|elif|else|for|in|while|True|False|None|try|except|ValueError|not|or|and|is|int|float|print|range|len|abs|round)\b|\b\d+(?:\.\d+)?(?:e-?\d+)?\b)/g);
  return <pre className="cs-code" tabIndex={0}><code>{tokens.map((s,i)=>i%2?<span key={i} className={/^\d|^["']/.test(s)?'literal':'keyword'}>{s}</span>:s)}</code></pre>;
}
const scratch='a, b = 0, 1\nfor i in range(10):\n    print(a)\n    a, b = b, a + b';

function Editor({lesson:l,program}:{lesson?:Chapter;program?:{source:string;key:string;title:string}}){
  const starter=l?.starter??program?.source??scratch;
  const programId=program?.key??'lab';
  const checks=l&&(checksFor(l.key)??aiLessons.find(unit=>unit.key===l.key)?.checks);
  return <section className="cs-studio" data-cs-key={l?.key??programId} aria-labelledby="cs-editor-title">
    <div className="cs-toolbar">
      <h2 id="cs-editor-title">{l?'动手练习':(program?.title??'自由编程')}</h2>
      <span id="cs-save" role="status"/>
    </div>
    {l&&<p>{rich(l.task)}</p>}
    <div className="cs-pad">
      <div className="cs-toolbar cs-filename">
        <label htmlFor="cs-editor">{l?.id??(program?programId:'main')}.py</label>
        <button type="button" id="cs-indent" disabled>缩进</button>
        <button type="button" id="cs-reset" disabled>重置</button>
        <button type="button" id="cs-download" disabled>下载</button>
      </div>
      <textarea id="cs-editor" aria-label="Python 代码" spellCheck={false} autoCapitalize="off" autoCorrect="off"
        autoComplete="off" rows={l?Math.min(16,Math.max(6,starter.split('\n').length+1)):program?18:13} wrap="off" defaultValue={starter}/>
      {!l&&!program&&<details className="cs-stdin"><summary>标准输入</summary>
        <textarea id="cs-input" rows={3} aria-label="标准输入" placeholder="每行对应一次 input()，运行前填好。" spellCheck={false}/>
      </details>}
      <div className="cs-toolbar cs-actions">
        <button id="cs-run" className="button primary" disabled>运行代码</button>
        <button id="cs-stop" className="button" hidden>停止</button>
        <span className="cs-shortcut">⌘ / Ctrl + Enter</span>
      </div>
      <div className="cs-result" aria-live="polite">
        <div id="cs-feedback">输出</div>
        <pre id="cs-output">运行后在这里查看结果。</pre>
      </div>
    </div>
    {l&&<div className="cs-help">
      {checks&&<details id="cs-checks">
        <summary>{l.key.startsWith('ai/')?'练习':'函数'}检查 · {checks.length} 组</summary>
        <p>运行代码后再逐项检查。对照实际值和预期值，找出需要修改的地方。</p>
        <ol>{checks.map(c=><li key={c.call}>
          <code data-cs-call="">{c.call}</code>
          <div>预期返回 <code data-cs-want="">{c.expected}</code></div>
          <div data-cs-actual="" hidden/>
        </li>)}</ol>
      </details>}
      <details id="cs-expected"><summary>预期输出</summary><pre>{l.expected}</pre></details>
      <details><summary>提示</summary><p>{rich(l.hint)}</p></details>
      <details><summary>参考解法</summary><PythonCode code={l.solution}/></details>
    </div>}
    <p className="cs-note">首次运行需加载 Python。仅运行你信任的代码。{program?'可以下载完整程序，修改会单独保存在本浏览器。':!l?'标准输入与代码仅在本浏览器保存。':checks?'样例核对打印输出，另有四项检查核对变量或函数返回值。':'样例只核对给定输入的输出。'}</p>
  </section>;
}

export function CsAiMonth({program}:{program:string}){
  return <AiMonth><Editor program={{source:program,key:'ai-month-01-scores',title:'运行成绩报告'}}/></AiMonth>;
}

export function CsLesson({lesson:l}:{lesson:Chapter}){
  const ai=aiLessons.find(unit=>unit.key===l.key);
  const sequence:Chapter[]=ai?aiLessons:lessons;
  const i=sequence.indexOf(l),prev=sequence[i-1],next=sequence[i+1];
  const practice=l.track.id==='python'?aiLessons.filter(unit=>unit.links.includes(l.id)):[];
  const project=projectFor(l.key),stage=project?.units.indexOf(l)??-1,following=project?.units[stage+1];
  return <article className="wrap cs cs-lesson" data-ai-track={ai?'':undefined}><Trail track={l.track}/>
    <Notice/>
    <div className="cs-duo">
      <section className="cs-text">
        <div className="cs-caption">{ai?'第 '+ai.week+' 周 · 第 '+ai.day+' 次实训 · 含练习约 2 小时':
          <>第 {l.number} 讲 / 共 {l.track.lessons.length} 讲 · 约 {l.minutes} 分钟</>}</div>
        <h1>{l.title}</h1>
        {l.review?<><p>{rich(l.paragraphs[0])}</p>
          <nav className="cs-shortcuts" aria-label="本讲导航">
            <a href="#cs-sample">看示例</a>
            <a href="#cs-editor-title">动手练习</a>
            <a href="#cs-review">直接自测</a>
          </nav>
          {ai&&<details className="ai-support"><summary>需要复习的 Python 基础</summary>
            <nav className="cs-stage-links">{ai.related.map(ref=><a key={ref.key} href={ref.url}>§1.{ref.number} {ref.title}</a>)}</nav>
          </details>}
          <ol className="cs-steps">{l.paragraphs.slice(1).map((p,i)=><li key={i}><p>{rich(p)}</p></li>)}</ol>
        </>:l.paragraphs.map((p,i)=><p key={i}>{rich(p)}</p>)}
        <h2 id="cs-sample">{l.review?'先猜输出，再运行':'读一段程序'}</h2>
        <PythonCode code={l.example}/>
        <textarea id="cs-demo" aria-label="修改示例代码" hidden spellCheck={false} autoCapitalize="off"
          autoCorrect="off" rows={l.example.split('\n').length+1} defaultValue={l.example} wrap="off"/>
        <div className="cs-toolbar">
          <button className="button" id="cs-example" disabled>运行示例</button>
          <button className="button" id="cs-edit-example" disabled>修改示例</button>
        </div>
        <pre id="cs-example-result" aria-live="polite" hidden/>
        <details className="cs-explain"><summary>结果是怎样算出来的？</summary><p>{rich(l.explanation)}</p></details>
      </section>
      <Editor lesson={l}/>
    </div>
    <section className="cs-more" id="cs-review">
      {l.review?<><h2>独立自测</h2><p>{rich(l.review.question)}</p>
        <details><summary>核对答案</summary><p>{rich(l.review.answer)}</p></details>
        <details><summary>进阶思考</summary><p>{rich(l.extension)}</p></details>
      </>:<><h2>再想一想</h2><p>{rich(l.extension)}</p></>}
      {ai&&<nav className="cs-stage-links" aria-label="实训回顾">
        <a href={monthUrl+'#week-'+ai.week}>第 {ai.week} 周目录</a><a href={monthUrl+'#project'}>月末项目</a><a href={aiUrl}>全年路线</a>
      </nav>}
      {practice.length>0&&<details><summary>把本讲用到 AI 实训</summary><nav className="cs-stage-links">
        {practice.map(p=><a key={p.key} href={p.url}>§{p.week}.{p.day} {p.title}</a>)}
      </nav></details>}
      {project&&<nav className="cs-stage-links" aria-label="综合实验">
        <a href={project.url}>{project.title} · {stage+1} / {project.units.length}</a>
        {(project.units===weatherLessons||project.units===campusLessons||project.units===budgetLessons)&&!following&&<a href={project.url+'#cs-report'}>运行综合程序</a>}
        {following&&following!==next&&<a href={following.url}>接着做实验 · {following.title}</a>}
      </nav>}
    </section>
    <nav className="cs-bottom" aria-label="课程进度">
      <a href={prev?.url??l.track.url}>{prev?'上一讲':'课程目录'}</a>
      <button id="cs-complete" className="button" aria-pressed="false" disabled>标记学完</button>
      <a href={next?.url??(ai?monthUrl+'#project':'/cs/')}>{next?(next.track===l.track?'下一讲 · '+next.title:'进入'+next.track.title):ai?'完成月末项目':'回到计算机科学'}</a>
    </nav>
  </article>;
}

export function CsLab(){
  return <section className="wrap cs cs-lab"><Trail page="Python 实验室"/>
    <h1>Python 实验室</h1><Notice/>
    <div className="cs-duo">
      <Editor/>
      <section className="cs-text">
        <h2>从一对数开始</h2>
        <p>先运行初始程序，观察前十个斐波那契数。最后一行会先算出右侧的两个值，再同时更新左侧的两个变量。</p>
        <p>如果把最后一行拆成下面两行，输出还会一样吗？想想第二行用到的是哪一个 <code>a</code>。</p>
        <PythonCode code={'a = b\nb = a + b'}/>
        <h2>实验环境</h2>
        <p>浏览器通过 <a href="https://github.com/pyodide/pyodide/tree/0.27.7" target="_blank" rel="noopener noreferrer">Pyodide 0.27.7</a> 运行 Python 3。每次运行都从空白环境开始，支持内置模块和基础标准库，不提供第三方包安装或图形窗口。</p>
        <p>使用 <code>print()</code> 显示结果，用 <code>input()</code> 读取预先填好的输入。超过 6 秒会自动停止。下载可保留一份本地源码。</p>
        <a className="button" href="/cs/python/">查看 Python 基础</a>
      </section>
    </div>
  </section>;
}
