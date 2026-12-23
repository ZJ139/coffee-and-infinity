(()=>{
  const lab=document.getElementById('romberg-experiment');
  if(!lab)return;
  const get=key=>lab.querySelector('[data-'+key+']');
  const put=(key,value)=>{get(key).textContent=value};
  const functions={
    wave:{name:'cos(128πx)',f:x=>Math.cos(128*Math.PI*x),integral:0},
    smooth:{name:'exp(−2x) 除以 (1 + 4x)',f:x=>Math.exp(-2*x)/(1+4*x),integral:.2204582193583175},
    root:{name:'x 的立方根',f:Math.cbrt,integral:.75},
    cubic:{name:'3t³',f:t=>3*t*t*t,integral:.75}
  };
  const select=get('integrand');
  const coarse=get('coarser'),fine=get('finer');
  const start=4,limit=512;
  let n=64;
  // A row contains T_j(m / 2^j) for j=0,...,log2(m/4).
  function calculate(f){
    const ts=[];
    let row=[((f(0)+f(1))/2+f(.25)+f(.5)+f(.75))/4];
    ts.push(row[0]);
    for(let m=8;m<=n;m*=2){
      let added=0;
      for(let i=1;i<m;i+=2)added+=f(i/m);
      const next=[row[0]/2+added/m];
      ts.push(next[0]);
      for(let j=0;j<row.length;j++){
        next.push(next[j]+(next[j]-row[j])/(4**(j+1)-1));
      }
      row=next;
    }
    return {ts,row};
  }
  function show(){
    const mode=select.value;
    const {name,f,integral}=functions[mode];
    const {ts,row}=calculate(f);
    const format=x=>Math.abs(x)<.5e-9?'0.000000000':x.toFixed(9);
    const error=x=>x===integral?'0':Math.abs(x-integral).toExponential(4);
    coarse.disabled=n===start;
    fine.disabled=n===limit;
    put('count',n+' 段 · '+(n+1)+' 个节点');
    put('function',name+'　参照值 '+format(integral));
    put('sampling',n===start?'初始 5 点，尚未外推。':'本层新增 '+(n/2)+' 个中点，外推 '+(row.length-1)+' 次。');
    for(const [id,x] of [['trap',row[0]],['result',row.at(-1)]]){
      put(id,format(x));
      put(id+'-error',error(x));
    }
    let ratio='至少需要三层网格';
    if(ts.length>=3){
      const a=ts.at(-3)-ts.at(-2),b=ts.at(-2)-ts.at(-1);
      ratio=Math.abs(b)<1e-13?'分母为零或太小':(a/b).toFixed(6);
    }
    put('ratio','梯形增量比　'+ratio);
    const reasons={
      wave:n<=64?'全部节点都在波峰。即使相邻两次结果相同，误差仍是 1。试把段数加到 128。':
        '从 128 段起，梯形值已接近零。外推继续混入粗网格的波峰读数，反而增大误差。',
      smooth:'斜率的端点差非零。随着网格加密，增量比趋于 4。比较 64 段时两种方法的误差。',
      root:'原点斜率无界。增量比趋于 2 的三分之四次方，约为 2.519842。试试换元后的结果。',
      cubic:'令 x = t³，连同微分得到 3t³。只要有两层网格，第一次外推就对三次多项式精确。'
    };
    put('reason',reasons[mode]);
    get('diagonal').replaceChildren(...row.map((x,j)=>{
      const li=document.createElement('li');
      li.textContent='T' + String(j).replace(/[0-7]/g,d=>'₀₁₂₃₄₅₆₇'[Number(d)])+
        '('+(n/2**j)+') = '+format(x);
      return li;
    }));
  }
  coarse.addEventListener('click',()=>{n=Math.max(start,n/2);show()});
  fine.addEventListener('click',()=>{n=Math.min(limit,n*2);show()});
  select.addEventListener('change',show);
  get('reset').addEventListener('click',()=>{n=64;select.value='wave';show()});
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  reveal();
  show();
  get('romberg-ui').hidden=false;
})();
