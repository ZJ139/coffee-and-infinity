import test from 'node:test';
import assert from 'node:assert/strict';
import {compactFormulaSvg} from '../src/compactFormulaSvg';

test('Cairo path compression preserves every command, coordinate, reference and paint',()=>{
  const d='M 0.25 -3.84375 L 10.125 0.015625 C 70.25 0 -0.015625 -0.8125 1 2 Z M 5 -1 ';
  const group='<g fill="#141413" color="#141413" fill-opacity="1">';
  const use=(n:number)=>'<use xlink:href="#glyph-0-'+n+'" x="'+n+'.25" y="4.5"/>';
  const src='<svg viewBox="0 0 21 33">\n<path d="'+d+'"/>\n'+[0,1,2].map(i=>group+use(i)+'</g>').join('\n')+'</svg>';
  const out=compactFormulaSvg(src);
  const tokens=(s:string)=>s.match(/[MLCZ]|-?(?:\d*\.)?\d+/g)!.map(t=>isNaN(+t)?t:Number(t));
  assert.deepEqual(tokens(out.match(/ d="([^"]+)"/)![1]),tokens(d));
  assert.ok(out.startsWith('<svg viewBox="0 0 21 33">'));
  assert.ok(out.endsWith(group+use(0)+use(1)+use(2)+'</g></svg>'));
  assert.equal(compactFormulaSvg(out),out);
  const special='<svg><path d="M 0.2 -1e-4 A 2 2 0 0 1 1 3"/><g opacity="0.1">'+use(0)+'</g><g opacity="0.1">'+use(1)+'</g></svg>';
  assert.equal(compactFormulaSvg(special),special);
  assert.equal(compactFormulaSvg('<svg><text>   </text></svg>'),'<svg><text>   </text></svg>');
});
