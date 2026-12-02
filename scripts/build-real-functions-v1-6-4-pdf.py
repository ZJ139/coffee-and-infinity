#!/usr/bin/env python3
"""Build §6.4 from canonical Markdown in the requested Fourier-inversion layout."""
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'content/notes/real-functions-v1/ch06-s4.md').read_text()
source = source.split('---', 2)[2].strip()
intro = source.split('**本节目次**')[0].strip()
body = source[source.index('## 6.4.1'):].split('[返回实变函数-v1总目次]')[0]
body = re.sub(r'^> ?', '', body, flags=re.M)
body = re.sub(r'\\qquad\\text\{\((6\.4\.\d+)\)\}', r'\\tag{\1}', body)

def convert(text):
    text = text.replace("Lᵖ", r"$L^p$").replace("L²", r"$L^2$")
    return subprocess.run(['pandoc', '-f', 'markdown+tex_math_dollars', '-t', 'latex', '--no-highlight', '--wrap=none'], input=text, text=True, capture_output=True, check=True).stdout

latex = convert(body)
latex = latex.replace(r'\subsubsection{', r'\ExerciseHeading{')
latex = latex.replace(r'\subsection{', r'\section{')
latex = latex.replace(r'\ExerciseHeading{', r'\subsection{')
latex = latex.replace(r'\[', r'\begin{equation*}').replace(r'\]', r'\end{equation*}')
latex = re.sub(r'\\section\{(6\.4\.\d+ [^}]+)\}', lambda m:r'\Needspace{11\baselineskip}\section[\S{}'+m[1]+']{'+m[1]+'}', latex)
latex = latex.replace(r'\subsection{问题', r'\Needspace{12\baselineskip}\subsection{问题')
latex = re.sub(r'\\textbf\{((?:定理|例|定义|引理|命题|端点辨析)[^}]+)\}', r'\\Needspace{5\\baselineskip}\\textbf{\1}', latex)

preamble = r'''\documentclass[11pt,a4paper]{article}
\usepackage[margin=23mm,headheight=14pt,headsep=8.5mm,footskip=10mm]{geometry}
\usepackage{amsmath,amssymb}
\usepackage[no-math]{fontspec}
\usepackage{xeCJK}
\usepackage{assets/tex/cm-bea}
\renewcommand{\bfdefault}{bx}
\setmainfont{Latin Modern Roman}
\setCJKmainfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]
\setCJKsansfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf]
\xeCJKsetup{PunctStyle=quanjiao,CheckSingle=true}
\usepackage{setspace}\setstretch{1.12}
\setlength{\parindent}{2em}\setlength{\parskip}{3pt}
\usepackage{titlesec,needspace,enumitem,longtable,booktabs,array,calc}
\titleformat{\section}{\centering\normalfont\large\bfseries}{}{0pt}{}
\titleformat{\subsection}{\normalfont\normalsize\bfseries}{}{0pt}{}
\titlespacing*{\section}{0pt}{1.5\baselineskip}{0.8\baselineskip}
\titlespacing*{\subsection}{0pt}{1\baselineskip}{0.5\baselineskip}
\providecommand{\tightlist}{\setlength{\itemsep}{3pt}\setlength{\parskip}{0pt}}
\usepackage{fancyhdr}\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small 实变函数-v1}\fancyhead[R]{\small 第六章：函数空间}
\fancyfoot[C]{\thepage}\renewcommand{\headrulewidth}{0.4pt}
\usepackage[hidelinks,unicode,linktoc=all]{hyperref}\usepackage{bookmark}
\hypersetup{pdftitle={实变函数-v1：6.4 L2空间},pdfauthor={Vincent Arqain}}
\renewcommand{\contentsname}{本节目次}\setcounter{tocdepth}{1}\setcounter{secnumdepth}{0}
\widowpenalty=10000\clubpenalty=10000\displaywidowpenalty=10000
\predisplaypenalty=10000\interdisplaylinepenalty=10000
\raggedbottom\emergencystretch=2em
\begin{document}
\begin{center}
{\Large\bfseries 6.4 $L^2$空间\par}
\vspace{7pt}{\large 实变函数-v1\par}
\vspace{5pt}{第六章：函数空间\par}
\end{center}
'''
stem = 'real-functions-v1-6-4'
tex = ROOT / f'print/{stem}.tex'
tex.write_text(preamble + convert(intro) + r'\begingroup\setlength{\parskip}{0pt}\tableofcontents\endgroup' + '\n' + latex + '\n\\end{document}\n')
out = ROOT / 'outputs/real-v1-6-4'
out.mkdir(parents=True, exist_ok=True)
for _ in range(3):
    run = subprocess.run(['xelatex', '-no-shell-escape', '-interaction=nonstopmode', '-halt-on-error', f'-output-directory={out}', str(tex)], cwd=ROOT, text=True, capture_output=True)
    (out / 'build.log').write_text(run.stdout + run.stderr)
    if run.returncode:
        raise RuntimeError((run.stdout + run.stderr)[-5000:])
shutil.copy2(out / f'{stem}.pdf', ROOT / f'content/notes/real-functions-v1/{stem}.pdf')
print('Built', stem + '.pdf')
