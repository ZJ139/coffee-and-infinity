// The same-origin index is a four-byte raw length followed by a zlib stream.
// Decompress in the worker and keep older browsers on a local JS decoder.
/** @param {Response} response @param {typeof DecompressionStream | null} [Decoder] */
export async function unpackIndex(response, Decoder = globalThis.DecompressionStream) {
  if (!response.ok) throw new Error('Search index: HTTP ' + response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const expected = new DataView(bytes.buffer).getUint32(0);
  if (bytes.length < 12 || !expected || expected > 256*1024*1024)
    throw new Error('Invalid search catalogue size');
  if (typeof Decoder === 'function') {
    const body = new Blob([bytes.subarray(4)]).stream().pipeThrough(new Decoder('deflate'));
    return new Response(body).json();
  }
  const {default:inflate} = await import('./tiny-inflate.js');
  const plain = inflate(bytes.subarray(6,-4), new Uint8Array(expected));
  if (plain.length !== expected) throw new Error('Incomplete search catalogue');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
}
