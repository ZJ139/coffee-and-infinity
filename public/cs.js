(()=>{
  const root=document.querySelector('.cs');
  if(!root)return;
  const get=id=>document.getElementById('cs-'+id);
  const key='coffee-infinity:cs:v1:';
  const warning=root.querySelector('.cs-warning');
  function warn(){
    warning.hidden=false;
    warning.textContent='浏览器未能保存学习记录。离开前请下载代码。';
  }
  function read(name){
    try{return localStorage.getItem(key+name)}catch{warn();return null}
  }
  function save(name,value){
    try{localStorage.setItem(key+name,value);return true}catch{warn();return false}
  }
  const side=get('side');
  if(side){
    side.disabled=false;
    const grid=root.querySelector('.cs-grid');
    function draw(){
      const n=Number(side.value),w=n+1;
      grid.style.setProperty('--side',w);
      grid.replaceChildren(...Array.from({length:w*w},(_,i)=>{
        const square=document.createElement('i');
        if(i%w===n||i>=n*w)square.className='added';
        return square;
      }));
      get('length').textContent=n;
      get('difference').textContent=w+'² − '+n+'² = '+(2*n+1);
      side.style.setProperty('--fill',((n-1)/9*100)+'%');
    }
    side.oninput=draw;
    draw();
  }
  const start=root.querySelector('[data-cs-start]');
  if(start){
    const links=[...root.querySelectorAll('[data-cs-lesson]')];
    const done=id=>read('done:'+id)==='yes';
    const original=start.textContent;
    function update(){
      const last=read('last'),remaining=links.filter(a=>!done(a.dataset.csLesson));
      const next=remaining.find(a=>a.dataset.csLesson===last)??remaining[0]??links[0];
      start.href=next.href;
      const count=links.length-remaining.length;
      start.textContent=!remaining.length?'从头复习':count||next.dataset.csLesson===last?'继续学习':original;
      const progress=root.querySelector('[data-cs-progress]');
      progress.textContent='已学完 '+count+' / '+links.length+' 讲';
      progress.hidden=!count;
      for(const status of root.querySelectorAll('[data-cs-status]'))status.hidden=!done(status.dataset.csStatus);
    }
    update();
    addEventListener('pageshow',update);
    addEventListener('storage',update);
  }
  const editor=get('editor');
  if(!editor)return;
  const workerUrl=new URL('cs-worker.js',document.currentScript.src);
  const id=root.querySelector('[data-cs-key]').dataset.csKey;
  const stdin=get('input'),example=get('example'),run=get('run'),stop=get('stop');
  const demoEditor=get('demo'),editDemo=get('edit-example');
  const complete=get('complete'),output=get('output'),feedback=get('feedback');
  const expected=get('expected')?.querySelector('pre').textContent;
  const starter=editor.defaultValue;
  editor.value=read('draft:'+id)??starter;
  if(stdin)stdin.value=read('input:'+id)??'';
  if(complete){
    save('last',id);
    function mark(value){
      complete.setAttribute('aria-pressed',String(value));
      complete.textContent=value?'已学完 · 撤销':'标记学完';
    }
    mark(read('done:'+id)==='yes');
    complete.onclick=()=>{
      const value=complete.getAttribute('aria-pressed')!=='true';
      save('done:'+id,value?'yes':'no');
      mark(value);
    };
  }
  for(const b of root.querySelectorAll('button'))b.disabled=false;
  function changed(){
    let saved=save('draft:'+id,editor.value);
    if(stdin)saved=save('input:'+id,stdin.value)&&saved;
    get('save').textContent=saved?'已保存至本机':'未保存';
    feedback.textContent='输出';
    output.textContent='代码或输入已修改，运行后查看结果。';
  }
  editor.oninput=changed;
  if(stdin)stdin.oninput=changed;
  function insert(text){
    editor.setRangeText(text,editor.selectionStart,editor.selectionEnd,'end');
    editor.focus();
    changed();
  }
  get('indent').onclick=()=>insert('    ');
  get('reset').onclick=()=>{
    if(!confirm('恢复初始代码？当前编辑的内容会被替换。'))return;
    editor.value=starter;
    if(stdin)stdin.value='';
    changed();
  };
  get('download').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([editor.value],{type:'text/plain;charset=utf-8'}));
    link.download=(id.split('/').pop()||'main')+'.py';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  };
  editor.onkeydown=event=>{
    if(event.isComposing||event.key!=='Enter')return;
    if(event.ctrlKey||event.metaKey){event.preventDefault();run.click();return}
    const line=editor.value.slice(0,editor.selectionStart).split('\n').pop();
    const pad=line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':'');
    if(pad){event.preventDefault();insert('\n'+pad)}
  };
  if(editDemo){
    editDemo.onclick=()=>{
      const block=root.querySelector('.cs-text .cs-code');
      block.hidden=!block.hidden;
      demoEditor.hidden=!block.hidden;
      editDemo.textContent=block.hidden?'还原示例':'修改示例';
      get('example-result').hidden=true;
      if(block.hidden)demoEditor.focus();
      else demoEditor.value=demoEditor.defaultValue;
    };
    demoEditor.oninput=()=>get('example-result').hidden=true;
  }
  let cancel;
  function execute(demo){
    if(cancel)return;
    const code=demo?demoEditor.value:editor.value;
    const target=demo?get('example-result'):output;
    target.hidden=false;
    target.textContent='正在加载 Python…';
    if(!demo)feedback.textContent='输出';
    const source=demo?example:run;
    let worker,timer,running=false;
    run.disabled=true;
    if(example)example.disabled=editDemo.disabled=true;
    for(const field of [editor,stdin,demoEditor])if(field)field.readOnly=true;
    get('reset').disabled=get('indent').disabled=true;
    source.after(stop);
    stop.hidden=false;
    function end(text){
      clearTimeout(timer);
      worker?.terminate();
      target.textContent=text;
      stop.hidden=true;
      for(const field of [editor,stdin,demoEditor])if(field)field.readOnly=false;
      for(const b of [run,example,editDemo,get('reset'),get('indent')])if(b)b.disabled=false;
      cancel=null;
    }
    function failed(){
      end(running?'运行环境中断。请减小数据规模后再试。':'Python 加载失败。请检查网络，或下载代码在本机运行。');
    }
    cancel=()=>end('已停止。');
    stop.onclick=cancel;
    try{
      worker=new Worker(workerUrl);
      timer=setTimeout(failed,90000);
      worker.onerror=failed;
      worker.onmessage=({data})=>{
        if(data.type==='running'){
          running=true;
          target.textContent='正在运行…';
          clearTimeout(timer);
          timer=setTimeout(()=>end('已运行 6 秒，自动停止。请检查循环条件。'),6000);
        }else if(data.type==='result'){
          const stdout=data.output.trimEnd();
          if(!demo){
            if(data.error)feedback.textContent='运行出错';
            else if(expected!==undefined){
              const pass=stdout===expected;
              feedback.textContent=pass?'样例通过':'输出与样例不同';
              get('expected').open=!pass;
            }
          }
          const tips={
            IndentationError:'检查冒号下方的缩进层级。每层可以用四个空格。',
            SyntaxError:'检查括号、引号是否成对，分支和循环的行末是否缺少英文冒号。',
            NameError:'检查变量的拼写，以及使用之前是否已经赋值。',
            IndexError:'检查列表的长度。第一个元素的下标是 0。',
            ZeroDivisionError:'检查分母，除数不能为零。',
            TypeError:'检查参与运算的数据类型和函数的参数个数。',
            EOFError:'可在 Python 实验室的“标准输入”中预填所需数据。'
          };
          const kind=data.error.match(/^([A-Za-z]+Error):/m)?.[1];
          end([stdout,data.error,tips[kind]].filter(Boolean).join('\n')||'没有输出。可用 print() 显示结果。');
        }else failed();
      };
      worker.postMessage({code,input:stdin?.value??''});
    }catch{failed()}
  }
  run.onclick=()=>execute(false);
  if(example)example.onclick=()=>execute(true);
  addEventListener('pagehide',()=>cancel?.());
})();
