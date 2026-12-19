import type {Blockquote, Paragraph, PhrasingContent, Root, RootContent} from 'mdast';

const textOf = (node: RootContent):string =>
  'value' in node ? node.value : 'children' in node ? node.children.map(textOf).join('') : '';
const english = (node: RootContent) => /[a-z]{2}/i.test(textOf(node)) && !/\p{Script=Han}/u.test(textOf(node));
function attributes(node:RootContent, extra:Record<string,string|string[]>) {
  node.data = {...node.data,hProperties:{...node.data?.hProperties,...extra}};
}
function example(children:Blockquote['children']):Blockquote {
  return {type:'blockquote',children,data:{hName:'div', hProperties:{className:['english-example']}}};
}

// Only template prose contains fill-in slots. Keep the literal brackets when
// copying text, and leave Markdown links, code and sentence analysis alone.
function highlightSlots(paragraph:Paragraph) {
  paragraph.children=paragraph.children.flatMap((part):PhrasingContent[]=>{
    if(part.type!=='text')return [part];
    return part.value.split(/(\[[^\[\]\n]+\])/g).filter(Boolean).map(value=>
      value.startsWith('[') && value.endsWith(']') ? {
        type:'emphasis',data:{hName:'mark',hProperties:{className:['writing-slot']}},
        children:[{type:'text',value}],
      } : {type:'text',value});
  });
}

export default function remarkEnglishLayout({category}:{category:string}) {
  return (tree:Root)=>{
    const output:RootContent[]=[];
    let heading='';
    const nodes=tree.children;
    for(let i=0;i<nodes.length;i++) {
      const node=nodes[i], next=nodes[i+1], after=nodes[i+2];
      if(node.type==='heading')heading=textOf(node);
      if(category==='translation' && node.type==='paragraph' && /^第\s*\d+\s*段$/.test(textOf(node))
         && next?.type==='paragraph' && after?.type==='paragraph' && textOf(after).startsWith('直译')) {
        attributes(node,{className:['paragraph-number']});
        attributes(next,{lang:'en'});
        attributes(after,{className:['translation-note']});
        output.push(example([node,next,after]));
        i+=2;
        continue;
      }
      // Expose each edition's actual column names for the stacked vocabulary
      // layout. Keep the table and its headings intact for print and assistive tech.
      if(category==='translation' && node.type==='table') {
        const [head,...rows]=node.children;
        const columns=head?.children.map(textOf) ?? [];
        if(/^(单词|词语|词／表达)/.test(columns[0] ?? '')) {
          for(const row of rows) row.children.forEach((cell,index)=>{
            if(columns[index])attributes(cell,{'data-column':columns[index]});
          });
        }
      }
      if(node.type==='paragraph' && english(node))attributes(node,{lang:'en'});
      if(node.type==='blockquote') {
        if(category==='writing' && heading==='模板') {
          for(const part of node.children) if(part.type==='paragraph')highlightSlots(part);
        }
        if(english(node))attributes(node,{lang:'en'});
        if(next?.type==='paragraph' && /^(直译|译文)[：　]/.test(textOf(next))) {
          attributes(next,{className:['translation-note']});
          output.push(example([node,next]));
          i++;
          continue;
        }
      }
      output.push(node);
    }
    tree.children=output;
  };
}
