(()=>{
  const lab=document.getElementById('stiff-experiment');
  if(!lab)return;
  const get=k=>lab.querySelector('[data-'+k+']');
  const slider=get('step'),scale=get('scale'),noise=get('noise');
  const fitted=(-27776.357-.972**12)/55**12;
  const scientific=x=>x===0?'0':x.toExponential(3).replaceAll('-','−');
  const x=j=>42+23.5*j,y=v=>51-3.4*Math.log10(Math.abs(v));
  function render(){
    const n=Number(slider.value),q=Number(scale.value);
    const delta={fit:fitted,none:0,tiny:1e-12}[noise.value];
    get('delta').textContent=scientific(delta);
    get('index').textContent=get('now').textContent=n;
    get('x').textContent=(q*n/14000).toFixed(7);
    slider.setAttribute('aria-valuetext','第 '+n+' 步');
    get('cursor').setAttribute('d','M'+x(n)+' 17V187');
    get('zero').textContent=delta?'':'快分量恒为零';
    const factors=[v=>1-v,v=>1/(1+v),v=>Math.exp(-v)];
    for(const [i,factor] of factors.entries()){
      let slow=1,fast=delta;
      const points=[];
      for(let j=0;j<=12;j++){
        if(j){slow*=factor(q/2000);fast*=factor(q)}
        if(delta&&i<2)points.push(x(j)+','+y(fast));
        if(j!==n)continue;
        get('fast="'+i+'"').textContent=scientific(fast);
        get('total="'+i+'"').textContent=(slow+fast).toFixed(6).replace('-','−');
        if(i<2){
          const dot=get('dot="'+i+'"');
          dot.setAttribute('opacity',delta?'1':'0');
          dot.setAttribute('cx',x(n));
          dot.setAttribute('cy',delta?y(fast):0);
        }
      }
      if(i<2)get('trace="'+i+'"').setAttribute('points',points.join(' '));
    }
    get('verdict').textContent=!delta?'精确起步且无后续扰动时，只留下慢分量。':
      q>2?'显式法每步把快分量乘以 −55，隐式法则把它除以 57。':
      q===2?'显式法的快分量只变号，绝对值不变。':'两种方法都能压低快分量，显式法仍会变号。';
  }
  lab.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{slider.value=b.dataset.jump;render()}));
  slider.addEventListener('input',render);
  for(const menu of [scale,noise])menu.addEventListener('change',render);
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  render();
  get('stiff-ui').hidden=false;
  reveal();
})();
