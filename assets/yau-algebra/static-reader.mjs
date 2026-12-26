import katex from 'katex';
export function staticReader({less,pre,exam,topics}){
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function fmt(s){
 let ans='',pos=0;
 for(let a of s.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)){
   let t=katex.renderToString(a[1]||a[2],{output:'mathml',displayMode:!!a[1],strict:'ignore',trust:false,throwOnError:true}).replace(/<annotation[\s\S]*?<\/annotation>/g,'');
   ans+=esc(s.slice(pos,a.index))+t.replaceAll('class="katex"','class="native-formula"');pos=a.index+a[0].length
 }
 return ans+esc(s.slice(pos))
}
let out='<div class="nobook" id="home"><div class="eyebrow">丘赛自学讲义　/　静态阅读</div><h1>代数与数论</h1><p>本页已包含全部预备篇、正文、课后题和综合卷。请点击篇名跳转。浏览器允许脚本时，还可使用演算、笔记与复习功能。</p>';
const A='ABCDEF';
let books=[...pre,...less,...exam];
const anchor=m=>m.key;
pre.forEach((m,i)=>(m.id='预备 '+A[i],m.key='p'+A[i]));
exam.forEach((m,i)=>(m.id='综合卷 '+(i+1),m.key='e'+(i+1)));
less.forEach((m,i)=>(m.id='第 '+(i+1)+' 讲',m.key='l'+(i+1)));
const ref=m=>'<a style="display:block;padding:5px" href="#'+anchor(m)+'">'+m.id+'　'+fmt(m.title)+'</a>';
out+='<h2 id="prep">预备知识</h2>'+pre.map(ref).join('');
out+='<h2 id="index">大纲索引</h2>';
for(let t of topics)out+='<h2>'+t.title+'</h2>'+less.slice(t.a-1,t.b).map(ref).join('');
out+='<h2 id="exams">综合训练</h2>'+exam.map(ref).join('');
function line(s){
 if(s.startsWith('## '))return '<h3>'+fmt(s.slice(3))+'</h3>';
 let sp=s.match(/^【([^|]+)\|(.+?)】(.*)$/);
 if(sp)return '<div class="box"><div class="boxtitle"><span class="accent">'+sp[1]+'</span>'+fmt(sp[2])+'</div><p>'+fmt(sp[3])+'</p></div>';
 return '<p>'+fmt(s)+'</p>'
}
for(let [i,m] of books.entries()){
 out+='<section id="'+anchor(m)+'"><h2><span class="accent">'+m.id+'</span>　'+fmt(m.title)+'</h2>'+(m.intro?'<p class="intro">'+fmt(m.intro)+'</p>':'')+m.txt.map(line).join('');
 if(m.quiz)out+='<div class="box">随堂判断　'+fmt(m.quiz[1])+'<details><summary>查看判断</summary><p>'+(m.quiz[0]?'成立。':'不成立。')+fmt(m.quiz[2])+'</p></details></div>';
 if(m.questions.length)out+='<h3>习题与解答</h3>';
 for(let [j,q] of m.questions.entries()){
  out+='<section class="question"><span class="num">'+(j+1)+'</span>　'+fmt(q.q)+'<details><summary>提示</summary><p>'+fmt(q.hint)+'</p></details><details><summary>解答</summary>'+q.ans.map(line).join('')+'</details></section>';
 }
 let t=topics.find(t=>t.b===less.indexOf(m)+1);if(t)out+='<div class="call"><span class="accent">章末复盘</span><p>'+fmt(t.goal)+'</p></div>';
 out+='<p><a href="#home">↑ 回目次</a></p></section>'
}
out+='</div>';
return out+'<p id="review">启用脚本后，可以使用复习夹保存学习记录。</p>';
}
