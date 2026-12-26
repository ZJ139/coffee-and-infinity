// A course served from the independent branch stays at its original Pages URL.
// The full combined edition can also reproduce its single-course files offline.
export function fromCollection(html, slug) {
  const pattern = /(<script type="application\/json" id="books">)([\s\S]*?)(<\/script>)/;
  const data = html.match(pattern);
  if (!data) throw new Error('缺少课程数据');
  const course = JSON.parse(data[2]).find(row => row.key === slug);
  if (!course) throw new Error('合订版未收录本课程');
  const json = JSON.stringify([course]).replaceAll('<', '\\u003c');
  // The standalone metadata repeats the course title and canonical filename.
  // Change only that contiguous block, leaving the embedded book bytes alone.
  return html.replace(/<\/title>(?:<meta [^>]+>)+/, block => block
    .replaceAll('后续数学课程合订版 · 知识阅读器', () => course.name + ' · 知识阅读器')
    .replaceAll('/knowledge/all.html','/knowledge/'+slug+'.html'))
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + course.name + ' · 知识阅读器</title>')
    .replace(pattern, (_, head, body, tail) => head + json + tail);
}

// This function is embedded at build time with pinned, build-generated constants.
// Do not use request parameters, history or HTML attributes to select executable content.
export function deliverCourse(file, fromCollection, downloadOnly) {
  const name = file.slug + '.html';
  const path = file.repo + '/' + file.revision + '/' + name;
  const get = async (url, headers = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(url, {credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal, headers});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return new Uint8Array(await response.arrayBuffer());
    } finally { clearTimeout(timer); }
  };
  const load = async () => {
    const sources = [];
    if (file.collection) sources.push(async () => {
      const bytes = await get(file.collection);
      return new TextEncoder().encode(fromCollection(new TextDecoder().decode(bytes), file.slug));
    });
    sources.push(() => get('https://raw.githubusercontent.com/' + path));
    sources.push(() => get('https://api.github.com/repos/' + file.repo + '/contents/' + name + '?ref=' + file.revision,
      {Accept:'application/vnd.github.raw+json'}));
    for (const fetchBytes of sources) {
      try {
        const bytes = await fetchBytes();
        if (bytes.length !== file.bytes) continue;
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
        if (Array.from(hash, b => b.toString(16).padStart(2,'0')).join('') === file.sha256) return bytes;
      } catch { /* unavailable mirror, try the next checked copy */ }
    }
    throw new Error('未能获取完整文件，请检查网络后重试。');
  };
  if (downloadOnly) {
    const link = document.querySelector('[data-knowledge-reader="' + file.slug + '"] a[download]');
    if (!link) return;
    link.addEventListener('click', async event => {
      event.preventDefault();
      if (link.hasAttribute('aria-busy')) return;
      const label = link.textContent;
      link.setAttribute('aria-busy','true');
      link.textContent = '准备下载…';
      try {
        const bytes = await load();
        const url = URL.createObjectURL(new Blob([bytes], {type:'text/html;charset=utf-8'}));
        const save = document.createElement('a');
        save.href = url;
        save.download = link.download;
        document.body.append(save);
        save.click();
        save.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        link.textContent = label;
      } catch {
        link.textContent = '下载失败，点此重试';
      } finally { link.removeAttribute('aria-busy'); }
    });
    return;
  }
  load().then(bytes => {
    const html = new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    document.open();
    document.write(html);
    document.close();
  }).catch(() => {
    document.querySelector('[role=status]').textContent = '未能获取完整的阅读器，请检查网络后刷新重试。';
  });
}
