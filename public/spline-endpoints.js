(()=>{
  const lab=document.getElementById('spline-experiment');
  if(!lab)return;
  const get=k=>lab.querySelector('[data-'+k+']');
  const slider=get('end');
  const fixed=x=>x.toFixed(6).replace('-','−');
  const Y=s=>144-2400*s;
  // On [0,1/3], s(t)=v*t+M*t^3/3. Convert the cubic exactly to Bézier form.
  function curve(v,M){
    const b=1/3,delta=v*b/3;
    return 'M48 144C'+(48+268/3)+' '+Y(delta)+' '+(48+536/3)+' '+Y(2*delta)+' 316 '+Y(v*b+M*b**3/3);
  }
  get('reference').setAttribute('d',curve(0,3));
  function render(){
    const r=Number(slider.value)/10;
    const M=(18-r)/4,v=(r-6)/48,quarter=(r-2)/256;
    slider.setAttribute('aria-valuetext',r.toFixed(1));
    get('end-value').textContent=r.toFixed(1);
    get('speed').textContent=fixed(v);
    get('distance').textContent=fixed(quarter);
    get('motion').setAttribute('d',curve(v,M));
    get('quarter').setAttribute('cy',String(Y(quarter)));
    let message;
    if(v<0){
      const t=Math.sqrt(-v/M);
      message='里程先减后增，在 '+fixed(t)+' 时降到最低值 '+fixed(2*v*t/3)+'。';
      if(quarter>=0)message+='只检查圆点就会漏掉这段倒退。';
    }else{
      message=v===0?'两条曲线重合。小车从静止出发，全程里程递增。':'全程里程递增。小车出发时已有正速度。';
    }
    get('observation').textContent=message;
  }
  for(const [name,value] of [['natural',0],['zero',20],['match',60]]){
    get(name).addEventListener('click',()=>{slider.value=String(value);render()});
  }
  slider.addEventListener('input',render);
  function reveal(){if(location.hash==='#'+lab.id)lab.open=true}
  window.addEventListener('hashchange',reveal);
  render();
  get('spline-ui').hidden=false;
  reveal();
})();
