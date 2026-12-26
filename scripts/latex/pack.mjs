// SPDX-License-Identifier: AGPL-3.0-only
// Optional maintenance tool. Normal site builds copy the prebuilt assets.
// Usage: node pack.mjs /path/to/worker-directory /usr/share/texlive/texmf-dist
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { gzipSync } from 'node:zlib';

const site = process.argv[2];
if (!site) throw new Error('Supply the directory containing swiftlatexpdftex.{js,wasm}');
const root = process.argv[3] || '/usr/share/texlive/texmf-dist';
function checked(file, expected) {
  const bytes = readFileSync(join(site, file));
  if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error(file + ' checksum mismatch');
  return bytes;
}
const js = checked('swiftlatexpdftex.js', '019ccf66c2981cc3a371ca8983f8a0f191952e28b5df3c0b41c2e3ed80f9be65');
const wasm = checked('swiftlatexpdftex.wasm', '154d08cbb298191cefe1bdd9e47a909d60fc7a96fce5f2319bfc6878c5b61cf1');

// Assemble a deterministic in-memory TeX tree with no private paths.
const files = new Map();
function add(subdir, pattern) {
  const dir = join(root, subdir);
  for (const name of readdirSync(dir).sort()) {
    if (pattern.test(name) && existsSync(join(dir, name))) files.set(name, readFileSync(join(dir, name)));
  }
}
for (const family of ['cm', 'cmextra', 'symbols', 'euler', 'latxfont']) {
  const metrics = family === 'cm' ? 'cm' : family === 'latxfont' ? 'latex-fonts' : 'amsfonts/' + family;
  add('fonts/tfm/public/' + metrics, /\.tfm$/);
  add('fonts/type1/public/amsfonts/' + family, /\.pfb$/);
}
const maps = ['cm', 'cmextra', 'symbols', 'euler', 'latxfont'].map(family =>
  readFileSync(join(root, 'fonts/map/dvips/amsfonts', family + '.map'), 'utf8'));
files.set('pdftex.map', Buffer.from(maps.join('\n')));

add('tex/latex/base', /^(article|book|report|size1[012]|bk1[012]|fleqn|leqno|ifthen|inputenc|utf8|latexsym|[ou][mtc].*|ulasy|ts1cm.*)\.(cls|clo|sty|def|fd|dfu)$/);
add('tex/latex/l3backend', /^l3backend-pdftex\.def$/);
add('tex/latex/amscls', /^(amsart|amsbook|amsthm)\./);
for (const dir of ['amsmath', 'amsfonts', 'mathtools', 'geometry', 'graphics', 'graphics-cfg', 'xcolor',
  'epstopdf-pkg', 'grfext', 'kvoptions', 'kvsetkeys']) {
  add('tex/latex/' + dir, /\.(sty|def|fd|cfg|ltx)$/);
}
add('tex/latex/graphics-def', /^pdftex\.def$/);
add('tex/latex/tools', /^(array|bm|calc|enumerate|multicol|verbatim|xspace|longtable|tabularx)\.sty$/);
for (const dir of ['iftex', 'infwarerr', 'ltxcmds', 'pdftexcmds', 'kvdefinekeys']) {
  add('tex/generic/' + dir, /\.sty$/);
}
const runtime = new Map(files);

add('tex/latex/base', /\.(ltx|cfg|fd|def|dfu)$/);
add('tex/latex/tex-ini-files', /^pdflatex\.ini$/);
add('tex/generic/tex-ini-files', /^pdftexconfig\.tex$/);
add('tex/latex/l3kernel', /^expl3(-code)?\.(tex|ltx)$/);
add('tex/generic/unicode-data', /\.txt$/);
add('tex/latex/atveryend', /^atveryend\.sty$/);
add('tex/generic/atbegshi', /^atbegshi\.sty$/);
add('tex/generic/knuth-lib', /^null\.tex$/);
add('tex/generic/babel', /^hyphen\.cfg$/);
add('tex/generic/hyphen', /^hyphen\.tex$/);
add('tex/generic/pdftex', /^glyphtounicode\.tex$/);
add('tex/latex/firstaid', /\.ltx$/);
files.set('language.dat', Buffer.from('english hyphen.tex\n'));

// Create the format with the exact WASM distributed to browsers. Native
// pdfTeX dump files are incompatible. Never send TeX lookups to the network.
class LocalXHR {
  open(_method, url) {
    const name = url.split('/').pop();
    this.name = url.includes('/3/') && !name.endsWith('.tfm') ? name + '.tfm' : name;
    if (!files.has(this.name) && files.has(name + '.tex')) this.name = name + '.tex';
  }
  send() {
    this.response = files.get(this.name);
    this.status = this.response ? 200 : 301;
  }
  getResponseHeader() { return this.name; }
}
process.env.TZ = 'UTC';
const format = await new Promise((resolve, reject) => {
  const context = {
    importScripts() {}, location: { href: 'mem:/worker.js' },
    fetch() { return Promise.resolve(new Response(wasm, { headers: { 'Content-Type': 'application/wasm' } })); },
    Date: class extends Date { static now() { return Date.UTC(2025, 2, 13); } },
    TextDecoder, TextEncoder, XMLHttpRequest: LocalXHR, setTimeout, clearTimeout, performance,
    postMessage(msg) {
      if (msg.cmd === 'compile') {
        if (!msg.pdf) return reject(new Error(msg.log));
        return resolve(Buffer.from(new Uint8Array(msg.pdf)));
      }
      if (!msg.cmd) setImmediate(() => context.onmessage({data: {cmd: 'compileformat'}}));
    }
  };
  context.self = context;
  runInNewContext(js.toString(), context);
});
runtime.set('swiftlatexpdftex.fmt', format);
const index = Array.from(runtime, ([name, data]) => [name, data.length]);
const raw = Buffer.concat([Buffer.from(JSON.stringify(index) + '\n'), ...runtime.values()]);
const pack = gzipSync(raw, {level: 9});
writeFileSync(join(site, 'texlive.bin'), pack);
console.log(runtime.size, 'files,', raw.length, 'bytes unpacked,', pack.length, 'bytes compressed');
