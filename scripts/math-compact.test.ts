import test from 'node:test';
import assert from 'node:assert/strict';
import {compactMathSvg} from '../src/mathAppearance';

test('compact Cairo paths keep exactly the same commands, coordinates and references',()=>{
  const d='M 0.78125 -7.484375 C 2 -0.046875 10.1 -0.5 0 1.5 L 0 0 Z M 1 -2 ';
  const wrap=(path:string)=>'<svg viewBox="0 0 30 12"><defs><g id="glyph-0-1"><path class="math-screen-glyph" d="'+path+'"/></g></defs><use xlink:href="#glyph-0-1" x="1" y="2"/></svg>';
  const svg=wrap(d);
  const result=compactMathSvg(svg);
  const tokens=(s:string)=>s.match(/[MLCZ]|-?(?:\d+(?:\.\d*)?|\.\d+)/g)!.map(t=>isNaN(+t)?t:+t);
  const data=result.match(/ d="([^"]+)"/)![1];
  assert.ok(result.length<svg.length);
  assert.equal(result,wrap(data));
  assert.deepEqual(tokens(data),tokens(d));
  assert.equal(compactMathSvg(result),result);
  for(const raw of [wrap('M 1e-9 -1e-5 A 2 2 0 1 1 0 0'),'<svg><text>A</text> <text>B</text></svg>']){
    assert.equal(compactMathSvg(raw),raw);
  }
});
