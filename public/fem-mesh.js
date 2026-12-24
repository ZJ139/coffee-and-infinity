(()=>{
  const lab=document.getElementById('fem-experiment');
  if(!lab)return;
  const get=name=>lab.querySelector('[data-'+name+']');
  const next=get('next'),back=get('back'),slider=get('round'),tol=get('tol');
  const lambda=10+Math.sqrt(110),mu=20-lambda;
  const c=Math.expm1(mu)/(10*(Math.exp(lambda)-Math.exp(mu)));
  const exact=x=>.1+c*Math.exp(lambda*x)-(.1+c)*Math.exp(mu*x);
  const k0=(1+Math.sqrt(500))/(Math.PI**2);
  const xCoord=x=>44+282*x,yCoord=y=>186-4000*y;
  const point=(x,y)=>xCoord(x)+','+yCoord(y);
  const fmt=v=>v.toExponential(4).replace('-','−');
  get('exact').setAttribute('points',Array.from({length:301},(_,j)=>point(j/300,exact(j/300))).join(' '));

  function solve(x,eps){
    const n=x.length-1;
    const u=new Float64Array(n+1),p=new Float64Array(n),q=new Float64Array(n);
    // Interior equation after assembling the two adjacent element matrices.
    for(let i=1;i<n;i++){
      const a=x[i]-x[i-1],b=x[i+1]-x[i];
      const low=-1/a-10+5*a/3;
      p[i]=1/a+1/b+10*(a+b)/3-low*q[i-1];
      q[i]=(-1/b+10+5*b/3)/p[i];
      u[i]=((a+b)/2-low*u[i-1])/p[i];
    }
    for(let i=n-1;i>0;i--)u[i]-=q[i]*u[i+1];
    const local=[];
    let eta2=0,err2=0;
    for(let j=0;j<n;j++){
      const h=x[j+1]-x[j],s=(u[j+1]-u[j])/h;
      const l=1-20*s-10*u[j],r=1-20*s-10*u[j+1];
      const term=k0*k0*h**5*(l*l+l*r+r*r)/3;
      local.push(term);
      eta2+=term;
      // The exact solution is only used to audit the error after solving.
      // Six-point Gauss integration on each element.
      for(const [z,w] of [[.2386191860831969,.4679139345726910],
        [.6612093864662645,.3607615730481386],[.9324695142031521,.1713244923791704]]){
        for(const t of [(1-z)*h/2,(1+z)*h/2]){
          err2+=w*h/2*(exact(x[j]+t)-u[j]-t*s)**2;
        }
      }
    }
    const eta=Math.sqrt(eta2),marked=local.map(v=>eta>eps&&n*v>eps*eps);
    return {x,u,n,eta,error:Math.sqrt(err2),marked};
  }
  let states=[],step=0;
  function restart(){
    const eps=Number(tol.value);
    let x=Array.from({length:11},(_,i)=>i/10);
    states=[];
    for(;;){
      const state=solve(x,eps);
      states.push(state);
      if(state.eta<=eps)break;
      x=x.flatMap((a,i)=>state.marked[i]?[a,(a+x[i+1])/2]:[a]);
    }
    slider.max=String(states.length);
    show(0);
  }
  function show(i){
    step=i;
    const {x,u,n,eta,error,marked}=states[i];
    slider.value=String(i+1);
    back.disabled=i===0;
    next.disabled=i===states.length-1;
    const count=marked.filter(Boolean).length;
    get('stage').textContent='第 '+(i+1)+' / '+states.length+' 轮';
    slider.setAttribute('aria-valuetext',get('stage').textContent+'，'+n+' 段');
    get('solution').setAttribute('points',x.map((a,j)=>point(a,u[j])).join(' '));
    get('nodes').setAttribute('d',x.map(a=>'M'+xCoord(a)+' 218v14').join(''));
    get('marks').setAttribute('d',marked.map((v,j)=>v?'M'+xCoord(x[j])+' 225H'+xCoord(x[j+1]):'').join(''));
    get('n').textContent=n+' 段';
    get('bound').textContent=fmt(eta);
    get('error').textContent=fmt(error);
    get('status').textContent=next.disabled?'上界已达到要求，停止加密。':
      (error<=Number(tol.value)?'真误差已达标，上界仍超出容差。':'上界仍超出容差。')+
      '将橙色标出的 '+count+' 段各分成两半，下轮共 '+(n+count)+' 段。';
  }
  slider.addEventListener('input',()=>show(Number(slider.value)-1));
  next.addEventListener('click',()=>show(step+1));
  back.addEventListener('click',()=>show(step-1));
  tol.addEventListener('change',restart);
  get('reset').addEventListener('click',()=>{tol.value='0.0001';restart()});
  function reveal(){if(location.hash==='#fem-experiment')lab.open=true}
  window.addEventListener('hashchange',reveal);
  restart();
  get('fem-ui').hidden=false;
  reveal();
})();
