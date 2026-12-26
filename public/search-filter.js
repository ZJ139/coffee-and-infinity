import {hasAlgebraLocator, matchesAlgebraExercise, parseAlgebraIndex} from './algebra-index.js';

// The worker keeps full text and cached matches. Only one page crosses to the UI.
export function createSearch(rows) {
  const indexes = new Map();
  let lastQuery, lastCategory, hits;
  function filter(query, category) {
    const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const locator = hasAlgebraLocator(query);
    const results = [];
    for (const row of rows) {
      if (category && !(category === 'uncategorized' ? !row.category :
          [row.category, ...(row.topics || [])].some(value => value === category || value.startsWith(category + '/')))) continue;
      let exercises;
      if (words.length && row.context !== undefined) {
        if (!indexes.has(row)) {
          const {chapters} = parseAlgebraIndex(row.algebra);
          indexes.set(row, chapters.flatMap(c => c.groups.flatMap(g => g.exercises)));
        }
        exercises = indexes.get(row).filter(e => matchesAlgebraExercise(e, query, row.context));
      }
      if (exercises && locator ? !exercises.length : !words.every(word => row.text.includes(word))) continue;
      results.push({html:row.html, exercises:exercises?.slice(0, 8), total:exercises?.length});
    }
    return results;
  }
  return function search({query, category, page, size}) {
    if (!hits || query !== lastQuery || category !== lastCategory) {
      hits = filter(query, category);
      lastQuery = query;
      lastCategory = category;
    }
    const pages = Math.max(1, Math.ceil(hits.length / size));
    const current = Number.isSafeInteger(page) ? Math.min(Math.max(1, page), pages) : 1;
    return {page:current, pages, count:hits.length, cards:hits.slice((current-1)*size, current*size)};
  };
}
