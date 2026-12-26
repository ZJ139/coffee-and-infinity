// SPDX-License-Identifier: AGPL-3.0-only
// SwiftLaTeX v20022022 runs unmodified. Only this worker's files are fetched.
// TeX's synchronous file lookups must never become network requests.
'use strict';

async function start() {
  const response = await fetch('texlive.bin');
  if (!response.ok) throw new Error('无法读取 TeX 宏包，HTTP ' + response.status);
  const bytes = new Uint8Array(await new Response(
    response.body.pipeThrough(new DecompressionStream('gzip'))
  ).arrayBuffer());
  const marker = bytes.indexOf(10);
  const index = JSON.parse(new TextDecoder().decode(bytes.subarray(0, marker)));
  const files = new Map();
  let offset = marker + 1;
  for (const [name, size] of index) {
    files.set(name, bytes.subarray(offset, offset + size));
    offset += size;
  }
  if (offset !== bytes.length || !files.has('swiftlatexpdftex.fmt')) {
    throw new Error('TeX 宏包不完整');
  }

  // SwiftLaTeX's kpathsea adapter asks for font metrics without ".tfm",
  // expects "fileid" for hits, and caches misses on status 301.
  self.XMLHttpRequest = class {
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
  };
  importScripts('swiftlatexpdftex.js');
  self.texlive_endpoint = 'mem:/';
}

start().catch(error => self.postMessage({ result: 'failed', log: String(error) }));
