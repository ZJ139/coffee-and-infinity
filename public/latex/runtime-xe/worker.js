// SPDX-License-Identifier: AGPL-3.0-only
// SwiftLaTeX v20022022 XeTeX and xdvipdfmx run unmodified. This worker is
// only fetched for documents that need XeTeX (Chinese text or ctex/xeCJK/
// fontspec/unicode-math); English documents keep using ../runtime/.
// TeX's synchronous file lookups must never become network requests.
// The engine .wasm files and texlive-xe.bin are stored as base64 text
// chunks (see chunks.json) because the repository write path used to
// publish them only accepts UTF-8 text; they are decoded and reassembled
// here, byte for byte, before use.
'use strict';

const nativeFetch = self.fetch.bind(self);
let chunkManifest;

async function loadChunked(name) {
  if (!chunkManifest) {
    const response = await nativeFetch('chunks.json?v=3');
    if (!response.ok) throw new Error('无法读取分块清单，HTTP ' + response.status);
    chunkManifest = await response.json();
  }
  const entry = chunkManifest[name];
  if (!entry) throw new Error('分块清单缺少 ' + name);
  const parts = [];
  let total = 0;
  for (const chunk of entry.chunks) {
    const response = await nativeFetch(chunk + '?v=3');
    if (!response.ok) throw new Error('无法读取 ' + chunk + '，HTTP ' + response.status);
    const binary = atob((await response.text()).trim());
    const part = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) part[i] = binary.charCodeAt(i);
    parts.push(part);
    total += part.length;
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }
  if (bytes.length !== entry.size) throw new Error(name + ' 分块拼装不完整');
  return bytes;
}

async function start() {
  const engine = new URLSearchParams(self.location.search).get('engine');
  const packed = await loadChunked('texlive-xe.bin');
  const bytes = new Uint8Array(await new Response(
    new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
  ).arrayBuffer());
  const marker = bytes.indexOf(10);
  const index = JSON.parse(new TextDecoder().decode(bytes.subarray(0, marker)));
  const files = new Map();
  let offset = marker + 1;
  for (const [name, size] of index) {
    files.set(name, bytes.subarray(offset, offset + size));
    offset += size;
  }
  if (offset !== bytes.length || !files.has('swiftlatexxetex.fmt')) {
    throw new Error('TeX 宏包不完整');
  }

  // SwiftLaTeX's kpathsea adapter asks for font metrics without ".tfm"
  // and for OpenType fonts without ".otf"; it expects "fileid" for hits
  // and caches misses on status 301.
  self.XMLHttpRequest = class {
    open(_method, url) {
      const name = url.split('/').pop();
      this.name = url.includes('/3/') && !name.endsWith('.tfm') ? name + '.tfm' : name;
      if (!files.has(this.name) && files.has(name + '.tex')) this.name = name + '.tex';
      if (!files.has(this.name) && files.has(name + '.otf')) this.name = name + '.otf';
      if (!files.has(this.name) && files.has(name + '.ttf')) this.name = name + '.ttf';
    }
    send() {
      this.response = files.get(this.name);
      this.status = this.response ? 200 : 301;
    }
    getResponseHeader() { return this.name; }
  };
  // The Emscripten glue fetches its .wasm by name; serve the reassembled
  // bytes for that request and pass everything else through untouched.
  const wasmName = engine === 'dvipdfm' ? 'swiftlatexdvipdfm.wasm' : 'swiftlatexxetex.wasm';
  self.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.split('/').pop() === wasmName) {
      return new Response(await loadChunked(wasmName), {
        headers: { 'Content-Type': 'application/wasm' }
      });
    }
    return nativeFetch(input, init);
  };
  importScripts(engine === 'dvipdfm' ? 'swiftlatexdvipdfm.js' : 'swiftlatexxetex.js');
  self.texlive_endpoint = 'mem:/';
}

start().catch(error => self.postMessage({ result: 'failed', log: String(error) }));
