// No source is read from the URL, posted to a server or stored between visits.
const el = id => document.getElementById('tex-' + id);
const source = el('source'), run = el('compile'), stop = el('stop');
const log = el('log'), status = el('status'), savePDF = el('download');
const output = el('output'), pages = el('pages');
let worker, timer, serial = 0, pdfTask, renderTask, pdf, pageNumber, lastSource;
const note = message => status.textContent = message;

function stopWorker() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  stop.hidden = true;
  run.hidden = false;
}

function resetPreview() {
  renderTask?.cancel();
  pdfTask?.destroy().catch(() => {});
  renderTask = pdfTask = pdf = null;
  pages.hidden = output.hidden = savePDF.hidden = true;
  output.width = output.height = 1;
  if (savePDF.hasAttribute('href')) URL.revokeObjectURL(savePDF.href);
  savePDF.removeAttribute('href');
}

function previewFailed() {
  pages.hidden = output.hidden = true;
  note('PDF 已生成。当前浏览器无法显示预览，请下载后查看。');
}

async function display(n, job) {
  if (!pdf || n < 1 || n > pdf.numPages) return;
  pageNumber = n;
  el('prev').disabled = n === 1;
  el('next').disabled = n === pdf.numPages;
  el('number').textContent = n + ' / ' + pdf.numPages;
  try {
    const page = await pdf.getPage(n);
    if (job !== serial || pageNumber !== n) return;
    renderTask?.cancel();
    // A single bounded canvas avoids retaining an entire book on a phone.
    const base = page.getViewport({scale:1});
    const scale = Math.min(1600/base.width, 2300/base.height,
      Math.max(960, output.parentElement.clientWidth * devicePixelRatio) / base.width);
    const viewport = page.getViewport({scale});
    output.width = Math.ceil(viewport.width);
    output.height = Math.ceil(viewport.height);
    renderTask = page.render({canvas:output, viewport});
    await renderTask.promise;
    if (job !== serial || pageNumber !== n) return;
    output.hidden = false;
    output.setAttribute('aria-label','PDF 第 ' + n + ' 页，共 ' + pdf.numPages + ' 页');
    pages.hidden = pdf.numPages < 2;
    page.cleanup();
    note(source.value === lastSource ? '编译成功，共 ' + pdf.numPages + ' 页。' : '源码已修改，预览仍为上次编译结果。');
  } catch (error) {
    if (job === serial && error.name !== 'RenderingCancelledException') previewFailed();
  }
}

async function preview(bytes, job) {
  savePDF.href = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
  savePDF.hidden = false;
  note('PDF 已生成，正在打开预览…');
  try {
    const viewer = await import('./pdfjs/pdf.min.mjs');
    if (job !== serial) return;
    viewer.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    // Draw embedded Computer Modern outlines even when downloadable fonts are blocked.
    pdfTask = viewer.getDocument({data:bytes,isEvalSupported:false,useWasm:false,disableFontFace:true});
    const doc = await pdfTask.promise;
    if (job !== serial) return;
    pdf = doc;
    await display(1,job);
  } catch {
    if (job === serial) previewFailed();
  }
}

function compile() {
  if (worker) return;
  if (!source.value.trim()) return note('请输入一份完整的 LaTeX 文档。');
  if (![window.WebAssembly,window.Worker,window.DecompressionStream].every(Boolean)) {
    return note('此浏览器缺少 WebAssembly、Worker 或 gzip 解压支持，请更新浏览器。');
  }
  const job = ++serial;
  resetPreview();
  lastSource = source.value;
  log.open = false;
  log.hidden = true;
  run.hidden = true;
  stop.hidden = false;
  note('正在加载本机编译所需的引擎和宏包…');
  function finish(message) {
    stopWorker();
    note(message);
  }
  try {
    // Start each run in a fresh virtual filesystem. Abort loops by terminating it.
    worker = new Worker(new URL('./runtime/worker.js',import.meta.url));
    timer = setTimeout(() => finish('加载超时，请检查网络后重试。'),90000);
    worker.onerror = () => finish('引擎加载失败，请检查网络和设备可用内存后重试。');
    let pass = 0;
    worker.onmessage = ({data}) => {
      if (serial !== job || !worker) return;
      if (data.result === 'ok' && !data.cmd) {
        clearTimeout(timer);
        timer = setTimeout(() => finish('编译超过 30 秒，已停止。请检查循环或缩短文稿。'),30000);
        note('正在编译 main.tex…');
        worker.postMessage({cmd:'writefile',url:'main.tex',src:lastSource});
        return;
      }
      if (data.result === 'ok' && data.cmd === 'writefile') {
        pass++;
        worker.postMessage({cmd:'compilelatex'});
        return;
      }
      const text = String(data.log || '').split('Transcript written on main.log.')[0].trim();
      if (data.result === 'ok' && data.cmd === 'compile' && data.pdf) {
        if (pass === 1 && /Rerun to get cross-references right|There were undefined references/.test(text)) {
          pass++;
          worker.postMessage({cmd:'compilelatex'});
          return;
        }
        stopWorker();
        log.querySelector('pre').textContent = text;
        log.hidden = !text;
        void preview(new Uint8Array(data.pdf),job);
        return;
      }
      const line = text.match(/^l\.(\d+)/m)?.[1];
      const first = text.match(/^!\s*(.+)$/m)?.[1];
      log.querySelector('pre').textContent = text;
      log.hidden = !text;
      log.open = Boolean(text);
      finish((line ? '第 ' + line + ' 行' : '') + '编译失败。' + (first || '请检查文稿、宏包和网络连接。'));
    };
  } catch {
    finish('浏览器无法启动编译器，请检查站点权限。');
  }
}

run.addEventListener('click',compile);
stop.addEventListener('click',() => { ++serial; stopWorker(); note('已停止编译。'); });
el('prev').addEventListener('click',() => display(pageNumber-1,serial));
el('next').addEventListener('click',() => display(pageNumber+1,serial));
el('save').addEventListener('click',() => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([source.value],{type:'text/plain;charset=utf-8'}));
  link.download = 'main.tex';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
});
source.addEventListener('input',() => {
  if (!savePDF.hidden && source.value !== lastSource) note('源码已修改，请重新编译。');
});
source.addEventListener('keydown',event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    compile();
  }
});
window.addEventListener('pagehide',() => {
  ++serial;
  stopWorker();
  resetPreview();
  note('点击编译生成 PDF。');
});
