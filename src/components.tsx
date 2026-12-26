import {ProofSearchRow} from './ProofHub';
import {sharing} from './sharing.mjs';
import {MathLabel} from './MathLabel';
import {CsSearchRow,csSearchEntries,csEntryCount} from './cs/ComputerScience';
import {SiteHeader,ArticleHeading} from './ReaderHeader';
import {numericalAnalysisTitle,numericalAnalysisUrl} from './NumericalAnalysisDirectory';
import {abstractAlgebraTitle,abstractAlgebraUrl} from './AbstractAlgebraDirectory';
import {differentialGeometryTitle,differentialGeometryUrl} from './DifferentialGeometryDirectory';
import {complexFunctionsTitle,complexFunctionsUrl} from './ComplexFunctionsDirectory';
import {realFunctionsTitle,realFunctionsUrl} from './RealFunctionsDirectory';
import {realFunctionsV1Title,realFunctionsV1Url} from './RealFunctionsV1Directory';
import {ustcAnalysisTitle,ustcAnalysisUrl} from './UstcAnalysisDirectory';
import QiuLectureNavigation from './QiuLectureNavigation';
import {problemLinks} from './problemLinks';
import {FudanSelectionDirectory} from './FudanSelectionDirectory';
import React from 'react';
import {hasEnglishStudy} from './englishStudyYears';
import {sections,englishCategories,englishStudyCategories,examTranslation,mathSections,categoryLabel,entryUrl,tagsOf,formatDate,formatSize,type Section} from './model';
import type {PublicEntry} from './content';
import {selectHomeEntries} from './home';
import {ExamDirectory,examYear} from './ExamDirectory';
import {ReadingAnswersDirectory,readingAnswerSource,readingAnswersYearUrl,readingAnswersIndexUrl} from './ReadingAnswersDirectory';
import {ReadingDirectory,readingSource,readingYearUrl,readingIndexUrl} from './ReadingDirectory';
import {ProblemYears,problemYears,yearRoute} from './ProblemYears';
import {ProblemCollectionCards,collectionRoute,collectionEntries,entryCollection,problemCollections,collectionDestination} from './ProblemCollections';
import {FinalExamDirectory} from './FinalExamDirectory';
import {SentenceDirectory,SentencePreview,sentenceSource,sentenceTextUrl,sentenceStructureTerms} from './SentenceDirectory';
import {SentencePatterns} from './SentencePatterns';
import Markdown from './Markdown';
import {CmcDirectory,CmcCollectionNav,cmcSourcePath} from './CmcDirectory';
import {AlgebraDirectory,AlgebraCollectionNav,isAlgebraIndex,algebraContext} from './AlgebraDirectory';
import {StudyDirectory,MathNavigation,ProblemIndex,englishCategoryUrl,examTranslationUrl} from './StudyDirectory';
import {WritingDirectory,writingIndexUrl,compareWritingEntries} from './WritingDirectory';
export {MathOverview} from './StudyDirectory';
import {readingPracticeUrl} from './ReadingPractice';
import {practiceIndexUrl} from './WritingPractice';
import config from '../site.config.json';
import {LouAnalysisDirectory,LouSourceDirectory,LouBatchArticle,louIndexPath,isLouBatch,louProblems,louChapterUrl} from './LouAnalysisDirectory';

export const repo=`https://github.com/${config.repository}`;
const encoded=(s:string)=>s.split('/').map(encodeURIComponent).join('/');
export const editUrl=(e:PublicEntry)=>`${repo}/edit/main/content/${encoded(e.sourcePath)}`;
export function Empty(){return <div className="empty-state"><h2>暂无公开资料</h2><a className="text-link" href="/">返回学习目录</a></div>}
export function entrySearchText(e:PublicEntry) {
  return [e.title,e.description,e.subject,e.tags,e.body,e.source_url,sentenceStructureTerms(e)].join(' ').toLocaleLowerCase();
}

export function EntryRow({e,filter}:{e:PublicEntry;filter:boolean|'paged'}) {
  return <article className="entry-row" data-entry={filter?'':undefined} data-entry-id={filter?e.id:undefined} data-category={filter?e.category:undefined} data-algebra-context={filter&&isAlgebraIndex(e)?algebraContext(e):undefined} data-reading-topics={filter?JSON.stringify(e.readingTopics||[]):undefined} data-search={filter===true?entrySearchText(e):undefined}><div className="entry-meta"><span>{sections[e.section]}</span>{e.section==='english'&&<span>{categoryLabel(e.category)}</span>}{e.subject&&<span>{e.subject}</span>}<time dateTime={e.updated_at}>{formatDate(e.updated_at)}</time></div><h2><a href={entryUrl(e)+'/'}>{e.section==='english'?e.title:<MathLabel text={e.title} mathFont={e.mathFont}/>}</a></h2>{filter&&isAlgebraIndex(e)&&<nav className="algebra-search-matches" data-algebra-matches="" aria-label="匹配题号" hidden/>}<SentencePreview entry={e}/>{!!e.readingTopics?.length&&<nav className="entry-tags" aria-label="专题章节">{e.readingTopics.map(topic=><a key={topic} href={entryUrl(e)+'/#'+encodeURIComponent(categoryLabel(topic))}>阅读{categoryLabel(topic)}</a>)}</nav>}{e.section==='problems'&&problemLinks(e.body).length>0&&<nav className="entry-tags" aria-label="题号导航">{problemLinks(e.body).map(id=><a key={id} href={entryUrl(e)+'/#'+id.toLowerCase()}>题 {id}</a>)}</nav>}{e.section==='links'&&<div className="link-destination"><a href={e.source_url} target="_blank" rel="noopener noreferrer">访问链接</a><span>{new URL(e.source_url).hostname}</span></div>}<div className="entry-tags">{tagsOf(e).map(t=><a key={t} href={`/search/?q=${encodeURIComponent(t)}`}>{t}</a>)}{e.file_name&&<span>附 {e.file_name.split('.').pop()?.toUpperCase()} 文件</span>}</div></article>;
}

export function Entries({items,filter=false}:{items:PublicEntry[];filter?:boolean}) {
  return <div className="entry-list">{items.map(e=><EntryRow key={e.id} e={e} filter={filter}/>)}</div>;
}

export function Layout({children,title,path,description,noindex=false,redirectTo}:{children:React.ReactNode;title:string;path:string;description?:string;noindex?:boolean;redirectTo?:string}) {return <html lang="zh-CN" style={{'--print-title':JSON.stringify(title)} as React.CSSProperties}><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>{title + ' · ' + config.title}</title>{Object.entries(sharing(path,title,description)).map(([name,content])=>name.startsWith('og:')?<meta key={name} property={name} content={content}/>:<meta key={name} name={name} content={content}/>)}{redirectTo&&<meta httpEquiv="refresh" content={'1;url='+redirectTo}/>}<meta name="robots" content={noindex?'noindex,follow':'index,follow'}/><link rel="canonical" href={new URL(path.replace(/^\//,''),config.siteUrl).href}/><meta name="application-name" content={config.title}/><link rel="icon" href="/favicon.ico?v=coffee-fuller-60c0d9ff1069" sizes="any"/><link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16.png?v=coffee-fuller-60c0d9ff1069"/><link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png?v=coffee-fuller-60c0d9ff1069"/><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=coffee-fuller-60c0d9ff1069"/><link rel="apple-touch-icon" sizes="152x152" href="/icons/apple-touch-icon-coffee-fuller-152.png"/><link rel="apple-touch-icon" sizes="167x167" href="/icons/apple-touch-icon-coffee-fuller-167.png"/><link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon-coffee-fuller-180.png"/><link rel="manifest" href="/site.webmanifest?v=coffee-fuller-60c0d9ff1069"/><meta name="theme-color" content="#FAF9F5"/><meta name="apple-mobile-web-app-title" content={config.titleZh}/><meta name="apple-mobile-web-app-capable" content="yes"/><meta name="mobile-web-app-capable" content="yes"/><link rel="stylesheet" href="/fonts.css"/><link rel="stylesheet" href="/reading.css"/><link rel="stylesheet" href="/reader.css" media="screen"/><script src="/site.js" defer/>{path.startsWith('/english/translation/years/') && path.endsWith('/vocabulary/') && <><link rel="stylesheet" href="/word-review.css"/><script src="/word-review.js" type="module"/></>}{path.startsWith('/cs/')&&<><link rel="stylesheet" href="/cs.css"/><script src="/cs.js" defer/></>}{path.startsWith(readingPracticeUrl)&&<><link rel="stylesheet" href="/reading-practice.css"/><script src="/reading-practice.js" defer/></>}{path.startsWith(practiceIndexUrl)&&<><link rel="stylesheet" href="/writing-practice.css"/><script type="module" src="/writing-practice.js"/></>}</head><body><a className="skip-link" href="#main">跳到正文</a><SiteHeader path={path}/><main id="main">{children}</main><footer className="site-footer wrap"><a className="footer-title" href="/">{config.title} · {config.titleZh}</a><nav className="footer-meta" aria-label="更多资料与管理"><a href="/books/">书架</a><a href="/links/">参考链接</a><a href="/about/">关于</a><a href="/manage/">管理资料</a></nav></footer></body></html>}
export function Home({items}:{items:PublicEntry[]}) {
  const {recent}=selectHomeEntries(items);
  return <><StudyDirectory items={items}/><section className="home-recent wrap" id="recent-updates" aria-labelledby="recent-heading"><div className="section-heading"><h2 id="recent-heading">最近更新</h2><a href="/search/">全部资料</a></div>{recent.length?<ul className="recent-list">{recent.map(e=><li key={e.id}><div className="entry-meta"><span>{e.section==='english'?categoryLabel(e.category):sections[e.section]}</span><time dateTime={e.updated_at}>{formatDate(e.updated_at)}</time></div><a href={entryUrl(e)+'/'}>{e.section==='english'?e.title:<MathLabel text={e.title} mathFont={e.mathFont}/>}</a></li>)}</ul>:<Empty/>}</section></>;
}
export function ExamTranslationIndex({items}: {items: PublicEntry[]}) {
  const entries = items.filter(e => e.section === 'english' && e.category === examTranslation.id);
  return <section className="collection-page wrap">
    <header className="page-heading">
      <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/english/">英语</a><span>/</span><span>{examTranslation.label}</span></div>
      <h1>{examTranslation.label}</h1>
    </header>
    <Entries items={entries}/>
  </section>;
}
function TranslationYearNav({entry, items}: {entry: PublicEntry; items: PublicEntry[]}) {
  const editions = items
    .filter(item => item.section === 'english' && item.category === examTranslation.id)
    .map(item => ({item, year: examYear(item)}))
    .filter((edition): edition is {item: PublicEntry; year: number} => edition.year !== null)
    .sort((a, b) => a.year - b.year);
  const index = editions.findIndex(({item}) => item.id === entry.id);
  if (index < 0 || editions.length < 2) return null;
  const previous = editions[index - 1];
  const next = editions[index + 1];
  return <nav className="entry-tags" aria-label="相邻年份翻译精讲">
    {previous && <a href={entryUrl(previous.item)+'/'}>上一篇 · {previous.year} 年翻译精讲</a>}
    {next && <a href={entryUrl(next.item)+'/'}>下一篇 · {next.year} 年翻译精讲</a>}
  </nav>;
}
function EnglishFilters(){return <div className="english-filters">
  <nav className="english-primary" aria-label="英语分类"><a href="/english/full-exams/">2020—2026 整卷在线作答</a>{englishStudyCategories.map((c,i)=><a key={c.id} data-filter={'directory' in c?undefined:c.id} href={'directory' in c?englishCategoryUrl(c.id):'/english/?category='+c.id}><span className="category-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{c.label}</a>)}<a href={practiceIndexUrl}><span className="category-number" aria-hidden="true">{englishStudyCategories.length+1}</span>考研作文练习</a></nav>
  <div className="category-group"><h2>阅读题型</h2><nav aria-label="阅读题型分类">{englishCategories.filter(c=>c.id.startsWith('reading-types/')).map(c=><a key={c.id} data-filter={c.id} href={'/english/?category='+encodeURIComponent(c.id)}>{c.label}</a>)}</nav></div>
  <nav className="category-utilities" aria-label="更多英语分类">{[{id:'',label:'全部英语'},{id:'reading-logic',label:'阅读逻辑'},{id:'uncategorized',label:'待分类'}].map(c=><a key={c.id} data-filter={c.id} href={'/english/?category='+c.id}>{c.label}</a>)}</nav>
  </div>;
}
// Ordinary page links keep every result accessible even without JavaScript.
// Only a query needs the full-text index, which stays inside a dedicated worker.
export const searchPageSize = 24;
export const searchRoute = (page:number) => page===1?'/search/':'/search/page/'+page+'/';
const extraSearchCount = csEntryCount+1;
export const searchPages = (items:PublicEntry[]) => Math.ceil((items.length+extraSearchCount)/searchPageSize);

function SearchResults({items,page,client}:{items:PublicEntry[];page:number;client?:string}) {
  const start=(page-1)*searchPageSize, end=start+searchPageSize;
  const pages=searchPages(items);
  return <>
    <div className="entry-list" data-page-size={searchPageSize}>
      {items.slice(start,end).map(e=><EntryRow key={e.id} e={e} filter="paged"/>)}
      {csSearchEntries.slice(Math.max(0,start-items.length),Math.max(0,end-items.length)).map(row=><CsSearchRow key={row.id} row={row}/>)}
      {page===pages&&<ProofSearchRow/>}
    </div>
    <nav className="entry-meta" aria-label="搜索结果分页" data-pagination="" hidden={pages<2}>
      <a className="button" rel="prev" hidden={page===1} href={page>1?searchRoute(page-1):undefined}>上一页</a>
      <span aria-current="page">第 {page} / {pages} 页</span>
      <a className="button" rel="next" hidden={page===pages} href={page<pages?searchRoute(page+1):undefined}>下一页</a>
    </nav>
    {client&&<script type="module" src={client}/>}
  </>;
}

export function Collection({items,section,page=1,client}:{items:PublicEntry[];section?:Section;page?:number;client?:string}) {
  if(section==='problems')return <ProblemLibrary items={items}/>;
  const math=!!section&&mathSections.some(key=>key===section);
  return <section className="collection-page wrap" data-collection={section?"":undefined} data-search-page={section?undefined:page}><header className="page-heading"><div className="breadcrumb"><a href="/">首页</a><span>/</span>{math?<a href="/math/">数学</a>:section==='english'?<><span data-english-label="">英语</span><a href="/english/" data-english-back="" hidden>英语</a></>:<span>{section?sections[section]:'搜索'}</span>}</div><h1 tabIndex={section==='english'?-1:undefined}>{section?sections[section]:'搜索资料'}</h1><form className="search-form" action={section?undefined:searchRoute(1)} role="search"><label className="sr-only" htmlFor="query">搜索标题、标签与正文</label><input id="query" name="q" type="search" maxLength={200} placeholder="搜索标题、关键词或正文"/><input type="hidden" name="category" id="category"/><button className="button" type="submit">搜索</button></form></header>
    {math&&<MathNavigation section={section}/>}{section==='essays'&&<FudanSelectionDirectory items={items}/>}{section==='english'&&<EnglishFilters/>}
    <p className="result-count" role="status" aria-live="polite" id="result-count">{items.length+(section?0:extraSearchCount)} 份公开资料</p>{section==='english'&&<><ExamDirectory items={items}/><ReadingDirectory items={items}/><ReadingAnswersDirectory items={items}/><SentenceDirectory items={items}/><SentencePatterns items={items}/><WritingDirectory items={items}/></>}{!section?<SearchResults items={items} page={page} client={client}/>:items.length?<Entries items={items} filter/>:<Empty/>}<div className="empty-state" id="no-results" hidden><h2>暂无符合条件的资料</h2><p>可切换分类，或更换关键词。</p></div><noscript>{section==='english'&&<p><a href={writingIndexUrl}>作文学习目录</a> · <a href={readingIndexUrl}>按年份阅读原文、直译与单词</a> · <a href={readingAnswersIndexUrl}>真题阅读解答年份目录</a></p>}<p className="notice">{section?'已显示全部公开资料；启用 JavaScript 后可以搜索和筛选。':'可按页浏览全部资料，启用 JavaScript 后可以搜索正文。'}</p></noscript></section>;
}
export function Article({entry:e,items=[]}:{entry:PublicEntry;items?:PublicEntry[]}) {const pageStyle=e.pageStyle??(mathSections.some(section=>section===e.section)?'s':undefined);const translation=e.section==='english'&&e.category===examTranslation.id;const ustc=e.section==='notes'&&e.category.startsWith('ustc-analysis/');const abstractAlgebra=e.section==='notes'&&e.category.startsWith('abstract-algebra/');const numericalAnalysis=e.section==='notes'&&e.category.startsWith('numerical-analysis/');const differentialGeometry=e.section==='notes'&&e.category.startsWith('differential-geometry/');const realFunctionsV1=e.section==='notes'&&e.category.startsWith('real-functions-v1/');const realFunctions=e.section==='notes'&&e.category.startsWith('real-functions/');const complexFunctions=e.section==='notes'&&e.category.startsWith('complex-functions/');const lou=isLouBatch(e)?louProblems([e])[0]:undefined;const answer=readingAnswerSource(e);const source=sentenceSource(e);const reading=readingSource(e);const problemCollection=entryCollection(e);const collectionParent=problemCollection&&collectionDestination(items,problemCollection.id)!==entryUrl(e)+'/'?problemCollection:undefined;const attachment=e.attachmentUrl||(e.attachmentPath?`/files/${encoded(e.attachmentPath)}`:null);return <article className="wrap article-shell" data-section={e.section} data-category={e.category} data-page-style={pageStyle} data-reading-comparison={hasEnglishStudy(answer?.year)?true:undefined}><div className="breadcrumb"><a href="/">首页</a><span>/</span>{mathSections.some(key=>key===e.section)&&e.section!=='problems'&&<><a href="/math/">数学</a><span>/</span></>}{abstractAlgebra?<a href={abstractAlgebraUrl}>{abstractAlgebraTitle}</a>:numericalAnalysis?<a href={numericalAnalysisUrl}>{numericalAnalysisTitle}</a>:differentialGeometry?<a href={differentialGeometryUrl}>{differentialGeometryTitle}</a>:realFunctionsV1?<a href={realFunctionsV1Url+'#'+e.category.split('/')[1]}>{realFunctionsV1Title}</a>:complexFunctions?<a href={complexFunctionsUrl+'#'+e.category.split('/')[1]}>{complexFunctionsTitle}</a>:realFunctions?<a href={realFunctionsUrl+'#'+e.category.split('/')[1]}>{realFunctionsTitle}</a>:ustc?<a href={ustcAnalysisUrl+'#'+e.category.split('/')[1]}>{ustcAnalysisTitle}</a>:<a href={`/${e.section}/`}>{sections[e.section]}</a>}{e.section==='english'&&<><span>/</span><a href={englishCategoryUrl(e.category)}>{categoryLabel(e.category)}</a>{answer&&<><span>/</span><a href={readingAnswersYearUrl(answer.year)}>{answer.year} 年</a></>}</>}</div><div className="reading-page">{collectionParent&&<nav className="sentence-return" aria-label="解答所属习题集"><a href={collectionRoute(collectionParent.id)}>{collectionParent.title}</a>{problemYears(e).map(year=><a key={year} href={yearRoute(year)}>{year} 年</a>)}{/^final-exams\/20\d{2}$/.test(e.category)&&<span>{e.category.slice(-4)} 级</span>}</nav>}{lou&&<nav className="lou-article-context" aria-label="题解所属章节"><a href={louChapterUrl(lou.chapter)}>返回第{lou.chapter}章 B 组题解目录</a></nav>}{reading&&<nav className="sentence-return" aria-label="阅读资料所在年份"><a href={readingYearUrl(reading.year)}>{reading.year} 年 · 原文、直译与单词</a></nav>}{source&&<nav className="sentence-return" aria-label="句子所在文章"><a href={sentenceTextUrl(source.year,source.text)}> {source.year} 年 · Text {source.text} · 句子目录</a></nav>}<ArticleHeading entry={e} attachment={attachment}/>{e.source_url&&<p className="source-line">相关链接：<a href={e.source_url} target="_blank" rel="noopener noreferrer">打开来源页面</a></p>}{e.body&&(e.sourcePath===louIndexPath?<LouSourceDirectory entry={e} items={items}/>:isLouBatch(e)?<LouBatchArticle entry={e}/>:e.sourcePath===cmcSourcePath?<CmcDirectory body={e.body}/>:isAlgebraIndex(e)?<AlgebraDirectory entry={e}/>:<>{e.sourcePath==='notes/qiu-analytic-geometry-summary.md'&&<QiuLectureNavigation body={e.body}/>}<Markdown body={e.body} mathFont={e.mathFont} pageStyle={pageStyle} englishCategory={e.section==='english'?e.category:undefined} readingAnswers={e.category==='reading-answers'} readingComparison={hasEnglishStudy(answer?.year)} writingExam={/^english\/writing\/article-v0-(short|long)-2018\.md$/.test(e.sourcePath)} exerciseSheet={(realFunctions || complexFunctions) && e.sourcePath.endsWith('-practice.md')}/></>)}{translation&&<TranslationYearNav entry={e} items={items}/>}<div className="article-end"><span>∎</span><a href={translation?examTranslationUrl:abstractAlgebra?abstractAlgebraUrl:numericalAnalysis?numericalAnalysisUrl:differentialGeometry?differentialGeometryUrl:realFunctionsV1?realFunctionsV1Url+'#'+e.category.split('/')[1]:complexFunctions?complexFunctionsUrl+'#'+e.category.split('/')[1]:realFunctions?realFunctionsUrl+'#'+e.category.split('/')[1]:ustc?ustcAnalysisUrl+'#'+e.category.split('/')[1]:lou?louChapterUrl(lou.chapter):answer?readingAnswersYearUrl(answer.year):collectionParent?collectionRoute(collectionParent.id):e.section==='english'&&e.category==='daily-reading'?englishCategoryUrl('daily-reading'):e.section==='english'&&e.category==='writing'?writingIndexUrl:`/${e.section}/`}>返回{translation?examTranslation.label:abstractAlgebra?abstractAlgebraTitle:numericalAnalysis?numericalAnalysisTitle:differentialGeometry?differentialGeometryTitle:realFunctionsV1?realFunctionsV1Title:complexFunctions?complexFunctionsTitle:realFunctions?realFunctionsTitle:ustc?ustcAnalysisTitle:lou?`第${lou.chapter}章 B 组题解`:answer?`${answer.year} 年阅读解答`:collectionParent?(collectionParent.id==='final-exams'?'期末考试':'习题集'):e.section==='english'&&e.category==='daily-reading'?'每日一文':e.section==='english'&&e.category==='writing'?'作文':sections[e.section]}目录</a></div></div></article>}
export {default as Manage} from './Manage';
export function About(){return <article className="wrap about-page"><header className="page-heading"><h1>关于 {config.title}</h1><p>{config.titleZh}</p></header><div className="prose"><h2>收录内容</h2><p>系统整理的讲义，值得推敲的习题，学习过程中写下的随笔，以及想要继续阅读的书目、论文和有价值的链接。英语栏目整理考研真题、词汇、长难句、写作、翻译与阅读题型。<a href="/cs/">计算机科学</a>提供 Python、算法与科学计算课程，可在浏览器中编写和运行程序。</p><h2>书页与公式</h2><p>中文正文采用与数学 PDF 同源的 Fandol 宋体，标题使用 Fandol 自带的粗体。英文采用与参考 PDF 相同的 Latin Modern Roman。数学公式由标准 LaTeX 排版，使用 Computer Modern 数学字体。你可以直接阅读网页，也可以打开或下载文章附带的资料。</p><h2 id="content">内容与使用</h2><p>这里展示站主选择公开的内容。附件与外部资料的使用条件，以原作者和来源页面的说明为准。</p><h2>资料管理</h2><p>站主可从<a href="/manage/">管理资料</a>进入 GitHub，上传资料或编辑文章。网站、字体和附件一同托管，读者无需登录。</p></div></article>}

export function ProblemLibrary({items,collection,cohort}:{items:PublicEntry[];collection?:string;cohort?:string}){
  const definition=problemCollections.find(c=>c.id===collection);
  const selected=collection?collectionEntries(items,collection):items.filter(e=>e.section==='problems');
  const entries=cohort?selected.filter(e=>e.category===`final-exams/${cohort}`):selected;
  const title=cohort?`${cohort} 级 · 期末考试解答`:definition?.title||'题库与作答';
  const cmcEntry=selected.find(e=>e.sourcePath===cmcSourcePath);
  const algebraEntry=collection?selected.find(isAlgebraIndex):undefined;
  const directory=!cohort&&(!collection||collection==='fudan-weekly'||collection==='final-exams'||collection==='lou-analysis'||(collection==='cmc-mathematics'&&!!cmcEntry)||!!algebraEntry);
  const compilation=collection&&!cohort?selected.find(e=>e.category===collection+'/compilation'):undefined;
  const other=selected.filter(e=>!entryCollection(e));
  return <section className="collection-page wrap" data-collection="" data-daily-collection={collection==='daily-analysis'||collection==='daily-algebra'?collection:undefined}>
    <header className="page-heading"><div className="breadcrumb"><a href="/">首页</a><span>/</span>{collection?<a href="/problems/">题库与作答</a>:<span>题库与作答</span>}{definition&&<><span>/</span>{cohort?<a href={collectionRoute(definition.id)}>{definition.title}</a>:<span>{definition.title}</span>}</>}{cohort&&<><span>/</span><span>{cohort} 级</span></>}</div><h1>{title}</h1>
    <form className="search-form" role="search"><label className="sr-only" htmlFor="query">搜索题号、专题或解题方法</label><input id="query" name="q" type="search" maxLength={200} placeholder="搜索题号、专题或解题方法"/><input type="hidden" name="category" id="category"/><button className="button" type="submit">搜索</button></form></header>
    {compilation?.attachmentPath&&<div className="attachment">
      <div><strong>{compilation.title}</strong><span>合订本 · {formatSize(compilation.file_size||0)}</span></div>
      <div className="actions"><a className="button" href={entryUrl(compilation)+'/'}>查看合订本</a><a className="text-link" href={'/files/'+encoded(compilation.attachmentPath)} download={compilation.file_name||true}>下载整本 PDF</a></div>
    </div>}
    {directory&&<div data-problem-directory="">{!collection?<><ProblemCollectionCards items={selected}/>{other.length>0&&<><h2>其他题目与解答</h2><Entries items={other}/></>}</>:collection==='fudan-weekly'?<><p className="result-count">{selected.length} 份资料 · 跨年合辑只计一份</p><ProblemYears items={selected}/><details className="problem-index-details"><summary>按题号查找网页解答</summary><ProblemIndex items={selected}/></details></>:collection==='lou-analysis'?<LouAnalysisDirectory items={selected}/>:collection==='cmc-mathematics'&&cmcEntry?<CmcCollectionNav entry={cmcEntry}/>:algebraEntry?<AlgebraCollectionNav entry={algebraEntry}/>:<FinalExamDirectory items={selected} heading={false}/>}</div>}
    <div data-problem-results="" hidden={directory}><p className="result-count" role="status" aria-live="polite" id="result-count">{entries.length} 份资料</p><Entries items={entries} filter/><div className="empty-state" id="no-results" hidden><h2>暂无符合条件的资料</h2></div></div>
    <noscript><p>启用 JavaScript 后可搜索；目录与 PDF 阅读无需 JavaScript。</p></noscript>
    {collection&&<p className="year-return"><a href={cohort?collectionRoute(collection):'/problems/'}>{cohort?'返回期末考试年级目录':'返回习题集目录'}</a></p>}
  </section>;
}

export function WritingLibrary({items}:{items:PublicEntry[]}) {
  const entries=items.filter(entry=>entry.section==='english'&&entry.category==='writing').sort(compareWritingEntries);
  return <section className="wrap collection-page writing-library" data-collection="" data-default-category="writing">
    <header className="page-heading"><div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/english/">英语</a><span>/</span><span>作文</span></div><h1>作文</h1>
      <form className="search-form" role="search"><label className="sr-only" htmlFor="query">搜索作文题目、年份与正文</label><input id="query" name="q" type="search" maxLength={200} placeholder="搜索年份、作文题目或表达"/><input type="hidden" name="category" id="category" value="writing"/><button className="button" type="submit">搜索</button></form>
    </header>
    <WritingDirectory items={entries} standalone/>
    <div data-writing-results="" hidden><div className="writing-search-heading"><p className="result-count" role="status" aria-live="polite" id="result-count">{entries.length} 份作文资料</p><a href={writingIndexUrl}>返回作文目录</a></div><Entries items={entries} filter/><div className="empty-state" id="no-results" hidden><h2>暂无符合条件的作文资料</h2></div></div>
    <noscript><p>作文目录与文章可直接阅读；启用 JavaScript 后可搜索。</p></noscript>
  </section>;
}

