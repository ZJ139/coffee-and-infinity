(()=>{
  const lab=document.getElementById('gauss-experiment');
  if(!lab)return;
  const get=key=>lab.querySelector('[data-'+key+']');
  const slider=get('spacing');
  const fixed=x=>x.toFixed(6).replace('-','−');
  function render(){
    const k=Number(slider.value),s=k/240,d=Math.sqrt(s);
    const times=(30-60*d).toFixed(2)+' 秒、'+(30+60*d).toFixed(2)+' 秒';
    slider.setAttribute('aria-valuetext',times);
    get('times').textContent=times;
    get('step').textContent=String(k);
    const l=177-278*d,r=177+278*d,y=166-576*s;
    get('guides').setAttribute('d','M'+l+' 166V'+y+' M'+r+' 166V'+y);
    get('level').setAttribute('d','M38 '+y+'H316');
    for(const [name,x] of [['first',l],['second',r]]){
      get(name).setAttribute('cx',String(x));
      get(name).setAttribute('cy',String(y));
    }
    // Symmetric pairs cancel the odd powers of the centred variable.
    const estimates=[1/4+s,1/8+1.5*s,1/16+1.5*s+s*s,Math.exp(.5)*Math.cosh(d)];
    const integrals=[1/3,1/4,1/5,Math.expm1(1)];
    estimates.forEach((q,i)=>{
      get('estimate="'+i+'"').textContent=fixed(q);
      get('difference="'+i+'"').textContent=fixed(k===20&&i<2?0:integrals[i]-q);
    });
    get('verdict').textContent=k===20
      ? '两线重合。代数精度升到三，四次项仍少算 1/180。'
      : (k===0?'两点合成中点。':k===60?'两端点给出梯形公式。':'')+
        '代数精度为一。二次项'+(k>20?'偏大，试着把两点往里移。':'偏小，试着把两点往外移。');
  }
  slider.addEventListener('input',render);
  for(const [button,k] of [['middle',0],['optimal',20],['reset',60]]){
    get(button).addEventListener('click',()=>{slider.value=String(k);render()});
  }
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  reveal();
  render();
  get('gauss-ui').hidden=false;
})();
