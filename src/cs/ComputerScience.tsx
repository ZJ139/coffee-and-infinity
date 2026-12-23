import React from 'react';
import {CourseChapter,CourseRow} from '../CourseToc';
import {tracks,lessons,type Chapter,type Track} from './catalog';

export function CsSearchRows() {
  return <div className="entry-list">{lessons.map(l=>
    <article className="entry-row" key={l.key} data-entry="" data-entry-id={'cs/'+l.key}
      data-category={'cs/'+l.track.id} data-reading-topics="[]"
      data-search={['计算机科学 Python 编程',l.track.title,l.title,l.summary,...l.paragraphs,l.example,l.explanation,l.task,l.extension].join(' ').toLowerCase()}>
      <div className="entry-meta"><span>计算机科学</span><span>{l.track.title}</span></div>
      <h2><a href={l.url}>{l.title}</a></h2><p>{l.summary}</p>
    </article>)}</div>;
}

function Trail({track,lab=false}:{track?:Track;lab?:boolean}){
  return <nav className="breadcrumb" aria-label="当前位置"><a href="/">首页</a><span>/</span>
    {track||lab?<a href="/cs/">计算机科学</a>:<span>计算机科学</span>}
    {track&&<><span>/</span><a href={track.url}>{track.title}</a></>}
    {lab&&<><span>/</span><span>Python 实验室</span></>}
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
        <Start/></div>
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
    <p className="cs-note">初学可按顺序阅读。熟悉 Python 函数后，可以任选算法或科学计算。草稿与进度仅保存在当前浏览器。</p>
  </section>;
}

export function CsCourse({track:t}:{track:Track}){
  const index=tracks.indexOf(t)+1;
  return <section className="wrap cs cs-course"><Trail/>
    <header><h1>{t.title}</h1><p>{t.description}</p>
      <p className="cs-note">共 {t.lessons.length} 讲 · 约 {t.minutes} 分钟 · {index===1?'零基础起步':<>先修 <a href="/cs/python/">Python 基础</a></>}</p>
      <Start track={t}/></header>
    <Notice/>
    <nav className="na-course lecture-toc" aria-label={t.title+'目录'}>
      <CourseChapter id="lessons" title="课程目录" open>
        {t.lessons.map(l=>
          <CourseRow key={l.key} id={'section-'+l.number} resource={<><Status id={l.key}/>{l.minutes} 分钟</>}>
            <a href={l.url} data-cs-lesson={l.key}>§{index}.{l.number} {l.title}</a>
            <p>{l.summary}</p>
          </CourseRow>)}
      </CourseChapter>
    </nav>
    <nav className="cs-bottom" aria-label="相关课程">
      {tracks.filter(course=>course!==t).map(other=><a key={other.id} href={other.url}>{other.title}</a>)}
      {t.id==='computing'&&<a href="/math/numerical-analysis/">数值分析讲义</a>}
    </nav>
  </section>;
}

function rich(text:string){
  return text.split('`').map((part,i)=>i%2?<code key={i}>{part}</code>:part);
}
function PythonCode({code}:{code:string}){
  const tokens=code.split(/("[^"\n]*"|'[^'\n]*'|#[^\n]*|\b(?:def|return|if|elif|else|for|in|while|True|False|not|or|and|print|range|len|abs|round)\b|\b\d+(?:\.\d+)?(?:e-?\d+)?\b)/g);
  return <pre className="cs-code" tabIndex={0}><code>{tokens.map((s,i)=>i%2?<span key={i} className={/^\d|^["']/.test(s)?'literal':'keyword'}>{s}</span>:s)}</code></pre>;
}
const scratch='a, b = 0, 1\nfor i in range(10):\n    print(a)\n    a, b = b, a + b';

function Editor({lesson:l}:{lesson?:Chapter}){
  const starter=l?.starter??scratch;
  return <section className="cs-studio" data-cs-key={l?.key??'lab'} aria-labelledby="cs-editor-title">
    <div className="cs-toolbar">
      <h2 id="cs-editor-title">{l?'动手练习':'自由编程'}</h2>
      <span id="cs-save" role="status"/>
    </div>
    {l&&<p>{rich(l.task)}</p>}
    <div className="cs-pad">
      <div className="cs-toolbar cs-filename">
        <label htmlFor="cs-editor">{l?.id??'main'}.py</label>
        <button type="button" id="cs-indent" disabled>缩进</button>
        <button type="button" id="cs-reset" disabled>重置</button>
        <button type="button" id="cs-download" disabled>下载</button>
      </div>
      <textarea id="cs-editor" aria-label="Python 代码" spellCheck={false} autoCapitalize="off" autoCorrect="off"
        autoComplete="off" rows={l?Math.min(16,Math.max(6,starter.split('\n').length+1)):13} wrap="off" defaultValue={starter}/>
      {!l&&<details className="cs-stdin"><summary>标准输入</summary>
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
      <details id="cs-expected"><summary>预期输出</summary><pre>{l.expected}</pre></details>
      <details><summary>提示</summary><p>{rich(l.hint)}</p></details>
      <details><summary>参考解法</summary><PythonCode code={l.solution}/></details>
    </div>}
    <p className="cs-note">首次运行需加载 Python。仅运行你信任的代码。{l?'样例只核对给定输入的输出。':'标准输入与代码仅在本浏览器保存。'}</p>
  </section>;
}

export function CsLesson({lesson:l}:{lesson:Chapter}){
  const i=lessons.indexOf(l),prev=lessons[i-1],next=lessons[i+1];
  return <article className="wrap cs cs-lesson"><Trail track={l.track}/>
    <Notice/>
    <div className="cs-duo">
      <section className="cs-text">
        <div className="cs-caption">第 {l.number} 讲 / 共 {l.track.lessons.length} 讲 · 约 {l.minutes} 分钟</div>
        <h1>{l.title}</h1>
        {l.paragraphs.map((p,i)=><p key={i}>{rich(p)}</p>)}
        <h2>读一段程序</h2>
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
    <section className="cs-more"><h2>再想一想</h2><p>{rich(l.extension)}</p></section>
    <nav className="cs-bottom" aria-label="课程进度">
      <a href={prev?.url??l.track.url}>{prev?'上一讲':'课程目录'}</a>
      <button id="cs-complete" className="button" aria-pressed="false" disabled>标记学完</button>
      <a href={next?.url??'/cs/'}>{next?(next.track===l.track?'下一讲 · '+next.title:'进入'+next.track.title):'回到计算机科学'}</a>
    </nav>
  </article>;
}

export function CsLab(){
  return <section className="wrap cs cs-lab"><Trail lab/>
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
