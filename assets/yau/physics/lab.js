const visuals={
action:['改变路径，比较作用量','扰动幅度 $a$',-0.3,0.3,0.01,0.22],
dipole:['电偶极的辐射方向图','极角 $\\theta$',0,180,1,60],
stats:['比较单个量子态的占据数','能量差 $x$',0.4,5,0.01,1.1],
phase:['相同模方，不同干涉','相位 $\\phi/\\pi$',0,2,0.01,0.65],
cone:['光锥与同时性','相对速度 $v/c$',-0.9,0.9,0.01,0.5],
scale:['一圈演化与固定阶展开','尺度 $u$',0,10,0.1,6]
}
function lab(id){
  const [title,label,min,max,step,value]=visuals[id]
  return `<figure class="lab" data-lab="${id}"><div class="labhead"><span><span class="n">图解</span>　${title}</span><button data-do="resetlab">复位</button></div><div class="plotbox"></div><div class="labslider"><label for="lab-${id}">${math(label)}</label><input aria-label="${label.split('$')[0]}" id="lab-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output></output></div><figcaption></figcaption></figure>`
}
function fillRange(x){x.style.setProperty('--p',100*(x.value-x.min)/(x.max-x.min)+'%')}
function plot(figure){
  const id=figure.dataset.lab,s=figure.querySelector('input'),a=+s.value,W=Math.max(275,Math.round(figure.querySelector('.plotbox').clientWidth)),short=W<510,H=short?179:207
  fillRange(s)
  let nav='#10136B',orange='#D97757',ink='#141413',grid='#b9bace',C='',cap='',unit='',u=short?12:15
  const fix=(x,d=3)=>x.toFixed(d),pi=Math.PI
  const line=(x,y,X,Y,color=grid,b=1)=>C+=`<path d="M${x},${y}L${X},${Y}" fill="none" stroke="${color}" stroke-width="${b}"/>`
  const dot=(x,y,c=orange,r=4.4)=>C+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="1.3"/>`
  const label=(x,y,t,anchor='middle',color=ink,size=u)=>C+=`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" style="fill:${color}">${t}</text>`
  const curve=(fn,c=nav,b=2.2,min=0,max=1,n=130)=>{
    let d=''
    for(let i=0;i<=n;i++){let [x,y]=fn(min+(max-min)*i/n);d+=(i?'L':'M')+fix(x,2)+' '+fix(y,2)}
    C+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`
  }
  const zero=H-27,high=32
  const chart=(left,right,low,top,bottom,hi,xt,yt,title)=>{
    let x=t=>left+(right-left)*(t-low)/(top-low),y=t=>zero-(zero-high)*(t-bottom)/(hi-bottom)
    yt.forEach(v=>{line(left,y(v),right,y(v),'#e2e3ef');label(left-6,y(v)+4,String(v),'end')})
    line(left,zero,right+1,zero,nav,1.1);line(left,high-3,left,zero,nav,1.1)
    xt.forEach(v=>{line(x(v),zero,x(v),zero+4,nav);label(x(v),zero+u+7,String(v))})
    label(left,15,title,'start',nav)
    return [x,y]
  }
  if(id==='action'){
    const [X,Y]=chart(short?16:26,W*.46,0,1,0,1,[0,.5,1],[0,1],short?'位置 x(s)':'轨迹   x(s)')
    const [A,S]=chart(W*.5+(short?24:37),W-18,-.3,.3,.5,.75,[-.3,0,.3],[.5,.75],short?'作用量 S(a)':'作用量   S(a)')
    const v=t=>t+a*Math.sin(pi*t),f=t=>.5+pi*pi*t*t/4
    line(X(0),Y(0),X(1),Y(1),nav,1.85);curve(t=>[X(t),Y(v(t))],orange,2.35)
    for(const t of [0,1])dot(X(t),Y(t),nav,3.8)
    dot(X(.5),Y(v(.5)));curve(t=>[A(t),S(f(t))],nav,2.2,-.3,.3)
    line(A(a),S(.5),A(a),S(f(a)),orange,1.45);dot(A(a),S(f(a)))
    cap=`蓝线给出匀速路径与作用量曲线，橙色标出当前选择。此时 $\\mathcal S=${fix(f(a),4)}$，比匀速路径多 $${fix(f(a)-.5,4)}$。${a===0?'两条路径重合，作用量取最小值。':'把扰动改成相反数，观察哪些量保持不变。'}`
  }
  if(id==='dipole'){
    let X=W*.33,Y=H*.52,r=Math.min(W*.285,H*.81),p=a*pi/180
    line(X-r-6,Y,X+r+6,Y,grid);line(X,12,X,H-8,nav,1.3)
    const pol=(t,r0)=>[X+r0*Math.sin(t),Y-r0*Math.cos(t)]
    curve(t=>pol(t,r*Math.sin(t)**2),nav,2.1,0,2*pi,210)
    let [x,y]=pol(p,r*Math.sin(p)**2),lim=Math.min(r,((H/2)-15)/Math.max(Math.abs(Math.cos(p)),.001))
    let end=pol(p,lim);line(X,Y,...end,orange,1.3);line(X,Y,x,y,orange,2.4);dot(x,y)
    label(X-9,14,'z','end');label(W*.81,H*.37,'相对强度');label(W*.81,H*.58,fix(Math.sin(p)**2),'middle',nav,short?21:28)
    label(W*.81,H*.76,'峰值为 1')
    unit='°';cap='极径表示该方向上的辐射强度与最大值之比 $\\sin^2\\theta$。把极角移到 $0^\\circ$ 与 $90^\\circ$，比较天线轴向和赤道面的辐射。'
  }
  if(id==='stats'){
    const [X,Y]=chart(29,W-13,.4,5,0,2.1,[.4,1,2,3,4,5],[0,1,2],'平均占据数')
    const f=[x=>1/Math.expm1(x),x=>Math.exp(-x),x=>1/(Math.exp(x)+1)],cn=[orange,ink,nav]
    line(X(a),Y(0),X(a),Y(2.1),grid,1.5)
    f.forEach((g,i)=>{curve(x=>[X(x),Y(g(x))],cn[i],1.9,.4,5);dot(X(a),Y(g(a)),cn[i],3.6)})
    label(W*.67,55,'玻色  '+fix(f[0](a)),'middle',orange);label(W*.67,77,'经典  '+fix(f[1](a)));label(W*.67,99,'费米  '+fix(f[2](a)),'middle',nav)
    cap='横轴 $x=\\beta(\\epsilon_s-\\mu)>0$。比较右端三条曲线，再把能量差调小，观察哪一种分布先偏离经典近似。'
  }
  if(id==='phase'){
    const [X,Y]=chart(31,W-14,0,2,0,1,[0,.5,1,1.5,2],[0,.5,1],'测量概率')
    const f=t=>Math.cos(t*pi/2)**2
    curve(t=>[X(t),Y(f(t))],nav,2.3,0,2);curve(t=>[X(t),Y(1-f(t))],orange,2.3,0,2)
    line(X(a),Y(0),X(a),Y(1.03),ink,1.1);dot(X(a),Y(f(a)),nav);dot(X(a),Y(1-f(a)),orange)
    cap=`横轴是 $\\phi/\\pi$。蓝线 $p(+)=${fix(f(a))}$，橙线 $p(-)=${fix(1-f(a))}$。两者互补。在原来的计算基下，两个结果始终各占一半。`
  }
  if(id==='cone'){
    const r=H*.40,X=W*.35,Y=H*.51
    line(X-r-6,Y,X+r+6,Y,ink);line(X,Y-r-5,X,Y+r+4,ink)
    label(X+10,Y-r-6,'t');label(X+r+11,Y+3,'x')
    for(const d of [-1,1])line(X-r,Y+d*r,X+r,Y-d*r,nav,2)
    line(X-a*r,Y+r,X+a*r,Y-r,orange,2.4);line(X-r,Y+a*r,X+r,Y-a*r,orange,2.4)
    dot(X,Y,ink,3);label(X+a*r,Y-r-6,'t′','middle',orange);label(X+r+6,Y-a*r+13,'x′','middle',orange)
    label(W*.835,Y-21,'洛伦兹因子');label(W*.835,Y+12,fix(1/Math.sqrt(1-a*a)),'middle',nav,short?20:26)
    cap=`蓝线是光锥边界，橙色时间轴满足 $x=vt$，橙色空间轴是 $t'=0$ 的同时面，即 $t=vx$。改变速度，两条橙轴始终分居光线两侧。这里 $c=1$。`
  }
  if(id==='scale'){
    const [X,Y]=chart(38,W-15,0,10,1,1.25,[0,2,4,6,8,10],[1,1.1,1.2],'有效耦合')
    let b=3/(16*pi*pi),f=t=>1/(1-b*t),g=t=>1+b*t
    curve(t=>[X(t),Y(f(t))],nav,2.3,0,10);curve(t=>[X(t),Y(g(t))],orange,2,0,10)
    line(X(a),Y(1),X(a),Y(f(a)),ink,1);dot(X(a),Y(f(a)),nav);dot(X(a),Y(g(a)),orange)
    cap=`取 $\\lambda(\\mu)=1$，横轴 $u=\\ln(Q/\\mu)$。蓝线为一圈演化解 $${fix(f(a),4)}$，橙线为固定阶结果 $${fix(g(a),4)}$。两者相差 $${fix(f(a)-g(a),4)}$，都要求 $Q,\\mu\\gg m$ 且微扰可用。`
  }
  figure.querySelector('output').textContent=fix(a,id==='dipole'?0:id==='scale'?1:2)+unit
  figure.querySelector('.plotbox').innerHTML=`<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${visuals[id][0]}">${C}</svg>`
  figure.querySelector('figcaption').innerHTML=math(cap)
}
