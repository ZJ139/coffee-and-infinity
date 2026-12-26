// Only the final standalone Cairo formula files pass through this serializer.
// Never round coordinates or change the path commands, paint, viewBox or metrics.
export function compactFormulaSvg(svg:string):string {
  if(/<(?:text|tspan|foreignObject)\b/.test(svg))return svg;
  return svg
    .replace(/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*/,'')
    .replace(/>\s+</g,'><')
    .replace(/ d="([MLCZmlcz0-9. -]+)"/g,(_,d:string)=>{
      // SVG path commands and a leading minus are already token delimiters.
      // Ignore all other command sets, in particular arcs and exponent notation.
      const path=d.trim().replace(/(?<![\d.])0\./g,'.')
        .replace(/ *([MLCZmlcz]) */g,'$1').replace(/ +-/g,'-');
      return ' d="'+path+'"';
    })
    // pdftocairo wraps successive uses in identical groups. Coalesce only
    // simple solid paint, never groups with transforms, opacity or clipping.
    .replace(/(<g fill="#[\da-fA-F]{6}"(?: color="#[\da-fA-F]{6}")? fill-opacity="1">)<use [^<>]*\/><\/g>(?:\1<use [^<>]*\/><\/g>)+/g,
      (run:string,open:string)=>run.split('</g>'+open).join(''));
}
