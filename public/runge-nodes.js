(()=>{
  const lab=document.getElementById('runge-experiment');
  if(!lab)return;
  const get=key=>lab.querySelector('[data-'+key+']');
  const lower=get('lower'),higher=get('higher'),samples=get('samples');
  // Symmetric nodes 0, ±sqrt(s_j). The error is an even function of x.
  function compute(n,chebyshev){
    const squares=Array.from({length:n/2},(_,i)=>{
      const j=i+1;
      return (chebyshev?5*Math.sin(Math.PI*j/(n+1)):10*j/n)**2;
    });
    function error(t){
      let v=t/(1+t);
      for(const s of squares)v*=Math.abs(t-s)/(1+s);
      return v;
    }
    // On the last (incomplete) Chebyshev cell all terms are increasing.
    let peak=error(25),x=5;
    for(const [i,s] of squares.entries()){
      let a=squares[i-1]??0,b=s;
      for(let k=0;k<60;k++){
        const t=(a+b)/2;
        if(t===a||t===b)break;
        const slope=squares.reduce((sum,u)=>sum+1/(t-u),1/(t*(1+t)));
        if(slope>0)a=t;
        else b=t;
      }
      const t=(a+b)/2,v=error(t);
      if(v>peak){peak=v;x=Math.sqrt(t)}
    }
    return {peak,x,error};
  }
  const rows=[true,false].map((cheb,i)=>{
    const data=Array.from({length:12},(_,k)=>compute(2*k+2,cheb));
    lab.querySelectorAll('polyline')[i].setAttribute('points',
      data.map(({peak},k)=>[62+k*24.8,102-28*Math.log10(peak)].join(',')).join(' '));
    return data;
  });
  let n=20;
  function show(){
    lower.disabled=n===2;
    higher.disabled=n===24;
    get('count').textContent='n = '+n;
    const intervals=Number(samples.value)-1;
    rows.forEach((data,i)=>{
      const {peak,x,error}=data[n/2-1];
      let sample=0;
      for(let j=0;j<=intervals/2;j++)sample=Math.max(sample,error((10*j/intervals)**2));
      const box=lab.querySelectorAll('[data-grid]')[i];
      for(const [key,value] of Object.entries({sample,peak,x})){
        box.querySelector('[data-'+key+']').textContent=value.toFixed(6);
      }
      const mark=lab.querySelector(i?'rect':'circle');
      mark.setAttribute(i?'x':'cx',62+(n-2)*12.4-5*i);
      mark.setAttribute(i?'y':'cy',102-28*Math.log10(peak)-5*i);
    });
    get('explain').textContent=n===intervals?
      '检查点与等距插值节点完全重合。把检查点增加到 101 个，再看抽查结果。':
      '抽查给出最大误差的下界。改变检查点数，两条曲线和全段峰值都应保持不变。';
  }
  lower.addEventListener('click',()=>{n-=2;show()});
  higher.addEventListener('click',()=>{n+=2;show()});
  samples.addEventListener('change',show);
  get('reset').addEventListener('click',()=>{n=20;samples.value='21';show()});
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  reveal();
  show();
  get('runge-ui').hidden=false;
})();
