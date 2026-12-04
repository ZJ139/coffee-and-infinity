#!/usr/bin/env python3
"""Build the PDF from the same Markdown as the website; requires Pandoc and XeLaTeX."""
from pathlib import Path
import argparse, re, subprocess
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'print/english'; OUT.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--year',type=int,choices=[2017,2018],default=2017)
YEAR=parser.parse_args().year
REVISION={2017:'2026年12月1日',2018:'2026年12月4日'}[YEAR]
WRITING_TITLES={2017:['小作文 · 推荐景点','大作文 · 有书与读书'],2018:['小作文 · 邀请参加毕业典礼','大作文 · 选课进行时']}[YEAR]
fragment_number=0
def esc(s):
 return ''.join({'\\':r'\textbackslash{}','&':r'\&','%':r'\%','$':r'\$','#':r'\#','_':r'\_','{':r'\{','}':r'\}','~':r'\textasciitilde{}','^':r'\textasciicircum{}'}.get(c,c) for c in s)
def tex(md,compact=False):
 global fragment_number
 fragment_number+=1
 md=md.replace('①','（1）').replace('②','（2）').replace('③','（3）').replace('⋯','……').replace('≠','不等于')
 if compact:
  def table_list(m):
   lines=m[0].strip().splitlines();headers=[c.strip() for c in lines[0].strip('|').split('|')]
   return '\n\n'+'\n\n'.join('；'.join(h+'：'+v.strip() for h,v in zip(headers,line.strip('|').split('|'))) for line in lines[2:])+'\n\n'
  md=re.sub(r'(?m)^\|[^\n]+\n\|[ :|\-]+\n(?:\|[^\n]+(?:\n|$))+',table_list,md)
 md=re.sub(r'\[([^\]]+)\]\(#[^ )]+ "pink-evidence"\)',lambda m:r'\hl{'+esc(m[1])+'}',md)
 md=re.sub(rf'!\[[^\]]*\]\(/writing-prompts/{YEAR}-figure.webp\)',lambda _:r'\begin{center}\includegraphics[width=.50\linewidth]{'+str(YEAR)+r'-figure.png}\end{center}',md)
 md=re.sub(r'\]\((/[^ )]+)',r'](https://zj139.github.io/coffee-and-infinity\1',md)
 md=re.sub(r'\[([^\]]+)\]\(#[^ )]+\)',r'\1',md)
 out=subprocess.run(['pandoc','-f','markdown+raw_tex','-t','latex','--wrap=none'],input=md,text=True,capture_output=True,check=True).stdout
 out=re.sub(r'\\(hypertarget|label)\{([^{}]+)\}',lambda m:'\\'+m[1]+'{fragment-'+str(fragment_number)+'-'+m[2]+'}',out)
 out=re.sub(r'\\(subsubsection|subsection|section|paragraph)\{',r'\\\1*{',out)
 if YEAR==2018:
  out=out.replace('Yours sincerely,\\\\\nLi Ming',r'\begin{flushright}Yours sincerely,\\'+'\n'+r'Li Ming\end{flushright}')
 if compact:out=re.sub(r'\\(?:subsubsection|subsection|section|paragraph)\*\{([^{}]*)\}',r'\\smallheading{\1}',out)
 return out

def read(rel):return (ROOT/rel).read_text().split('---',2)[2].strip()
head=r'''\documentclass[10pt,a4paper,landscape]{article}
\usepackage[margin=12mm,headheight=14pt,headsep=5mm,footskip=6mm]{geometry}
\usepackage{fontspec,xeCJK}
\setmainfont{Latin Modern Roman}
\setCJKmainfont[Path=../../assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf]{FandolSong-Regular.otf}
\setCJKsansfont[Path=../../assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf]{FandolSong-Regular.otf}
\usepackage{amsmath,amssymb,xcolor,graphicx,fancyhdr,enumitem,longtable,booktabs,array,calc}
\usepackage[unicode,colorlinks=true,linkcolor=ink,urlcolor=ink,bookmarksnumbered=false]{hyperref}
\definecolor{ink}{HTML}{141413}\definecolor{accent}{HTML}{D97757}
\definecolor{highlight}{HTML}{F5D9CC}\definecolor{paper}{HTML}{FAF9F5}
\pagecolor{paper}\color{ink}
\ExplSyntaxOn
\NewDocumentCommand{\hl}{m}{\group_begin:\setlength{\fboxsep}{0pt}\seq_set_split:Nnn\l_tmpa_seq{~}{#1}\seq_map_inline:Nn\l_tmpa_seq{\colorbox{highlight}{\strut ##1\ }\allowbreak}\group_end:}
\ExplSyntaxOff
\setlength{\parindent}{0pt}\setlength{\parskip}{5pt}
\setlist{leftmargin=1.4em,topsep=3pt,itemsep=4pt,parsep=2pt}
\newcommand{\tightlist}{\setlength{\itemsep}{2pt}\setlength{\parskip}{0pt}}
\newcommand{\smallheading}[1]{\par\addvspace{8pt}{\bfseries\fontsize{11.2}{14}\selectfont #1}\par\nobreak\vspace{3pt}}
\newcommand{\passthrough}[1]{#1}\newcommand{\pandocbounded}[1]{#1}
\setcounter{secnumdepth}{0}\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small 2017 年考研英语一 · 对照精讲}\fancyhead[R]{\small\nouppercase{\leftmark}}
\fancyfoot[C]{\small\thepage}\renewcommand{\headrulewidth}{.4pt}
\hypersetup{pdftitle={2017年考研英语一：阅读、翻译与作文对照精讲},pdfauthor={数学手记}}
\newbox\passagebox\newbox\analysisbox\newbox\partbox
\newdimen\leftwidth\newdimen\rightwidth\newdimen\panelheight
\leftwidth=133mm\rightwidth=132mm\panelheight=177mm
\newcommand{\comparison}[2]{%
 \markboth{#1}{}%
 \setbox\analysisbox=\vbox{\hsize=\rightwidth\linewidth=\rightwidth\textwidth=\rightwidth
 \fontsize{10.3}{13.2}\selectfont\raggedright\setlength{\parskip}{3pt}\setlist{topsep=2pt,itemsep=2pt,parsep=1pt} #2\par\vskip1pt}%
 \loop
 \setbox\partbox=\vsplit\analysisbox to \panelheight
 \noindent\begin{minipage}[t]{\leftwidth}\vspace{0pt}
 {\bfseries 原文 · 橙色为定位证据}\par\vspace{3pt}\copy\passagebox
 \end{minipage}\hfill\begin{minipage}[t]{\rightwidth}\vspace{0pt}
 {\bfseries #1}\par\vspace{3pt}\unvbox\partbox
 \end{minipage}\par\clearpage
 \ifdim\ht\analysisbox>0pt\repeat
}
\newcommand{\questioncomparison}[3]{%
 \setbox0=\vbox{\hsize=\rightwidth\linewidth=\rightwidth\textwidth=\rightwidth\fontsize{10.3}{13.2}\selectfont\raggedright\setlength{\parskip}{3pt}\setlist{topsep=2pt,itemsep=2pt,parsep=1pt}#2#3\par\vskip1pt}%
 \ifdim\ht0>\panelheight
  \comparison{#1 · 选项辨析}{#2}\comparison{#1 · 作答小结}{#3}%
 \else\comparison{#1}{#2#3}\fi
}
\begin{document}\fontsize{11}{15.4}\selectfont\raggedright
\begin{center}{\fontsize{25}{32}\selectfont\bfseries 2017 年考研英语一}\par\vspace{8pt}
{\fontsize{17}{24}\selectfont 阅读、翻译与作文 · 对照精讲}\par\vspace{12pt}
\textcolor{accent}{\rule{.7\linewidth}{1pt}}\end{center}
本册与网站2017年既有解析同步修订。阅读保留四篇完整原文、20题与80个选项及逐项分析；翻译补齐完整上下文并逐段译出；作文收录完整题面、原图、原创范文、句式总结和模板。
\begin{itemize}
\item \textbf{阅读对照页：} 左侧为整篇原文，右侧为当前题目及解析。解析续页重复原文，橙色定位句与1°—5°对应。逐段直译与长难句精读另附于每篇后。
\item \textbf{阅读过程：} 每篇说明读到哪些段落、抓什么关系、何时回到题目核对，并总结可迁移的方法。
\item \textbf{翻译：} 每段英文下紧接中文译文，之后保留46—50题的细致解析。考场只翻译指定画线部分。
\item \textbf{作文：} 范文和模板均是本站学习材料；模板中的方括号须替换，不可整段照搬到不匹配的题目。
\end{itemize}
\textbf{核对依据：} 站内《2017英一.pdf》第2—5、7—8页。原卷未附阅读答案表，本册依据原文论证，不标称官方答案。文中政策、事件与数字按试题写作时的语境理解。
\par\vspace{5pt}\href{https://zj139.github.io/coffee-and-infinity/english/2017-study/}{网站总入口：2017年阅读、翻译与作文精排}\hfill 修订：2026年12月1日
\clearpage\tableofcontents\clearpage
'''
head=head.replace('2017',str(YEAR)).replace('2026年12月1日',REVISION)
if YEAR==2018:
 head=head.replace('pdfauthor={数学手记}',r'pdfauthor={Coffee \& Infinity}')
 head=head.replace('BoldFont=FandolSong-Bold.otf]', 'BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]')
parts=[head]
def chapter(title):return '\\clearpage\\markboth{'+esc(title)+'}{}\\section*{'+esc(title)+'}\\addcontentsline{toc}{section}{'+esc(title)+'}\n'
for n in range(1,5):
 md=read(f'content/english/reading-answers/{YEAR}-reading-text-{n}.md')
 ps=md.split('## 一、原文定位与逐段直译')[1].split('## 二、')[0]
 paragraphs=re.findall(r'^> (.+)$',ps,re.M);assert len(paragraphs) in range(4,9)
 passage='\n\n'.join(f'**P{i}** '+x for i,x in enumerate(paragraphs,1))
 parts.append('\\clearpage\\phantomsection\n\\addcontentsline{toc}{section}{Text '+str(n)+' · 原文与逐题对照}\n')
 leading='12.15' if YEAR==2018 else '12.75'
 parts.append(r'\setbox\passagebox=\vbox{\hsize=\leftwidth\linewidth=\leftwidth\textwidth=\leftwidth\fontsize{10.3}{'+leading+r'}\selectfont\raggedright\setlength{\parskip}{4pt}'+tex(passage,True)+'}\n')
 parts.append(r'\typeout{PASSAGE-'+str(n)+r'-HEIGHT=\the\ht\passagebox}'+'\n')
 questions=md.split('## 二、逐题作答：选项与分析')[1].split('## 三、')[0]
 for q,body in re.findall(r'### 第 (\d+) 题[^\n]*\n([\s\S]*?)(?=\n### 第|\Z)',questions):
  options,analysis=body.split('#### 本题依据与作答小结',1)
  parts.append('\\questioncomparison{Text '+str(n)+' · 第'+q+'题}{\n'+tex(options,True)+'}{\n'+tex('#### 本题依据与作答小结'+analysis,True)+'}\n')
 summary=md.split('## 三、全篇总结')[1];table=re.search(r'\n\| 题号[\s\S]*?(?=\n\n)',summary)
 if table:
  rows=table[0].strip().splitlines()[2:]
  summary=summary.replace(table[0],'\n\n'+'\n\n'.join('**'+r.split('|')[1].strip()+'题**：'+r.split('|')[2].strip()+'；防范：'+r.split('|')[3].strip() for r in rows))
 parts.append('\\phantomsection\\addcontentsline{toc}{subsection}{Text '+str(n)+' · 阅读过程与技巧}\n')
 if YEAR==2018:
  process,review=summary.split('**答案汇总',1)
  parts.append('\\comparison{Text '+str(n)+' · 阅读过程与技巧}{\n'+tex(process,True)+'}\n')
  parts.append('\\comparison{Text '+str(n)+' · 答案与复盘}{\n'+tex('**答案汇总'+review,True)+'}\n')
 else:parts.append('\\comparison{Text '+str(n)+' · 阅读过程与技巧}{\n'+tex(summary,True)+'}\n')
 notes=re.sub(r'^> (.+)\n','',ps,flags=re.M)
 parts.append(chapter('Text '+str(n)+' · 逐段直译与长难句精读'));parts.append(tex(notes))
md=read(f'content/english/exam-translation/{YEAR}-english-one.md');md=md[md.index('## 翻译完整原文'):]
md=md.replace('## 建议记忆的单词与搭配','\\clearpage\n\n## 建议记忆的单词与搭配')
parts.append(chapter('翻译 · 完整原文与第46—50题'));parts.append(tex(md))
for kind,title in zip(['short','long'],WRITING_TITLES):
 md=read(f'content/english/writing/article-v0-{kind}-{YEAR}.md');md=md[md.index('## 原题题目'):].split('## 同类练习')[0]
 md=md.replace('## 范文','\\clearpage\n\n## 范文').replace('## 模板','\\clearpage\n\n## 模板')
 if YEAR==2018 and kind=='long':md=md.replace('## 句式总结与考试格式','\\clearpage\n\n## 句式总结与考试格式')
 parts.append(chapter(title));parts.append(r'\begingroup\fontsize{10}{13}\selectfont\setlength{\parskip}{3pt}')
 if kind=='long':
  prompt,rest=md.split('## 题意概述',1)
  context,rest=rest.split('\\clearpage\n\n## 范文',1)
  figure_width='.70' if YEAR==2018 else '.92'
  parts.extend([r'\noindent\begin{minipage}[t]{.48\textwidth}\vspace{0pt}',tex(prompt).replace('width=.50\\linewidth','width='+figure_width+'\\linewidth'),r'\end{minipage}\hfill\begin{minipage}[t]{.48\textwidth}\vspace{0pt}',tex('## 题意概述'+context),r'\end{minipage}\clearpage',tex('## 范文'+rest)])
 else:parts.append(tex(md))
 parts.append(r'\clearpage\endgroup')
parts.append(r'\end{document}');(OUT/f'{YEAR}-study-guide.tex').write_text('\n'.join(parts))
Image.open(ROOT/f'public/writing-prompts/{YEAR}-figure.webp').save(OUT/f'{YEAR}-figure.png')
print(OUT/f'{YEAR}-study-guide.tex')
