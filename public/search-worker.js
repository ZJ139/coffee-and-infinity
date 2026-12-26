import {unpackIndex} from './search-data.js';
import {createSearch} from './search-filter.js';

let ready, latest;
self.onmessage = async ({data}) => {
  latest = data.id;
  try {
    ready ??= fetch(new URL('./index.bin', import.meta.url))
      .then(response => unpackIndex(response)).then(createSearch);
    const search = await ready;
    if (latest === data.id) self.postMessage({id:data.id, ...search(data)});
  } catch {
    ready = null;
    if (latest === data.id) self.postMessage({id:data.id, error:true});
  }
};
