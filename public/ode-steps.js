(()=>{
  const lab=document.getElementById('ode-experiment');
  if(!lab)return;
  const get=k=>lab.querySelector('[data-'+k+']');
  const slider=get('steps'),choice=get('method');
  const fixed=x=>x.toFixed(8).replace('-','−');
  const names=['显式欧拉','隐式梯形','经典四阶'];
  // Apply the three algorithms to y' = -8y. Do not round intermediate stages.
  function step(i,y,h){
    if(i===0)return y-8*h*y;
    if(i===1)return y*(1-4*h)/(1+4*h);
    const a=-8*y,b=-8*(y+h*a/2),c=-8*(y+h*b/2),d=-8*(y+h*c);
    return y+h*(a+2*b+2*c+d)/6;
  }
  function render(){
    const n=Number(slider.value),h=1/n,method=Number(choice.value);
    slider.setAttribute('aria-valuetext',n+' 步');
    get('size').textContent=n;
    const r=step(method,1,h);
    const bound=n===3&&method===0?5:1;
    const lo=r<0?-bound:0;
    const point=(t,y)=>(40+284*t)+','+(184-164*(y-lo)/(bound-lo));
    get('top').textContent=bound;
    get('low').textContent=lo<0?'−'+bound:'0';
    get('axis').setAttribute('y1',lo<0?102:184);
    get('axis').setAttribute('y2',lo<0?102:184);
    get('origin').textContent=lo<0?'0':'';
    get('truth').setAttribute('points',Array.from({length:201},(_,j)=>point(j/200,Math.exp(-8*j/200))).join(' '));
    for(const [i,name] of names.entries()){
      let y=1,max=0;
      const points=[point(0,1)];
      for(let j=1;j<=n;j++){
        y=step(i,y,h);
        max=Math.max(max,Math.abs(y-Math.exp(-8*j*h)));
        if(i===method)points.push(point(j*h,y));
      }
      get('last-'+i).textContent=fixed(y);
      get('max-'+i).textContent=fixed(max);
      if(i===method){
        get('approx').setAttribute('points',points.join(' '));
        get('factor').textContent=fixed(r);
        get('behavior').textContent=name+'法'+(r< -1?'正负交替，振幅越来越大。':r===-1?'在 1 和 −1 之间交替，振幅不变。':r<0?'正负交替，振幅逐步缩小。':r===0?'第一步就到达零，随后一直为零。':'保持正值并单调衰减。');
      }
    }
  }
  for(const n of [3,4,8,32])get('n'+n).addEventListener('click',()=>{slider.value=n;render()});
  slider.addEventListener('input',render);
  choice.addEventListener('change',render);
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  render();
  get('ode-ui').hidden=false;
  reveal();
})();
