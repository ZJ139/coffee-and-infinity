import python from './python.json';
import algorithms from './algorithms.json';
import computing from './computing.json';
import motion from './motion.json';
import campus from './campus.json';
import weather from './weather.json';

export type Lesson = (typeof python)[number];
function course(id:string,title:string,description:string,items:Lesson[]) {
  const url='/cs/'+id+'/';
  return {id,title,description,url,minutes:items.reduce((n,l)=>n+l.minutes,0),
    lessons:items.map((lesson,i)=>({...lesson,url:url+lesson.id+'/',key:id+'/'+lesson.id,number:i+1}))};
}
export const tracks=[
  course('python','Python 基础','从一行算式写起，学会用函数、列表和字典处理数据，再用邻接表、队列和递归描述校园路网。',python),
  course('algorithms','算法与数据结构','从查找、栈和滑动窗口出发，学习排序与归并，再用图搜索寻找最短路。',algorithms),
  course('computing','科学计算','从浮点误差、求根、微分与积分出发，估计缺失的气温，比较两条路线的长度与测量误差。',computing),
];
export type Track = (typeof tracks)[number];
export const lessons=tracks.flatMap(track=>track.lessons.map(lesson=>({...lesson,track})));
export type Chapter = (typeof lessons)[number];
export const motionUrl='/cs/motion/';
export const motionTitle='小车的五秒行程';
export const motionChecks=new Map(Object.entries(motion));
export const motionLessons=lessons.filter(l=>motionChecks.has(l.key));
export const weatherUrl='/cs/weather/';
export const weatherTitle='气象站缺测的一小时';
export const weatherChecks=new Map(Object.entries(weather));
export const weatherLessons=lessons.filter(l=>weatherChecks.has(l.key));
export const campusUrl='/cs/campus/';
export const campusTitle='校园最短路';
export const campusChecks=new Map(Object.entries(campus));
export const campusLessons=lessons.filter(l=>campusChecks.has(l.key));
export const projects=[
  {stage:'第二阶段',title:motionTitle,url:motionUrl,units:motionLessons,checks:motionChecks},
  {stage:'第三阶段',title:weatherTitle,url:weatherUrl,units:weatherLessons,checks:weatherChecks},
  {stage:'第四阶段',title:campusTitle,url:campusUrl,units:campusLessons,checks:campusChecks}
];
export const projectFor=(key:string)=>projects.find(p=>p.checks.has(key));
export const checksFor=(key:string)=>projectFor(key)?.checks.get(key);
