// Run the shipped XeTeX worker offline in a Web API context without a
// browser or TeX install. Usage: node verify-xe.mjs /path/to/runtime-xe
// (Node 20+). Checks Chinese compilation, Latin Modern Math at normal
// weight, and that a missing package is rejected without network access.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const site = process.argv[2];
if (!site) throw new Error('Supply the directory containing worker.js');
const root = 'https://local.invalid/coffee-and-infinity/latex/runtime-xe/';
const assets = new Map();
for (const name of ['worker.js', 'swiftlatexxetex.js', 'swiftlatexdvipdfm.js', 'chunks.json']) {
  assets.set(root + name, readFileSync(join(site, name)));
}
// Binaries ship as base64 text chunks; serve the chunk files to the worker
// and keep the reassembled bytes for the digest checks below.
const manifest = JSON.parse(assets.get(root + 'chunks.json').toString());
for (const [name, entry] of Object.entries(manifest)) {
  const parts = entry.chunks.map(chunk => {
    const text = readFileSync(join(site, chunk));
    assets.set(root + chunk, text);
    return Buffer.from(text.toString().trim(), 'base64');
  });
  const bytes = Buffer.concat(parts);
  assert.equal(bytes.length, entry.size, name);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, name);
  assets.set(root + name, bytes);
}
for (const [name, digest] of Object.entries({
  'swiftlatexxetex.js': '238181805c9d8ffbb231d2ba09323145d485cf85847fc34b8c2168e7b886adb3',
  'swiftlatexxetex.wasm': 'dd7f4f8fe8b07b64c058683edd0298afa1998cfae461cab71bd2571e27ffb673',
  'swiftlatexdvipdfm.js': '80d0620536e0a13afaf7ddcf0ccc00c758a6735313a4e962b3a5c8779058ac40',
  'swiftlatexdvipdfm.wasm': '1bf8c0d424c87c1548d9d22d29251aa3308506fa6acc29d4f08dcd77ccc1f9b1'
})) {
  assert.equal(createHash('sha256').update(assets.get(root + name)).digest('hex'), digest, name);
}

function runWorker(engine, messages) {
  return new Promise((resolve, reject) => {
    const context = {
      importScripts(name) {
        runInNewContext(assets.get(root + name).toString(), context);
      },
      location: { href: root + 'worker.js?engine=' + engine, search: '?engine=' + engine },
      async fetch(url) {
        const href = new URL(url, root).href.split('?')[0];
        assert.ok(assets.has(href), 'Unexpected request to ' + href);
        return new Response(assets.get(href), {
          headers: { 'Content-Type': href.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' }
        });
      },
      TextDecoder, TextEncoder, Response, DecompressionStream, URLSearchParams, atob, Blob,
      setTimeout, clearTimeout, performance,
      postMessage(msg) {
        if (msg.cmd === 'compile') return resolve(msg);
        if (msg.result === 'failed' && !msg.cmd) return reject(new Error(msg.log));
        if (!msg.cmd) setImmediate(() => {
          for (const message of messages) context.onmessage({ data: message });
        });
      }
    };
    context.self = context;
    runInNewContext(assets.get(root + 'worker.js').toString(), context);
  });
}

async function compileXe(src) {
  const xe = await runWorker('xetex', [
    { cmd: 'writefile', url: 'main.tex', src },
    { cmd: 'compilelatex' }
  ]);
  if (xe.result !== 'ok') return xe;
  return runWorker('dvipdfm', [
    { cmd: 'writefile', url: 'main.xdv', src: new Uint8Array(xe.pdf) },
    { cmd: 'setmainfile', url: 'main.xdv' },
    { cmd: 'compilepdf' }
  ]);
}

// Mirrors the source preparation in public/latex/editor.js for a Chinese
// document that loads ctex without choosing a font set.
const chinese = String.raw`\documentclass[11pt,a4paper]{article}
\usepackage[UTF8,fontset=none]{ctex}
\usepackage[margin=23mm]{geometry}
\usepackage{amsmath,amssymb,amsthm}
\usepackage{unicode-math}
\setmathfont{latinmodern-math.otf}
\setCJKmainfont{FandolSong-Regular.otf}[BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]
\setCJKsansfont{FandolHei-Regular.otf}[BoldFont=FandolHei-Regular.otf]
\setCJKmonofont{FandolHei-Regular.otf}
\begin{document}
\section*{问题}
设 $A,B$ 为复方阵，满足 $A^2B=A$，证明 $A^2B=ABA$。
算子 $\sin x$、$\lim_{n\to\infty}\frac1n=0$，数字 $0123456789$，字母 $abcXYZ$。
\begin{align*}
\sum_{k=1}^n\frac{1}{k(k+1)}&=1-\frac{1}{n+1}.
\end{align*}
\textbf{粗体中文}与\textit{斜体中文}，\textsf{黑体中文}。证毕。
\end{document}`;
const result = await compileXe(chinese);
assert.equal(result.result, 'ok', result.log);
const bytes = Buffer.from(new Uint8Array(result.pdf));
assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
assert.ok(bytes.subarray(-16).includes('%%EOF'));
// Chinese glyphs and normal-weight Latin Modern Math must be embedded;
// no bold math font may appear.
assert.ok(bytes.includes('FandolSong'), 'Fandol Song not embedded');
// The bundled Fandol fonts are de-CID-converted (see decid-fandol.py).
// The CID-keyed originals embed as Adobe-GB1 without ToUnicode and
// render blank in PDF.js/Poppler; require Identity-H + ToUnicode.
assert.ok(!bytes.includes('Adobe-GB1') && !bytes.includes('/Ordering(GB1)'),
  'CID-keyed Adobe-GB1 font embedded');
assert.ok((bytes.toString('latin1').match(/\/ToUnicode/g) || []).length >= 4,
  'missing ToUnicode maps');
assert.ok(bytes.includes('LatinModernMath-Regular'), 'Latin Modern Math not embedded');
assert.ok(!/LatinModernMath-Bold|CMMI.*[Bb]old|Math-Bold/.test(bytes.toString('latin1')),
  'bold math font embedded');
console.log('Chinese XeLaTeX PDF verified,', bytes.length, 'bytes');

// The Fandol fonts embed as Adobe-GB1 CID-keyed CFF, which PDF.js path
// rendering cannot draw (Chinese blank in the canvas preview). XeTeX
// PDFs must therefore preview through the browser's native renderer.
const editor = readFileSync(join(site, '..', 'editor.js'), 'utf8');
assert.match(editor, /nativePreview/, 'native XeTeX preview missing');
assert.match(editor, /preview\(new Uint8Array\(data\.pdf\),job,xe\)/,
  'XeTeX flag not passed to preview');
console.log('Native XeTeX preview route verified');

// Exact editor-prepared form of a user's Chinese document: 12pt article,
// amsmath/amssymb before ctex, font setup injected before
// \begin{document} with unicode-math last (see editor.js prepareXe).
const userDoc = String.raw`\documentclass[12pt]{article}
\usepackage{amsmath,amssymb}
\usepackage[UTF8,fontset=none]{ctex}
\setCJKmainfont{FandolSong-Regular.otf}[BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]
\setCJKsansfont{FandolHei-Regular.otf}[BoldFont=FandolHei-Regular.otf]
\setCJKmonofont{FandolHei-Regular.otf}
\setCJKfamilyfont{zhsong}{FandolSong-Regular.otf}[BoldFont=FandolSong-Bold.otf]
\setCJKfamilyfont{zhhei}{FandolHei-Regular.otf}
\setCJKfamilyfont{zhkai}{FandolSong-Regular.otf}
\setCJKfamilyfont{zhfs}{FandolHei-Regular.otf}
\providecommand{\songti}{\CJKfamily{zhsong}}
\providecommand{\heiti}{\CJKfamily{zhhei}}
\providecommand{\kaishu}{\CJKfamily{zhkai}}
\providecommand{\fangsong}{\CJKfamily{zhfs}}
\usepackage{unicode-math}
\setmathfont{latinmodern-math.otf}
\begin{document}
\section*{问题}
设 $A,B$ 为复方阵，满足 $A^2B=A$。证明 $A^2B=ABA$。
\section*{解答}
由 $A=A^2B$ 得 $\operatorname{im}A\subseteq\operatorname{im}A^2\subseteq\operatorname{im}A$，故 $\operatorname{rank}A^2=\operatorname{rank}A$。证毕。
\end{document}`;
const userResult = await compileXe(userDoc);
assert.equal(userResult.result, 'ok', userResult.log);
const userBytes = Buffer.from(new Uint8Array(userResult.pdf));
assert.ok(userBytes.includes('FandolSong-Regular-Identity-H'), 'user doc: Fandol not Identity-H');
assert.ok(!userBytes.includes('/Ordering(GB1)'), 'user doc: Adobe-GB1 embedded');
assert.ok(userBytes.includes('LatinModernMath-Regular'), 'user doc: math font missing');
console.log('Editor-prepared Chinese document verified,', userBytes.length, 'bytes');

const missing = await compileXe(String.raw`\documentclass{article}
\usepackage{NotInstalledHere}
\begin{document}Test\end{document}`);
assert.equal(missing.result, 'failed');
assert.match(missing.log, /NotInstalledHere\.sty/);
assert.ok(!missing.pdf);
console.log('Missing package correctly rejected offline');
