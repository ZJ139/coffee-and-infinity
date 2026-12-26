import {lessons, type Track} from '../catalog';
import plan from './plan.json';
import first from './week-01.json';
import second from './week-02.json';
import third from './week-03.json';
import fourth from './week-04.json';

export const aiUrl='/cs/ai/';
export const aiTitle='数学转 AI · 12 个月学习路线';
export const monthUrl=aiUrl+'month-01/';
export const monthTitle='第 1 月 · Python 数据入门';
export const downloads={bundle:'/cs-ai/month-01.zip',notebook:'/cs-ai/week-01.ipynb'};
export const months=plan.map((m,i)=>({...m,number:i+1,offset:plan.slice(0,i).reduce((n,p)=>n+p.rows.length,0)}));
const units=[first,second,third,fourth].flatMap((week,w)=>week.map((lesson,i)=>({
  ...lesson,week:w+1,day:i+1,number:w*5+i+1,minutes:120,
  key:'ai/month-01/'+lesson.id,url:monthUrl+lesson.id+'/',
  related:lesson.links.map(id=>{
    const ref=lessons.find(l=>l.key==='python/'+id);
    if(!ref)throw new Error('Missing Python prerequisite for '+lesson.id+': '+id);
    return ref;
  })
})));
export const aiTrack:Track={id:'ai/month-01',title:monthTitle,url:monthUrl,minutes:units.length*120,
  description:months[0].goal,lessons:units};
export const aiLessons=units.map(l=>({...l,track:aiTrack}));
export const aiIndex=[
  {id:'ai',url:aiUrl,title:aiTitle,summary:'从 Python 到机器学习与深度学习，按 52 周安排课程、实验和验收。',keywords:months.map(m=>m.title+' '+m.ml).join(' ')},
  {id:'ai/month-01',url:monthUrl,title:monthTitle,summary:aiTrack.description,keywords:'四周 统计量 标准化 CSV 成绩汇总 月末项目 Git'}
];
