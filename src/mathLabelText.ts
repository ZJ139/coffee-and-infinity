/** Inline math in legacy plain-text course labels. New content can always
 * use $...$ explicitly. Keep names, file paths, identifiers and section
 * numbers as text; the caller must leave code, link URLs and math nodes alone. */
type LabelPart = {text:string; math:boolean};

const greek:Record<string,string> = {
  α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'varepsilon',ζ:'zeta',η:'eta',θ:'theta',
  ι:'iota',κ:'kappa',λ:'lambda',μ:'mu',ν:'nu',ξ:'xi',π:'pi',ρ:'rho',σ:'sigma',
  τ:'tau',υ:'upsilon',φ:'varphi',χ:'chi',ψ:'psi',ω:'omega',Γ:'Gamma',Δ:'Delta',
  Θ:'Theta',Λ:'Lambda',Ξ:'Xi',Π:'Pi',Σ:'Sigma',Υ:'Upsilon',Φ:'Phi',Ψ:'Psi',Ω:'Omega',
};
const symbols:Record<string,string> = {
  'Li₂':'\\operatorname{Li}_2', 'Rⁿ':'\\mathbb{R}^{n}', 'Fσ':'F_\\sigma', 'Gδ':'G_\\delta', 'L∞':'L^\\infty',
  'ℝ':'\\mathbb{R}','ℂ':'\\mathbb{C}','ℤ':'\\mathbb{Z}','ℕ':'\\mathbb{N}','ℚ':'\\mathbb{Q}',
};
const operators = 'arcsin|arccos|arctan|sinh|cosh|tanh|coth|sin|cos|tan|cot|sec|csc|exp|log|ln|limsup|liminf|lim|sup|inf|max|min|det|ker|dim|arg|gcd';
const greekLetters=Object.keys(greek).join('');
const token = new RegExp([
  // Skip code, addresses, paths and display blocks. Explicit inline TeX wins.
  /`[^`]*`|https?:\/\/[^\s，。；]+|\/[\w.-]+(?:\/[\w.-]+)+|\$\$[\s\S]*?\$\$/.source+'|',
  String.raw`(?<!\\)\$([^$\n]+)\$|`,
  String.raw`(?<![\p{Script=Latin}\d_\\/.'’])(?:`,
  String.raw`(?:${operators})(?: +[a-z]|\([a-z]\)| *[${greekLetters}])?|`,
  String.raw`Li₂|LU|QR|Fσ|Gδ|L∞|(?<=域\s*)F(?=\s*上)|M(?=\s*矩阵)|(?<=性质\s*)N|B(?=\s*函数)|`,
  String.raw`(?:[a-zA-Zℝℂℤℕℚ][⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵖ]+|[a-zA-Z][₀-₉]+)|`,
  String.raw`(?:[a-z][′″‴']*|[A-Z][′″‴']+)(?:\([a-z]\))?|[ℝℂℤℕℚ${greekLetters}]`,
  String.raw`)(?![\p{Script=Latin}\d_/]|[.'’][\p{Script=Latin}\d])`,
].join(''),'gu');

function asTeX(value:string):string {
  if (greek[value]) return '\\'+greek[value];
  if (symbols[value]) return symbols[value];
  if (/^[a-z]{2}/.test(value)) {
    const argument=greek[value.slice(-1)];
    return argument ? '\\'+value.slice(0,-1).trimEnd()+'\\'+argument : '\\'+value;
  }
  const suffix=value.slice(1);
  const base=symbols[value[0]] ?? value[0];
  if (/^[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵖ]/.test(suffix)) return base+'^{'+suffix.normalize('NFKC')+'}';
  if (/^[₀-₉]/.test(suffix)) return base+'_{'+suffix.normalize('NFKC')+'}';
  return value.replaceAll('′',"'").replaceAll('″',"''").replaceAll('‴',"'''");
}

export function mathLabelParts(text:string):LabelPart[] {
  const parts:LabelPart[]=[];
  let at=0;
  for (const match of text.matchAll(token)) {
    const [value,tex]=match;
    const i=match.index;
    if (!tex && /^[`$/]|^https?:/.test(value)) continue;
    // A single letter embedded in an English phrase is usually an article,
    // an initial or a list label, not a variable.
    if (/^[a-z]$/.test(value)) {
      const before=text.slice(0,i), after=text.slice(i+1);
      if (/[a-zA-Z]\s+$/.test(before) || /^\s+[a-zA-Z]{2}/.test(after) ||
          (/[（(]$/.test(before) && /^[)）]/.test(after)) ||
          (value==='p' && /^\.\s*\d/.test(after))) continue;
    }
    if (value==='B' && /(?:问题|习题|题目|附录)\s*$/.test(text.slice(0,i))) continue;
    if (at<i) parts.push({text:text.slice(at,i),math:false});
    const previous=parts.at(-1);
    if (!tex && previous?.math && at===i) previous.text+=' '+asTeX(value);
    else parts.push({text:tex ?? asTeX(value),math:true});
    at=i+value.length;
  }
  if (at<text.length) parts.push({text:text.slice(at),math:false});
  return parts;
}
