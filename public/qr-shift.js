(()=>{
  const lab=document.getElementById('shift-experiment');
  if(!lab)return;
  const el=key=>lab.querySelector('[data-'+key+']');
  const pick=el('shift-case'),back=el('shift-back'),next=el('shift-next'),end=el('shift-end');
  const tolerance=1e-6,limit=14;
  const examples=[[0,1,0,.5],[13,4,10,9]];
  function run([a,b,d,fixed],dynamic){
    const rows=[{b,d}];
    for(let step=1;step<=limit&&Math.abs(b)>=tolerance;step++){
      // Q has columns (c,s), (-s,c). Use s*r22 for b' to avoid cancellation
      // in the cubic regime, where d-mu is exactly zero.
      const mu=dynamic?d:fixed;
      const norm=Math.hypot(a-mu,b);
      const c=(a-mu)/norm,s=b/norm;
      const r22=c*(d-mu)-s*b;
      [a,b,d]=[c*c*a+2*c*s*b+s*s*d,s*r22,mu+c*r22];
      rows.push({mu,b,d});
    }
    return rows;
  }
  function format(value){
    if(value===undefined)return '—';
    const decimals=Math.abs(value)<.001&&value!==0
      ?value.toExponential(5):String(Number(value.toFixed(8)));
    return decimals.replaceAll('-','−');
  }
  let traces,step,last;
  function show(k){
    step=k;
    next.disabled=end.disabled=step===last;
    back.disabled=!step;
    el('count').textContent='第 '+step+' 步';
    traces.forEach((rows,i)=>{
      const j=Math.min(step,rows.length-1);
      const {mu,b,d}=rows[j];
      const box=lab.querySelector('[data-shift-side="'+i+'"]');
      for(const [key,value] of [['mu',mu],['off',b],['last',d]]){
        box.querySelector('[data-'+key+']').textContent=format(value);
      }
      box.querySelector('[data-reason]').textContent=Math.abs(b)<tolerance?'第 '+j+' 步达标':
        j===limit?'达到步数上限':!j?'尚未迭代':i===0&&pick.value==='0'&&j>=2?'两步后回到原矩阵':'尚未达标';
      const points=rows.slice(0,j+1).map(({b},k)=>[56+20*k,32-12*Math.log10(Math.abs(b))]);
      lab.querySelectorAll('polyline')[i].setAttribute('points',points.map(p=>p.join(',')).join(' '));
      const [x,y]=points.at(-1);
      const marker=lab.querySelector(i?'rect':'circle');
      marker.setAttribute(i?'x':'cx',x-6*i);
      marker.setAttribute(i?'y':'cy',y-6*i);
    });
  }
  function reset(){
    const sample=examples[Number(pick.value)];
    const [a,b,d,mu]=sample;
    el('shift-start').textContent='对角元为 '+a+'、'+d+'，副对角元为 '+b+'。乙固定取 '+mu+'。';
    traces=[run(sample,true),run(sample,false)];
    last=Math.max(...traces.map(t=>t.length))-1;
    show(0);
  }
  pick.addEventListener('change',reset);
  back.addEventListener('click',()=>show(step-1));
  next.addEventListener('click',()=>show(step+1));
  end.addEventListener('click',()=>show(last));
  el('shift-reset').addEventListener('click',reset);
  const reveal=()=>{if(location.hash==='#'+lab.id)lab.open=true};
  window.addEventListener('hashchange',reveal);
  reveal();
  reset();
  el('shift-ui').hidden=false;
})();
