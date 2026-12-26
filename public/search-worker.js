import {createSearch} from './search-filter.js';

let ready, latest;
self.onmessage = async ({data}) => {
  latest = data.id;
  try {
    ready ??= fetch(new URL('./index.json', import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Search index: HTTP ' + response.status);
      return response.json();
    }).then(createSearch);
    const search = await ready;
    if (latest === data.id) self.postMessage({id:data.id, ...search(data)});
  } catch {
    ready = null;
    if (latest === data.id) self.postMessage({id:data.id, error:true});
  }
};
