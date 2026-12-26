(() => {
  const panel = document.getElementById('publication-capacity');
  if (!panel) return;
  const script = document.currentScript;
  const decimal = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 3});
  const size = bytes => {
    if (bytes >= 1e9) return decimal.format(bytes / 1e9) + ' GB';
    if (bytes >= 1e6) return decimal.format(bytes / 1e6) + ' MB';
    if (bytes >= 1e3) return decimal.format(bytes / 1e3) + ' KB';
    return bytes + ' B';
  };
  function line(text, className = 'field-hint') {
    const p = document.createElement('p');
    p.className = className;
    p.textContent = text;
    return p;
  }
  function partition(name, {bytes, limit}) {
    if (!Number.isSafeInteger(limit) || limit <= 0 ||
        !Number.isSafeInteger(bytes) || bytes < 0 || bytes > limit) {
      throw new Error('Invalid publication capacity');
    }
    const meter = document.createElement('meter');
    meter.max = limit;
    meter.value = bytes;
    meter.setAttribute('aria-label', name + '已用空间');
    return [line(name + ' · 上限 ' + size(limit) + ' · 已用 ' + size(bytes) +
      ' · 剩余 ' + size(limit - bytes)), meter];
  }
  async function showCapacity() {
    const url = new URL('publication-capacity.json', script.src);
    const response = await fetch(url, {cache: 'no-store', mode: 'same-origin'});
    if (!response.ok) throw new Error('Capacity unavailable');
    const {pages, readers} = await response.json();
    const rows = [...partition('主站', pages), ...partition('知识阅读器', readers)];
    panel.replaceChildren(line('合计 ' + size(pages.limit + readers.limit), 'storage-amount'), ...rows);
  }
  showCapacity().catch(() => panel.replaceChildren(line('无法获取本次发布的容量记录，请稍后刷新页面。')));
})();
