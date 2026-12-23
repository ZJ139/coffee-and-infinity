import python from './python.json';
import algorithms from './algorithms.json';
import computing from './computing.json';

export type Lesson = (typeof python)[number];
function course(id:string,title:string,description:string,items:Lesson[]) {
  const url='/cs/'+id+'/';
  return {id,title,description,url,minutes:items.reduce((n,l)=>n+l.minutes,0),
    lessons:items.map((lesson,i)=>({...lesson,url:url+lesson.id+'/',key:id+'/'+lesson.id,number:i+1}))};
}
export const tracks=[
  course('python','Python 基础','从一行算式写起，逐步学会判断、循环，再把寻找最近点的过程写成函数。',python),
  course('algorithms','算法与数据结构','从一串分数里找出第一个达标的位置，比较顺序扫描和二分查找，再用栈检查括号。',algorithms),
  course('computing','科学计算','追踪小数相加时的误差，用区间逼近方程的根，再用矩形估计曲线下的面积。',computing),
];
export type Track = (typeof tracks)[number];
export const lessons=tracks.flatMap(track=>track.lessons.map(lesson=>({...lesson,track})));
export type Chapter = (typeof lessons)[number];
