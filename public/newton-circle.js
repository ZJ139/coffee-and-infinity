// Newton's method for the circle and either a secant or a tangent (Exercises 4.7–4.8).
(() => {
  const lab=document.getElementById('circle-experiment');
  if(!lab)return;
  const field=name=>lab.querySelector('[data-'+name+']');
  const start=field('circle-start'),back=field('circle-back'),next=field('circle-next');
  const chart=field('trajectory'),navy='#10136B',orange='#D97757',limit=6;
  let step=0;
  function orbit(x,y,tangent){
    const divisor=tangent?x-y:x+y;
    const root=tangent?1:Math.sign(divisor);
    const error=Math.max(Math.abs(x-root),Math.abs(y-root));
    const points=[[x,y]];
    if(root!==0&&error===0)return {points,error,status:'起点已是解。'};
    if(!divisor)return {points,status:(tangent?'x − y':'x + y')+' = 0，雅可比矩阵奇异，无法起步。'};
    const target=root>0?'(1, 1)':'(−1, −1)';
    const side=Math.sign(divisor);
    let e=error,status='目标点为 '+target+'。';
    // After the first solve the linear constraint is exact. Propagate the
    // error directly so it can still be read once 1 + e rounds to 1.
    for(let i=1;i<=step;i++){
      if(i===1){
        e=((x-root)**2+(y-root)**2)/(2*Math.abs(divisor));
        status=tangent?'两坐标之和已是 2。':'两坐标已相等，趋向 '+target+'。';
      }else if(tangent){
        e/=2;
        status='误差逐步减半，线性收敛。';
      }else{
        const factor=1/(2*(1+e));
        e=e*e*factor;
        status='误差约为上一步误差平方的 '+Number(factor.toPrecision(5))+' 倍，二次收敛。';
      }
      const offset=side*e;
      points.push([root+offset,root+(tangent?-offset:offset)]);
    }
    return {points,error:e,status};
  }
  const number=x=>String(Number(x.toFixed(6))).replace('-','−');
  function describe(key,{points,error,status}){
    field(key+'-point').textContent='坐标　('+points.at(-1).map(number).join(', ')+')';
    const value=field(key+'-error');
    value.replaceChildren();
    if(error!==undefined){
      if(error>0&&error<.0001){
        const [mantissa,power]=error.toExponential(4).split('e');
        const exponent=document.createElement('sup');
        exponent.textContent=power.replace('-','−');
        value.append('误差约为 '+Number(mantissa)+' × 10',exponent);
      }else{
        const rounded=Number(error.toPrecision(6));
        value.textContent=(rounded===error?'误差为 ':'误差约为 ')+rounded;
      }
    }
    field(key+'-status').textContent=status;
  }
  function draw(tag,attrs,label){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
    if(label!==undefined)el.textContent=label;
    chart.append(el);
  }
  const X=x=>115+48*x,Y=y=>185-48*y;
  function graph(a,b){
    chart.replaceChildren();
    draw('path',{d:'M6 185H279M115 21V294',stroke:'currentColor',opacity:.6});
    for(const i of [-1,1]){
      draw('path',{d:'M'+X(i)+' 182v6M112 '+Y(i)+'h6',stroke:'currentColor'});
      draw('text',{x:X(i),y:203,'text-anchor':'middle','font-size':15,fill:'currentColor'},number(i));
      draw('text',{x:107,y:Y(i)+5,'text-anchor':'end','font-size':15,fill:'currentColor'},number(i));
    }
    for(const [x,y,name] of [[289,190,'x'],[115,15,'y']]){
      draw('text',{x,y,fill:'currentColor','text-anchor':'middle','font-style':'italic','font-size':17},name);
    }
    draw('circle',{cx:X(0),cy:Y(0),r:48*Math.SQRT2,fill:'none',stroke:'currentColor','stroke-width':1.4});
    draw('path',{d:'M7 293L289 11',stroke:navy,'stroke-width':1.4,opacity:.6});
    draw('path',{d:'M37 11L289 263',stroke:orange,'stroke-width':1.4,opacity:.85});
    for(const [points,color] of [[a.points,navy],[b.points,orange]]){
      if(points.length<2)continue;
      draw('polyline',{points:points.map(([x,y])=>X(x)+','+Y(y)).join(' '),
        fill:'none',stroke:color,'stroke-width':2.6,'stroke-linejoin':'round'});
      for(const [x,y] of points.slice(1,-1))draw('circle',{cx:X(x),cy:Y(y),r:2.6,fill:color});
      const [x,y]=points.at(-1);
      if(color===navy)draw('circle',{cx:X(x),cy:Y(y),r:5,fill:navy});
      else draw('rect',{x:X(x)-6,y:Y(y)-6,width:12,height:12,fill:'none',stroke:orange,'stroke-width':2.6});
    }
    const [x,y]=a.points[0];
    draw('circle',{cx:X(x),cy:Y(y),r:6,stroke:'currentColor','stroke-width':2,fill:'var(--paper)'});
  }
  function show(){
    const [x,y]=start.value.split(',').map(Number);
    const a=orbit(x,y,false),b=orbit(x,y,true);
    back.disabled=!step;
    next.disabled=step===limit||(!a.error&&!b.error);
    field('count').textContent='第 '+step+' 步';
    describe('intersection',a);
    describe('tangent',b);
    graph(a,b);
  }
  start.addEventListener('change',()=>{step=0;show()});
  back.addEventListener('click',()=>{step--;show()});
  next.addEventListener('click',()=>{step++;show()});
  field('circle-reset').addEventListener('click',()=>{start.value='2,0';step=0;show()});
  const reveal=()=>{if(location.hash==='#'+lab.id)lab.open=true};
  window.addEventListener('hashchange',reveal);
  reveal();
  show();
  field('circle-ui').hidden=false;
})();
