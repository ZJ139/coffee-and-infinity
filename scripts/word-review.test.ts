import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {reviewGroup, wordCard} from '../public/word-review.js';

test('vocabulary cards distinguish contextual meanings from familiar senses', () => {
  assert.deepEqual(wordCard(['单词', '词性与本文义', '搭配与理解'], ['capture', 'v. 吸引；抓住', 'capture the imagination']), {
    word: 'capture', meaning: 'v. 吸引；抓住', usage: 'capture the imagination', common: '',
  });
  assert.deepEqual(wordCard(['词语', '常见义', '本篇用法', '原文搭配'], ['train', '火车', '一连串思路', 'trains of thought']), {
    word: 'train', meaning: '一连串思路', usage: 'trains of thought', common: '火车',
  });
  assert.deepEqual(wordCard(['词语/ 词性', '常见义提示', '本文中的理解'], ['keep afloat 短语', '保持漂浮', '使业务维持下去']), {
    word: 'keep afloat', meaning: '短语　使业务维持下去', usage: '', common: '保持漂浮',
  });
  assert.equal(wordCard(['词语', '常见义', '本篇用法'], ['train', '火车']), null);
});

test('all four texts in each vocabulary year have usable words and explanations', async () => {
  for (let year = 1998; year <= 2026; year++) {
    const source = await readFile(new URL(`../content/english/translation/reading-${year}-vocabulary.md`, import.meta.url), 'utf8');
    const passages = source.split(/^## Text \d+$/m).slice(1);
    assert.equal(passages.length, 4);
    for (const passage of passages) {
      const tables = passage.split(/\n\n/).filter(chunk => chunk.startsWith('|'));
      assert.equal(tables.length, 2);
      for (const table of tables) {
        const [headers, , ...rows] = table.trim().split('\n').map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
        assert.ok(rows.length);
        for (const cells of rows) {
          const card = wordCard(headers, cells);
          assert.ok(card?.word && card.meaning, `${year} ${cells[0]}`);
          assert.ok(card.meaning.includes(cells[headers[1].startsWith('常见') ? 2 : 1]));
        }
      }
    }
  }
});

test('undo restores the previous question even after completion and retry only uses misses', () => {
  const words = ['capture', 'train', 'keep afloat'];
  const group = reviewGroup(words);
  group.undo();
  assert.equal(group.current, 'capture');
  group.grade(true);
  group.grade(false);
  assert.deepEqual(group.missed, ['train']);
  group.grade(false);
  assert.equal(group.current, undefined);
  group.undo();
  assert.equal(group.current, 'keep afloat');
  group.grade(true);
  assert.equal(group.done, group.total);
  const retry = reviewGroup(group.missed);
  assert.equal(retry.total, 1);
  assert.equal(retry.current, 'train');
  retry.grade(true);
  assert.deepEqual(retry.missed, []);
});
