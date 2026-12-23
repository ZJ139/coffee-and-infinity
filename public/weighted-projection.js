(()=>{
  const lab=document.getElementById('projection-experiment');
  if(!lab)return;
  const get=key=>lab.querySelector('[data-'+key+']');
  const input=get('weight');
  const fixed=y=>y.toFixed(4).replace('-','−');
  function render(){
    const t=Number(input.value)/20;
    // The normal equations fix the mean point (t/3,1/3) on the fitted line.
    const slope=4*t/(5*(3-t*t)),intercept=(1-t*slope)/3;
    const left=intercept-slope,right=intercept+slope;
    const loss=8/45-2*slope*slope*(1/3-t*t/9);
    const peak=Math.max(1-left,1-right,intercept+slope*slope/4);
    const label=t.toFixed(2).replace('-','−');
    input.setAttribute('aria-valuetext',label);
    get('weight-value').textContent=label;
    get('fit').setAttribute('y1',String(166-132*left));
    get('fit').setAttribute('y2',String(166-132*right));
    get('pivot').setAttribute('cx',String(170+134*t/3));
    get('formula').textContent='橙色直线的斜率为 '+fixed(slope)+'，截距为 '+fixed(intercept)+'。';
    get('left-value').textContent=fixed(left);
    get('loss').textContent=fixed(loss);
    get('peak').textContent=fixed(peak);
    get('hint').textContent=t===0
      ? '橙线与深蓝点线重合。黑色虚线的最大误差最小，平方误差积分却更大。'
      : (t>0?'右':'左')+'半边的权重增加，橙线向那一端抬高。平方误差积分减小，'+(t>0?'左':'右')+'端的绝对误差增大。';
  }
  input.addEventListener('input',render);
  get('reverse').addEventListener('click',()=>{input.value=String(-Number(input.value));render()});
  get('reset').addEventListener('click',()=>{input.value='0';render()});
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  reveal();
  render();
  get('projection-ui').hidden=false;
})();
