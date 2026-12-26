import type {ReactNode} from 'react';
import type {PublicEntry} from './content';
import {entryUrl} from './model';
import {MathLabel} from './MathLabel';

export function CourseChapter({id,title,open,children}:{
  id:string; title:string; open?:boolean; children:ReactNode;
}) {
  const prefix=title.match(/^第\d+章　/)?.[0] ?? '';
  return <details className="lecture-toc-chapter" id={id} open={open}>
    <summary>{prefix}<MathLabel text={title.slice(prefix.length)}/></summary>
    {children}
  </details>;
}

// The page is the reference's own page number, never a guessed PDF offset.
export function CourseRow({id,page,resource,children}:{
  id?:string; page?:number; resource?:ReactNode; children:ReactNode;
}) {
  return <div id={id} className="na-line">
    <div>{children}</div>
    <div>{resource}{page!=null&&<>第 {page} 页</>}</div>
  </div>;
}

export function CourseSection({number,title,note,page,status,download,children}:{
  number:string; title:string; note?:PublicEntry; page?:number; status?:string;
  download?:boolean; children?:ReactNode;
}) {
  const resource=note?.attachmentPath
    ? <a aria-label={'§'+number+' PDF'} href={'/files/'+note.attachmentPath} download={download}>PDF</a>
    : !note&&page==null?'待编写':null;
  const label=<>§{number} <MathLabel text={title}/></>;
  return <CourseRow id={'section-'+number.replace('.','-')} page={page} resource={resource}>
    {note?<a href={entryUrl(note)+'/'}>{label}</a>:label}
    {status&&<span className="sr-only">{status}</span>}
    {children}
  </CourseRow>;
}

// Both analysis textbooks distribute a single PDF per chapter. Keep it next
// to the exercises and render the mathematical section titles through LaTeX.
export function TextbookRows({chapter,sections,notes,prefix,pdfLabel,optional=[]}:{
  chapter:number; sections:[string,number][]; notes:Map<string,PublicEntry>; prefix:string;
  pdfLabel:string; optional?:string[];
}) {
  const practice=notes.get(prefix+'-practice.md');
  const pdf=notes.get(prefix+'-s1.md')?.attachmentPath;
  return <>
    {sections.map(([title,page],i)=>{
      const number=chapter+'.'+(i+1);
      const note=notes.get(prefix+'-s'+(i+1)+'.md');
      const label=<>§{number}{optional.includes(number)?'∗':''} <MathLabel text={title}/></>;
      return <CourseRow key={number} id={'section-'+chapter+'-'+(i+1)} page={page}>
        {note?<a href={entryUrl(note)+'/'}>{label}</a>:label}
      </CourseRow>;
    })}
    {(practice||pdf)&&<CourseRow resource={pdf&&<a href={'/files/'+pdf} download aria-label={pdfLabel}>整章 PDF</a>}>
      {practice?<a href={entryUrl(practice)+'/'}>{practice.title}</a>:'本章讲义'}
    </CourseRow>}
  </>;
}
