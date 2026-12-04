import React from 'react';
import {entryUrl} from './model';
import type {PublicEntry} from './content';
import type {EnglishStudyYear} from './englishStudyYears';

export function EnglishStudyPage({items,year}:{items:PublicEntry[];year:EnglishStudyYear}) {
  const groups = [
    {title:'阅读理解 · Text 1—4', description:'左侧完整原文，右侧题目、选项与逐项解析。橙色定位句双向跳转，附逐段直译、考场阅读过程和技巧提炼。', files:[1,2,3,4].map(n=>`english/reading-answers/${year}-reading-text-${n}.md`)},
    {title:'翻译 · 第46—50题', description:'完整原文与逐段译文上下对应，再看画线句参考答案、句法分析与常见误译。',files:[`english/exam-translation/${year}-english-one.md`]},
    {title:'作文 · 第51—52题', description:'完整原题、原题插图、原创范文、句式总结和可迁移模板。', files:[`english/writing/article-v0-short-${year}.md`,`english/writing/article-v0-long-${year}.md`]},
  ];
  return <section className="wrap collection-page">
    <header className="page-heading"><div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/english/">英语</a><span>/</span><span>{year}整套精排</span></div>
      <h1>{year} 年英语一</h1><p>阅读、翻译与作文 · 对照精讲</p>
      <div className="actions"><a className="button" href={`/files/english/${year}-study-guide.pdf`} download>下载完整 PDF</a><a className="text-link" href={`/files/english/exams/${year}英一.pdf`}>查看原卷</a></div>
    </header>
    <p>PDF 采用横向双栏：阅读原文在左，当前题目的选项与解析在右，续页重复原文便于对照。网页在宽屏并排显示，在手机上按原文、作答、总结顺序阅读。</p>
    {groups.map(group=><section className="entry-row" key={group.title}><h2>{group.title}</h2><p>{group.description}</p><ul className="study-section-links">{group.files.map(file=>{
      const entry=items.find(item=>item.sourcePath===file);
      if(!entry)throw new Error(`Missing ${year} study entry: ${file}`);
      return <li key={entry.id}><a href={entryUrl(entry)+'/'}>{entry.title}</a></li>;
    })}</ul></section>)}
    <p className="year-return">原文、题干与选项按站内原卷核对；解析与作文范文为本站学习材料，不标称官方答案。</p>
  </section>;
}
