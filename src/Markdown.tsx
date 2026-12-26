import qiuLectureFigureSizes from './qiuLectureFigureSizes.json';
import quadricsFigureSizes from './quadricsFigureSizes.json';
import complexFunctionsFigureSizes from './complexFunctionsFigureSizes.json';
import {createElement,type ReactNode} from 'react';
import ReactMarkdown, {type Components} from 'react-markdown';
import remarkMath from 'remark-math';
import remarkMathLabels from './remarkMathLabels';
import remarkStackedFractions from './stackedFractions';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import remarkHeadingIds from './headingIds';
import remarkDocumentLabels from './documentLabels';
import remarkTableOfContents from './tableOfContents';
import remarkEnglishLayout from './englishLayout';
import remarkReadingAnswerLayout from './readingAnswerLayout';
import rehypeCMBeaMath, {formulaSVGPaddingEm} from './cmBeaMath';
import rehypeCMAmsMath, {rehypeStixTwoMath, rehypeNTMath} from './cmAmsMath';
import type {ArticleMathFont} from './content';
import rehypeMathTypography from './mathTypography';
import rehypeSStyle from './sStyle';
const articleFigureSizes: Record<string,{width:number;height:number}> = {...qiuLectureFigureSizes,...quadricsFigureSizes,...complexFunctionsFigureSizes};
const components: Components = {
  ...Object.fromEntries((['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).map(tag => [
    tag, ({node, children, ...props}: React.ComponentProps<'h2'> & {node?: unknown}) =>
      createElement(tag, props, <span className="heading-label">{children}</span>),
  ])),
  a: ({node, title, children, className, ...props}) => {
    const evidence = title === 'pink-evidence';
    const question = props.href?.match(/^#q(\d+)$/)?.[1];
    return <a {...props} className={[className, evidence ? 'pink-evidence' : '', title === 'PDF 章节直达' ? 'pdf-chapter-link' : ''].filter(Boolean).join(' ') || undefined}
      title={evidence ? (question ? `查看第 ${question} 题解析` : '查看原文对应证据') : title}
      rel="noopener noreferrer">{children}</a>;
  },
  table: ({children}) => <div className="table-scroll" role="region" aria-label="表格，可横向滚动" tabIndex={0}><table>{children}</table></div>,
  img: ({alt, node, ...props}) => Array.isArray(node?.properties.className) && node.properties.className.includes('latex-svg')
    ? <img {...props} alt="" aria-hidden="true"/>
    : props.src === '/writing-prompts/2017-figure.webp' || props.src === '/writing-prompts/2018-figure.webp'
    ? <img {...props} alt={alt || ''} width={1163} height={props.src.includes('2018')?1002:544} className="exam-prompt-figure" loading="lazy"/>
    : typeof props.src === 'string' && /^\/figures\/[A-Za-z0-9/_-]+\.(?:svg|png|webp)$/.test(props.src)
    ? <img {...props} {...articleFigureSizes[props.src]} alt={alt || ''} style={props.src in complexFunctionsFigureSizes ? {maxWidth:articleFigureSizes[props.src].width} : undefined} className="article-figure" loading="lazy" decoding="async"/>
    : <span className="muted">{alt ? `[图片：${alt}]` : '[图片]'}</span>,
};
// A standalone sequence of display-style math fragments wraps only at the
// breaks chosen in the exercise text, without shrinking formula glyphs.
const exerciseComponents: Components = {
  ...components,
  p: ({node, children}) => {
    const equation = node?.children.every(part =>
      part.type === 'text' ? !part.value.trim() :
      part.type === 'element' && Array.isArray(part.properties.className) &&
      part.properties.className.includes('katex')
    ) && node.children.filter(part => part.type === 'element').length > 1;
    return <p className={equation ? 'exercise-equation' : undefined}>{children}</p>;
  },
};

type TextNode = {value?: string; children?: TextNode[]};
const nodeText = (node?: TextNode): string => node?.value ?? node?.children?.map(nodeText).join('') ?? '';
const examWritingComponents: Components = {
  ...components,
  blockquote: ({node,children,...props}) => {
    const text=nodeText(node).trim();
    const kind=text.startsWith('Dear ')?'letter':/^(The picture |In the picture,)/.test(text)?'essay':undefined;
    return <blockquote {...props} className={kind?`exam-writing-${kind}`:undefined}>{children}</blockquote>;
  },
  p: ({node,children,...props}) => <p {...props} className={nodeText(node).startsWith('Yours sincerely,')?'exam-writing-signoff':props.className}>{children}</p>,
};

const readingSections = [
  ['reading-passage', '01', '原文与直译'], ['reading-questions', '02', '逐题作答'],
  ['reading-summary', '03', '全篇总结'],
];


/** Native disclosure blocks for trusted exercise Markdown; no raw HTML or JS required. */
function DailyFoldMarkdown({body,mathFont,pageStyle}:{body:string;mathFont:ArticleMathFont;pageStyle?:'s'}){
  const stack:ReactNode[][]=[[]], labels:string[]=[];
  let buffer:string[]=[], serial=0;
  const add=(node:ReactNode)=>stack[stack.length-1].push(node);
  const flush=()=>{
    const part=buffer.join('\n').trim();buffer=[];
    if(part)add(<Markdown key={serial++} body={part} mathFont={mathFont} pageStyle={pageStyle}/>);
  };
  for(const line of body.split(/\r?\n/)){
    const opening=line.match(/^<!-- daily-fold:(.+) -->$/);
    if(opening){flush();labels.push(opening[1]);stack.push([]);}
    else if(line==='<!-- /daily-fold -->'){
      flush();
      const label=labels.pop();const children=stack.pop();
      if(!label||!children||!stack.length)throw new Error('Unbalanced daily exercise disclosure');
      add(<details key={serial++} className="daily-exercise-fold"><summary>{label}</summary><div className="daily-exercise-fold-body">{children}</div></details>);
    }else buffer.push(line);
  }
  flush();
  if(stack.length!==1)throw new Error('Unclosed daily exercise disclosure');
  return <div className="daily-exercise">{stack[0]}</div>;
}

const inlineComponents:Components={...components,p:({children})=><>{children}</>};

export default function Markdown({body, inline=false, englishCategory, readingAnswers = false, readingComparison = false, exerciseSheet = false, writingExam = false, mathFont = 'cm-bea', pageStyle}: {body: string; inline?:boolean; englishCategory?: string; readingAnswers?: boolean; readingComparison?: boolean; exerciseSheet?: boolean; writingExam?: boolean; mathFont?: ArticleMathFont; pageStyle?: 's'}) {
  if(body.includes('<!-- daily-fold:'))return <DailyFoldMarkdown body={body} mathFont={mathFont} pageStyle={pageStyle}/>;
  const structured = readingAnswers && /^## 一、原文/m.test(body);
  const Container=inline?'span':'div';
  return <Container data-page-style={pageStyle} data-math-font={mathFont} style={{'--math-bleed':`${formulaSVGPaddingEm}em`} as React.CSSProperties} className={`prose${inline ? ' math-label' : ''}${readingAnswers ? ' reading-answers' : ''}${exerciseSheet ? ' exercise-sheet' : ''}`}>
    {structured && <nav className="reading-section-nav" aria-label="阅读解答章节">
      {readingSections.map(([id, number, label]) => <a key={id} href={`#${id}`}><span>{number}</span>{label}</a>)}
    </nav>}
    <ReactMarkdown skipHtml remarkPlugins={[remarkMath, remarkGfm, remarkHeadingIds, remarkDocumentLabels, remarkTableOfContents,
      ...(englishCategory===undefined && !readingAnswers && !writingExam && !inline ? [remarkMathLabels] : []), remarkStackedFractions,
      ...(englishCategory && !structured ? [[remarkEnglishLayout, {category: englishCategory}] as [typeof remarkEnglishLayout, {category: string}]] : []),
      ...(structured ? [[remarkReadingAnswerLayout, {comparison: readingComparison}] as [typeof remarkReadingAnswerLayout, {comparison: boolean}]] : [])]}
      rehypePlugins={[[rehypeKatex, {throwOnError: false, strict: 'ignore', trust: false}], { 'cm-ams': rehypeCMAmsMath, 'cm-bea': rehypeCMBeaMath, 'stix-two': rehypeStixTwoMath, 'nt': rehypeNTMath }[mathFont], rehypeMathTypography, ...(pageStyle === 's' ? [rehypeSStyle] : [])]}
      components={inline ? inlineComponents : exerciseSheet ? exerciseComponents : writingExam ? examWritingComponents : components}>{body}</ReactMarkdown>
  </Container>;
}

