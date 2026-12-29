import {compactMathSvg} from '../src/compactMathSvg.mjs';
import {ProofHub,proofHubUrl,proofHubTitle} from '../src/ProofHub';
import {CmcHub,cmcHubUrl,cmcHubTitle} from '../src/CmcHub';
import {LatexLab} from '../src/LatexLab';
import {articleSummary,shareStandalone} from '../src/sharing.mjs';
import {OdeDirectory,odeUrl} from '../src/OdeDirectory';
import {AiRoute} from '../src/cs/ai/AiRoute';
import {aiLessons,aiUrl,aiTitle,monthUrl,monthTitle,downloads} from '../src/cs/ai/course';
import {CsHome,CsAiMonth,CsCourse,CsLesson,CsLab,CsMotion,CsWeather,CsCampus,CsBudget} from '../src/cs/ComputerScience';
import {tracks,lessons,motionUrl,motionTitle,weatherUrl,weatherTitle,campusUrl,campusTitle,budgetUrl,budgetTitle} from '../src/cs/catalog';
import {NumericalAnalysisDirectory,numericalAnalysisUrl} from '../src/NumericalAnalysisDirectory';
import {AbstractAlgebraDirectory,abstractAlgebraUrl} from '../src/AbstractAlgebraDirectory';
import {DifferentialGeometryDirectory,differentialGeometryUrl} from '../src/DifferentialGeometryDirectory';
import {ComplexFunctionsDirectory,complexFunctionsUrl,complexFunctionsTitle} from '../src/ComplexFunctionsDirectory';
import React from 'react';
import {EnglishStudyPage} from '../src/EnglishStudy';
import {englishStudyYears} from '../src/englishStudyYears';
import {renderToStaticMarkup} from 'react-dom/server';
import {cp,mkdir,writeFile,readFile,rm,readdir,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadEntries} from '../src/content';
import {sections,examTranslation,compareRecentEntries,entryUrl,type Section} from '../src/model';
import {buildSearch} from './build-search';
import {Layout,Home,Collection,searchRoute,searchPages,ProblemLibrary,Article,Manage,About,ExamTranslationIndex,MathOverview,WritingLibrary} from '../src/components';
import {YauDirectory,yauUrl} from '../src/YauDirectory';
import {YauAlgebraDirectory,yauAlgebraUrl} from '../src/YauAlgebraDirectory';
import {YauAnalysisDirectory,yauAnalysisUrl} from '../src/YauAnalysisDirectory';
import {examTranslationUrl} from '../src/StudyDirectory';
import {ReadingPracticeIndex,ReadingPracticePage,readingExercises,exerciseUrl,readingPracticeUrl} from '../src/ReadingPractice';
import {WritingPracticeIndex,WritingPracticePage,practiceExams} from '../src/WritingPractice';
import config from '../site.config.json';
import {menuCss,onlineExam,frameCss,frameCode} from './study-menu';
import {RealFunctionsDirectory,realFunctionsUrl,realFunctionsTitle} from '../src/RealFunctionsDirectory';
import {RealFunctionsV1Directory,realFunctionsV1Url,realFunctionsV1Title} from '../src/RealFunctionsV1Directory';
import {UstcAnalysisDirectory,ustcAnalysisUrl,ustcAnalysisTitle} from '../src/UstcAnalysisDirectory';
import {pendingMathCourses} from '../src/PendingMathCourses';
import {louChapters,louChapterUrl,LouChapterPage} from '../src/LouAnalysisDirectory';
import {loadStorage} from '../src/storage';
import {releaseEntries} from '../src/releases';
import {copyCMAmsMathAssets} from '../src/cmAmsMath';
import {copyCMBeaMathAssets} from '../src/cmBeaMath';
import {mathTextColor,colorMathSvg} from '../src/mathColor';
import {screenMathSvg,mathAppearanceVersion} from '../src/mathAppearance';
import {availableProblemYears,ProblemYearPage} from '../src/ProblemYears';
import {populatedCollections,collectionRoute,collectionDestination} from '../src/ProblemCollections';
import {finalExamEntries,cohortRoute,cohortDestination} from '../src/FinalExamDirectory';
import {sentenceGroups,SentenceYearPage} from '../src/SentenceDirectory';
import {readingGroups,readingYearUrl,ReadingIndexPage,ReadingYearPage} from '../src/ReadingDirectory';

import {readingAnswerGroups,readingAnswersIndexUrl,readingAnswersYearUrl,ReadingAnswersIndexPage,ReadingAnswersYearPage} from '../src/ReadingAnswersDirectory';

const root=fileURLToPath(new URL('..',import.meta.url));
const output=path.resolve(root,'dist');
if(output!==path.join(path.resolve(root),'dist'))throw new Error('Invalid output directory');
const {summary:storage,releases}=await loadStorage(path.join(root,'content'),config.repository);
const items=[...await loadEntries(path.join(root,'content')),...releaseEntries(releases,config.repository)].sort(compareRecentEntries);
const site=new URL(config.siteUrl);
if(site.protocol!=='https:'||!site.pathname.endsWith('/'))throw new Error('siteUrl 必须是 HTTPS 且以 / 结尾');
const base=site.pathname.replace(/\/$/,'');
const mathInk=mathTextColor(await readFile(path.join(root,'public/reading.css'),'utf8'));
// Version the exported appearance as well as ink. Reusing the TeX cache must
// never cause a browser to reuse an older, thinner formula after publication.
const mathVersion=createHash('sha256').update(mathAppearanceVersion)
  .update(await readFile(path.join(root,'src/compactMathSvg.mjs'))).digest('hex').slice(0,16);
const mathDirectory=`math/${mathInk.slice(1)}-${mathVersion}`;
// New HTML must never run an older cached search/filter script after deployment.
// The shared module has no imports; prepend its declarations to keep one classic,
// fingerprinted browser script and preserve the existing progressive enhancement.
const algebraCode=(await readFile(path.join(root,'public/algebra-index.js'),'utf8')).replace(/^export /gm,'');
const fragmentCode=await readFile(path.join(root,'public/fragment-navigation.js'),'utf8');
const linkSelectionCode=await readFile(path.join(root,'public/link-selection.js'),'utf8');
const readerCode=await readFile(path.join(root,'public/reader.js'),'utf8');
const siteCode=linkSelectionCode+'\n'+frameCode+'\n'+algebraCode+'\n'+fragmentCode+'\n'+readerCode+'\n'+await readFile(path.join(root,'public/site.js'),'utf8');
const siteScript=`site.${createHash('sha256').update(siteCode).digest('hex').slice(0,16)}.js`;
const practiceCode=await readFile(path.join(root,'public/writing-practice.js'),'utf8');
const practiceScript=`writing-practice.${createHash('sha256').update(practiceCode).digest('hex').slice(0,16)}.js`;
const readingScript='reading-practice.'+createHash('sha256').update(await readFile(path.join(root,'public/reading-practice.js'))).digest('hex').slice(0,16)+'.js';
const reviewScript='word-review.'+createHash('sha256').update(await readFile(path.join(root,'public/word-review.js'))).digest('hex').slice(0,16)+'.js';
const stylesheets=new Map<string,string>();
// Only /cs/ loads this client. Keep the interpreter out of ordinary page requests.
const csAssets=['cs.js','cs-worker.js'];
const pyAssets=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'];
const pyPackage=path.join(root,'node_modules/pyodide');
const csHash=createHash('sha256').update(await readFile(path.join(pyPackage,'package.json')));
for(const file of csAssets)csHash.update(await readFile(path.join(root,'public',file)));
const csDir='cs-runtime/'+csHash.digest('hex').slice(0,16);

const prefix=(html:string)=>{
  html=html.replace(/((?:src|href)=")\/math\/([a-f0-9]{64}\.svg)"/g,`$1/${mathDirectory}/$2"`);
  for(const [source,target]of stylesheets)html=html.replace(`href="/${source}"`,`href="/${target}"`);
  html=html.replace('src="/cs.js"','src="/'+csDir+'/cs.js"');
  return html.replace('src="/word-review.js"',`src="/${reviewScript}"`).replace('src="/reading-practice.js"',`src="/${readingScript}"`).replace('src="/writing-practice.js"',`src="/${practiceScript}"`).replace('src="/site.js"',`src="/${siteScript}"`).replace(/((?:href|src|action)=")\/(?!\/)/g,`$1${base}/`);
};
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
// Retain the inactive timer's source and unit tests, but do not publish its assets.
const publicDirectory=path.join(root,'public');
await cp(publicDirectory,output,{recursive:true,filter:source=>!['coffee-time.js','coffee-time.css'].includes(path.relative(publicDirectory,source))});
// Reader home-screen icons are stored as base64 text (the GitHub connector
// cannot push binary files); decode them into real PNGs for publication.
for(const dir of ['reader','reader-pdf'])for(const icon of ['icon-180.png','icon-192.png']){
  const iconPath=path.join(output,dir,icon);
  const stored=await readFile(iconPath,'utf8');
  if(stored.startsWith('iVBOR'))await writeFile(iconPath,Buffer.from(stored,'base64'));
}
await mkdir(path.join(output,csDir),{recursive:true});
for(const file of csAssets)await rename(path.join(output,file),path.join(output,csDir,file));
for(const file of pyAssets)await cp(path.join(pyPackage,file),path.join(output,csDir,file));
for(const file of await readdir(pyPackage)){
  if(/^license|^notice/i.test(file))await cp(path.join(pyPackage,file),path.join(output,csDir,file));
}
// Use the same pinned KaTeX as the Markdown compiler. Reader-only assets
// are requested on demand. Keep their selectors separate from the TeX SVGs.
const katexDir=path.join(root,'node_modules/katex');
const mathRuntime=path.join(output,'reader-math');
await mkdir(mathRuntime,{recursive:true});
await cp(path.join(katexDir,'dist/fonts'),path.join(mathRuntime,'fonts'),{recursive:true});
await cp(path.join(katexDir,'LICENSE'),path.join(mathRuntime,'LICENSE'));
await cp(path.join(katexDir,'dist/katex.mjs'),path.join(mathRuntime,'katex.js'));
const katexCss=await readFile(path.join(katexDir,'dist/katex.min.css'),'utf8');
await writeFile(path.join(mathRuntime,'katex.css'),katexCss.replace(/\.katex(?![-\w])/g,'.reader-tex').replaceAll('.katex-display','.reader-display'));
await cp(path.join(root,'assets/fonts/stix-two-math'),path.join(output,'fonts/stix-two-math'),{recursive:true});
// Package the original papers before adding site navigation to their online copies.
execFileSync('python3',[path.join(root,'scripts/package-english-exams.py'),path.join(output,'english/full-exams')],{stdio:'inherit'});
execFileSync(process.execPath,[path.join(root,'scripts/build-knowledge-readers.mjs')],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[path.join(root,'scripts/build-yau-physics.mjs')],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[path.join(root,'scripts/build-yau-algebra.mjs')],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[path.join(root,'scripts/build-yau-analysis.mjs')],{cwd:root,stdio:'inherit'});
for (const [file,summary] of [
  ['cmc/senior-finals.html',''],
  ['math/yau/mathematical-physics.html','丘赛数学物理自学讲义，含分章课程、例题与综合测验。'],
  ['math/yau/algebra-number-theory/reader.html','代数与数论自学讲义，按十三章研读概念、证明与练习。'],
  ['math/yau/analysis-differential-equations/reader.html','实分析、复分析与微分方程自学讲义，含五十八讲与配套练习。'],
]) {
  const target=path.join(output,file);
  await writeFile(target,shareStandalone(await readFile(target,'utf8'),file,summary));
}
const examFolder=path.join(output,'english/full-exams');
for(const name of await readdir(examFolder)){
  if(!/^(?:index|20\d{2})\.html$/.test(name))continue;
  const file=path.join(examFolder,name);
  await writeFile(file,onlineExam(await readFile(file,'utf8'),name));
}
// Include the drawer and frame rules in the existing fingerprinted screen stylesheet.
const readerSheet=path.join(output,'reader.css');
await writeFile(readerSheet,menuCss+'\n'+await readFile(readerSheet,'utf8')+'\n'+frameCss);
await rm(path.join(output,'site.js'));
await rm(path.join(output,'reader.js'));
await rename(path.join(output,'word-review.js'),path.join(output,reviewScript));
await writeFile(path.join(output,siteScript),siteCode);
await rename(path.join(output,'reading-practice.js'),path.join(output,readingScript));
await rename(path.join(output,'writing-practice.js'),path.join(output,practiceScript));
// buildSearch moves the shared algebra module into the search worker bundle.
await rm(path.join(output,'fragment-navigation.js'));
await rm(path.join(output,'link-selection.js'));
const fonts=await readFile(path.join(output,'fonts.css'),'utf8');
await writeFile(path.join(output,'fonts.css'),fonts.replaceAll('/fonts/',`${base}/fonts/`));
// New pages must not reuse cached typography or a different renderer's CSS.
// Keep each stylesheet in its directory so relative font URLs still resolve.
for(const file of ['fonts.css','reading.css','reader.css','word-review.css','writing-practice.css','reading-practice.css','cs.css']){
  const digest=createHash('sha256').update(await readFile(path.join(output,file))).digest('hex').slice(0,16);
  const fingerprinted=file.replace(/\.css$/,`.${digest}.css`);
  await rename(path.join(output,file),path.join(output,fingerprinted));
  stylesheets.set(file,fingerprinted);
}
const urls:string[]=[];
async function page(route:string,title:string,body:React.ReactNode,noindex=false,description?:string){
  const filename=route==='404.html'?route:path.posix.join(route,'index.html');
  const target=path.join(output,filename);
  await mkdir(path.dirname(target),{recursive:true});
  const html='<!doctype html>'+renderToStaticMarkup(<Layout path={route==='404.html'?'/404.html':'/'+route} title={title} noindex={noindex} description={description}>{body}</Layout>);
  await writeFile(target,prefix(html));
  if(!noindex)urls.push(new URL(route,site).href);
}
// Preserve old bookmarks while removing redundant directories from navigation
// and search indexes. The shared script keeps their queries and fragments.
async function redirect(route:string,target:string){
  const filename=path.join(output,route,'index.html');
  await mkdir(path.dirname(filename),{recursive:true});
  const html='<!doctype html>'+renderToStaticMarkup(<Layout path={target} title="打开资料" noindex redirectTo={base+target}><section className="wrap collection-page"><header className="page-heading"><h1>打开资料</h1><a href={target} data-redirect="">继续阅读</a></header></section></Layout>);
  await writeFile(filename,prefix(html));
}
await page('','Study Menu',<Home items={items}/>);
await page('cs/','计算机科学',<CsHome/>,false,'用 Python 学习编程、算法与数据结构、科学计算。在线运行示例并练习。');
execFileSync('python3',[path.join(root,'scripts/package-ai-python.py'),path.join(output,downloads.bundle.slice(1))],{stdio:'inherit'});
const aiDigits=await readFile(path.join(root,'src/cs/ai/digits.py'),'utf8');
await page(aiUrl.slice(1),aiTitle,<AiRoute digits={aiDigits}/>,false,'从 Python 到统计学习、神经网络和 Transformer，按 52 周安排实验与自测。');
const aiProgram=await readFile(path.join(root,'src/cs/ai/project/scores.py'),'utf8');
await page(monthUrl.slice(1),monthTitle,<CsAiMonth program={aiProgram}/>,false,'四周二十讲，从第一列数据到能复查的成绩汇总程序。');
for(const lesson of aiLessons)await page(lesson.url.slice(1),lesson.title+' · '+monthTitle,<CsLesson lesson={lesson}/>,false,lesson.summary);
await page(motionUrl.slice(1),motionTitle,<CsMotion/>,false,'移动时间窗口，比较路程和净位移。用六讲 Python 实验学习差分、计数、前缀和、滑动窗口、速度估计与梯形积分。');
await page(weatherUrl.slice(1),weatherTitle,<CsWeather/>,false,'用九讲 Python 实验整理气温记录，寻找缺测时刻两侧的读数，用分段线性插值估计气温，再留出一个实测点核对误差。');
await page(campusUrl.slice(1),campusTitle,<CsCampus/>,false,'在七个地点之间选路，比较广度优先搜索与 Dijkstra 算法。关闭路段，检查可达性、路径和测量误差。');
await page(budgetUrl.slice(1),budgetTitle,<CsBudget/>,false,'调整三件器材的成本、收益和预算，比较贪心与 0/1 背包，逐项核对所有最优方案，检验舍入和收益波动的影响。');
for(const track of tracks)await page(track.url.slice(1),track.title,<CsCourse track={track}/>,false,track.description);
for(const lesson of lessons)await page(lesson.url.slice(1),lesson.title+' · '+lesson.track.title,<CsLesson lesson={lesson}/>,false,lesson.summary);
await page('cs/lab/','Python 实验室',<CsLab/>,false,'直接在浏览器里写 Python，设置标准输入，运行并下载自己的程序。');
await page('math/','数学',<MathOverview items={items}/>);
await page('latex/','LaTeX 编译器',<LatexLab/>,false,'在浏览器中编写 LaTeX、编译数学公式并预览和下载 PDF。文稿留在本机。');
await page(cmcHubUrl.slice(1),cmcHubTitle,<CmcHub/>,false,'第 5 至 17 届决赛高年级组 168 题，含逐题解答、课程章节、考点频次与专题训练。');
await page(proofHubUrl.slice(1),proofHubTitle,<ProofHub/>,false,'《数学证明的妙法与创造性思路》全书，含 60 种证明方法、120 道例题、60 道练习与解答，支持按题目特征查找方法。');
await page(odeUrl.slice(1),'常微分方程',<OdeDirectory/>,false,'解的存在唯一性、线性方程组、稳定性理论、相平面与边值问题。在线阅读讲义，下载离线网页版、PDF 和 LaTeX 源码。');
await page(yauUrl.slice(1),'丘赛专区',<YauDirectory/>,false,'丘赛代数与数论、分析与微分方程、数学物理自学讲义，按章学习、在线阅读与离线下载。');
await page(yauAnalysisUrl.slice(1),'丘赛 · 分析与微分方程',<YauAnalysisDirectory/>,false,'实分析、复分析与微分方程共五十八讲，含大纲对照、交互图、习题详解、十二周计划和分编自测。');
await page(yauAlgebraUrl.slice(1),'丘赛 · 代数与数论',<YauAlgebraDirectory/>,false,'代数与数论十三章五十三讲，含预备知识、分层练习和四套综合卷。');
await page(realFunctionsUrl.slice(1),realFunctionsTitle,<RealFunctionsDirectory items={items}/>);
await page(realFunctionsV1Url.slice(1),realFunctionsV1Title,<RealFunctionsV1Directory items={items}/>);
await page(complexFunctionsUrl.slice(1),complexFunctionsTitle,<ComplexFunctionsDirectory items={items}/>);
await page(ustcAnalysisUrl.slice(1),ustcAnalysisTitle,<UstcAnalysisDirectory items={items}/>);
for(const course of pendingMathCourses) {
  const route=course.url.slice(1);
  if(course.url===abstractAlgebraUrl)
    await page(route,course.title,<AbstractAlgebraDirectory items={items}/>,false,'抽象代数六章30节目录，按 Lichao 讲义逐节讲解，附证明、习题解答与 PDF。');
  else if(course.url===differentialGeometryUrl)
    await page(route,course.title,<DifferentialGeometryDirectory items={items}/>,false,'七章42节微分几何课程讲义、完整证明与逐节PDF。');
  else if(course.url===numericalAnalysisUrl)
    await page(route,course.title,<NumericalAnalysisDirectory items={items}/>,false,'依 Süli 与 Mayers 教材编写的十四章中文数值分析课程，含证明、误差分析、计算实验、习题详解与 PDF。');
  else
    throw new Error("课程目录尚未接入："+route);
}
for(const [section,title]of Object.entries(sections))await page(section+'/',title,<Collection section={section as Section} items={items.filter(e=>e.section===section)}/>);
for(const collection of populatedCollections(items)){
  const route=collectionRoute(collection.id),target=collectionDestination(items,collection.id);
  if(target!==route)await redirect(route.slice(1),target);
  else await page(route.slice(1),collection.title,<ProblemLibrary items={items} collection={collection.id}/>);
}
for(const chapter of louChapters(items))await page(louChapterUrl(chapter.number).slice(1),`${chapter.title} · 楼红卫 B 组解答`,<LouChapterPage items={items} chapter={chapter.number}/>);
for(const cohort of new Set(finalExamEntries(items).map(e=>e.category.slice(-4)))){
  const route=cohortRoute(cohort),target=cohortDestination(items,cohort);
  if(target!==route)await redirect(route.slice(1),target);
  else await page(route.slice(1),`${cohort} 级期末考试解答`,<ProblemLibrary items={items} collection="final-exams" cohort={cohort}/>);
}
for(const year of availableProblemYears(items))await page(`problems/years/${year}/`,`${year} 年高等代数解答`,<ProblemYearPage items={items} year={year}/>);
for(const group of sentenceGroups(items)){
  await page(`english/sentences/years/${group.year}/`,`${group.year} 年长难句`,<SentenceYearPage items={items} year={group.year}/>);
  for(const text of group.texts.filter(text=>text.entries.length))await page(`english/sentences/years/${group.year}/text-${text.text}/`,`${group.year} 年 Text ${text.text} 长难句`,<SentenceYearPage items={items} year={group.year} text={text.text}/>);
}
for(const year of englishStudyYears)await page(`english/${year}-study/`,`${year} 年英语一 · 阅读、翻译与作文精排`,<EnglishStudyPage items={items} year={year}/>);
await page('english/writing/','作文',<WritingLibrary items={items}/>);
const dailyReadings=items.filter(e=>e.section==='english'&&e.category==='daily-reading').sort((a,b)=>b.created_at.localeCompare(a.created_at)||a.id.localeCompare(b.id));
const pacificDate=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Los_Angeles'});
await page('english/daily-reading/','每日一文',<section className="wrap collection-page"><header className="page-heading"><div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/english/">英语</a><span>/</span><span>每日一文</span></div><h1>每日一文</h1><p>每日美国太平洋时间上午九点更新。精选期刊与杂志文章，四至五段，约 4500 词汇量水平，附篇章逻辑解读与核心单词汇总。</p></header><p className="result-count">{dailyReadings.length} 篇 · 按美国太平洋日期倒序</p>{dailyReadings.length?<div className="entry-list">{dailyReadings.map(e=><article key={e.id} className="entry-row"><div className="entry-meta"><time dateTime={e.created_at}>{pacificDate.format(new Date(e.created_at))}</time>{e.subject&&<span>{e.subject}</span>}</div><h2><a href={entryUrl(e)+'/'}>{e.title}</a></h2>{e.description&&<p>{e.description}</p>}</article>)}</div>:<div className="empty-state"><h2>每日阅读即将开始</h2><p>首篇发布后将在此处归档。</p></div>}</section>);
await page(examTranslationUrl.slice(1),examTranslation.label,<ExamTranslationIndex items={items}/>);
await page(readingPracticeUrl.slice(1),'阅读训练',<ReadingPracticeIndex/>);
for(const exercise of readingExercises)await page(exerciseUrl(exercise).slice(1),exercise.title+' · 阅读训练',<ReadingPracticePage exercise={exercise}/>);
await page('english/writing-practice/','考研作文练习',<WritingPracticeIndex/>);
for(const exam of practiceExams)await page(`english/writing-practice/${exam.year}/`,`${exam.year} 年考研作文练习`,<WritingPracticePage year={exam.year}/>);
await page(readingAnswersIndexUrl.slice(1),'真题阅读解答',<ReadingAnswersIndexPage items={items}/>);
for(const group of readingAnswerGroups(items))await page(readingAnswersYearUrl(group.year).slice(1),`${group.year} 年真题阅读解答`,<ReadingAnswersYearPage items={items} year={group.year}/>);
await page('english/translation/','阅读与直译',<ReadingIndexPage items={items}/>);
for (const group of readingGroups(items)) {
  const year = group.year;
  await page(readingYearUrl(year).slice(1), `${year} 年阅读与直译`, <ReadingYearPage items={items} year={year}/>);
  for (const {kind} of group.resources.filter(resource => resource.kind !== '阅读原文')) {
    await page(readingYearUrl(year, kind).slice(1), `${year} 年${kind}`, <ReadingYearPage items={items} year={year} kind={kind}/>);
  }
}
const searchClient=await buildSearch(output,items,prefix);
for(let i=1;i<=searchPages(items);i++) {
  await page(searchRoute(i).slice(1),i===1?'搜索书房':'搜索书房 · 第 '+i+' 页',<Collection items={items} page={i} client={searchClient}/>,true);
}
await page('manage/','管理资料',<Manage items={items} storage={storage}/>,true);
await page('about/','关于这间书房',<About/>);
await page('404.html','没有找到这页',<section className="wrap collection-page"><header className="page-heading"><h1>这页暂时不在书架上。</h1><p>它可能已被移动，或还没有公开。</p><a className="button" href="/">返回书房</a></header></section>,true);
for(const e of items){
  await page(`${e.section}/${e.id}/`,e.title,<Article entry={e} items={items}/>,false,articleSummary(e));
  if(e.attachmentPath){
    const target=path.join(output,'files',e.attachmentPath);
    await mkdir(path.dirname(target),{recursive:true});
    await cp(path.join(root,'content',e.attachmentPath),target);
  }
}
execFileSync(process.execPath,[path.join(root,'scripts/build-cmc.mjs')],{cwd:root,stdio:'inherit'});
urls.push(new URL('math/cmc/reader.html',site).href);
execFileSync(process.execPath,[path.join(root,'scripts/build-proof-methods.mjs')],{cwd:root,stdio:'inherit'});
urls.push(new URL('math/proof-methods/reader.html',site).href);
const mathOutput=path.join(output,mathDirectory);
copyCMBeaMathAssets(mathOutput);
const articleMathFonts=copyCMAmsMathAssets(mathOutput);
let svgBefore=0,svgAfter=0,smaller=0;
for(const file of await readdir(mathOutput)){
  const target=path.join(mathOutput,file);
  const original=colorMathSvg(screenMathSvg(await readFile(target,'utf8'),articleMathFonts.get(file)),mathInk);
  const packed=compactMathSvg(original);
  svgBefore+=Buffer.byteLength(original);
  svgAfter+=Buffer.byteLength(packed);
  if(packed!==original)smaller++;
  await writeFile(target,packed);
}
console.log('Lossless SVG encoding:',smaller,'files reduced.',svgBefore,'bytes to',svgAfter,'bytes.');
const xml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
await writeFile(path.join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>`<url><loc>${xml(url)}</loc></url>`).join('\n')+'\n</urlset>\n');
await writeFile(path.join(output,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml',site).href}\n`);
await writeFile(path.join(output,'.nojekyll'),'');
await writeFile(path.join(output,'storage.json'),JSON.stringify(storage,null,2)+'\n');
// Generate and verify the independent 1 GB course and 1 GB Pages partitions.
execFileSync(process.execPath,[path.join(root,'scripts/course-capacity.mjs')],{cwd:root,stdio:'inherit'});
console.log(`Storage used: ${storage.usedBytes} bytes. Release asset maximum: ${storage.maxFileBytes} bytes.`);
console.log(`Built ${urls.length+2+searchPages(items)} pages, ${items.length} published entries → ${config.siteUrl}`);


