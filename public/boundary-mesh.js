(()=>{
  const lab=document.getElementById('boundary-experiment');
  if(!lab)return;
  const get=(name,i)=>lab.querySelector('[data-'+name+(i===undefined?'':'="'+i+'"')+']');
  const slider=get('mesh'),choice=get('case');
  const fmt=v=>v===0?'0':v.toExponential(3).replace('-','−');
  // Solve the two Dirichlet problems without using their closed-form errors.
  function solve(n,quartic,order){
    const h=1/n;
    const y=x=>quartic?x*x*(1-x)**2:x**6-x;
    const rhs=Array.from({length:n+1},(_,i)=>{
      const x=i/n;
      return quartic?-2+12*x*(1-x):-30*x**4;
    });
    const u=Array(n+1).fill(0),pivot=Array(n).fill(0);
    for(let j=1;j<n;j++){
      const g=order===2?rhs[j]:(rhs[j-1]+10*rhs[j]+rhs[j+1])/12;
      pivot[j]=2-(j===1?0:1/pivot[j-1]);
      u[j]=(h*h*g+u[j-1])/pivot[j];
    }
    for(let j=n-1;j>=1;j--)u[j]+=u[j+1]/pivot[j];
    return u.map((v,j)=>Math.abs(y(j/n)-v));
  }
  function render(){
    const n=Number(slider.value),quartic=choice.value==='4';
    const scale=quartic ? .1 : .25;
    slider.setAttribute('aria-valuetext',n+' 等分');
    get('size').textContent=n;
    for(let i=0;i<=5;i++)get('tick',i).textContent=Number((scale*i).toFixed(2));
    for(const [i,order] of [2,4].entries()){
      const coarse=solve(n,quartic,order),fine=solve(2*n,quartic,order);
      const y=error=>185-32*error*n**order/scale;
      get('curve',i).setAttribute('points',coarse.map((e,j)=>(47+276*j/n)+','+y(e)).join(' '));
      get('mid',i).setAttribute('cy',y(coarse[n/2]));
      const max=[Math.max(...coarse),Math.max(...fine)];
      for(let row=0;row<2;row++){
        get('n',row).textContent=(row+1)*n+' 段';
        get(i?'high':'low',row).textContent=fmt(max[row]);
      }
      get('ratio',i).textContent=quartic&&i===1?'—':(max[0]/max[1]).toFixed(3);
    }
    get('conclusion').textContent=quartic?
      '蓝线中点为 0.25。四次函数的六阶导数恒为零，四阶法的理论误差为零。表中若有微小偏差，来自浮点舍入。':
      '橙线中点为 0.375，超过习题 13.5 印式给出的 0.25。步长减半，四阶法误差恰好缩至十六分之一。';
  }
  lab.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{slider.value=b.dataset.jump;render()}));
  slider.addEventListener('input',render);
  choice.addEventListener('change',render);
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  render();
  get('boundary-ui').hidden=false;
  reveal();
})();
