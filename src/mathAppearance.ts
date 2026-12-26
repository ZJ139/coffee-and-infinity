import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import type {ArticleMathFont} from './content';

// An external <img> cannot inherit text stroke/font weight from the page.
// Put a crisp, centered outline inside the SVG itself, only for screens.
// Keep close to the reference's native Beamer weight: 0.04 PDF pt adds only
// about 0.08 CSS px at a 20px formula size (0.04px per side).
// TeX's paths, positions, viewBox, italic correction and 3pt bleed stay intact.
const screenStyle='@media screen{.math-screen-glyph{stroke:currentColor;stroke-width:0.04;stroke-linejoin:round;paint-order:stroke fill}}';
export const mathAppearanceVersion=createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex').slice(0,16);

export function screenMathSvg(svg:string,font:ArticleMathFont='cm-bea'):string {
  // CM ams already has the reference stem widths, including script sizes.
  if(font==='cm-ams')return svg;
  // Cairo versions use either fill attributes or inline fill declarations.
  // Mirror each paint into color so reused glyphs keep their own ink, including
  // explicitly colored mathematics. Do not rely on SVG2 context-fill support.
  return svg
    // <use> clones a glyph into its shadow tree, without the <defs> ancestor.
    // A class on the path works there; a `defs path` selector silently fails.
    .replace(/(<(?:g|symbol)\b[^>]*\bid="glyph[^"]*"[^>]*>)([\s\S]*?)(<\/(?:g|symbol)>)/g,(_match,start,paths,end)=>start+paths.replace(/<path\b/g,'<path class="math-screen-glyph"')+end)
    .replace(/\bfill="([^"<>]+)"/g,(match,fill)=>fill==='none'?match:`${match} color="${fill}"`)
    .replace(/\bfill:\s*([^;"<>]+)/g,(match,fill)=>fill.trim()==='none'?match:`${match};color:${fill}`)
    .replace(/(<svg\b[^>]*>)/,`$1\n<style>${screenStyle}</style>`);
}

// Cairo exports only paths and glyph references. In path data a command
// letter or a sign starts a new token, even without a separating space.
// Leave unfamiliar syntax alone. No coordinate is rounded or rescaled.
export function compactMathSvg(svg:string):string {
  if(/<(?:text|tspan|foreignObject)\b/i.test(svg))return svg;
  return svg.replace(/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*/,'')
    .replace(/>\s+</g,'><')
    .replace(/ d="([MLCZmlcz\d.\s-]+)"/g,(_,d:string)=>{
      const path=d.trim().replace(/\s*([MLCZmlcz])\s*/g,'$1')
        .replace(/\s+-/g,'-').replace(/(?<![\d.])0\./g,'.');
      return ' d="'+path+'"';
    });
}
