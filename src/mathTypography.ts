// MathML tokens are HTML integration points. A structure inside <mi> or
// <mo> (e.g. the mover in \varlimsup) would be parsed as ordinary HTML.
// Keep the real MathML children and the untouched TeX annotation. The
// operator spacing and accents still require TeX for visual rendering.
function normalizeMathTokens(node:any) {
  if (node.type !== 'element' || node.tagName === 'annotation') return;
  // KaTeX puts named operators, including \operatorname{Li}, in
  // one multi-letter identifier. Products such as AB have separate mi
  // tokens. Preserve explicitly bold variants and single-letter variables.
  if (node.tagName==='mi' && node.children.length===1 &&
      (!node.properties?.mathvariant || node.properties.mathvariant==='normal') &&
      /^[A-Za-z]{2,}$/.test(node.children[0].value??'')) {
    node.properties={...node.properties,'data-math-operator':''};
  }
  if (/^(mi|mo|mn|ms|mtext)$/.test(node.tagName) &&
      node.children.some((child:any) => child.type === 'element')) {
    node.tagName = 'mrow';
    node.properties = {'data-tex-layout':''};
  }
  node.children.forEach(normalizeMathTokens);
}

// Keep punctuation attached to inline math. An SVG scroll box is atomic to
// browser line breaking, which otherwise permits a comma at the next line's
// start or an opening parenthesis alone at the previous line's end.
export default function rehypeMathTypography(){
  return(tree:any)=>{
    function walk(node:any){
      const children=node.children;
      if(!children)return;
      for(let i=0;i<children.length;i++){
        let child=children[i];
        // Remove the temporary label wrapper so the same punctuation
        // and line-breaking rules apply to both kinds of inline math.
        if(child.properties?.['data-math-label']!==undefined && child.children?.length===1 &&
            child.children[0].properties?.className?.includes('katex')){
          child=children[i]=child.children[0];
          child.properties['data-math-label']='';
        }
        if(child.properties?.className?.includes('katex')){
          normalizeMathTokens(child);
          if(node.properties?.className?.includes('katex-display'))continue;
          const before=children[i-1],after=children[i+1];
          const opening=before?.type==='text'?before.value.match(/[（(［\[【《「『]+$/)?.[0]||'':'';
          const closing=after?.type==='text'?after.value.match(/^[，。；：！？、）)］\]】》」』,.;:!?]+/)?.[0]||'':'';
          if(opening||closing){
            if(opening)before.value=before.value.slice(0,-opening.length);
            if(closing)after.value=after.value.slice(closing.length);
            children[i]={type:'element',tagName:'span',properties:{className:['math-inline-group'],style:`--math-punctuation-width:${opening.length+closing.length}em`},children:[
              ...(opening?[{type:'text',value:opening}]:[]),child,...(closing?[{type:'text',value:closing}]:[]),
            ]};
          }
        }else walk(child);
      }
    }
    walk(tree);
  };
}
