(()=>{
  const lab=document.getElementById('jacobi-experiment');
  if(!lab)return;
  const get=name=>lab.querySelector('[data-'+name+']');
  const pairs=[];
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)pairs.push([i,j]);
  const limit=30;
  function historyOf(serial){
    const A=[[4,1,2,1,2],[1,3,0,-3,4],[2,0,1,2,2],[1,-3,2,4,1],[2,4,2,1,1]];
    const states=[];
    let pair=null;
    for(let k=0;k<=limit;k++){
      const magnitudes=pairs.map(([i,j])=>Math.abs(A[i][j]));
      const largest=Math.max(...magnitudes);
      const energy=2*magnitudes.reduce((sum,x)=>sum+x*x,0);
      states.push({pair,energy,largest,diagonal:A.map((row,i)=>row[i])});
      if(k===limit)break;
      pair=pairs[serial?k%pairs.length:magnitudes.indexOf(largest)];
      const [p,q]=pair,b=A[p][q],d=(A[q][q]-A[p][p])/2;
      if(b===0)continue;
      const t=d===0?1:b/(d+Math.sign(d)*Math.hypot(d,b));
      const c=1/Math.hypot(1,t),s=t*c;
      for(let i=0;i<5;i++){
        if(i===p||i===q)continue;
        const u=A[i][p],v=A[i][q];
        A[p][i]=A[i][p]=c*u-s*v;
        A[q][i]=A[i][q]=s*u+c*v;
      }
      A[p][p]-=b*t;
      A[q][q]+=b*t;
      A[p][q]=A[q][p]=0;
    }
    return states;
  }
  const traces=[historyOf(false),historyOf(true)];
  const back=get('jacobi-back'),next=get('jacobi-next'),round=get('jacobi-round');
  let step=0;
  function number(node,x){
    if(x===0||x>=.001){node.textContent=String(Number(x.toPrecision(6)));return}
    const [a,b]=x.toExponential(5).split('e');
    const sup=document.createElement('sup');
    sup.textContent=b.replace('-','−');
    node.replaceChildren(a+' × 10',sup);
  }
  function show(k){
    step=k;
    back.disabled=!k;
    next.disabled=round.disabled=k===limit;
    get('count').textContent='第 '+k+' 步';
    traces.forEach((trace,i)=>{
      const {pair,energy,largest,diagonal}=trace[k];
      const box=lab.querySelector('[data-method="'+i+'"]');
      box.querySelector('[data-pair]').textContent=pair?'本步位置　('+(pair[0]+1)+', '+(pair[1]+1)+')':'初始矩阵';
      number(box.querySelector('[data-energy]'),energy);
      number(box.querySelector('[data-largest]'),largest);
      box.querySelector('[data-diagonal]').textContent=diagonal.map(x=>x.toFixed(3).replace('-','−')).join('，');
      const points=trace.slice(0,k+1).map(({energy},j)=>[56+9.6*j,28-5*Math.log10(energy)]);
      lab.querySelectorAll('polyline')[i].setAttribute('points',points.map(p=>p.join(',')).join(' '));
      const [x,y]=points.at(-1);
      const current=lab.querySelector(i?'rect':'circle');
      current.setAttribute(i?'x':'cx',x-6*i);
      current.setAttribute(i?'y':'cy',y-6*i);
    });
  }
  back.addEventListener('click',()=>show(step-1));
  next.addEventListener('click',()=>show(step+1));
  round.addEventListener('click',()=>show(step+10-step%10));
  get('jacobi-reset').addEventListener('click',()=>show(0));
  const reveal=()=>{if(location.hash==='#'+lab.id)lab.open=true};
  window.addEventListener('hashchange',reveal);
  reveal();
  show(0);
  get('jacobi-ui').hidden=false;
})();
