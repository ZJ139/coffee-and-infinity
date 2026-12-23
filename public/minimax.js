(()=>{
  const lab=document.getElementById('minimax-experiment');
  if(!lab)return;
  const get=key=>lab.querySelector('[data-'+key+']');
  const slope=get('slope'),intercept=get('intercept');
  const dots=lab.querySelectorAll('circle');
  // Work in integer twelfths throughout, including comparisons for equality.
  const number=k=>(k/12).toFixed(4).replace('-','−');
  function show(){
    const a=2*Number(slope.value),b=Number(intercept.value);
    const errors=[12+a-b,-b,24-2*a-b];
    const high=Math.max(...errors),low=Math.min(...errors);
    const norm=Math.max(high,-low);
    const points=errors.map((e,i)=>{
      const y=160-34.5*e/12;
      dots[i].setAttribute('cy',String(y));
      return dots[i].getAttribute('cx')+','+y;
    });
    get('curve').setAttribute('points',points.join(' '));
    get('a').textContent=number(a);
    get('b').textContent=number(b);
    slope.setAttribute('aria-valuetext',number(a));
    intercept.setAttribute('aria-valuetext',number(b));
    get('errors').textContent=errors.map(number).join('　');
    get('maximum').textContent=number(norm);
    get('hint').textContent=norm===8
      ? '三处误差等大，正负交替。斜率为三分之一，截距为三分之二。任何直线的最大误差都不会更小。'
      : high+low===0
      ? '上下已经配平。固定当前斜率，平移无法再改善。试着让两个端点的误差相等，再配平一次。'
      : high+low>0
      ? '正误差更大。增大截距，整条误差折线向下移动。'
      : '负误差的绝对值更大。减小截距，观察折点与两端的变化。';
  }
  slope.addEventListener('input',show);
  intercept.addEventListener('input',show);
  get('equalize').addEventListener('click',()=>{slope.value='2';show()});
  get('center').addEventListener('click',()=>{
    const a=2*Number(slope.value);
    // For physical slopes in [-1,1] the unshifted residual has minimum zero at the kink.
    intercept.value=String(Math.max(12+a,24-2*a)/2);
    show();
  });
  get('reset').addEventListener('click',()=>{slope.value='2';intercept.value='16';show()});
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  reveal();
  show();
  get('minimax-ui').hidden=false;
})();
