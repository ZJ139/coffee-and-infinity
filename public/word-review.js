// Early editions put the contextual sense of a familiar word in column three.
// Later editions combine that sense and usage, and put the part of speech
// alongside the English term instead of in the definition.
export function wordCard(headers, cells) {
  if (headers.length !== cells.length || !cells[0]) return null;
  const contrast = headers[1]?.startsWith('常见');
  const meaning = cells[contrast ? 2 : 1];
  if (!meaning) return null;
  const term = headers[0].includes('词性') ? cells[0].match(/^(.+) (\S+)$/) : null;
  return {
    word: term ? term[1] : cells[0],
    meaning: term ? term[2] + '　' + meaning : meaning,
    usage: cells[contrast ? 3 : 2] || '',
    common: contrast ? cells[1] : '',
  };
}

function wordsAfter(heading) {
  const cards = [];
  const values = row => Array.from(row.cells, cell => cell.textContent.trim());
  for (let el = heading.nextElementSibling; el && !el.matches('h1,h2'); el = el.nextElementSibling) {
    for (const table of el.matches('table') ? [el] : el.querySelectorAll('table')) {
      if (!table.tHead?.rows.length) continue;
      const headers = values(table.tHead.rows[0]);
      for (const row of table.querySelectorAll('tbody tr')) {
        const card = wordCard(headers, values(row));
        if (card) cards.push(card);
      }
    }
  }
  return cards;
}

export function reviewGroup(cards) {
  const answers = [];
  return {
    get total() { return cards.length; },
    get done() { return answers.length; },
    get current() { return cards[answers.length]; },
    get missed() { return cards.filter((_, i) => answers[i] === false); },
    grade(known) { if (this.current) answers.push(known); },
    undo() { answers.pop(); },
  };
}

function openReview(title, cards) {
  let group = reviewGroup(cards);
  const dialog = document.createElement('dialog');
  dialog.className = 'word-review';
  dialog.setAttribute('aria-labelledby', 'word-review-title');
  // Only fixed controls are HTML. All terms and explanations stay plain text.
  dialog.innerHTML = `
    <div class="wr-card">
      <header>
        <h2 id="word-review-title"></h2>
        <span class="wr-count"></span>
      </header>
      <progress aria-label="本组进度"></progress>
      <div class="wr-question">
        <button class="wr-face" aria-controls="wr-answer" aria-expanded="false">
          <strong lang="en"></strong><span>点击查看释义</span>
        </button>
        <div id="wr-answer" tabindex="-1" hidden>
          <p class="wr-meaning"></p><p class="wr-usage"></p><p class="wr-common"></p>
        </div>
        <div class="wr-result" tabindex="-1" hidden>
          <h3>本组完成</h3><p></p>
        </div>
      </div>
      <div class="wr-grade">
        <button class="wr-miss" aria-keyshortcuts="F">不会 <kbd>F</kbd></button>
        <button class="wr-known" aria-keyshortcuts="J">会 <kbd>J</kbd></button>
      </div>
      <button class="wr-repeat" hidden>只复习不会的词</button>
    </div>
    <footer><button class="wr-undo">撤销上一题</button><button class="wr-end">结束本组</button></footer>`;
  const find = selector => dialog.querySelector(selector);
  const face = find('.wr-face');
  const answer = find('#wr-answer');
  const grades = find('.wr-grade');
  const result = find('.wr-result');
  const repeat = find('.wr-repeat');
  const undo = find('.wr-undo');
  find('h2').textContent = title + ' · 单词自测';

  function draw(revealed = false) {
    const card = group.current;
    const position = Math.min(group.done + 1, group.total);
    find('.wr-count').textContent = position + ' / ' + group.total;
    find('progress').max = group.total;
    find('progress').value = position;
    undo.disabled = !group.done;
    face.hidden = !card;
    result.hidden = Boolean(card);
    repeat.hidden = Boolean(card) || !group.missed.length;
    grades.hidden = !card;
    answer.hidden = !card || !revealed;
    if (!card) {
      const count = group.missed.length;
      find('.wr-result p').textContent = '会 ' + (group.total - count) + ' 个　不会 ' + count + ' 个';
      result.focus();
      return;
    }
    const word = face.querySelector('strong');
    word.textContent = card.word;
    const longest = Math.max(...card.word.split(/\s+/).map(part => part.length));
    word.style.setProperty('--letters', String(longest));
    face.querySelector('span').hidden = revealed;
    face.setAttribute('aria-expanded', String(revealed));
    find('.wr-meaning').textContent = card.meaning;
    find('.wr-usage').textContent = card.usage;
    find('.wr-common').textContent = card.common ? '常见义　' + card.common : '';
    (revealed ? answer : face).focus();
  }
  function grade(known) {
    if (grades.hidden) return;
    group.grade(known);
    draw();
  }
  face.onclick = () => draw(answer.hidden);
  find('.wr-miss').onclick = () => grade(false);
  find('.wr-known').onclick = () => grade(true);
  undo.onclick = () => { group.undo(); draw(); };
  repeat.onclick = () => { group = reviewGroup(group.missed); draw(); };
  find('.wr-end').onclick = () => dialog.close();
  dialog.addEventListener('keydown', event => {
    if (event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'f' || key === 'j') grade(key === 'j');
  });
  dialog.addEventListener('close', () => dialog.remove(), {once: true});
  document.body.append(dialog);
  draw();
  dialog.showModal();
}

if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const headings = '.reading-year-page .reading-edition[data-reading-kind="阅读单词"] .prose > h2[id^="text-"]';
  for (const heading of document.querySelectorAll(headings)) {
    const cards = wordsAfter(heading);
    if (!cards.length) continue;
    const title = heading.textContent.trim();
    const launch = document.createElement('button');
    launch.type = 'button';
    launch.className = 'word-review-launch';
    launch.textContent = '自测单词';
    launch.setAttribute('aria-label', title + ' · 自测单词');
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.onclick = () => openReview(title, cards);
    heading.append(launch);
  }
}
