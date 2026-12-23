import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {AbstractAlgebraDirectory} from '../src/AbstractAlgebraDirectory';
import {DifferentialGeometryDirectory} from '../src/DifferentialGeometryDirectory';
import {NumericalAnalysisDirectory} from '../src/NumericalAnalysisDirectory';
import {ComplexFunctionsDirectory,complexChapters} from '../src/ComplexFunctionsDirectory';
import {RealFunctionsDirectory} from '../src/RealFunctionsDirectory';
import {RealFunctionsV1Directory,realFunctionsV1Chapters} from '../src/RealFunctionsV1Directory';
import algebra from '../src/abstractAlgebraCatalog.json';
import geometry from '../src/differentialGeometryCatalog.json';
import numerical from '../src/numericalAnalysisCatalog.json';

test('chapter disclosures preserve the printed order and never link unpublished entries',()=>{
  for(const [Directory,counts] of [
    [AbstractAlgebraDirectory,algebra.chapters.map(c=>c.sections.length)],
    [DifferentialGeometryDirectory,geometry.chapters.map(c=>c.sections.length)],
    [NumericalAnalysisDirectory,numerical.chapters.map(c=>c.sections.length)],
    [ComplexFunctionsDirectory,complexChapters.map(c=>c.sections.length)],
    [RealFunctionsDirectory,[6,5,9,2]],
    [RealFunctionsV1Directory,realFunctionsV1Chapters.map(c=>c.sections.length)],
  ] as const){
    const html=renderToStaticMarkup(createElement(Directory,{items:[]}));
    assert.match(html,/<h2>章节目次<\/h2>/);
    assert.doesNotMatch(html,/href="\/(notes|files)\//);
    const chapters=html.split('<details class="lecture-toc-chapter" id="chapter-').slice(1);
    assert.equal(chapters.length,counts.length,Directory.name);
    chapters.forEach((chapter,i)=>{
      assert.ok(chapter.startsWith((i+1)+'"><summary>第'+(i+1)+'章'),Directory.name);
      const rows=[...chapter.matchAll(/id="section-([\d-]+)" class="na-line"/g)];
      const expected=Array.from({length:counts[i]},(_,j)=>(i+1)+'-'+(j+1));
      assert.deepEqual(rows.map(m=>m[1]),expected,Directory.name);
    });
  }
});
