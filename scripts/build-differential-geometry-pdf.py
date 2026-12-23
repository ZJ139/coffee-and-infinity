#!/usr/bin/env python3
"""Build course PDFs from web Markdown, retaining each entry's font and PDF layout."""
from pathlib import Path
import re, subprocess, shutil, sys, os
R=Path(__file__).resolve().parents[1]
which=sys.argv[1:] or ['introduction','ch01-s1','ch01-s2','ch02-s1','ch02-s2','ch02-s3','ch02-s4','ch02-s5','ch02-s6','ch02-s7','ch02-s8','ch03-s1','ch03-s2','ch03-s3','ch03-s4','ch03-s5','ch03-s6','ch04-s1','ch04-s2','ch04-s3','ch04-s4','ch04-s5','ch04-s6','ch05-s1','ch05-s2','ch05-s3','ch05-s4','ch05-s5','ch06-s1','ch06-s2','ch06-s3','ch06-s4','ch06-s5','ch06-s6','ch06-s7','ch06-s8','ch06-s9','ch07-s1','ch07-s2','ch07-s3','ch07-s4','ch07-s5','ch07-s6']
chapters={'01':'第一章：预备知识','02':'第二章：曲线论','03':'第三章：曲面的第一基本形式','04':'第四章：曲面的第二基本形式','05':'第五章：曲面论基本定理','06':'第六章：测地曲率和测地线','07':'第七章：活动标架和外微分法'}
for name in which:
 raw=(R/f'content/notes/differential-geometry/{name}.md').read_text()
 title=re.search(r'^title: "(.+)"$',raw,re.M)[1]
 parts=re.fullmatch(r'ch(\d+)-s(\d+)',name)
 stem='differential-geometry-'+('introduction' if name=='introduction' else f'{int(parts[1])}-{int(parts[2])}')
 chapter=chapters[parts[1]] if parts else '绪论与课程知识框架'
 nt='math_font: "nt"' in raw
 reference='pdf_style: "reference"' in raw
 cm_ams='math_font: "cm-ams"' in raw
 content=raw.split('---',2)[2].strip()
 intro=content.split('**本节目次**')[0].strip()
 body=content[content.index('\n## '):].strip()
 body=body.split('[上一项：')[0] if name!='introduction' else body.split('[开始学习：')[0]
 body=body.split('[返回微分几何总目次]')[0].strip()
 body=re.sub(r'\\qquad\\text\{\((\d+(?:\.\d+)+)\)\}',r'\\tag{\1}',body)
 blocks=[]
 def block(m):
  b='\n'.join(re.sub(r'^> ?', '',line) for line in m[0].splitlines())
  match=re.match(r'\*\*(.+?)\*\*',b)
  if not match:raise ValueError('Every box needs an explicit title')
  heading=match[1]; inner=b[match.end():].strip()
  key=f'DGBOX{len(blocks)}PLACEHOLDER'
  color='navy' if heading.startswith(('定义','定理','命题','推论')) else 'orange'
  blocks.append((key,heading,color,inner));return '\n'+key+'\n'
 body=re.sub(r'^>.*(?:\n>.*)*',block,body,flags=re.M)
 def convert(s):
  figure_size=r'width=\linewidth,height=.27\textheight,keepaspectratio' if reference else r'width=\linewidth'
  def diagram(m):
   figure=m[2]
   reserve=''
   size=figure_size
   if parts and parts[1] in ('03','04','05','06','07'):
    small=figure=='pole-cone'
    reserve=r'\Needspace{14\baselineskip}' if small else r'\Needspace{17\baselineskip}'
    if small:size=size.replace('.27','.203')
   return reserve+r'\begin{center}\includegraphics['+size+']{print/differential-geometry-figures/'+figure+r'.pdf}\end{center}'
  s=re.sub(r'!\[([^\]]*)\]\(/figures/differential-geometry/([a-z-]+)\.svg\)',diagram,s)
  t=subprocess.run(['pandoc','-f','markdown+tex_math_dollars+raw_tex','-t','latex','--no-highlight','--wrap=none'],input=s,text=True,capture_output=True,check=True).stdout
  t=t.replace('\\[','\\begin{equation*}').replace('\\]','\\end{equation*}')
  # Preserve the same formulas and explicit numbering, use align for long derivations.
  t=re.sub(r'\\begin\{equation\*\}\s*\\begin\{aligned\}([\s\S]*?)\\end\{aligned\}\s*(\\tag\{[^}]+\})?\s*\\end\{equation\*\}',lambda m:'\\begin{align*}\n'+m[1].strip()+'\n'+((m[2]+'\n') if m[2] else '')+'\\end{align*}',t)
  return t
 latex=convert(body)
 for key,heading,color,inner in blocks:
  statement=('\\par\n\\noindent\\begin{minipage}{\\linewidth}\n\\setlength{\\parindent}{2em}\\setlength{\\parskip}{3pt}\n\\noindent\\textbf{'+convert(heading).strip()+'}\\par\n'+convert(inner)+'\n\\end{minipage}\\par') if reference else ('\\Needspace{6\\baselineskip}\n\\begin{sboxenv}{'+color+'}{'+convert(heading).strip()+'}\n'+convert(inner)+'\n\\end{sboxenv}')
  latex=latex.replace(key,statement)
 latex=latex.replace(r'\subsubsection{',r'\DGExercise{').replace(r'\subsection{',r'\Needspace{8\baselineskip}\section{').replace(r'\DGExercise{',r'\Needspace{8\baselineskip}\subsection{')
 latex=re.sub(r'\\section\{(\d+(?:\.\d+)+ [^}]+)\}',lambda m:r'\section[\S{}'+m[1]+']{'+m[1]+'}',latex)
 if reference:
  latex=re.sub(r'(?m)^证明　',lambda m:r'\Needspace{8\baselineskip}'+ '\n' + m[0],latex)
 if parts and parts[1] in ('03','04','05','06','07'):
  # Keep each figure with its caption and a calculation with its lead-in.
  leads={
   'ch04-s1':[(r'\textbf{（3）双曲抛物面}',9)],
   'ch04-s2':[(r'\textbf{（2）Viviani 曲线',14)],
   'ch03-s1':[(r'令 \(\mathbf X=\mathbf r\circ\Phi\)',9),('比较一次项和二次项',8),
              ('还可验证这张开带',9),('这补足了教材式',9),('由线性插值先沿',9),
              (r'设 \(a\ne0\)。这是一条绕直线',12),(r'记 \(s=\sin\frac u2',9),
              (r'\textbf{解}　取该平面的单位正交基',9)],
   'ch03-s3':[(r'反过来，\(\Delta>0\)',9),(r'\textbf{在同一块圆柱上核对}',8),
              ('换用参数',9),('比较系数，得',9),
              ('检验正则性时可避开',8)],
   'ch03-s5':[(r'\textbf{沿曲线送出一个速度}',10),('在 §3.4 习题 2 中',11),
              (r'\textbf{最后核对三阶可微性}',11)],
   'ch03-s6':[(r'反过来，将 \(\mathbf R\) 代入',8),('为准确说明正则部分',9),
              (r'对第一个等式关于 \(t\) 求导',8)],
   'ch03-s4':[(r'其中 \(\xi,\eta\) 连续且处处非零',7),(r'由 \(\mathbf b\cdot\mathbf e_1=0\)',10),
              (r'这里 \(v\) 由 \(y=ve^',10)],
   'ch03-s2':[(r'若 \(n_\rho\ne0\)，由隐函数定理',10),(r'在任一满足 \(u^2',9)]
  }
  for token,lines in leads.get(name,[]):
   latex=latex.replace(token,r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
  if name in ('ch03-s5','ch03-s6','ch04-s1','ch04-s2','ch04-s3','ch04-s4','ch04-s5','ch04-s6','ch05-s1','ch05-s2','ch05-s3','ch05-s4','ch05-s5','ch06-s1','ch06-s2','ch06-s3','ch06-s4','ch06-s5','ch06-s6','ch06-s7','ch06-s8','ch06-s9','ch07-s1','ch07-s2','ch07-s3','ch07-s4','ch07-s5','ch07-s6'):
   # Pandoc separates display math into a new paragraph. Keep the preceding
   # sentence with the display while preserving the course's paragraph skips.
   latex=re.sub(r'(?<!\})\n\n(?=\\begin\{(?:equation|align)\*\})',
                lambda m:r'\nopagebreak[4]'+'\n\n',latex)
  if name=='ch05-s1':
   for key,lines in (('习题 1　',14),('问题 B　',15),('问题 D　',27)):
    latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+key,
                        r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+key)
  if name=='ch07-s3':
   # Keep the moving basis and its differential together in exercise 4.
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{18\baselineskip}\subsection{问题 D　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 4　',r'\Needspace{23\baselineskip}\subsection{习题 4　')
  if name=='ch07-s4':
   # Keep the determinant argument together and leave room for the local rotation.
   latex=latex.replace(r'\textbf{例 8（',r'\Needspace{12\baselineskip}'+'\n'+r'\textbf{例 8（')
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}7.4.8',r'\Needspace{18\baselineskip}\section[\S{}7.4.8')
  if name=='ch07-s5':
   # Keep the annulus argument, the tube's Frenet frame and the final self-test together.
   latex=latex.replace(r'固定 \(\lambda\)，沿',r'\Needspace{10\baselineskip}'+'\n'+r'固定 \(\lambda\)，沿')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 3　',r'\Needspace{16\baselineskip}\subsection{习题 3　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}7.5.8',r'\Needspace{29\baselineskip}\section[\S{}7.5.8')
  if name=='ch07-s6':
   # Keep both coordinate systems and their curvature comparison on one page.
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{21\baselineskip}\subsection{问题 D　')
  if name=='ch07-s1':
   # Keep the dual-frame and Cartan applications with their proofs.
   for key,lines in (('问题 B　',16),('问题 D　',23)):
    latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+key,
                        r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+key)
  if name=='ch06-s9':
   # Keep the truncated hyperbolic triangle and the last spherical comparison intact.
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 C　',r'\Needspace{19\baselineskip}\subsection{问题 C　')
   latex=latex.replace(r'\textbf{合书自测}',r'\Needspace{30\baselineskip}'+'\n'+r'\textbf{合书自测}')
  if name=='ch06-s1':
   # Keep the short ellipsoid problem and the reconstruction exercise together.
   for key,lines in (('习题 2　',15),('问题 D　',16)):
    latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+key,
                        r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+key)
  if name=='ch06-s4':
   # Keep the final self-test and the comparison of ideal boundaries together.
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}6.4.8',r'\Needspace{23\baselineskip}\section[\S{}6.4.8')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{17\baselineskip}\subsection{问题 D　')
  if name=='ch06-s2':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 2　',r'\Needspace{14\baselineskip}\subsection{习题 2　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 10　',r'\Needspace{14\baselineskip}\subsection{习题 10　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}6.2.9',r'\Needspace{26\baselineskip}\section[\S{}6.2.9')
  if name=='ch05-s5':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 4　',r'\Needspace{20\baselineskip}\subsection{习题 4　')
   # Keep each of the six short metric questions with its calculation.
   for i in range(1,7):
    tag=r'\textbf{（'+str(i)+'）}　'
    latex=latex.replace(tag,r'\Needspace{5\baselineskip}'+tag)
  if name=='ch05-s4':
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}5.4.8',r'\Needspace{24\baselineskip}\section[\S{}5.4.8')
   latex=latex.replace('余下还要分清正则性和定向。',r'\Needspace{10\baselineskip}'+'\n'+'余下还要分清正则性和定向。')
  if name=='ch04-s6':
   latex=latex.replace('圆柱的经线半径恒定',r'\Needspace{6\baselineskip}'+'\n'+'圆柱的经线半径恒定')
  if name=='ch04-s5':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 3　',r'\Needspace{13\baselineskip}\subsection{习题 3　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{32\baselineskip}\subsection{问题 D　')
  if name=='ch04-s4':
   pos=latex.index('定理 4.4.3（')
   start=latex.rindex(r'\noindent\begin{minipage}',0,pos)
   latex=latex[:start]+r'\Needspace{12\baselineskip}'+'\n'+latex[start:]
  if name=='ch04-s3':
   # Keep Rodrigues' criterion with its short proof, then keep problem D intact.
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}4.3.5',r'\Needspace{20\baselineskip}\section[\S{}4.3.5')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{16\baselineskip}\subsection{问题 D　')
  if name=='ch04-s1':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{18\baselineskip}\subsection{问题 D　')
  if name=='ch04-s2':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 B　',r'\Needspace{17\baselineskip}\subsection{问题 B　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 3　',r'\Needspace{15\baselineskip}\subsection{习题 3　')
   # Keep the last two short asymptotic-curve theorems with their proofs.
   for j in ('3','4'):
    pos=latex.index('定理 4.2.'+j+'（')
    start=latex.rindex(r'\noindent\begin{minipage}',0,pos)
    latex=latex[:start]+r'\Needspace{11\baselineskip}'+'\n'+latex[start:]
  if name=='ch03-s5':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 D　',r'\Needspace{20\baselineskip}\subsection{问题 D　')
  if name=='ch03-s6':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{习题 5　',r'\Needspace{14\baselineskip}\subsection{习题 5　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}3.6.8',r'\Needspace{23\baselineskip}\section[\S{}3.6.8')
  if name=='ch03-s3':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 C　',r'\Needspace{19\baselineskip}\subsection{问题 C　')
   latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}3.3.9',r'\Needspace{24\baselineskip}\section[\S{}3.3.9')
  if name=='ch03-s2':
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 C　',r'\Needspace{18\baselineskip}\subsection{问题 C　')
 if name in ('ch02-s7','ch02-s8'):
  # Keep the calculation with its premise, and the closing questions together.
  units={
   'ch02-s7':[('再看两根单位切向量',7),('反过来，只要第一式成立',10),
              (r'\(\mathbf B\) 分量严格为正',8)],
   'ch02-s8':[(r'由 \(\frac{ds}{dt}=\sqrt W',10),(r'当 \(u<v\)',8),
              (r'\textbf{与书末提示逐项核对}',11),(r'\textbf{（2）摆线 \(',10),('速度模为正',8)]
  }
  for token,lines in units[name]:
   latex=latex.replace(token,r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
  for heading,lines in [('问题 B　',18),('问题 D　',18)]:
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+heading,
                       r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+heading)
  latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}2.8.9',r'\Needspace{21\baselineskip}\section[\S{}2.8.9')
 if name=='ch02-s6':
  # Keep the projection panel with its caption and the formulas with their lead-ins.
  latex=latex.replace(r'height=.27\textheight',r'height=.225\textheight')
  for token,lines in [(r'\textbf{如何从局部观测恢复不变量}',12),(r'\textbf{从模型回到原曲线}',10),(r'\textbf{再用求导核对一次}',12),('将叉积与三阶导数分别代入',6),(r'从 \((a_1,b_1,c_1)',7)]:
   latex=latex.replace(token,r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
  for heading,lines in [('问题 D　',19)]:
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+heading,
                       r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+heading)
 if name=='ch02-s5':
  # Keep a calculation with its premise, and the final review on a single page.
  for heading,lines in [('习题 3　',24),('问题 B　',22),('问题 D　',21)]:
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+heading,
                       r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+heading)
  for token,lines in [(r'\textbf{（1）}　',17),(r'\textbf{（2）}　',15),(r'\textbf{（3）}　',19),(r'书后提示还给出行列式法',10),(r'由微积分基本定理，\(\mathbf r',11)]:
   latex=latex.replace(token,r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
  latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}2.5.9',r'\Needspace{22\baselineskip}\section[\S{}2.5.9')
 if name=='ch02-s4':
  # Keep diagrams with their captions, and short questions with their computations.
  latex=latex.replace(r'height=.27\textheight',r'height=.205\textheight')
  for heading,lines in [('例 2　',12),('习题 9　',13),('习题 11　',14),('问题 C　',14),('问题 D　',14)]:
   latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{'+heading,
                       r'\Needspace{'+str(lines)+r'\baselineskip}\subsection{'+heading)
  for start,lines in [(r'\textbf{（4）}',10),(r'故 \(t\) 本身就是弧长参数',10),(r'\textbf{证明}　令 \(t=\varphi(u)\)',9)]:
   latex=latex.replace(start,r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+start)
  latex=latex.replace(r'\Needspace{12\baselineskip}\section[\S{}2.4.7',r'\Needspace{20\baselineskip}\section[\S{}2.4.7')
 if name=='ch02-s3':
  latex=latex.replace("代入 \\(R'=cR",r'\Needspace{6\baselineskip}'+ '\n' + "代入 \\(R'=cR")
  latex=latex.replace(r'\Needspace{8\baselineskip}\subsection{问题 6}',r'\Needspace{16\baselineskip}\subsection{问题 6}')
  latex=latex.replace(r'\Needspace{8\baselineskip}\subsection',r'\Needspace{14\baselineskip}\subsection')
 if name=='ch02-s2':
  latex=latex.replace('在所给非负区间上',r'\Needspace{5\baselineskip}'+ '\n' + '在所给非负区间上')
 pre=r'''\documentclass[11pt,a4paper]{article}
\usepackage[left=23mm,right=23mm,top=22mm,bottom=22mm,footskip=11mm]{geometry}
\usepackage{amsmath,amssymb}
\usepackage{assets/tex/cm-bea}
\usepackage{xeCJK}
\setmainfont{Latin Modern Roman}
\setCJKmainfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]
\setCJKsansfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf]
\xeCJKsetup{PunctStyle=quanjiao,CheckSingle=true}
\usepackage{setspace}\setstretch{1.10}
\setlength{\parindent}{2em}\setlength{\parskip}{4pt}
\usepackage{xcolor,titlesec,enumitem,longtable,booktabs,array,calc,needspace,graphicx}
\definecolor{sitepaper}{HTML}{FAF9F5}\pagecolor{sitepaper}
\definecolor{siteink}{HTML}{141413}\color{siteink}
\definecolor{navy}{HTML}{10136B}
\usepackage{assets/tex/s-style-boxes}
\titleformat{\section}{\large\bfseries\color{navy}}{}{0pt}{}
\titleformat{\subsection}{\normalsize\bfseries\color{siteink}}{}{0pt}{}
\titlespacing*{\section}{0pt}{17pt}{9pt}\titlespacing*{\subsection}{0pt}{12pt}{6pt}
\setlist[enumerate]{leftmargin=2.2em,itemsep=3pt,parsep=0pt,topsep=3pt}
\providecommand{\tightlist}{\setlength{\itemsep}{3pt}\setlength{\parskip}{0pt}}
\usepackage[unicode,hidelinks,linktoc=all]{hyperref}\usepackage{bookmark}
\hypersetup{pdftitle={TITLE},pdfauthor={Vincent Arqain}}
\renewcommand{\contentsname}{本节目次}\setcounter{tocdepth}{1}\setcounter{secnumdepth}{0}
\widowpenalty=10000\clubpenalty=10000\displaywidowpenalty=10000\predisplaypenalty=5000
\allowdisplaybreaks[1]\raggedbottom\emergencystretch=2em
\begin{document}
\begin{center}{\LARGE\bfseries 微分几何\par}\vspace{7pt}
{\Large\bfseries TITLE\par}\vspace{6pt}
{SUBTITLE\par}\end{center}
'''.replace('SUBTITLE',chapter.replace('：',r'\quad ')).replace('TITLE',title)
 if cm_ams:
  pre=pre.replace(r'\usepackage{assets/tex/cm-bea}', '')
 if reference:
  latex=latex.replace(r'\Needspace{8\baselineskip}\section',r'\Needspace{12\baselineskip}\section')
  pre=pre.replace(r'\definecolor{sitepaper}{HTML}{FAF9F5}\pagecolor{sitepaper}',r'\definecolor{sitepaper}{HTML}{FFFFFF}')
  pre=pre.replace(r'\definecolor{siteink}{HTML}{141413}',r'\definecolor{siteink}{HTML}{000000}')
  pre=pre.replace(r'\usepackage{assets/tex/s-style-boxes}', '')
  pre=pre.replace(r'\titleformat{\section}{\large\bfseries\color{navy}}{}{0pt}{}',r'\titleformat{\section}{\centering\fontsize{14.4}{20}\selectfont\bfseries}{}{0pt}{}')
  pre=pre.replace(r'\setlength{\parskip}{4pt}',r'\setlength{\parskip}{3pt}')
  pre=pre.replace(r'\begin{document}',r'''\usepackage{fancyhdr}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small 微分几何讲义}\fancyhead[R]{\small CHAPTER}
\fancyfoot[C]{\thepage}\setlength{\headheight}{14pt}
\renewcommand{\headrulewidth}{0.4pt}
\begin{document}'''.replace('CHAPTER',chapter))
  pre=pre.replace(r'{\LARGE\bfseries 微分几何\par}\vspace{7pt}'+'\n', '')
  pre=pre.replace(r'\allowdisplaybreaks[1]',r'\allowdisplaybreaks[0]').replace(r'\predisplaypenalty=5000',r'\predisplaypenalty=10000')
 if reference and parts and parts[1] in ('04','05','06','07'):
  # The reference distinguishes its 17.28 pt article title from 14.4 pt sections.
  pre=pre.replace(r'{\Large\bfseries ',r'{\LARGE\bfseries ')
 if nt:
  latex=latex.replace(r'\Needspace{8\baselineskip}\section[\S{}1.2.6',r'\Needspace{16\baselineskip}\section[\S{}1.2.6')
  latex=latex.replace(r'\Needspace{6\baselineskip}'+ '\n' + r'\begin{sboxenv}{navy}{定理 1.2.8', r'\Needspace{11\baselineskip}'+ '\n' + r'\begin{sboxenv}{navy}{定理 1.2.8')
  pre=pre.replace(r'\allowdisplaybreaks[1]',r'\allowdisplaybreaks[0]').replace(r'\predisplaypenalty=5000',r'\predisplaypenalty=10000')
  subprocess.run([sys.executable,str(R/'scripts/install-nt-fonts.py')],check=True)
  pre=pre.replace(r'\usepackage{assets/tex/cm-bea}',r'\usepackage{newtxtext}'+ '\n' + r'\usepackage{newtxmath}'+ '\n' + r'\AtBeginDvi{\special{pdf:mapfile newtx.map}}').replace(r'\setmainfont{Latin Modern Roman}', '')
 out=R/f'outputs/{stem}';out.mkdir(parents=True,exist_ok=True)
 tex=R/f'print/{stem}.tex'
 tex.write_text(pre+convert(intro)+r'\begingroup\small\setlength{\parskip}{0pt}\tableofcontents\endgroup'+'\n\\clearpage\n'+latex+'\n\\end{document}\n')
 for i in range(3):
  p=subprocess.run(['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error',f'-output-directory={out}',str(tex)],cwd=R,capture_output=True,text=True,env={**os.environ,**({'TEXMFHOME':str(R/'.nt-texmf')} if nt else {})})
  (out/'compile.txt').write_text(p.stdout+p.stderr)
  if p.returncode:raise RuntimeError((p.stdout+p.stderr)[-5000:])
 shutil.copy2(out/(stem+'.pdf'),R/f'content/notes/differential-geometry/{stem}.pdf')
 print('Built',stem+'.pdf')
