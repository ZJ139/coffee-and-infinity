import {readFile, readdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {parse} from 'yaml';

export const sha256 = value => createHash('sha256').update(value).digest('hex');
export const subjects = ['daily-analysis', 'daily-algebra'];
const baseline = [
  'daily-analysis-001.md', 'daily-analysis-002.md', 'daily-analysis-003.md',
  'daily-analysis-004.md', 'daily-analysis-005.md', 'daily-algebra-01.md',
  'daily-algebra-02.md', 'daily-algebra-01-variant-1.md', 'daily-algebra-01-variant-2.md',
];

export async function dailySources(root = process.cwd()) {
  const config = JSON.parse(await readFile(path.join(root, 'site.config.json'), 'utf8'));
  const files = (await readdir(path.join(root, 'content/problems')))
    .filter(file => /^daily-(analysis|algebra)-.*\.md$/.test(file)).sort();
  for (const file of baseline) assert.ok(files.includes(file), `Existing exercise missing: ${file}`);
  const pages = [];
  for (const file of files) {
    const sourcePath = `problems/${file}`;
    const source = await readFile(path.join(root, 'content', sourcePath), 'utf8');
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    assert.ok(match, `Missing metadata: ${file}`);
    const meta = parse(match[1]);
    assert.ok(subjects.includes(meta.category), `Invalid daily category: ${file}`);
    assert.equal(meta.math_font, 'cm-ams', file);
    assert.equal(meta.page_style, 's', file);
    assert.match(file, meta.category === 'daily-analysis'
      ? /^daily-analysis-\d{3,}(?:-variant-\d+)?\.md$/
      : /^daily-algebra-\d{2,}(?:-variant-\d+)?\.md$/);
    const id = sha256(sourcePath).slice(0, 24);
    pages.push({sourcePath, category: meta.category, title: meta.title,
      sourceSha256: sha256(source), route: `problems/${id}/`,
      url: new URL(`problems/${id}/`, config.siteUrl).href});
  }
  assert.equal(new Set(pages.map(page => page.url)).size, pages.length);
  return {config, pages};
}

async function writeManifest() {
  const revision = process.env.SOURCE_REVISION;
  assert.match(revision || '', /^[a-f0-9]{40}$/, 'A real checked-out commit is required');
  const {config, pages} = await dailySources();
  for (const page of pages) {
    page.htmlSha256 = sha256(await readFile(path.join('dist', page.route, 'index.html')));
  }
  const manifest = {revision, siteUrl: config.siteUrl, generatedAt: new Date().toISOString(),
    collections: subjects.map(category => ({category,
      url: new URL(`problems/collections/${category}/`, config.siteUrl).href,
      count: pages.filter(page => page.category === category).length})), pages};
  await writeFile('dist/daily-publication.json', JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Publication manifest: ${revision}; ${pages.length} existing daily exercises.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await writeManifest();
}
