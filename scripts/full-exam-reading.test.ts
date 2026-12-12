import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import {inflateSync} from 'node:zlib';

const years=Array.from({length:7},(_,i)=>2020+i);
const page=(year:number)=>readFileSync(`public/english/full-exams/${year}.html`,'utf8');
const data=(html:string,id:string)=>JSON.parse(html.match(new RegExp(`<script id="${id}" type="application/json">([\\s\\S]*?)</script>`))![1]);

// Run the actual inline app and its storage/event handlers; browser QA covers layout.
function app(html:string, storage=new Map<string,string>()) {
  const elements=new Map<string,any>(),handlers:Record<string,Array<(e:any)=>void>>={};
  const element=(key:string):any=>{
    if(!elements.has(key))elements.set(key,{innerHTML:'',textContent:'',hidden:false,style:{},dataset:{},disabled:false,
      classList:{toggle(){},contains(){return false;}},setAttribute(){},addEventListener(){},
      showModal(){},close(){},focus(){},scrollIntoView(){},replaceChildren(){}});
    return elements.get(key);
  };
  for(const id of ['exam-data','full-data'])element('#'+id).textContent=JSON.stringify(data(html,id));
  const context=vm.createContext({document:{getElementById:(id:string)=>element('#'+id),querySelector:element,querySelectorAll:()=>[],
    addEventListener:(type:string,fn:(e:any)=>void)=>{(handlers[type]??=[]).push(fn);}},
    window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v)},
    structuredClone,matchMedia:()=>({matches:false}),setTimeout,URL,Blob});
  for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],context);
  function click(dataset:Record<string,string>){
    const b={dataset,disabled:false,classList:{contains:()=>false},hasAttribute:(a:string)=>Object.hasOwn(dataset,a.slice(5).replace(/-([a-z])/g,(_,c:string)=>c.toUpperCase()))};
    for(const fn of handlers.click)fn({target:{closest:()=>b}});
  }
  return {click,element,storage,markup:()=>element('#fullContent').innerHTML as string,confirm:()=>element('#dialogOK').onclick()};
}

for(const year of years)test(`${year}: paired translations, review visibility and saved answers`,()=>{
  const html=page(year),full=data(html,'full-data'),a=app(html);
  assert.equal(full.reading.length,4);
  for(const [i,t] of full.reading.entries()){
    assert.ok(t.paragraphs.every((p:string)=>!p.includes('pink-evidence')));
    for(const q of t.questions)assert.ok(t.evidence.some((e:any)=>e.number===q.number),`Missing evidence for ${year} question ${q.number}`);
    for(const e of t.evidence)assert.ok(t.paragraphs[e.paragraph].includes(e.text));
    assert.equal(t.translations.length,t.paragraphs.length);
    assert.equal(t.vocabulary.length,t.paragraphs.length);
    assert.ok(t.vocabulary.flat().length>=5);
    for(const [pi,entries] of t.vocabulary.entries())for(const v of entries){
      assert.ok(t.paragraphs[pi].includes(v.word),`${year} T${i+1} P${pi+1}: ${v.word}`);
      assert.ok(t.translations[pi].includes(v.meaning));
    }
    a.click({section:'reading'+(i+1)});
    assert.doesNotMatch(a.markup(),/class="(?:vocab-word|evidence-line)"/);
    assert.equal((a.markup().match(/data-ftranslation=/g)||[]).length,t.paragraphs.length);
    a.click({ftranslation:'0'});
    assert.match(a.markup(),/aria-expanded="true" aria-controls="reading/);
    assert.doesNotMatch(a.markup(),/class="(?:vocab-word|evidence-line)"/);
    a.click({freveal:''});assert.match(a.markup(),/class="vocab-word"/);
    a.click({fall:''});assert.match(a.markup(),/class="evidence-line"/);
    a.click({ftranslateall:''});
    assert.equal((a.markup().match(/lang="zh-CN" hidden/g)||[]).length,0);
    assert.match(a.markup(),/lang="zh-CN">[^]*?class="vocab-word"/);
    a.click({fall:''});assert.doesNotMatch(a.markup(),/class="(?:vocab-word|evidence-line)"/);
    a.click({fopt:'1'});
    const saved=JSON.parse(a.storage.get(`coffee-infinity-exam-${year}-v1`)!);
    assert.equal(saved.sections['reading'+(i+1)].session.picks[0],1);
    assert.equal(saved.sections['reading'+(i+1)].session.viewed.length,5);
    a.click({fsubmit:''});a.confirm();
    assert.doesNotMatch(a.markup(),/class="(?:vocab-word|evidence-line)"/);
    const reloaded=app(html,a.storage);reloaded.click({section:'reading'+(i+1)});
    assert.doesNotMatch(reloaded.markup(),/class="(?:vocab-word|evidence-line)"/);
    assert.match(reloaded.markup(),/已提交并保存/);
  }
  a.click({section:'partB'});assert.doesNotMatch(a.markup(),/data-ftranslation=/);
  a.click({section:'translation'});assert.match(a.markup(),/参考译文/);
  a.click({section:'writing'});assert.match(a.markup(),/参考范文/);
});

test('overlapping highlights preserve text, escape HTML and respect English word boundaries',()=>{
  const ctx=vm.createContext({esc:(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))});
  vm.runInContext(page(2023).match(/function annotateReading[\s\S]*?(?=function readingParagraph)/)![0],ctx);
  const out=vm.runInContext(`annotateReading('Credit accredited credit <script>',[{word:'credit',meaning:'信用'}],['Credit accredited'])`,ctx);
  assert.equal((out.match(/class="vocab-word"/g)||[]).length,2);
  assert.match(out,/<mark class="evidence-line"><span class="vocab-word"/);
  assert.equal(out.replace(/<[^>]*>/g,''),'Credit accredited credit &lt;script&gt;');
});


// Check the embedded glyphs directly so system fallback cannot mask a missing
// English glyph, and the offline pages never bundle Chinese glyphs again.
function woffHasGlyph(bytes:Buffer,code:number):boolean {
  for(let i=0;i<bytes.readUInt16BE(12);i++){
    const pos=44+i*20;
    if(bytes.toString('ascii',pos,pos+4)!=='cmap')continue;
    const offset=bytes.readUInt32BE(pos+4),size=bytes.readUInt32BE(pos+8),rawSize=bytes.readUInt32BE(pos+12);
    const raw=bytes.subarray(offset,offset+size),cmap=size<rawSize?inflateSync(raw):raw;
    for(let j=0;j<cmap.readUInt16BE(2);j++){
      const sub=cmap.readUInt32BE(8+j*8);
      if(cmap.readUInt16BE(sub)===12){
        for(let k=0;k<cmap.readUInt32BE(sub+12);k++){
          const group=sub+16+k*12,start=cmap.readUInt32BE(group),end=cmap.readUInt32BE(group+4);
          if(code>=start&&code<=end&&cmap.readUInt32BE(group+8)+code-start!==0)return true;
        }
        continue;
      }
      if(cmap.readUInt16BE(sub)!==4)continue;
      const count=cmap.readUInt16BE(sub+6)/2,ends=sub+14,starts=ends+count*2+2,deltas=starts+count*2,ranges=deltas+count*2;
      for(let k=0;k<count;k++){
        const start=cmap.readUInt16BE(starts+k*2),end=cmap.readUInt16BE(ends+k*2);
        if(code<start||code>end)continue;
        const delta=cmap.readInt16BE(deltas+k*2),range=cmap.readUInt16BE(ranges+k*2);
        if(!range)return ((code+delta)&65535)!==0;
        const glyph=cmap.readUInt16BE(ranges+k*2+range+(code-start)*2);
        return glyph!==0&&((glyph+delta)&65535)!==0;
      }
    }
  }
  return false;
}
for(const year of [...years,'index'])test(`${year}: embed English and digits in both weights, use system fonts for Chinese`,()=>{
  const html=readFileSync(`public/english/full-exams/${year}.html`,'utf8');
  const css=html.match(/<style>([\s\S]*?)<\/style>/)![1];
  assert.match(css,/:root\{[^}]*font-family:ExamLatin,[^;}]*\bsystem-ui\b/);
  const faces=[...css.matchAll(/@font-face\{([^}]+)\}/g)].map(m=>m[1]);
  assert.deepEqual(faces.map(face=>face.match(/font-weight:(\d+)/)?.[1]).sort(),['400','700']);
  const plain=html.replace(/data:[^;\s]+;base64,[A-Za-z0-9+/=]+/g,'');
  const chinese=new Set(plain.match(/\p{Script=Han}/gu));
  assert.ok(chinese.size>0);
  for(const face of faces){
    assert.match(face,/font-family:ExamLatin;/);
    assert.match(face,/unicode-range:U\+0000-024F,U\+2000-22FF;/);
    const font=Buffer.from(face.match(/data:font\/woff;base64,([A-Za-z0-9+/=]+)/)![1],'base64');
    for(let code=32;code<=126;code++)assert.ok(woffHasGlyph(font,code),`Missing ASCII ${code} in ${year}`);
    for(const char of chinese)assert.ok(!woffHasGlyph(font,char.codePointAt(0)!),`Embedded Han glyph ${char} in ${year}`);
  }
});
