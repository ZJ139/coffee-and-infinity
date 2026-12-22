(() => {
  const root=document.querySelector('.na-demo');
  if (!root) return;
  const back=root.querySelector('[data-back]');
  const next=root.querySelector('[data-next]');
  // Store the Newton iterates exactly. Display a truncated decimal, but
  // certify the rational iterate independently of the displayed digits.
  const states=[];
  let p=2n, q=1n;
  for (let n=0;n<=5;n++) {
    const residual=p*p-2n*q*q;
    // x + sqrt(2) > 2, hence |x - sqrt(2)| < residual / (2 q^2).
    let digits=0;
    while (residual*10n**BigInt(digits+1)<=2n*q*q) digits++;
    const tail=String((p%q)*10n**12n/q).padStart(12,'0');
    states.push({digits,value:n===0?'2':n===1?'1.5':(p/q)+'.'+tail+'…'});
    [p,q]=[p*p+2n*q*q,2n*p*q];
  }
  let n=0;
  function render(){
    const {digits,value}=states[n];
    root.querySelector('[data-step]').textContent='第 '+n+' 步';
    root.querySelector('[data-a]').textContent=n%2===0?'2':'1';
    root.querySelector('[data-b]').textContent=value;
    const result=root.querySelector('[data-error]');
    result.textContent='乙的未截断值与真值之差的绝对值小于 ';
    if (digits) {
      const exponent=document.createElement('sup');
      exponent.textContent='−'+digits;
      result.append('10',exponent,'。');
    } else result.append('1。');
    back.disabled=n===0;
    next.disabled=n===states.length-1;
  }
  back.addEventListener('click',()=>{if(n>0){n--;render();}});
  next.addEventListener('click',()=>{if(n<states.length-1){n++;render();}});
  render();
  root.querySelector('.na-controls').hidden=false;
})();
