import test from 'node:test';
import assert from 'node:assert/strict';
import {compactMathSvg} from '../src/compactMathSvg.mjs';
import {screenMathSvg} from '../src/mathAppearance';
import {colorMathSvg} from '../src/mathColor';

// Reconstruct each absolute endpoint and control point independently from
// the exported SVG syntax, including implicit repeat commands and negatives.
function decode(d:string) {
  const tokens=d.match(/[A-Za-z]|-?\d+/g)!;
  const path:(number|string)[]=[];
  let x=0,y=0,cmd='';
  for(let i=0;i<tokens.length;) {
    if(/^[A-Za-z]$/.test(tokens[i]))cmd=tokens[i++];
    assert.ok(['M','c','l','Z'].includes(cmd));
    path.push(cmd.toUpperCase());
    if(cmd==='Z') {cmd='';continue;}
    const points=cmd==='c'?3:1;
    const a=cmd==='M'?0:x, b=cmd==='M'?0:y;
    for(let p=0;p<points;p++) {
      x=a+Number(tokens[i++])/64;
      y=b+Number(tokens[i++])/64;
      path.push(x,y);
    }
    if(cmd==='M')cmd='l';
  }
  return path;
}
const contour='M 4.359375 -0.0625 C 5.90625 -0.640625 7.375 -2.421875 7.375 -4.34375 C 7.375 -5.953125 6.3125 -7.03125 4.828125 -7.03125 L 5.734375 -2.828125 L 1.640625 -3.359375 Z';
const outline=contour+' M -2.125 3.8125 L 1.453125 2.734375 Z '+contour;
const placement='<use xlink:href="#glyph-0-0" x="2.989" y="9.794"/>';
const rule='<path stroke-width="0.44" d="'+contour+'"/>';
function sample(d:string,old=false) {
  const tag=old?'symbol':'g';
  return '<svg viewBox="0 0 12.4 18.3"><defs><'+tag+' id="glyph-0-0"><path'+(old?' style="stroke:none;"':'')+' d="'+d+'"/></'+tag+'></defs>'+
    '<g fill="rgb(0%, 0%, 0%)">'+placement+'</g>'+rule+'</svg>';
}

test('compact TeX paths reconstruct all coordinates exactly and preserve native and screen strokes',()=>{
  for(const old of [false,true])for(const font of ['cm-ams','cm-bea'] as const){
    const original=colorMathSvg(screenMathSvg(sample(outline,old),font),'#141413');
    const output=compactMathSvg(original);
    assert.ok(output.length<original.length);
    assert.ok(output.includes(rule)&&output.includes(placement));
    assert.ok(output.includes('viewBox="0 0 12.4 18.3"') && output.includes('#141413'));
    const path=output.match(/transform="scale\(\.015625\)" d="([^"]+)"/);
    assert.ok(path);
    assert.deepEqual(decode(path[1]),outline.split(' ').map(t=>Number.isNaN(Number(t))?t:Number(t)));
    if(font==='cm-ams')assert.doesNotMatch(output,/grid64|@media/);
    else {
      assert.match(output,/class="math-screen-glyph grid64"/);
      assert.match(output,/@media screen\{\.math-screen-glyph\.grid64\{stroke-width:2\.56\}/);
      assert.equal(2.56/64,0.04);
    }
    assert.equal(compactMathSvg(output),output);
  }
});

test('unknown geometry, existing transforms and non-binary Cairo coordinates are preserved verbatim',()=>{
  for(const d of ['M 0 0',outline.replace('4.359375','4.359374'),outline.replace(' C ',' Q '),outline+' L 3',outline.replace(' L ',' l ')]){
    const s=sample(d);
    assert.equal(compactMathSvg(s),s);
  }
  const s=sample(outline);
  for(const alt of [s.replace('<path d=', '<path transform="scale(2)" d='),s.replace('id="glyph','id="rule'),s.replace('<path d=','<path stroke="blue" d=')]){
    assert.equal(compactMathSvg(alt),alt);
  }
});
