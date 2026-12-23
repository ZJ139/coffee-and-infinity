// Table 1.4, using the logarithmic derivative in §1.7.4.
// Check the termination criteria before division, including an exact root.
(() => {
  const lab=document.getElementById('newton-experiment');
  if(!lab)return;
  const get=key=>lab.querySelector('[data-'+key+']');
  const input=get('start'), prev=get('prev-step'), next=get('next-step'), finish=get('finish');
  const chart=get('trajectory');
  function orbit(i){
    const xs=[];
    let x=(4457840+5*i)/1e7;
    for(let k=0;k<=40;k++){
      xs.push(x);
      const r=[-1,0,1,3].find(t=>Math.abs(x-t)<=.01);
      if(r!==undefined)return {xs,limit:'趋于 '+r};
      if(Math.abs(x)>=5)return {xs,limit:x>0?'趋于正无穷':'趋于负无穷'};
      const h=1-x+1/(x+1)+1/x+1/(x-1)+1/(x-3);
      if(!h||!Number.isFinite(h))break;
      x-=1/h;
    }
    return {xs,limit:'尚未判定'};
  }
  const runs=Array.from({length:13},(_,i)=>orbit(i));
  let k=0,last=0;
  function svg(tag,attrs,content){
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
    if(content!==undefined)node.textContent=content;
    chart.append(node);
  }
  function show(){
    const start=Number(input.value);
    const pair=runs.slice(start,start+2);
    last=Math.max(...pair.map(t=>t.xs.length))-1;
    get('count').textContent='第 '+k+' 步';
    prev.disabled=k===0;
    next.disabled=k===last;
    finish.textContent=k===last?'重置':'看结果';
    const shown=pair.map(t=>t.xs.slice(0,k+1));
    const top=Math.max(1,Math.ceil(Math.max(...shown.flat())));
    const bottom=Math.min(-1,Math.floor(Math.min(...shown.flat())));
    const X=i=>38+307*i/last, Y=x=>12+119*(top-x)/(top-bottom);
    chart.textContent='';
    for(const n of [top,0,bottom]){
      svg('line',{x1:38,x2:345,y1:Y(n),y2:Y(n),stroke:'currentColor','stroke-width':n===0?1:.4});
      if(n!==0||Math.min(Y(0)-Y(top),Y(bottom)-Y(0))>17)
        svg('text',{x:31,y:Y(n)+5,'text-anchor':'end','font-size':14,fill:'currentColor'},n);
    }
    for(let j=0;j<=last;j++){
      svg('line',{x1:X(j),x2:X(j),y1:131,y2:135,stroke:'currentColor'});
      if(j%2===0&&last-j!==1||j===last)
        svg('text',{x:X(j),y:153,'text-anchor':'middle','font-size':14,fill:'currentColor'},j);
    }
    shown.forEach((xs,i)=>{
      const color=i?'#D97757':'#10136B';
      const end=xs.length-1;
      const points=xs.map((x,j)=>[X(j),Y(x)].join(',')).join(' ');
      svg('polyline',{points,fill:'none',stroke:color,'stroke-width':i?1.8:3.2,'stroke-linejoin':'round'});
      xs.forEach((x,j)=>svg('circle',{cx:X(j),cy:Y(x),r:(i?2:3.8)+(j===end?1.6:0),fill:color}));
      const row=get(i?'right':'left');
      row.textContent=(i?'乙':'甲')+'　第 '+end+' 步　'+xs[end].toFixed(7);
      if(end===pair[i].xs.length-1){
        const result=document.createElement('span');
        result.textContent=pair[i].limit;
        row.append('，',result);
      }
    });
  }
  input.addEventListener('change',()=>{k=0;show()});
  prev.addEventListener('click',()=>{if(k>0)k--;show()});
  next.addEventListener('click',()=>{if(k<last)k++;show()});
  finish.addEventListener('click',()=>{k=k===last?0:last;show()});
  show();
  get('orbit-ui').hidden=false;
  function reveal(){
    if(location.hash==='#'+lab.id){
      lab.open=true;
      lab.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',reveal);
  reveal();
})();
