// A = diag(1,t), b = (1,0). Use the exact powers of ten directly.
// Subtracting two rounded first components would add cancellation error.
(() => {
  const lab=document.getElementById('condition-experiment');
  if(!lab)return;
  const field=key=>lab.querySelector('[data-'+key+']');
  const scale=field('scale'),noise=field('noise');
  const [first,second]=lab.querySelectorAll('[data-point]');
  const decimal=p=>p<0?'0.'+'0'.repeat(-p-1)+'1':'1'+'0'.repeat(p);
  function show(){
    const k=Number(scale.value),d=Number(noise.value);
    field('first-error').textContent=decimal(-d);
    field('second-error').textContent=decimal(k-d);
    field('condition').textContent=decimal(k);
    field('explanation').textContent=k===0
      ?'两行的系数相同。沿任一方向扰动，解的相对误差都等于相对残差。'
      :'第二行求解时要除以 t。乙的误差是甲的 '+decimal(k)+' 倍，恰好达到条件数给出的上界。'
       +(k===d?'此时乙算出的第二个分量为 1，真值为 0。':'');
    first.setAttribute('cx',String(219-17.5*d));
    second.setAttribute('cx',String(219+17.5*(k-d)));
  }
  scale.addEventListener('change',show);
  noise.addEventListener('change',show);
  field('reset-condition').addEventListener('click',()=>{
    scale.value=noise.value='6';
    show();
  });
  const reveal=()=>{if(location.hash==='#'+lab.id)lab.open=true};
  window.addEventListener('hashchange',reveal);
  reveal();
  show();
  field('condition-ui').hidden=false;
})();
