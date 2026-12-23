// Dense arithmetic in §2.6. The identity columns start with known zeros.
// All counts here fit exactly into a JavaScript safe integer.
(() => {
  const lab=document.getElementById('lu-experiment');
  if(!lab)return;
  const field=key=>lab.querySelector('[data-'+key+']');
  const nInput=field('order'),kInput=field('rhs');
  const format=x=>x.toLocaleString('zh-CN');
  function show(){
    const n=Number(nInput.value),k=Number(kInput.value);
    const factor=n*(n-1)*(4*n+1)/6;
    const solve=n*(2*n-1);
    const extra=n*(n-1)*(n+1)/3+n**3;
    const base=factor+k*solve;
    field('reuse').textContent=format(base)+' 次';
    field('repeat').textContent=format(k*(factor+solve))+' 次';
    field('invert').textContent=format(base+extra)+' 次';
    field('saving').textContent='分解一次用 '+format(factor)+' 次，每多一列右端项，前代与回代合计再用 '+format(solve)+' 次。'
      +(k===1?'只有一列时，前两种做法相同。':'复用分解省去 '+(k-1)+' 次分解，共省 '+format((k-1)*factor)+' 次运算。')
      +'先求逆比复用分解多 '+format(extra)+' 次。保持阶数不变，试着改变右端项数，观察这个差值。';
  }
  nInput.addEventListener('change',show);
  kInput.addEventListener('change',show);
  field('reset-cost').addEventListener('click',()=>{
    nInput.value='3';
    kInput.value='2';
    show();
  });
  const reveal=()=>{if(location.hash==='#'+lab.id)lab.open=true};
  window.addEventListener('hashchange',reveal);
  reveal();
  show();
  field('cost-ui').hidden=false;
})();
