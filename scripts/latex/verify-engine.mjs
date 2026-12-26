// Run the shipped worker offline in a Web API context without a browser or TeX install.
// Usage: node verify-engine.mjs /path/to/worker-directory (Node 20+).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const site = process.argv[2];
if (!site) throw new Error('Supply the directory containing worker.js');
const root = 'https://local.invalid/coffee-and-infinity/latex/';
const assets = new Map();
for (const [name, digest] of Object.entries({
  'swiftlatexpdftex.js': '019ccf66c2981cc3a371ca8983f8a0f191952e28b5df3c0b41c2e3ed80f9be65',
  'swiftlatexpdftex.wasm': '154d08cbb298191cefe1bdd9e47a909d60fc7a96fce5f2319bfc6878c5b61cf1',
  'texlive.bin': 'cb9bfb9a58429ba9d9282d821920b5b6a40832a25181ff3bb76a5d9921fb50af'
})) {
  const bytes = readFileSync(join(site, name));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
  assets.set(root + name, bytes);
}

function compile(src) {
  return new Promise((resolve, reject) => {
    const context = {
      importScripts(name) {
        assert.equal(name, 'swiftlatexpdftex.js');
        runInNewContext(assets.get(root + name).toString(), context);
      },
      location: { href: root + 'worker.js' },
      async fetch(url) {
        const href = new URL(url, root).href;
        assert.ok(assets.has(href), 'Unexpected request to ' + href);
        return new Response(assets.get(href), {
          headers: {'Content-Type': href.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream'}
        });
      },
      TextDecoder, TextEncoder, Response, DecompressionStream, setTimeout, clearTimeout, performance,
      postMessage(msg) {
        if (msg.cmd === 'compile') return resolve(msg);
        if (msg.result === 'failed') return reject(new Error(msg.log));
        if (!msg.cmd) setImmediate(() => {
          context.onmessage({data: {cmd: 'writefile', url: 'main.tex', src}});
          context.onmessage({data: {cmd: 'compilelatex'}});
        });
      }
    };
    context.self = context;
    runInNewContext(readFileSync(join(site, 'worker.js'), 'utf8'), context);
  });
}

for (const size of [10, 11, 12]) {
  const result = await compile(String.raw`\documentclass[${size}pt,a4paper]{article}
\usepackage[margin=23mm]{geometry}
\usepackage{amsmath,amssymb,amsthm,mathtools,bm,xcolor}
\begin{document}
\typeout{SHELLCHECK = \the\pdfshellescape}
\textcolor{blue}{Example} \(\bm{x}\in\mathbb{R}\)
\begin{align}
f(x)&=\sum_{k=1}^n x^k\\
f'(x)&=\sum_{k=1}^n kx^{k-1}
\end{align}
\end{document}`);
  assert.equal(result.result, 'ok', result.log);
  assert.match(result.log, /SHELLCHECK = 0/);
  const bytes = Buffer.from(new Uint8Array(result.pdf));
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
  assert.ok(bytes.subarray(-16).includes('%%EOF'));
  console.log(size + 'pt PDF verified,', bytes.length, 'bytes');
}

const missing = await compile(String.raw`\documentclass{article}
\usepackage{NotInstalledHere}
\begin{document}Test\end{document}`);
assert.equal(missing.result, 'failed');
assert.match(missing.log, /NotInstalledHere\.sty/);
assert.ok(!missing.pdf);
console.log('Missing package correctly rejected offline');
