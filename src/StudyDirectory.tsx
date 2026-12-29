import {CmcEntry,cmcHubTitle,cmcHubUrl} from './CmcHub';
import {ProofEntry,proofHubTitle,proofHubUrl} from './ProofHub';
import {yauUrl} from './YauDirectory';
import {HomeReaderLink,KnowledgeReaderLinks} from './KnowledgeReaderLinks';
import {MathLabel} from './MathLabel';
import {complexFunctionsTitle,complexFunctionsUrl} from './ComplexFunctionsDirectory';
import React from 'react';
import {tracks} from './cs/catalog';
import type {PublicEntry} from './content';
import {englishStudyCategories,examTranslation,entryUrl,mathSections,sections} from './model';
import {readingAnswersIndexUrl} from './ReadingAnswersDirectory';
import {writingIndexUrl} from './WritingDirectory';
import {readingPracticeUrl} from './ReadingPractice';
import {practiceIndexUrl} from './WritingPractice';
import {populatedCollections,collectionDestination,ProblemCollectionCards} from './ProblemCollections';
import {problemLinks} from './problemLinks';
import {realFunctionsTitle,realFunctionsUrl} from './RealFunctionsDirectory';
import {realFunctionsV1Title,realFunctionsV1Url} from './RealFunctionsV1Directory';
import {ustcAnalysisTitle,ustcAnalysisUrl} from './UstcAnalysisDirectory';
import {pendingMathCourses} from './PendingMathCourses';

export const examTranslationUrl = `/english/${examTranslation.id}/`;
const englishDirectories: Readonly<Partial<Record<string, string>>> = {
  [examTranslation.id]: examTranslationUrl,
  'reading-practice': readingPracticeUrl,
  'daily-reading': '/english/daily-reading/',
  'reading-answers': readingAnswersIndexUrl,
  writing: writingIndexUrl,
};
export const englishCategoryUrl = (id: string) =>
  englishDirectories[id] ?? '/english/?category=' + encodeURIComponent(id || 'uncategorized');

export function MathNavigation({section}:{section?:string}) {
  return <nav className="section-tabs" aria-label="数学栏目">
    <a href="/math/" aria-current={section?undefined:'page'}>数学总览</a>
    <a href={ustcAnalysisUrl}>{ustcAnalysisTitle}</a>
    <a href={yauUrl}>丘赛专区</a>
    <a href={cmcHubUrl}>{cmcHubTitle}</a>
    <a href={proofHubUrl}>{proofHubTitle}</a>
    <a href={realFunctionsUrl}>{realFunctionsTitle}</a>
    <a href={realFunctionsV1Url}>{realFunctionsV1Title}</a>
    <a href={complexFunctionsUrl}>{complexFunctionsTitle}</a>
    {pendingMathCourses.map(course=><a key={course.url} href={course.url}>{course.title}</a>)}
    <a href="/math/ordinary-differential-equations/">常微分方程</a>
    {mathSections.map(key=><a key={key} href={`/${key}/`} aria-current={section===key?'page':undefined}>{key==='problems'?'题库':sections[key]}</a>)}
  </nav>;
}

export function StudyDirectory({items}:{items:PublicEntry[]}) {
  return <section className="study-directory wrap" aria-labelledby="directory-heading">
    <header className="directory-heading"><div className="directory-intro" lang="en"><h1 id="directory-heading">Study Menu</h1><p className="coffee-note">Fresh coffee. Infinite ideas.</p></div><a href="/search/">查找资料</a></header>
    <HomeReaderLink/>
    <div className="study-grid">
      <section className="study-room" aria-labelledby="math-heading">
        <div className="room-heading"><span className="room-number" aria-hidden="true">01</span><h2 id="math-heading"><a href="/math/">数学</a></h2></div>
        <nav className="directory-links" aria-label="数学入口"><a href={ustcAnalysisUrl}><span>{ustcAnalysisTitle}</span></a><a href={yauUrl}><span>丘赛专区</span></a><a href={cmcHubUrl}><span>{cmcHubTitle}</span></a><a href={proofHubUrl}><span>{proofHubTitle}</span></a><a href={realFunctionsUrl}><span>{realFunctionsTitle}</span></a><a href={realFunctionsV1Url}><span>{realFunctionsV1Title}</span></a><a href={complexFunctionsUrl}><span>{complexFunctionsTitle}</span></a>{pendingMathCourses.map(course=><a key={course.url} href={course.url}><span>{course.title}</span></a>)}<a href="/math/ordinary-differential-equations/"><span>常微分方程</span></a>{mathSections.map(key=><a key={key} href={`/${key}/`}><span>{key==='problems'?'题库':sections[key]}</span></a>)}</nav>
      </section>
      <section className="study-room" aria-labelledby="problems-heading">
        <div className="room-heading"><span className="room-number" aria-hidden="true">02</span><h2 id="problems-heading"><a href="/problems/">题库与作答</a></h2></div>
        <nav className="directory-links" aria-label="题库入口">{populatedCollections(items).map(c=><a key={c.id} href={collectionDestination(items,c.id)}><span>{c.title}</span></a>)}</nav>
      </section>
      <section className="study-room" aria-labelledby="english-heading">
        <div className="room-heading"><span className="room-number" aria-hidden="true">03</span><h2 id="english-heading"><a href="/english/">英语</a></h2></div>
        <nav className="directory-links english-directory" aria-label="英语入口"><a href="/english/full-exams/"><span>2020—2026 整卷在线作答</span></a>{englishStudyCategories.map(c=><a key={c.id} href={englishCategoryUrl(c.id)}><span>{c.label}</span></a>)}<a href={practiceIndexUrl}><span>考研作文练习</span></a></nav>
      </section>
      <section className="study-room" aria-labelledby="cs-heading">
        <div className="room-heading"><span className="room-number" aria-hidden="true">04</span><h2 id="cs-heading"><a href="/cs/">计算机科学</a></h2></div>
        <nav className="directory-links" aria-label="计算机科学入口">
          {tracks.map(track=><a key={track.id} href={track.url}><span>{track.title}</span></a>)}
          <a href="/cs/ai/"><span>数学转 AI · 12 个月学习路线</span></a>
          <a href="/cs/lab/"><span>Python 实验室</span></a>
          <a href="/reader/"><span>小说阅读器</span></a>
          <a href="/reader-pdf/"><span>小说阅读器v2*</span></a>
        </nav>
      </section>
    </div>
  </section>;
}

export function MathOverview({items}:{items:PublicEntry[]}) {
  return <section className="wrap math-page">
    <header className="page-heading"><div className="breadcrumb"><a href="/">首页</a><span>/</span><span>数学</span></div><h1>数学</h1></header>
    <MathNavigation/>
    <KnowledgeReaderLinks slug="all"/>
    <CmcEntry/>
    <ProofEntry/>
    <div className="math-grid">{mathSections.map(section=>{
      const entries=items.filter(e=>e.section===section);
      return <section className="math-shelf" key={section} aria-labelledby={'shelf-'+section}>
        <div className="section-heading"><h2 id={'shelf-'+section}><a href={`/${section}/`}>{section==='problems'?'题库':sections[section]}</a></h2><span className="muted">{entries.length} 份</span></div>
        {section==='problems'?<ProblemCollectionCards items={entries}/>:entries.length?<ul>{entries.slice(0,3).map(e=><li key={e.id}><a href={entryUrl(e)+'/'}><MathLabel text={e.title}/></a></li>)}</ul>:<p className="shelf-empty">暂无资料</p>}
        {section!=='problems'&&entries.length>3&&<a className="room-more" href={`/${section}/`}>查看全部</a>}
      </section>;
    })}</div>
    <nav className="support-links" aria-label="数学参考资料"><a href="/books/">书架</a><a href="/links/">参考链接</a><a href="/latex/">LaTeX 编译器</a></nav>
  </section>;
}

export function ProblemIndex({items}:{items:PublicEntry[]}) {
  const groups=items.map(entry=>({entry,ids:problemLinks(entry.body)})).filter(group=>group.ids.length);
  return <section className="problem-index" id="problem-index" aria-labelledby="problem-index-heading"><h2 id="problem-index-heading">按题号查找</h2>
    {groups.length?groups.map(({entry,ids})=><div className="problem-group" key={entry.id}><h3><a href={entryUrl(entry)+'/'}><MathLabel text={entry.title}/></a></h3><nav aria-label={entry.title+'题号'}>{ids.map(id=><a key={id} href={entryUrl(entry)+'/#'+id.toLowerCase()}>{id}</a>)}</nav></div>):<p className="muted">暂无按题号编排的专题，可在下方浏览全部题目。</p>}
  </section>;
}
