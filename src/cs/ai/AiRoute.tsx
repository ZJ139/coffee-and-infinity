import React from 'react';
import {DigitReference,Projection,Today} from './Experiments';
import {CourseChapter,CourseRow} from '../../CourseToc';
import {aiUrl,aiTitle,monthUrl,monthTitle,months,aiLessons,downloads} from './course';

function Intro({month=false}:{month?:boolean}){
  return <>
    <nav className="breadcrumb" aria-label="当前位置">
      <a href="/">首页</a><span>/</span><a href="/cs/">计算机科学</a><span>/</span>
      {month?<a href={aiUrl}>AI 学习路线</a>:<span>AI 学习路线</span>}
    </nav>
    <p className="cs-warning" role="status" hidden/>
    <noscript><p>可以直接阅读课程，下载练习包在电脑运行。在线运行和保存进度需要 JavaScript。</p></noscript>
  </>;
}
function Resources(){
  return <nav className="cs-stage-links" aria-label="配套资料">
    <a href={downloads.bundle} download="">第 1 月练习包 · ZIP</a>
    <a href={downloads.notebook} download="">第 1 周练习本 · Jupyter</a>
  </nav>;
}
export function AiRoute({digits}:{digits:string}){
  return <section className="wrap cs cs-course cs-ai" data-ai-plan="">
    <Intro/>
    <header>
      <div className="cs-caption">每周 10 小时 · 48 周学习 · 4 周缓冲</div>
      <h1>{aiTitle}</h1>
      <p>从五个数开始，把会算的公式写成程序。接着让几种模型认同一批手写数字，最后用一个反例研究降维会丢掉哪些信息。</p>
      <div className="cs-start"><a className="button primary" href={monthUrl}>第 1 月 · 进入实训</a>
        <a className="button" href={aiLessons[0].url} data-ai-resume={aiLessons.map(l=>l.id).join(' ')}>从第 1 讲开始</a>
        <output id="cs-ai-total" aria-live="polite">已完成 0 / 52 周</output>
      </div>
      <p className="cs-note">第 1 月有逐讲实训。第 2–12 月列出每周任务、教材和验收标准。前两个月每周跟课 2 小时、编程 7 小时、复盘 1 小时。之后从编程时间中拨出 2 小时推导。</p>
      <Resources/>
    </header>
    <nav aria-label="路线分段" className="cs-shortcuts">
      {[0,2,5,7,9].map(i=><a key={i} href={'#month-'+(i+1)}>{months[i].section}</a>)}
    </nav>
    <div className="na-course lecture-toc">
      {months.map(m=><CourseChapter id={'month-'+m.number} key={m.number}
        title={'第 '+m.number+' 月　'+m.title} open={m.number===1}>
        <section className="ai-month">
          <div className="cs-caption">{m.section} · 第 {m.offset+1}–{m.offset+m.rows.length} 周</div>
          <p>{m.goal}</p>
          <dl>{[['数学',m.math],['编程',m.code],['机器学习',m.ml]].map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          {m.rows.map(([name,task,pass],j)=><section key={name} className="ai-week" id={'target-'+(m.offset+j+1)}>
            <h3><label><input type="checkbox" disabled data-ai-week={m.offset+j+1}/>
              <span>第 {m.offset+j+1} 周　{name}</span></label></h3>
            <p>{task}</p><p><span className="cs-caption">验收　</span>{pass}</p>
            {m.number===1&&<a className="cs-project-link" href={monthUrl+'#week-'+(j+1)}>进入第 {j+1} 周实训</a>}
          </section>)}
          {m.number===5&&<DigitReference source={digits}/>}
          {m.number===10&&<Projection/>}
          <h3>教材与课程</h3>
          <ul>{m.book.map(r=><li key={r.href}><a href={r.href} target="_blank" rel="noopener noreferrer">{r.title}</a>　{r.part}</li>)}</ul>
          <label>月末复盘<textarea disabled data-ai-note={m.number} rows={3} maxLength={12000} placeholder="本月完成的作品、独立写不出来的部分、下一步要验证的猜想。"/></label>
        </section>
      </CourseChapter>)}
    </div>
    <section className="cs-more">
      <h2>我的学习记录</h2>
      <p>达到验收标准再勾选这一周。周进度和月末复盘保存在本浏览器，可导入原版 12 个月计划表的 JSON 备份。各讲草稿和学习标记另存于本站。</p>
      <div className="cs-start"><button className="button" id="cs-ai-export" disabled>导出周进度与复盘</button>
        <label>导入备份　<input id="cs-ai-import" type="file" accept=".json,application/json" disabled/></label>
      </div><p id="cs-ai-message" role="status"/>
    </section>
  </section>;
}

const weeks=[
  ['从五个数到标准化','把过去五天的记录当成训练数据。第六天来了，怎样判断今天的表现？','给均值、方差和标准化函数各换一组数据，检查空列表和常数列。'],
  ['把零散成绩按科目整理','十条记录，三个科目。每一条记录权重相同和每个科目权重相同，答案会一样吗？','重排十条数据后逐科核对人数和均分，解释为什么会同时算出 79 和 80。'],
  ['读写 CSV，留住每条错误的原因','成绩栏里的 0、空白和缺考有不同含义。你能留下有效分数，并指出原表哪些行需要重查吗？','用配套文件模拟读写。核对有效 10 条、跳过 3 条，结果保留两位小数。'],
  ['测试、复现与新样本','把长程序分成小函数，给容易出错的地方配测试，再用历史成绩评价新成绩。','本机跑通月末项目和测试。修改一条记录，解释结果，保存一个 Git 版本。']
];
export function AiMonth({children}:{children:React.ReactNode}){
  return <article className="wrap cs cs-course cs-ai" data-ai-track="">
    <Intro month/>
    <header><div className="cs-caption">4 周 · 20 次实训 · 约 40 小时</div>
      <h1>{monthTitle}</h1>
      <p>一份成绩表里有人得了零分，也有人缺考。把两种情况都填成零，均分会怎样变？本月从取出一个数字学起，最后交付一份能解释每次取舍的成绩报告。</p>
      <div className="cs-start">
        <a className="button primary" data-cs-start="" href={aiLessons[0].url}>开始第 1 讲</a>
        <a className="button" href="#project">月末项目</a>
        <span data-cs-progress="" hidden/>
      </div>
      <Resources/>
      <p className="cs-note">每次约 2 小时。先用 20 分钟补对应的 <a href="/cs/python/">Python 基础</a>，用 25 分钟预测和修改示例，55 分钟独立做题，最后 20 分钟自测与复盘。会的部分可以直接做题。</p>
    </header>
    <Today/>
    <nav className="na-course lecture-toc" aria-label="第一个月实训目录">
      <div className="lecture-toc-shortcuts">{weeks.map((w,i)=><a key={i} href={'#week-'+(i+1)}>第 {i+1} 周</a>)}</div>
      {weeks.map(([title,question,pass],i)=><CourseChapter id={'week-'+(i+1)} key={i} title={'第 '+(i+1)+' 周　'+title} open>
        <p>{question}</p>
        {aiLessons.filter(l=>l.week===i+1).map(l=>
          <CourseRow key={l.key} id={'unit-'+l.number} resource={<span className="cs-status" data-cs-status={l.key} hidden>已学完</span>}>
            <a href={l.url} data-cs-lesson={l.key}>§{l.week}.{l.day} {l.title}</a><p>{l.summary}</p>
          </CourseRow>)}
        <p className="cs-note"><span className="cs-caption">周末验收　</span>{pass} <a href={aiUrl+'#target-'+(i+1)}>记录本周进度</a></p>
      </CourseChapter>)}
    </nav>
    <section id="project" className="cs-more">
      <h2>月末项目 · 交一份能复查的成绩报告</h2>
      <p>先猜结果。样本有 10 条有效成绩，另有空分数、101 分和“缺考”。程序需要指出问题所在的行，只对有效成绩计算人数和均分。每行算一次测验人次。</p>
      <ol className="cs-steps">
        <li>运行下方程序，核对第 12、13、14 行的提示。把第 12 行的空分数改成 0，先手算英语均分，再运行。</li>
        <li>下载并解压练习包，进入含 <code>scores.py</code> 的目录。先运行 <code>python3 test_scores.py</code>，再运行 <code>python3 scores.py scores.csv</code>。Windows 可把 <code>python3</code> 换成 <code>py</code>。</li>
        <li>用未改动的样本核对 <code>summary.csv</code>。把统计量扩充到标准差，自己再加一个能发现错误的测试。安装、虚拟环境和 Git 操作见包内说明。</li>
      </ol>
      <details><summary>核对报告与零分实验</summary>
        <p>数学 5 人次，均分 80.00。物理 2 人次，均分 90.00。英语 3 人次，均分 70.00。把空分数改成零，英语总分仍是 210，分母从 3 变为 4，新均分为 52.50。</p>
      </details>
      <p className="cs-note">网页只处理程序里的虚构样本。本机运行可从文件读取。练习请使用虚构数据。</p>
      {children}
    </section>
    <nav className="cs-bottom" aria-label="学习路线"><a href={aiUrl}>全年路线</a><a href={aiUrl+'#month-2'}>第 2 月 · 查看计划</a></nav>
  </article>;
}
