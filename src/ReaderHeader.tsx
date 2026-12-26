import {MathLabel} from './MathLabel';
import React from 'react';
import {sections, tagsOf, formatDate, formatSize} from './model';
import type {PublicEntry} from './content';
import config from '../site.config.json';

const routes = [
  ['/', '首页', 'home'], ['/math/', '数学', 'plane'],
  ['/problems/', '题库与作答', 'checklist'], ['/english/', '英语', 'book'],
  ['/cs/', '计算机科学', 'code'],
] as const;
const shortcuts = [
  ['/english/translation/', '文章与直译', 'columns'], ['/english/reading-answers/', '真题阅读解答', 'answers'],
  ['/english/writing/', '作文', 'pen'], ['/english/reading-practice/', '阅读训练', 'clock'],
  ['/notes/', '讲义', 'notebook'], ['/essays/', '数学文章', 'lines'], ['/papers/', '论文', 'paper'],
  ['/latex/', 'LaTeX 编译器', 'code'],
] as const;
const icons = {
  code: 'm7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  menu: 'M4 7h16M4 15h10',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  book: 'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4Q15 3 12 6v15',
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  plane: 'M20 3 4 9q-2 1 0 2l6 3 3 6q1 2 2 0L21 4q.5-1.5-1-1ZM10 14l4-4',
  checklist: 'm2 6 2 2 4-5m4 3h9M12 17h9M3 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Z',
  columns: 'M12 4v16M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  answers: 'M6 19 3 21l1-6a9 9 0 1 1 2 4Zm2-8 3 3 5-6',
  pen: 'M4 16 17 3a1.5 1.5 0 0 1 2 0l2 2a1.5 1.5 0 0 1 0 2L8 20l-5 1Zm11-11 4 4',
  clock: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 6v6l4 2',
  notebook: 'M8 3v18M5 3h13a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM12 8h4',
  lines: 'M4 5h16M4 12h16M4 19h10',
  paper: 'M14 2H6a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7Zm0 0v5h5M9 12h6m-6 5h6',
  type: 'M2 18 8 5l6 13M4 14h8m9 4v-6a3 3 0 0 0-5 0M21 14c-8-1-6 7 0 3',
};
function Icon({name}:{name:keyof typeof icons}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>;
}

const current = (path:string,url:string) => url === '/' ? path === '/' :
  url === '/math/' ? /^\/(math|notes|papers|essays|books|links)\//.test(path) : path.startsWith(url);

export function StudyMenu({path}:{path:string}) {
  return <>
    <button className="menu-button icon-button" aria-label="打开学习目录" popoverTarget="study-menu"><Icon name="menu"/></button>
    <aside id="study-menu" popover="auto" aria-label="学习目录">
      <div className="drawer-heading"><strong>{config.title}</strong><button className="icon-button" aria-label="关闭学习目录" popoverTarget="study-menu" popoverTargetAction="hide"><Icon name="close"/></button></div>
      <a href="/search/"><Icon name="search"/>搜索资料</a>
      {routes.map(([url,label,icon])=><a href={url} key={url} data-icon={icon} aria-current={current(path,url)?'page':undefined}><Icon name={icon}/>{label}</a>)}
      <h2>常用栏目</h2>
      {shortcuts.map(([url,label,icon])=><a key={url} href={url}><Icon name={icon}/>{label}</a>)}
    </aside>
  </>;
}

export function SiteHeader({path}:{path:string}) {
  return <header className="site-header wrap">
    {/* The filter must remain available when the settings popover is closed. */}
    <svg aria-hidden="true" width="0" height="0" style={{position:'absolute'}}>
      <defs>
        <filter id="reader-math-ink" colorInterpolationFilters="sRGB">
          <feComponentTransfer><feFuncA id="reader-math-alpha" type="gamma" exponent="1"/></feComponentTransfer>
        </filter>
        <filter id="reader-light-ink" colorInterpolationFilters="sRGB">
          <feComponentTransfer><feFuncA type="gamma" exponent="1.18"/></feComponentTransfer>
        </filter>
      </defs>
    </svg>
    <StudyMenu path={path}/>
    <a className="brand" href="/" aria-label={config.title+'（'+config.titleZh+'）首页'}>
      <img className="brand-mark" src="/icons/icon-192.png?v=coffee-fuller-60c0d9ff1069" width="44" height="44" alt="" aria-hidden="true"/>{config.title}
    </a>
    <nav aria-label="主导航">{routes.map(([url,label])=>
      <a key={url} href={url} aria-current={current(path,url)?'page':undefined}>{label}</a>)}</nav>
    <a className="search-link icon-button" href="/search/" aria-label="搜索"><Icon name="search"/></a>
    <button className="type-button icon-button" aria-label="阅读设置" popoverTarget="reader-settings" hidden><Icon name="type"/></button>
    <div id="reader-settings" popover="manual" role="dialog" aria-labelledby="reader-title">
      <div className="drawer-heading">
        <strong id="reader-title">阅读设置</strong>
        <button type="button" className="reader-reset">恢复默认</button>
        <button className="icon-button" aria-label="关闭阅读设置" popoverTarget="reader-settings" popoverTargetAction="hide"><Icon name="close"/></button>
      </div>
      <div className="reader-sample" aria-hidden="true">
        <div>设函数 <span className="sample-formula"><i>f</i> (<i>x</i>)</span> 可微。</div>
        <div lang="en">The derivative of a function</div>
      </div>
      <fieldset data-choice="math"><legend>数学公式</legend>
        <button value="lm">Latin Modern</button><button value="stix">STIX Two</button>
        <button value="cm">CM + AMS</button><button value="sans">CM 无衬线</button>
        <button value="original" hidden>原稿 LaTeX</button>
        <button value="katex">KaTeX · CM ams</button>
      </fieldset>
      <div className="reader-message katex-hint">含公式的文章使用系统字体，其他文章沿用原有字体设置。</div>
      <div className="reader-message" role="status" data-math-message=""></div>
      {([
        ['size','正文字号',15,28,1,20,'px'],
        ['text-weight','正文粗细',-3,3,1,0,''],
        ['scale','公式大小',80,155,5,110,'%'],
        ['math-weight','公式粗细',-3,3,1,0,''],
        ['spacing','排版疏密',0,100,5,35,''],
      ] as const).map(([key,label,min,max,step,value,unit])=>
        <div key={key} className="reader-slider">
          <label htmlFor={'reader-'+key}>{label}</label>
          <output htmlFor={'reader-'+key}>{key.endsWith('-weight') ? '标准' : value + unit}</output>
          <input type="range" id={'reader-'+key} data-range={key} min={min} max={max} step={step} defaultValue={value}/>
        </div>)}
      <fieldset data-choice="letters"><legend>英文字体</legend>
        <button value="serif">Source Serif 4</button><button value="sans">Aa 无衬线</button>
      </fieldset>
      <div className="reader-font">
        <div><span>方正书宋简体</span><button type="button" data-choose-font="">导入字体</button>
          <button type="button" data-remove-font="" hidden>移除</button></div>
        <input type="file" accept=".ttf,.otf" hidden aria-label="选择方正书宋简体"/>
        <div className="reader-message" data-font-message="" role="status">正在检查本机字体…</div>
      </div>
      <div className="reader-message" data-storage-message="" role="status"></div>
    </div>
  </header>;
}

export function ArticleHeading({entry,attachment}:{entry:PublicEntry;attachment:string|null}) {
  const isDaily = entry.category === 'daily-reading';
  const date = isDaily ? entry.created_at : entry.updated_at;
  const title = entry.category === 'reading-answers' ? entry.title.split('｜') : [];
  const split = title.length === 4;
  const pdf = !entry.attachmentUrl && entry.file_name?.toLowerCase().endsWith('.pdf');
  return <>
    <header className="article-header">
      <span className="eyebrow">{split ? [title[0],title[1],title[3]].join(' · ') : entry.subject || sections[entry.section]}</span>
      <h1>{split ? title[2] : entry.section==='english'?entry.title:<MathLabel text={entry.title} mathFont={entry.mathFont}/>}</h1>
    </header>
    <div className="article-tools">
      <details className="article-info">
        <summary>资料信息</summary>
        <div className="entry-meta">
          {split && <span>{entry.subject}</span>}
          <time dateTime={date}>{isDaily ? new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Los_Angeles'}).format(new Date(date)) : formatDate(date)}</time>
          {tagsOf(entry).map(t=><a key={t} href={'/search/?q='+encodeURIComponent(t)}>{t}</a>)}
          {attachment && <span>{entry.file_name} · {formatSize(entry.file_size||0)}</span>}
        </div>
      </details>
      {attachment && <div className="actions">
        {pdf && <a href={attachment} target="_blank" rel="noopener">阅读 PDF</a>}
        <a href={attachment} download={entry.file_name||undefined}>下载附件</a>
      </div>}
    </div>
  </>;
}
