// Column k of the inverse of tridiag(-1, 2, -1), extended by two zero endpoints.
(() => {
  const lab=document.getElementById('green-experiment');
  if(!lab)return;
  const get=name=>lab.querySelector('[data-'+name+']');
  const order=get('green-order'),index=get('green-index'),chart=get('trajectory');
  const navy='#10136B',orange='#D97757';
  function draw(tag,attrs,label){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [name,value] of Object.entries(attrs))el.setAttribute(name,String(value));
    if(label!==undefined)el.textContent=label;
    chart.append(el);
  }
  // All displayed numbers are reduced integer ratios. Keep the sign outside the fraction.
  function fraction(name,a,b){
    const make=tag=>document.createElementNS('http://www.w3.org/1998/Math/MathML',tag);
    const math=make('math');
    math.setAttribute('displaystyle','true');
    math.style.fontFamily='"Latin Modern Math", math';
    if(a<0){
      const sign=make('mo');
      sign.textContent='−';
      math.append(sign);
    }
    const gcd=(x,y)=>y?gcd(y,x%y):x;
    const d=gcd(Math.abs(a),b);
    const top=make('mn');
    top.textContent=String(Math.abs(a)/d);
    if(b===d)math.append(top);
    else{
      const bottom=make('mn'),ratio=make('mfrac');
      bottom.textContent=String(b/d);
      ratio.append(top,bottom);
      math.append(ratio);
    }
    get(name).replaceChildren(math);
  }
  function show(){
    const N=Number(order.value)+1,k=Number(index.value);
    const points=Array.from({length:N+1},(_,i)=>Math.min(i,k)*(N-Math.max(i,k))/N);
    // Hold the ordinate scale fixed while moving the load on a given mesh.
    const top=Math.ceil(N/4),X=i=>32+304*i/N,Y=y=>158-128*y/top;
    chart.replaceChildren();
    for(let j=1;j<=top;j++){
      draw('line',{x1:X(0),x2:X(N),y1:Y(j),y2:Y(j),stroke:'currentColor',opacity:.18});
      draw('text',{x:21,y:Y(j)+5,fill:'currentColor','text-anchor':'end','font-size':17},j);
    }
    draw('path',{d:'M32 20V158H343',stroke:'currentColor',fill:'none'});
    for(const i of [0,k,N]){
      draw('text',{x:X(i),y:183,fill:i===k?navy:'currentColor','font-size':17,
        'text-anchor':i===0?'end':i===N?'start':'middle'},i);
    }
    draw('line',{x1:X(k),x2:X(k),y1:Y(0),y2:Y(points[k]),stroke:orange,'stroke-width':1.5});
    draw('polyline',{points:points.map((y,i)=>X(i)+','+Y(y)).join(' '),
      fill:'none',stroke:navy,'stroke-width':2.4,'stroke-linejoin':'round'});
    points.forEach((y,i)=>draw('circle',{cx:X(i),cy:Y(y),r:i===k?5.8:3.5,fill:i===k?orange:navy}));
    fraction('peak',k*(N-k),N);
    fraction('slope-left',N-k,N);
    fraction('slope-right',-k,N);
    fraction('slope-drop',(N-k)+k,N);
  }
  function updatePositions(){
    const n=Number(order.value),k=Math.min(n,Number(index.value)||3);
    index.replaceChildren(...Array.from({length:n},(_,i)=>new Option(String(i+1),String(i+1))));
    index.value=String(k);
    show();
  }
  order.addEventListener('change',updatePositions);
  index.addEventListener('change',show);
  get('reset-green').addEventListener('click',()=>{
    order.value='5';
    index.value='3';
    updatePositions();
  });
  const reveal=()=>{if(location.hash==='#'+lab.id)lab.open=true};
  window.addEventListener('hashchange',reveal);
  reveal();
  updatePositions();
  get('green-ui').hidden=false;
})();
