const courses={
  all:['后续数学课程合订版',294,322],
  'real-functions':['实变函数',22,30],
  'real-functions-v1':['实变函数-v1',31,40],
  'complex-functions':['复变函数',48,48],
  'abstract-algebra':['抽象代数',30,33],
  'differential-geometry':['微分几何',42,50],
  'ordinary-differential-equations':['常微分方程',15,15],
  'numerical-analysis':['数值分析',106,106],
} as const;

const readerUrl=(slug:keyof typeof courses)=>'/knowledge/'+slug+'.html';

// The stable reading URL works for both local and offloaded books. Downloads
// stay in the course directories, where the build installs the offline loader.
export function HomeReaderLink(){
  const [,sections,cards]=courses.all;
  return <nav data-knowledge-reader="all" aria-label="数学知识阅读器">
    <a className="knowledge-entry home-reader" data-open-reader="true" href={readerUrl('all')} target="_blank" rel="noopener">
      <span className="knowledge-intro">
        <span className="home-reader-title">数学知识阅读器</span>
        <span className="knowledge-count">{sections} 节 · {cards} 张知识卡</span>
      </span>
      <span className="home-reader-action">打开合订版</span>
    </a>
  </nav>;
}

export function KnowledgeReaderLinks({slug}:{slug:keyof typeof courses}){
  const [name,sections,cards]=courses[slug];
  const href=readerUrl(slug);
  return <nav className="knowledge-entry" data-knowledge-reader={slug} aria-label={name+'知识阅读器'}>
    <div className="knowledge-intro">
      <a data-open-reader="true" href={href} target="_blank" rel="noopener">
        <svg viewBox="0 0 32 32" aria-hidden="true" width="31" height="31">
          <path d="M2 7Q9 5 16 10Q23 5 30 7V25Q23 23 16 28Q9 23 2 25ZM16 10V28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
          <path d="M20 5l6-1v14l-3-2.6-3 3Z" fill="#D97757"/>
        </svg>
        <span>{slug==='all'?'知识阅读器 · 合订版':'知识阅读器'}</span>
      </a>
      <span className="knowledge-count">{sections} 节 · {cards} 张知识卡</span>
    </div>
    <a className="knowledge-download" href={href} download={name+'_知识阅读器.html'}>下载网页版</a>
  </nav>;
}
