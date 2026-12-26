// Cairo's TeX glyph outlines use a binary grid. Express each path in exact
// grid units and apply its inverse scale once. No rounding or curve fitting.
// Accept only explicitly recognised commands, preserving all other paths.
function gridPath(d) {
  if (!/^M[ 0-9.MLCZ-]+$/.test(d)) return;
  const tokens=d.trim().split(/ +/);
  let x=0, y=0, prev='', result='';
  for(let i=0;i<tokens.length;) {
    const cmd=tokens[i++];
    if(cmd==='Z') {
      if(i<tokens.length && tokens[i]!=='M') return;
      result+='Z';
      prev='Z';
      continue;
    }
    if(cmd!=='M' && cmd!=='L' && cmd!=='C') return;
    const count=cmd==='C'?6:2;
    const args=[];
    let nx=0,ny=0;
    for(let k=0;k<count;k++) {
      const token=tokens[i++];
      if(!token || !/^-?\d{1,4}(?:\.\d{1,6})?$/.test(token)) return;
      const n=Number(token)*64;
      if(!Number.isInteger(n)) return;
      if(k%2===0) nx=n;
      else ny=n;
      // In a relative cubic all three control/endpoint pairs share the
      // same origin. M stays absolute to reset the origin of each contour.
      args.push(cmd==='M'?n:n-(k%2?y:x));
    }
    result+=cmd==='M'?'M':prev===cmd?' ':cmd.toLowerCase();
    result+=args.join(' ');
    prev=cmd;
    x=nx;y=ny;
  }
  return result.replaceAll(' -','-');
}

export function compactMathSvg(svg) {
  // Only exported glyph definitions are eligible, never rules, masks,
  // placement <use>s, the viewport, or a path with an existing transform.
  const weight='.math-screen-glyph{stroke:currentColor;stroke-width:0.04;';
  const screen=svg.includes('@media screen{'+weight);
  let scaledScreen=false;
  const output=svg.replace(/(<(g|symbol)\b[^>]*\bid="glyph[^"]*"[^>]*>)([\s\S]*?)(<\/\2>)/g,
    (whole,open,_tag,body,close)=>{
      if(body.replace(/<path\b[^>]*\/>/g,'').trim())return whole;
      return open+body.replace(/<path( class="math-screen-glyph")?( style="stroke:\s*none;?")? d="([^"]+)"\s*\/>/g,
        (original,styled,style,d)=>{
          if(styled&&!screen)return original;
          const grid=gridPath(d);
          if(!grid)return original;
          const candidate='<path'+(styled?' class="math-screen-glyph grid64"':'')+(style||'')+
            ' transform="scale(.015625)" d="'+grid+'"/>';
          if(candidate.length>=original.length)return original;
          if(styled)scaledScreen=true;
          return candidate;
        })+close;
    });
  // Maintain the exact 0.04 screen-only stroke while leaving print alone.
  // The extra class overrides only the scaled paths' stroke width.
  const final=scaledScreen?output.replace('@media screen{'+weight,
    '@media screen{.math-screen-glyph.grid64{stroke-width:2.56}'+weight):output;
  return final.length<svg.length?final:svg;
}
