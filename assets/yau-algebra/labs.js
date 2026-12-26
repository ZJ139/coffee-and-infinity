let labChoice=0;
function gaussian(n){
 let k=n===5?3:n===13?4:6,d=113/k,r=d*Math.sqrt(n),marks='',dots='',pts=[],w=0;
 for(let i=-k;i<=k;i++)for(let j=-k;j<=k;j++){
  let x=140+i*d,y=130-j*d,yes=i*i+j*j===n;
  if(yes){pts.push([i,j]);w++}
  let item=`<circle cx="${x}" cy="${y}" r="${yes?4.5:1.85}" fill="${yes?'#D97757':'#10136B'}"${yes?' stroke="white" stroke-width="1.2"':''}/>`;
  if(yes)marks+=item;else dots+=item
 }
 let p=pts.filter(a=>a[0]>0&&a[1]>0).at(-1),x=p[0]*d,y=-p[1]*d;
 let svg=`<svg viewBox="0 0 280 260" role="img" aria-label="高斯整数格上有 ${w} 个点的范数等于 ${n}"><g fill="none" stroke="#10136B" stroke-width="1"><path d="M9 130H271l-6 -3m6 3l-6 3M140 254V5l-3 6m3 -6l3 6"/></g>${dots}<g fill="none" stroke="#D97757" stroke-width="1.65"><circle cx="140" cy="130" r="${r}"/><path d="M140 130l${x} ${y}"/></g>${marks}<g fill="#10136B" font-family="Georgia,serif" font-style="italic" font-size="14"><text x="257" y="148">Re</text><text x="149" y="16">Im</text></g></svg>`;
 $('#gauss').innerHTML=svg+`<figcaption>${tex('x^2+y^2='+n)}　${w} 个格点<br>切换范数　${[5,13,25].map(x=>actBtn('gauss',x,x,x===n?'on':'')).join('')}</figcaption>`
}
function table(head,rows){let tr=(xs,t)=>'<tr>'+xs.map(x=>'<'+t+'>'+x+'</'+t+'>').join('')+'</tr>';return '<div class="tablewrap"><table><thead>'+tr(head,'th')+'</thead><tbody>'+rows.map(r=>tr(r,'td')).join('')+'</tbody></table></div>'}
const field=(id,value,lo,hi,name)=>`<label>${name} <input type="number" id="${id}" value="${value}" min="${lo}" max="${hi}" step="1" inputmode="numeric"></label>`;
const nums=(n,start=0)=>Array.from({length:n},(_,i)=>i+start),int=id=>{let e=$('#'+id),v=e.valueAsNumber;return Number.isInteger(v)&&v>=Number(e.min)&&v<=Number(e.max)?v:null};
const primes=[3,5,7,11,13,17,19,23,29,31,37,41,43,47],pselect=`<label>奇素数 <select id="prime">${primes.map(p=>`<option ${p===7?'selected':''}>${p}</option>`).join('')}</select></label>`,labTabs=arr=>`<div class="labrow">${arr.map((a,i)=>`<button data-act="lab" class="outline" data-key="${i}">${a}</button>`).join('')}</div>`;
const labs={
 2:{title:'筛选 Sylow 子群个数',ui:'<div class="labrow">'+field('ord',56,2,2000,'群阶')+'<span>可输入 2 至 2000 的整数</span></div>',run(){
 let n=int('ord');if(!n)return '请输入范围内的整数。';let r=[],n0=n;
 for(let p=2;p<=n0;p++)if(n0%p===0){let q=1;while(n0%p===0){q*=p;n0/=p}let m=n/q,ns=nums(m,1).filter(x=>m%x===0&&x%p===1);
 r.push([p,q,m,ns.join('，'),ns.length===1?'必正规':'需再论证'])}
 return table([tex('p'),tex('p^a'),tex('m'),tex('n_p')+' 候选','结论'],r)+'<p>只保留整除 '+tex('m')+' 且模 '+tex('p')+' 余一的数。列表给出必要条件，部分候选还会被别的约束排除。</p>'
 }},
 9:{title:'从核的增量反推块长',ui:labTabs(['5 + 2 + 1','4 + 3 + 1','3 + 3 + 2','2 + 2 + 2 + 2']),run(){
 let a=[[5,2,1],[4,3,1],[3,3,2],[2,2,2,2]][labChoice],d=k=>a.reduce((t,x)=>t+Math.min(k,x),0),rows=nums(a[0],1).map(k=>[k,d(k),d(k)-d(k-1),2*d(k)-d(k-1)-d(k+1)]);
 let svg='<svg viewBox="0 0 300 '+(a.length*29+4)+'" width="340" role="img" aria-label="每行是一个 Jordan 块">'+a.map((n,i)=>nums(n).map(j=>`<rect x="${j*42+38}" y="${i*29+2}" width="37" height="23" fill="${j===0?'#D97757':'#10136B'}" rx="1"/>`).join('')).join('')+'</svg>';
 return svg+'<div class="minor">每行是一条链。橙格标出最先被幂零算子消去的向量。</div>'+table([tex('k'),tex('d_k=\\dim\\ker N^k'),'至少为 '+tex('k'),'恰为 '+tex('k')],rows)+'<p>用相邻两列差分即可还原块长。比较前两种分拆，它们的第一、二次核维数相同，直到第三次才分开。</p>'
 }},
 14:{title:'追踪 Frobenius 轨道',ui:labTabs(['模 7','模 15','模 17','模 31']),run(){
 let n=[7,15,17,31][labChoice],a=[1],v=2%n;
 while(v!==1){a.push(v);v=2*v%n}
 let g=(a,b)=>b?g(b,a%b):a,r=nums(n,1).filter(x=>g(x,n)===1);
 let out=[];while(r.length){let x=r[0],orb=a.map(y=>x*y%n);r=r.filter(x=>!orb.includes(x));out.push(orb)}
 return '<p>在二元域上，本原 '+n+' 次单位根的指数每次乘二再取余。每行是一个轨道，结尾回到起点。</p>'+table(['轨道','指数','长度'],out.map((o,i)=>[i+1,o.join(' → ')+' → '+o[0],o.length]))+'<p>'+tex('\\Phi_{'+n+'}(X)')+' 分为 '+out.length+' 个不可约因子，每个次数为 '+a.length+'。</p>'
 }},
 34:{title:'枚举平方剩余',ui:'<div class="labrow">'+pselect+field('leg',3,-99,99,'整数')+'</div>',run(){
 let p=+$('#prime').value,a=int('leg');if(a===null)return '请取 −99 至 99 的整数。';
 let h=(a%p+p)%p,roots=nums(p).filter(x=>x*x%p===h),pairs=nums((p-1)/2,1).map(x=>[x,x*x%p]);
 return '<p>模 '+p+' 的非零平方剩余为 '+pairs.map(x=>x[1]).sort((x,y)=>x-y).join('，')+'。</p><p>'+tex('\\left(\\frac{'+a+'}{'+p+'}\\right)='+(h===0?0:roots.length?1:-1))+'。'+(roots.length?'平方根的代表元为 '+roots.join(' 和 ')+'。':'没有平方根。')+'</p><div class="minor">只需计算前一半的平方，另一半由取负得到。试着换成第 45 讲中出现的 −5。</div>'
 }},
 36:{title:'辗转相除与渐近分数',ui:'<div class="labrow">'+field('nom',355,1,9999,'分子')+field('den',113,1,9999,'分母')+'</div>',run(){
 let x=int('nom'),y=int('den');if(!x||!y)return '分子与分母均取 1 到 9999 的正整数。';let a=x,b=y,u=0,v=1,r=1,s=0,rows=[],seq=[];
 while(b){let t=Math.floor(a/b);seq.push(t);[u,v]=[v,t*v+u];[r,s]=[s,t*s+r];rows.push([a+' = '+b+' × '+t+' + '+a%b,t,v+' / '+s,Math.abs(x*s-y*v)+' / '+(y*s)]);[a,b]=[b,a%b]}
 return '<p>'+tex('\\frac{'+x+'}{'+y+'}=['+seq[0]+(seq.length>1?';'+seq.slice(1).join(','):'')+']')+'</p>'+table(['带余除法','部分商','渐近分数','绝对误差'],rows)
 }},
 45:{title:'二次域里的素数分解',ui:'<div class="labrow">'+pselect+'</div>'+labTabs(['−5','−1','2','5','13']),run(){
 let d=[-5,-1,2,5,13][labChoice],p=+$('#prime').value,roots=nums(p).filter(x=>(x*x-d)%p===0),q=roots.length;
 return '<p>取 '+tex('K=\\mathbb Q(\\sqrt{'+d+'})')+'。这里 '+tex('p')+' 为奇数，指数至多为二，可以直接约化 '+tex('X^2-('+d+')')+'。</p><p>'+(q?'根为 '+roots.join('，')+'。':'没有根。')+'因此 '+p+' 在此域中'+['惰性','分歧','完全分裂'][q]+'。</p>'+table([tex('e'),tex('f'),tex('g'),tex('efg'),'每个素理想的范数'],[[q===1?2:1,q?1:2,q===2?2:1,2,q?p:p*p]])
 }},
 51:{title:'平方根逐位提升',ui:'<div class="labrow">'+pselect+field('sq',2,1,99,'被开方数')+'</div>',run(){
 let p=+$('#prime').value,n=int('sq');if(!n)return '被开方数取 1 到 99 的整数。';
 let root=nums(p).find(x=>(x*x-n)%p===0);
 if(root===undefined)return '<p>模 '+p+' 就没有根，因此在相应的整数环中也没有根。</p>';
 if(!root)return '<p>只有重根零。导数在该点消失，应先分析被开方数的赋值。</p>';
 let a=root,m=p,rows=[[1,p,'—',a,(a*a-n)/p]];
 for(let k=2;k<=4;k++){let t=nums(p).find(u=>((a*a-n)/m+2*a*u)%p===0);a+=t*m;m*=p;rows.push([k,m,t,a,(a*a-n)/m])}
 return '<p>从较小的非负根 '+root+' 出发。最后一列必须始终是整数。</p>'+table([tex('k'),tex('p^k'),'新增位',tex('a_k'),tex('(a_k^2-'+n+')/p^k')],rows)+'<p>模 '+m+' 的另一个根为 '+(m-a)+'。</p>'
 }}
};
function updateLab(){let m=docset[route];$('#labout').innerHTML=labs[m.n].run();$$('#lab [data-act=lab]').forEach(b=>{b.classList.toggle('selected',+b.dataset.key===labChoice);b.setAttribute('aria-pressed',+b.dataset.key===labChoice)});scheduleFit()}
labs[1]={title:'正方形的对称与核',ui:labTabs(['恒等','旋转 90°','旋转 180°','旋转 270°','沿对角线反射','反射后转 90°','反射后转 180°','反射后转 270°']),run(){
 let b=labChoice,r=b%4,s=b>=4,pts=[[50,50],[206,50],[206,206],[50,206]],v=nums(4).map(i=>((s?-i:i)-r+8)%4),swap=!!(r%2);
 let line=(i,j,col)=>`<line x1="${pts[v[i]][0]}" y1="${pts[v[i]][1]}" x2="${pts[v[j]][0]}" y2="${pts[v[j]][1]}" stroke="${col}" stroke-width="3"/>`;
 let view=`<svg viewBox="0 0 256 256" width="236" role="img" aria-label="方形四个顶点及两条对角线的变化"><rect x="50" y="50" width="156" height="156" fill="none" stroke="#10136B" stroke-width="1.4"/>${line(0,2,'#D97757')}${line(1,3,'#10136B')}${v.map((j,i)=>`<circle cx="${pts[j][0]}" cy="${pts[j][1]}" r="4" fill="#10136B"/><text x="${pts[j][0]+(pts[j][0]<100?-14:14)}" y="${pts[j][1]+(pts[j][1]<100?-11:22)}" font-family="Georgia,serif" font-size="19" text-anchor="middle" fill="#10136B">${'ABCD'[i]}</text>`).join('')}</svg>`;
 let symbol=['1','r','r^2','r^3','s','rs','r^2s','r^3s'][b];
 return view+'<p>初始时从左上角起，按顺时针依次放置 '+tex('A,B,C,D')+'。橙色线段连接 '+tex('A,C')+'，反射轴取最初的橙色直线。当前变换 '+tex(symbol)+(swap?' 交换两条对角线，因而不在核中。':' 保持每条对角线，因而属于核。')+'</p><div class="minor">试比较恒等变换和旋转 180°。顶点的位置发生了变化，两条直线却分别回到原位。</div>'
}};

