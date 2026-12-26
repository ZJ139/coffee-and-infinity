import type {ArticleMathFont} from './content';
import Markdown from './Markdown';
import {mathLabelParts} from './mathLabelText';

export function InlineMath({tex,mathFont}:{tex:string;mathFont?:ArticleMathFont}) {
  return <Markdown inline mathFont={mathFont} body={'$'+tex+'$'}/>;
}

// Parse only the math spans. A label's surrounding text should never turn
// into a nested anchor, heading, list or other Markdown structure.
export function MathLabel({text,mathFont}:{text:string;mathFont?:ArticleMathFont}) {
  const parts=mathLabelParts(text);
  if (!parts.some(part=>part.math)) return text;
  return <span data-plain-label={text}>{parts.map((part,index)=>
    part.math ? <InlineMath key={index} mathFont={mathFont} tex={part.text}/> : part.text
  )}</span>;
}
