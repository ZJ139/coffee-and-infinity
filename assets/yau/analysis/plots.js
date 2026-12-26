const blue='#10136b', terra='#d97757', pi=Math.PI;
const fixed=x=>Number(x.toFixed(2)), pt=(x,y)=>fixed(x)+','+fixed(y);
const line=(pts,color=blue,w=2,dash='')=>`<polyline points="${pts.join(' ')}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none"/>`;
const txt=(x,y,t,a='middle',s=20)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}">${t}</text>`;
const dot=(p,r=4,c=terra)=>`<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="${r}" fill="${c}" stroke="white" stroke-width="1"/>`;
function curve(fn,lo,hi,n=200,col=blue,w=2.4,dash=''){return line(Array.from({length:n+1},(_,i)=>fn(lo+(hi-lo)*i/n)),col,w,dash)}
function surface(t){
 const N=34, grid=(i,j)=>{let u=(i/N-.5)*6,v=(j/N-.5)*6;return pt(224+37*u-33*v,171+10.3*u+13.7*v-49/t*Math.exp(-(u*u+v*v)/(4*t)))};
 let out='';
 for(let i=0;i<N;i++){
  let a=Array.from({length:N+1},(_,j)=>grid(i,j)),b=Array.from({length:N+1},(_,j)=>grid(i+1,j));
  out+=`<polygon points="${a.concat([...b].reverse()).join(' ')}" stroke="none" fill="white"/>`;
  out+=line(a,i===N/2?terra:blue,i===N/2?2.6:.83);
  let path='';for(let j=0;j<=N;j++)path+='M'+a[j]+'L'+b[j];
  out+=`<path d="${path}" stroke="${blue}" stroke-width=".82" fill="none"/>`;
  if(i===N-1)out+=line(b,blue,1.1);
 }
 return out
}
function slider(label,min,max,step,val,key,fmt=val){
 return `<div class="rangeWrap"><label for="r-${key}">${M(label)}</label><input aria-label="${esc(label.replaceAll('$',''))}" type="range" id="r-${key}" min="${min}" max="${max}" step="${step}" value="${val}" data-model="${key}"><output for="r-${key}">${fmt}</output></div>`
}
const graphics={
 spike:['面积不变的尖峰','阶数 $n$',1,25,1,5,'蓝线画出 $n\\mathbf1_{(0,1/n)}$，橙框为面积同样是 $1$ 的单位正方形。固定任意 $x>0$，让尖峰从它身旁退走。'],
 waves:['方波在跳跃点附近的振荡','奇数项数 $m$',1,45,1,8,'取 $\\operatorname{sgn}(\\sin x)$ 的前 $m$ 个非零 Fourier 项。蓝线是 $\\tfrac4\\pi\\sum_{j=1}^m \\sin((2j-1)x)/(2j-1)$，橙线是目标。增加项数，注意过冲的宽度和高度。'],
 disk:['圆盘自同构怎样移动网格','实参数 $a$',-.85,.85,.05,.45,'左图为原网格，右图为 $w=(z-a)/(1-az)$ 的像。橙色直径通过原点，橙点为原点及其像。交角不变，面积通常会变。'],
 poisson:['靠近边界时的 Poisson 核','半径 $r$',0,.85,.01,.55,'在 $[-\\pi,\\pi]$ 上画出 $P_r(s)$。橙色虚线是平均值 $1$。峰高 $(1+r)/(1-r)$ 随半径增加，而曲线下的面积恒为 $2\\pi$。'],
 phase:['从稳定焦点到不稳定焦点','实部 $a$',-.45,.45,.01,-.15,'考察 $x^{\\prime}=ax-y,\\ y^{\\prime}=x+ay$，从橙点 $(1,0)$ 出发。半径 $e^{at}$，极角 $t$。虚线为单位圆，超出视窗的轨迹被截去。'],
 shock:['特征线何时相交','时间 $t$',0,1.8,.01,.7,'初值在 $[0,1]$ 上从 $1$ 线性降到 $0$。每条直线从 $(y,0)$ 出发，满足 $x=y+(1-y)t$。超过交点后，以橙线替代相交的特征线，左右状态为 $1$ 与 $0$。'],
 heat:['热量守恒与峰值衰减','时间 $t$',.08,1.5,.01,.25,'蓝线是 $G_t(x)=(4\\pi t)^{-1/2}\\exp(-x^2/(4t))$，橙色虚线对应 $t=1/4$。在全实轴上，两条曲线的积分均为 $1$。'],
 modes:['同一初值的扩散与振动','时间 $t$',0,6.3,.02,.4,'取 $0<x<\\pi$，齐次 Dirichlet 边界，初值 $\\sin x+0.4\\sin(4x)$，弦的初速度为零。热方程第 $k$ 模乘 $e^{-k^2t}$，波动方程则乘 $\\cos(kt)$。'],
 green:['移动点源，看斜率跳跃','源点 $y$',.05,.95,.01,.35,'图中 $G(x,y)=\\min(x,y)-xy$。试把源点移向边界，并用三角形面积核对 $\\int_0^1G(x,y)\\,dx=y(1-y)/2$。']
};
const place={R02:'spike',R16:'waves',C06:'disk',C09:'poisson',D03:'phase',D07:'shock',D12:'heat',D15:'modes',S03:'green',S05:'shock',D13:'modes',C07:'disk'};
function plot(k){const [name,l,min,max,s,v,d]=graphics[k];return `<figure class="plot"><figcaption>${name}</figcaption><svg role="img" aria-label="${name}" viewBox="0 0 620 273"></svg><div class="tagline"></div>${slider(l,min,max,s,v,k)}<p class="explain">${M(d)}</p></figure>`}
function redraw(r){
 const k=r.dataset.model,v=+r.value;paint(r);r.nextElementSibling.value=(+r.step===1)?v:v.toFixed(2);
 let f=r.closest('figure'),svg=f.querySelector('svg');
 if(k==='surface'){svg.innerHTML=surface(v);return}
 let g='',desc='',XY;
 function axes(x0,x1,y0,y1,xmarks,ymarks){
  XY=(x,y)=>pt(48+536*(x-x0)/(x1-x0),233-202*(y-y0)/(y1-y0));
  g+=line([XY(x0,0),XY(x1,0)],blue,1.1)+line([XY(0,y0),XY(0,y1)],blue,1.1);
  for(const [x,label] of xmarks){const [a,b]=XY(x,0).split(',').map(Number);g+=line([pt(a,b),pt(a,b+5)],blue,1.2)+txt(a,b+26,label)}
  for(const [y,label] of ymarks){const [a,b]=XY(0,y).split(',').map(Number);g+=line([pt(a-5,b),pt(a,b)],blue,1.2)+txt(a-10,b+6,label,'end')}
 }
 if(k==='spike'){
  axes(0,1.03,0,26,[[0,'0'],[.5,'½'],[1,'1']],[[10,'10'],[20,'20']]);g+=line([XY(0,1),XY(1,1),XY(1,0)],terra,2.5,'6 4')+line([XY(0,0),XY(0,v),XY(1/v,v),XY(1/v,0),XY(1,0)],blue,2.8);
  desc='高度 '+v+'，宽度 '+(v===1?'1':'1 / '+v)+'，面积 1';
 }else if(k==='waves'){
  axes(-pi,pi,-1.5,1.5,[[-pi,'−π'],[0,'0'],[pi,'π']],[[1,'1'],[-1,'−1']]);g+=line([XY(-pi,-1),XY(0,-1)],terra,2.2)+line([XY(0,1),XY(pi,1)],terra,2.2);
  let h=0;g+=curve(x=>{let sum=0;for(let i=1;i<2*v;i+=2)sum+=Math.sin(i*x)/i;h=Math.max(h,sum*4/pi);return XY(x,sum*4/pi)},-pi,pi,1800,blue,2.5);desc='图中最大值约 '+h.toFixed(3)+'，跳跃点处部分和为 0';
 }else if(k==='disk'){
  for(let m=0;m<=1;m++){
   const p=(x,y)=>{let a=m*v,d=(1-a*x)**2+(a*y)**2;return pt(155+310*m+110*((x-a)*(1-a*x)-a*y*y)/d,123-110*y*(1-a*a)/d)};
   for(let j=-4;j<=4;j++){
    let x=j/5,l=Math.sqrt(1-x*x);g+=curve(y=>p(x,y),-l,l,80,blue,1.45)+curve(y=>p(y,x),-l,l,80,x?blue:terra,x?1.45:2.2)
   }
   g+=curve(t=>p(Math.cos(t),Math.sin(t)),0,2*pi,260,blue,2.2)+dot(p(0,0),5)+txt(155+310*m,262,m?'w':'z');
  }desc='原点的像为 '+(-v).toFixed(2);
 }else if(k==='poisson'){
  axes(-pi,pi,0,13,[[-pi,'−π'],[0,'0'],[pi,'π']],[[1,'1'],[10,'10']]);g+=line([XY(-pi,1),XY(pi,1)],terra,2,'5 4')+curve(x=>XY(x,(1-v*v)/(1-2*v*Math.cos(x)+v*v)),-pi,pi,450);
  desc='峰高 '+((1+v)/(1-v)).toFixed(2);
 }else if(k==='phase'){
  let p=(x,y)=>pt(310+55*x,136-55*y),b=v>0?Math.min(4*pi,Math.log(2.22)/v):4*pi;
  g+=line([p(-3,0),p(3,0)],blue,1)+line([p(0,-2.2),p(0,2.2)],blue,1)+curve(t=>p(Math.cos(t),Math.sin(t)),0,2*pi,200,terra,2,'5 5')+curve(t=>p(Math.exp(v*t)*Math.cos(t),Math.exp(v*t)*Math.sin(t)),0,b,400)+dot(p(1,0),5);
  desc=v<0?'渐近稳定，轨线向内螺旋':v===0?'中心，轨线闭合，稳定但不渐近稳定':'不稳定，轨线向外螺旋';
 }else if(k==='shock'){
  axes(-.1,1.8,0,1.9,[[0,'0'],[1,'1']],[[1,'1']]);for(let i=0;i<=12;i++){let y=i/12,t=Math.min(1,v);g+=line([XY(y,0),XY(y+(1-y)*t,t)],blue,1.8)}
  g+=line([XY(-.1,v),XY(1.8,v)],terra,1.75,'5 5')+dot(XY(1,1),4);if(v>1)g+=line([XY(1,1),XY((1+v)/2,v)],terra,4);
  g+=txt(600,240,'x')+txt(76,23,'t');desc=v<1?'中段宽度 '+(1-v).toFixed(2):v===1?'所有中段特征线在 (1, 1) 相遇':'激波位置 '+((1+v)/2).toFixed(3);
 }else if(k==='heat'){
  axes(-5,5,0,1.08,[[-5,'−5'],[0,'0'],[5,'5']],[[.5,'0.5'],[1,'1']]);const H=(x,t)=>Math.exp(-x*x/(4*t))/Math.sqrt(4*pi*t);g+=curve(x=>XY(x,H(x,.25)),-5,5,300,terra,2,'6 6')+curve(x=>XY(x,H(x,v)),-5,5,300,blue,2.7);desc='当前峰高 '+H(0,v).toFixed(3);
 }else if(k==='modes'){
  axes(0,pi,-1.5,1.5,[[0,'0'],[pi/2,'π/2'],[pi,'π']],[[-1,'−1'],[1,'1']]);
  for(let j of [0,1]){const a=n=>j?Math.cos(n*v):Math.exp(-n*n*v);g+=curve(x=>XY(x,a(1)*Math.sin(x)+.4*a(4)*Math.sin(4*x)),0,pi,300,j?terra:blue,j?2.7:3.2,j?'7 4':'')}
  desc='深蓝实线为热方程，橙色虚线为波动方程';
 }else if(k==='green'){
  axes(0,1,0,.28,[[0,'0'],[.5,'½'],[1,'1']],[[.25,'¼']]);g+=line([XY(0,0),XY(v,v*(1-v)),XY(1,0)],blue,3)+line([XY(v,0),XY(v,v*(1-v))],terra,2,'6 4')+dot(XY(v,v*(1-v)),5);desc='左斜率 '+(1-v).toFixed(2)+'，右斜率 '+(-v).toFixed(2)+'，跳跃 −1';
 }
 svg.innerHTML=g;f.querySelector('.tagline').textContent=desc;
}
function paint(r){r.style.setProperty('--pct',100*(r.value-r.min)/(r.max-r.min)+'%')}

