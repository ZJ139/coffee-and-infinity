"""Build the Chinese course handouts from the same Markdown used on Pages.
Run in the repository with Python 3, Pandoc, XeLaTeX and xeCJK installed.
"""
from pathlib import Path
import re, subprocess, sys, json
from urllib.parse import quote, urljoin

root = Path(__file__).resolve().parents[1]
notes = root / 'content/notes/numerical-analysis'
catalog = json.loads((root/'src/numericalAnalysisCatalog.json').read_text())
chapters = {c['number']:c['title'] for c in catalog['chapters']}
site = json.loads((root/'site.config.json').read_text())['siteUrl']
preamble = r"""\documentclass[11pt,a4paper]{article}
\usepackage[margin=23mm,footskip=11mm]{geometry}
\usepackage{amsmath,amssymb}
\usepackage{xeCJK}
\setmainfont{Latin Modern Roman}
\setCJKmainfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]
\setCJKsansfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf]
\xeCJKsetup{PunctStyle=quanjiao,CheckSingle=true}
\usepackage{setspace}\setstretch{1.12}
\setlength{\parindent}{2em}\setlength{\parskip}{3pt}
\usepackage{titlesec,enumitem,booktabs,array,calc,needspace,graphicx,longtable}
\usepackage[unicode,hidelinks,linktoc=all]{hyperref}
\usepackage{bookmark,fancyhdr}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small 数值分析讲义}\fancyhead[R]{\small @CHAPTER@}
\fancyfoot[C]{\thepage}\setlength{\headheight}{14pt}
\renewcommand{\headrulewidth}{0.3pt}
\titleformat{\section}{\centering\fontsize{14.4}{20}\selectfont\bfseries}{}{0pt}{}
\titleformat{\subsection}{\normalsize\bfseries}{}{0pt}{}
\titlespacing*{\section}{0pt}{17pt}{9pt}\titlespacing*{\subsection}{0pt}{12pt}{6pt}
\setcounter{secnumdepth}{0}\setcounter{tocdepth}{1}
\renewcommand{\contentsname}{本节目次}
\widowpenalty=10000\clubpenalty=10000\displaywidowpenalty=10000
\allowdisplaybreaks[0]\raggedbottom\emergencystretch=2em
\providecommand{\tightlist}{\setlength{\itemsep}{3pt}\setlength{\parskip}{0pt}}
\hypersetup{pdftitle={@TITLE@},pdfsubject={数值分析},pdfauthor={Coffee \& Infinity}}
\begin{document}
\begin{center}
{\LARGE\bfseries @TITLE@\par}\vspace{6pt}
{\large @CHAPTER@\par}\vspace{5pt}
{\small Endre S\"uli \& David F. Mayers\quad \textit{An Introduction to Numerical Analysis}\quad 2003\par}
\end{center}
\vspace{.6em}
"""
def convert(text):
    # The browser may wrap at a plain space. Keep the full em in print.
    text=re.sub(r'^(\*\*(?:例|定理|定义) [^*\n]+\*\*) ',r'\1　',text,flags=re.M)
    def figure(m):
        return (r'\begin{center}\begin{minipage}{.90\linewidth}\centering'+'\n'+
                r'\includegraphics[width=\linewidth,height=.265\textheight,keepaspectratio]{print/numerical-analysis-figures/'+m[1]+'.pdf}\n'+
                r'\par\smallskip\small '+convert(m[2]).strip()+r'\end{minipage}\end{center}')
    # Local links in a downloaded PDF must still point to the published course.
    def absolute_link(m):
        return ']('+quote(urljoin(site,m[1]),safe=':/#?&=%-')+')'
    text=re.sub(r'\]\(/((?:notes|math|cs)/[^)\s]*)\)',absolute_link,text)
    figures=[]
    def mark(m):
        figures.append(figure(m))
        return f'NUMFIG{len(figures)}END'
    text=re.sub(r'!\[.*?\]\(/figures/numerical-analysis/([\w-]+)\.svg\)\n\n(图 [^\n]+)',mark,text)
    result=subprocess.run(['pandoc','-f','markdown+tex_math_dollars+raw_tex','-t','latex','--wrap=none','--shift-heading-level-by=-1'],input=text,capture_output=True,text=True,check=True).stdout
    for i,fig in enumerate(figures,1):
        result=result.replace(f'NUMFIG{i}END',fig)
    result=re.sub(r'\\(sub)?section\{',lambda m:r'\Needspace{6\baselineskip}'+m[0],result)
    result=result.replace(r'\Needspace{6\baselineskip}\section{1.4.7 ',r'\Needspace{11\baselineskip}\section{1.4.7 ')
    result=result.replace(r'\begin{longtable}',r'\renewcommand{\arraystretch}{1.2}\begin{longtable}')
    return result

def build(path):
    _,meta,text=path.read_text().split('---',2)
    title=re.search('^title: "(.+)"$',meta,re.M)[1]
    stem=Path(re.search('^attachment: "(.+)"$',meta,re.M)[1]).stem
    n=re.fullmatch(r'ch(\d+)-s(\d+)',path.stem)
    chapter='课程导读与知识框架' if not n else '第'+str(int(n[1]))+'章　'+chapters[int(n[1])]
    opening=text.split('**本节目次**')[0].strip()
    body=text[text.index('\n## '):].strip().rsplit('\n\n',1)[0]
    source=preamble.replace('@CHAPTER@',chapter).replace('@TITLE@',title)
    # The final short exercise and its proof belong on the same page.
    if path.stem in ('ch05-s9','ch05-s10','ch06-s1','ch06-s2','ch06-s4'):
        body=body.replace('\n### 问题 D', '\n\\Needspace{26\\baselineskip}\n\n### 问题 D')
    # Keep the error table and the headings followed by another heading together.
    room={
        'ch06-s2': [('## 6.2.6 ',11)],
        'ch06-s3': [('**表 6.1 校算**',21),('### 问题 C',30)],
        'ch06-s5': [('## 6.5.7 ',11)],
        'ch06-s6': [('## 6.6.3 ',11)],
        'ch07-s2': [('## 7.2.5 ',11)],
        'ch07-s3': [('## 7.3.6 ',13)],
        'ch07-s5': [('### 问题 D',23)],
        'ch07-s6': [('## 7.6.6 ',12), ('### 问题 D',24)],
        'ch07-s7': [('## 7.7.4 ',19), ('## 7.7.5 ',12)],
        'ch07-s8': [('### 问题 D',22)],
        'ch08-s1': [('### 问题 C',14)],
        'ch08-s2': [('**定义 8.1',11), ('## 8.2.8 ',13), ('### 问题 D',27)],
        'ch08-s3': [('## 8.3.6 ',13), ('### 习题 8.11',17), ('### 问题 D',26)],
        'ch08-s5': [('**怎样独立核定最佳误差？**',12), ('### 问题 B',13)],
        'ch08-s6': [('### 问题 D',24)],
        'ch09-s1': [('### 问题 C',34)],
        'ch09-s2': [('**定义 9.1',11), ('## 9.2.3 ',11), ('## 9.2.4 ',12), ('### 问题 D',23)],
        'ch09-s3': [('从 $n=0$ 开始',9), ('## 9.3.5 ',12)],
        'ch09-s4': [('误差可由定理 9.2',9), ('### 问题 D',20)],
        'ch09-s5': [('将例 9.6 的基',8), ('在零点附近',8), ('### 问题 C',30)],
        'ch09-s6': [('## 9.6.5 ',12), ('### 问题 D',23)],
        'ch10-s1': [('### 问题 D',28)],
        'ch10-s2': [('## 10.2.4 ',13), ('相邻项消去',6), ('### 问题 D',20)],
        'ch10-s4': [('中间一项等于零',9)],
        'ch10-s5': [('故教材式 (10.24)',11), ('## 10.5.5 ',16), ('### 问题 B',15), ('### 问题 C',24)],
        'ch10-s6': [('设新权下的',11), ('收集每个读数',10), ('差 $p-',7), ('第一式减第三式',8), ('## 10.6.4 ',13), ('### 问题 B',16), ('### 问题 C',20)],
        'ch10-s7': [('### 问题 C',19)],
        'ch11-s1': [('## 11.1.3 ',13), ('### 问题 D',24)],
        'ch11-s2': [('## 11.2.4 ',13), ('在每段内部',8), ('### 问题 D',25)],
        'ch11-s3': [('两种写法在',11), ('对非零向量',10), ('## 11.3.5 ',13), ('### 问题 D',25)],
        'ch11-s4': [('这里消去的是',8), ('## 11.4.6 ',13), ('### 问题 D',24)],
        'ch11-s5': [('左端条件立即',8), ('## 11.5.5 ',12), ('### 问题 C',23)],
        'ch11-s6': [('中心的高度是',13), ('现在要求插值',12), ('**证明**　设只占',10)],
        'ch11-s7': [('要把上式关于',8)],
        'ch12-s1': [('**例 12.1',10), ('## 12.1.5 ',14), ('### 习题 12.3',18), ('### 问题 D',22)],
        'ch12-s2': [('一般的**单步法**',5), ('**利用初值收紧上界**',9), ('## 12.2.6 ',24), ('### 问题 D',17)],
        'ch12-s4': [('## 12.4.5 ',15), ('### 问题 D',20)],
        'ch12-s5': [('## 12.5.5 ',14), ('## 12.5.6 ',17), ('### 问题 D',24)],
        'ch12-s8': [('## 12.8.3 ',17), ('由此逐次得到',9), ('### 习题 12.12',16)],
        'ch12-s9': [('再看两人各自',9), ('写 $\\Delta_i',10), ('取 $\\alpha=1$ 后',9)],
        'ch12-s10': [('所以相平面上',11), ('## 12.10.6 ',17), ('### 问题 D',22)],
        'ch12-s11': [('**表 12.1 校算**',26), ('置 $u=1-',10), ('### 问题 D',26)],
        'ch12-s12': [('## 12.12.4 ',18), ('代入两级高斯法',11), ('### 问题 C',15)],
        'ch12-s13': [('换用隐式中点法',10), ('### 问题 C',18)],
        'ch13-s1': [('取 $s=0$',7)],
        'ch13-s2': [('**证明**　按带拉格朗日',9), ('初始 $p_1',8)],
        'ch13-s3': [('## 13.3.5 ',14), ('### 习题 13.7',19)],
        'ch13-s4': [('有了这个点',9), ('它在右端',9)],
        'ch13-s5': [('要求各段的',8), ('把已知的端点',11), ('**引理 13.2',11), ('### 问题 C',26)],
        'ch13-s6': [('## 13.6.3 ',13), ('### 习题 13.9',15), ('## 13.6.5 ',13)],
        'ch13-s7': [('**定理 13.9',13), ('再从中点独立',16), ('### 问题 C',21)],
        'ch13-s8': [('**解**　写 $x=x_j$',9), ('**解**　假设',11), ('### 问题 D',23)],
        'ch14-s1': [('在左半段内',6), ('回到图中的',10), ('## 14.1.4 ',13), ('### 问题 D',22)],
        'ch14-s2': [('**定理 14.1',10), ('## 14.2.5 ',14), ('### 问题 D',25)],
        'ch14-s4': [('**定理 14.6',9), ('对于 $u(x)',9), ('### 问题 C',24)],
        'ch14-s5': [('以 $(\\cdot,\\cdot)$',7), ('先在各段上',11), ('## 14.5.4 ',14), ('再令 $W=',8)],
        'ch14-s6': [('**延伸阅读**',8), ('### 问题 D',23)],
    }
    for marker,lines in room.get(path.stem,[]):
        body=body.replace('\n'+marker,'\n\\Needspace{'+str(lines)+'\\baselineskip}\n\n'+marker)
    source+=convert(opening)+'\n\\tableofcontents\n'+convert(body)+'\n\\end{document}\n'
    tex=root/'print'/(stem+'.tex')
    tex.write_text(source)
    work=root/'build'/'numerical-analysis'
    work.mkdir(exist_ok=True,parents=True)
    # A new contents page can shift the page numbers on the second pass.
    for run in range(4):
        result=subprocess.run(['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error','-output-directory='+str(work),str(tex)],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        if result.returncode:
            raise RuntimeError(result.stdout[-2200:])
        log=(work/(stem+'.log')).read_text(errors='replace')
        if run and 'Label(s) may have changed' not in log and 'Rerun to get' not in log:
            break
    else:
        raise ValueError((stem,'目录或交叉引用未收敛'))
    warnings=[l for l in log.splitlines() if re.search(r'Missing character:|Overfull \\[hv]box|undefined references',l)]
    if warnings: raise ValueError((stem,warnings))
    pdf=notes/(stem+'.pdf')
    pdf.write_bytes((work/pdf.name).read_bytes())
    print(pdf.name, pdf.stat().st_size,flush=True)

if __name__=='__main__':
    choices=sys.argv[1:] or ['introduction',*sorted(x.stem for x in notes.glob('ch*.md'))]
    for key in choices: build(notes/(key+'.md'))
