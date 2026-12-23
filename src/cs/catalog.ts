import python from './python.json';
import algorithms from './algorithms.json';
import computing from './computing.json';
import motion from './motion.json';

export type Lesson = (typeof python)[number];
function course(id:string,title:string,description:string,items:Lesson[]) {
  const url='/cs/'+id+'/';
  return {id,title,description,url,minutes:items.reduce((n,l)=>n+l.minutes,0),
    lessons:items.map((lesson,i)=>({...lesson,url:url+lesson.id+'/',key:id+'/'+lesson.id,number:i+1}))};
}
export const tracks=[
  course('python','Python 基础','从一行算式写起，用分支、循环和函数处理数据，再用列表和字典记录小车的行程。',python),
  course('algorithms','算法与数据结构','比较顺序扫描和二分查找，用栈检查括号，再用前缀和与滑动窗口减少重复计算。',algorithms),
  course('computing','科学计算','从浮点误差、二分求根和中点积分出发，学习怎样从位置估计速度，从速度估计位移。',computing),
];
export type Track = (typeof tracks)[number];
export const lessons=tracks.flatMap(track=>track.lessons.map(lesson=>({...lesson,track})));
export type Chapter = (typeof lessons)[number];
export const motionUrl='/cs/motion/';
export const motionTitle='小车的五秒行程';
export const motionChecks=new Map(Object.entries(motion));
export const motionLessons=lessons.filter(l=>motionChecks.has(l.key));
