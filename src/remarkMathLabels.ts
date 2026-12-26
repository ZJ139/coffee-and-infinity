import {mathLabelParts} from './mathLabelText';

type Node = {
  type:string;
  value?:string;
  children?:Node[];
  data?:Record<string,unknown>;
};

// Follow remark-math's node structure so both precompilation and the visible
// rendering use the same TeX. Only visit plain text, after heading IDs have
// been assigned. Code, URLs, literal dollar signs and authored math are opaque.
export default function remarkMathLabels(){
  return (tree:Node)=>{
    function walk(node:Node){
      if (!node.children || ['inlineMath','math','code','inlineCode','image','html'].includes(node.type)) return;
      node.children=node.children.flatMap<Node>(child=>{
        if(child.type!=='text'){walk(child);return [child];}
        const value=child.value??'';
        if(value.includes('$')||!/[A-Za-z\p{Script=Greek}ℝℤℕℂℚ]/u.test(value)) return [child];
        const parts=mathLabelParts(value);
        if(!parts.some(p=>p.math))return [child];
        return parts.map(part=>part.math ? {
          type:'inlineMath',value:part.text,
          data:{hName:'span',hProperties:{'data-math-label':''},hChildren:[
            {type:'element',tagName:'code',properties:{className:['language-math','math-inline']},
             children:[{type:'text',value:part.text}]}
          ]}
        } : {type:'text',value:part.text});
      });
    }
    walk(tree);
  };
}
