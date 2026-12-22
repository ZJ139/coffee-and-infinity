#!/usr/bin/env python3
"""Compile the course's Markdown using Pandoc and XeLaTeX. Arguments are entry stems."""
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
NOTES = ROOT / 'content/notes/abstract-algebra'
PRINT = ROOT / 'print'

PREAMBLE = r"""\documentclass[11pt,a4paper]{article}
\usepackage[margin=23mm,headheight=14pt,footskip=30pt]{geometry}
\usepackage{amsmath,amssymb}
\usepackage{xeCJK}
\setmainfont{Latin Modern Roman}
\setCJKmainfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf,ItalicFont=FandolSong-Regular.otf]
\setCJKsansfont{FandolSong-Regular.otf}[Path=assets/fonts/fandol/,BoldFont=FandolSong-Bold.otf]
\xeCJKsetup{PunctStyle=quanjiao,CheckSingle=true}
\usepackage{setspace,titlesec,needspace,fancyhdr,graphicx}
\setstretch{1.12}
\setlength{\parindent}{2em}
\setlength{\parskip}{3pt}
\titleformat{\section}{\centering\fontsize{14.4}{20}\selectfont\bfseries}{}{0pt}{}
\titleformat{\subsection}{\normalsize\bfseries}{}{0pt}{}
\titlespacing*{\section}{0pt}{15pt}{8pt}
\titlespacing*{\subsection}{0pt}{10pt}{5pt}
\usepackage[unicode,hidelinks,linktoc=all]{hyperref}
\usepackage{bookmark}
\hypersetup{pdftitle={TITLE},pdfauthor={Vincent Arqain}}
\renewcommand{\contentsname}{目次}
\setcounter{tocdepth}{1}
\setcounter{secnumdepth}{0}
\widowpenalty=10000\clubpenalty=10000\displaywidowpenalty=10000\predisplaypenalty=10000
\raggedbottom\emergencystretch=2em
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small 抽象代数讲义}\fancyhead[R]{\small RUNHEAD}
\fancyfoot[C]{\thepage}\renewcommand{\headrulewidth}{0.3pt}
\begin{document}
\begin{center}{\LARGE\bfseries TITLE\par}\end{center}
"""

def convert(text):
    def figure(match):
        stem = match[1]
        return (r'\begin{center}\includegraphics[width=94mm]{print/abstract-algebra-figures/'
                + stem + r'.pdf}\end{center}')
    text = re.sub(r'!\[[^\]]*\]\(/figures/abstract-algebra/([a-z-]+)\.svg\)', figure, text)
    result = subprocess.run(['pandoc','-f','markdown+tex_math_dollars+raw_tex','-t','latex',
                             '--no-highlight','--wrap=none'], input=text, text=True,
                            capture_output=True, check=True).stdout
    result = re.sub(r'\\\[\s*\\begin\{aligned\}(.*?)\\end\{aligned\}\s*\\\]',
                    lambda m: r'\begin{align*}' + m[1] + r'\end{align*}', result, flags=re.S)
    # Make a fresh heading stay with the statement and the start of its argument.
    result = re.sub(r'\\subsection\{([\d.]+) (.*?)\}',
                    lambda m: r'\Needspace{9\baselineskip}\section{\S{}' + m[1] + ' ' + m[2] + '}',result)
    result = result.replace(r'\subsubsection{', r'\Needspace{7\baselineskip}\subsection{')
    result = re.sub(r'(?m)^\\textbf\{(?:证明|解|（\d）|命题|定义|例 |定理|推论)',
                    lambda m: r'\Needspace{4\baselineskip}' + '\n' + m[0], result)
    result = re.sub(r'(\\begin\{center\}\\includegraphics.*?\\end\{center\})\s*(\\textbf\{图 \d+\}[^\n]+)',
                    lambda m: r'\par\noindent\begin{minipage}{\linewidth}'+'\n'+m[1]+'\n'+m[2]+'\n'+r'\end{minipage}\par',result)
    # Keep a calculation and its conclusion, or the closing review, on the same page.
    for token,lines in [(r'\textbf{补充例 1',8),(r'\textbf{换一种余数}',15),(r'\textbf{（4）分配律}',11),
                        (r'\textbf{证明}　封闭性',10),(r'\subsection{习题 7',10),
                        (r'\subsection{问题 C',17),(r'\section{\S{}1.1.8',23)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep the lead-in to each long aligned display with its equations in §1.2.
    for text, lines in [('原像则同时保持并与交', 9), ('最后，两个集合的交只有', 5),
                        (r'\textbf{（2）正向传递}', 7), (r'\textbf{证明}　固定 \(x\in A\)。依次展开', 10),
                        (r'\subsection{问题 D　只看输出能否算出另一个量}', 14)]:
        result = result.replace(text, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+text)
    # Keep the main arguments, worked examples and closing reviews together in A01.
    for token, lines in [(r'\textbf{深入推导　分类保留了哪些信息}', 7),
                         (r'\section{\S{}1.3.8 第一章回顾}', 19),
                         (r'\subsection{三条指数律的适用范围}', 12),
                         (r'\subsection{习题 13　两个有限阶矩阵的积}', 19),
                         (r'\textbf{例 2.10}', 8),
                         (r'\textbf{证明}　必要性由定理 2.5 得到', 10),
                         (r'\textbf{式（2.7）}', 9),
                         (r'反过来，若 \(KH=HK\)', 9),
                         (r'\subsection{习题 22　与一个元素可交换的全体元素}', 10),
                         (r'\subsection{问题 B　检查交换性需要试遍所有元素吗}', 10)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Protect the two-line results and the sentences introducing them in A02.
    for token, lines in [(r'\textbf{定义 2.7}', 9),
                         (r'（1）（2）计算', 8),
                         (r'（3）先把 \((2\,3\,5)', 8),
                         (r'（4）从右边开始，\((1\,3\,4)', 8),
                         (r'\section{\S{}2.3.7 原创进阶问题}', 14),
                         (r'（3）（4）\(\sigma\) 只交换两点', 7),
                         (r'（4）右端的 \((1\,4)\)', 6),
                         (r'\subsection{习题 34　正多边形有多少种对称}', 16),
                         ('五个符号中先选三个作三循环', 6),
                         (r'若分别保持，\(\tau\)', 7),
                         (r'\subsection{深入推导　把十二换成任意指定的阶}', 14)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Protect A03 headings, proof introductions and the closing transfer problem.
    for token, lines in [(r'\textbf{补证　一个非交换的 Hamilton 群}', 10),
                         (r'\textbf{深入推导　拉格朗日定理的逆向问题}', 10),
                         (r'\textbf{阅读边界}　教材还提到', 9),
                         (r'所以 \(AH_2\mapsto r(A)\)', 9),
                         (r'\subsection{习题 57　最小素因子如何迫使子群正规}', 27),
                         (r'\section{\S{}2.5.9 第二章回顾}', 18),
                         (r'\subsection{习题 41　认出乘法表中的四元群}', 14),
                         (r'\subsection{习题 45　子群在哪个范围内正规}', 14),
                         (r'\subsection{习题 51　让商群交换，必须消去哪部分}', 15),
                         (r'\subsection{问题 B　对一个元素检验包含关系}', 15),
                         (r'\subsection{问题 D　只知道所有陪集的去向}', 32),
                         (r'\subsection{习题 54　一个乘积有多少种写法}', 19),
                         (r'\textbf{另一种证明}　参照 Yao §2.4', 8),
                         (r'\section{\S{}3.1.7 原创进阶问题}', 15),
                         (r'\subsection{问题 D　能否选出一套保持乘法的代表}', 15),
                         (r'\section{\S{}3.2.1 一条纤维决定全部纤维}', 16),
                         (r'\subsection{定理 3.9　第二同构定理}', 12),
                         ('最后证（3）。从', 7),
                         ('这就是教材式（3.4）', 9),
                         (r'\subsection{习题 13　互素的阶与指数}', 14),
                         (r'\section{\S{}3.2.9 闭卷迁移与回顾}', 40)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Protect A04 explanations and the equations that complete them.
    for token, lines in [(r'为什么没有要求每个动作可逆', 6),
                         (r'这里 \(Gx\) 表示共轭轨道', 9),
                         (r'一幅填法若保持不变', 7),
                         (r'（2）每个坐标是否为零都保持不变', 11),
                         (r'非正方形的长方形有四种对称', 8),
                         (r'例 2.21（3）的平行四边形既非矩形', 7),
                         (r'\section{\S{}3.3.8 闭卷迁移与回顾}', 28),
                         (r'回到上节的左陪集集合', 6),
                         (r'右边推出左边，因为子群被自己的每个元素正规化', 7),
                         (r'对任意 \(p\) 子群 \(P\) 和任意 \(K\in T\)', 11),
                         (r'\section{\S{}3.4.7 教材习题全解}', 20),
                         (r'\subsection{习题 25　两个不同素数的乘积}', 11),
                         (r'\subsection{习题 28　列出两个对称群的全部 Sylow 子群}', 18),
                         (r'\subsection{习题 31　二十阶群的真正规子群}', 10),
                         (r'\section{\S{}3.4.9 闭卷迁移与回顾}', 37)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep the new exercise statements with their proofs and preserve the closing recap.
    for token, lines in [(r'障碍只在中间的', 8),
                         (r'\subsection{习题 32　逐坐标相乘为何得到群}', 18),
                         (r'\subsection{习题 33　由唯一分解得到直积同构}', 13),
                         (r'\subsection{习题 46　从十七阶正规子群到整个群}', 19),
                         (r'\section{\S{}3.5.8 原创进阶问题}', 22),
                         (r'\section{\S{}3.5.9 第三章回顾与闭卷迁移}', 27)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep A06 matrix calculations and their leads on the same page.
    for token, lines in [(r'固定 \(a\in R\)，得到同一个加群上的两个映射', 6),
                         (r'在 \(M_2(\mathbb Z)\) 中，令 \(E_{ij}\)', 9),
                         (r'\textbf{同一组余式，两种乘法}', 13),
                         (r'常值零函数和逐点取负的函数', 9),
                         (r'此处不能照搬实函数例子', 12),
                         (r'\subsection{问题 B　找出全部右单位元}', 14),
                         (r'最后将 \(f(s)\) 视为常值函数', 11),
                         (r'\textbf{如何求逆}　写 \(w=', 10),
                         (r'\subsection{习题 4　每个元素都等于自己的平方}', 14),
                         (r'\section{\S{}4.1.8 闭卷迁移与回顾}', 24),
                         (r'\section{\S{}4.2.9 闭卷迁移与回顾}', 22)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep the A07 proof leads, worked calculations and final problems together.
    for token, lines in [(r'既已排除代表元的影响', 10),
                         (r'单射的同态叫作单同态', 10),
                         (r'\textbf{证明}　先不限制子环', 14),
                         (r'\subsection{问题 D　把数域换成整数环}', 20),
                         (r'\textbf{补题　子环里另有一个单位元}', 10),
                         (r'\textbf{回到整系数多项式}', 9),
                         (r'\section{\S{}4.3.8 闭卷迁移与回顾}', 18),
                         (r'\section{\S{}4.4.8 闭卷迁移与回顾}', 21),
                         (r'\textbf{引理}　加群', 8),
                         (r'因此 \(R\) 是实数环的子环', 9),
                         (r'\subsection{习题 20　改变根号项的符号}', 21),
                         (r'\section{\S{}4.5.8 闭卷迁移与回顾}', 24),
                         (r'反过来，若 \(I\subseteq\ker h\)', 9),
                         (r'\section{\S{}4.6.6 教材习题全解}', 18),
                         (r'零次项的记号表示常数项', 9),
                         (r'\subsection{习题 24　对每个系数取像}', 19),
                         (r'\section{\S{}4.6.8 闭卷迁移与回顾}', 30)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep the Gaussian division estimate, ideal chain and final problems together.
    for token, lines in [(r'\textbf{例 4.29　怎样在高斯整数里作除法}', 16),
                         (r'\textbf{定理 4.13}　主理想整环', 14),
                         (r'\subsection{习题 26　找出高斯整数环中的所有既约元}', 18),
                         (r'\subsection{问题 D　每个既约元都素就够了吗}', 25),
                         (r'\section{\S{}4.7.8 第四章回顾与闭卷迁移}', 23)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep A09 proofs, inverse computations and the closing recap with their leads.
    for token, lines in [(r'若 \(ad=bc\)，则 \(j(a)j(d)', 11),
                         (r'\textbf{补题　高斯整数的分式域}', 10),
                         (r'\section{\S{}5.1.8 闭卷迁移与回顾}', 19),
                         (r'\section{\S{}5.2.6 教材习题全解}', 17),
                         (r'\textbf{一次分母}　用 \(x+1\)', 10),
                         (r'\subsection{问题 D　乘法变换何时会多出一重因子}', 19),
                         (r'\textbf{深入推导　闭包的唯一性}', 17),
                         (r'\section{\S{}5.4.7 原创进阶问题}', 17),
                         (r'\section{\S{}5.4.8 闭卷迁移与回顾}', 30)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep the two splitting fields together and the first cubic example intact.
    for token, lines in [('由 §5.5.3 的引理有固定', 10),
                         (r'\section{\S{}5.5.8 原创进阶问题}', 21),
                         (r'\section{\S{}5.5.9 第五章回顾与闭卷迁移}', 24)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep the finite-field examples together with their equations and tables.
    for token, lines in [(r'把 \(K\) 看作 \(\mathbb F_p\) 上的向量空间。全体元素', 7),
                         (r'为什么指数要选素数幂', 12),
                         (r'若每个非零元的阶都缺少', 10),
                         (r'\subsection{习题 6　乘法群循环能否反推域有限}', 15),
                         (r'\section{\S{}6.2.6 教材习题全解}', 17),
                         (r'非零元的乘积按指数模七相加填入', 16),
                         (r'\section{\S{}6.2.8 闭卷迁移与回顾}', 27)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    # Keep A12 headings with their first problem and the finite-field tables with the lead.
    for token, lines in [(r'\section{\S{}6.3.6 教材习题全解}', 16),
                         (r'这里要同时检查两个数', 5),
                         (r'若 \(p\mid n\)，只知道', 6),
                         (r'\textbf{例 6.5}　在', 14),
                         (r'若 \(-1=i^2\) 在', 10),
                         (r'\subsection{习题 13　九元域中全部元素的迹与范数}', 21),
                         (r'\textbf{Massey', 13),
                         (r'\section{\S{}6.5.7 原创进阶问题}', 16),
                         (r'\subsection{问题 D　序列太多时能否处处正交}', 20),
                         (r'\section{\S{}6.5.8 第六章回顾与闭卷迁移}', 26)]:
        result = result.replace(token, r'\Needspace{'+str(lines)+r'\baselineskip}'+'\n'+token)
    return result

def build(entry):
    raw = (NOTES / (entry+'.md')).read_text()
    _, meta, text = raw.split('---',2)
    def field(key):
        return re.search(r'^'+key+r': "(.+)"$',meta,re.M)[1]
    title = field('title')
    stem = Path(field('attachment')).stem
    lead, rest = text.split('**本节目次**',1)
    body = rest[rest.index('\n## '):].split('\n[返回抽象代数总目次]')[0]
    body = re.split(r'\n\[(?:开始学习|上一项|下一项) ',body)[0]
    head = '绪论与课程知识框架' if entry=='introduction' else title
    tex = PREAMBLE.replace('TITLE',title).replace('RUNHEAD',head)
    tex += convert(lead.strip()) + '\n' + r'\begingroup\setlength{\parskip}{0pt}\tableofcontents\endgroup' + '\n'
    tex += convert(body.strip()) + '\n' + r'\end{document}' + '\n'
    out = ROOT / 'outputs' / stem
    out.mkdir(parents=True,exist_ok=True)
    PRINT.mkdir(exist_ok=True)
    path = PRINT / (stem+'.tex')
    path.write_text(tex)
    for _ in range(3):
        p = subprocess.run(['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error',
                            '-output-directory='+str(out),str(path)],cwd=ROOT,capture_output=True,text=True)
        (out/'compile.txt').write_text(p.stdout+p.stderr)
        if p.returncode:
            raise RuntimeError(p.stdout[-2500:]+p.stderr)
    if re.search(r'Overfull \\[hv]box|Missing character|undefined references',p.stdout):
        raise RuntimeError('Check '+str(out/'compile.txt'))
    shutil.copyfile(out/(stem+'.pdf'), NOTES/(stem+'.pdf'))
    print('Built', stem+'.pdf')

if __name__=='__main__':
    for entry in sys.argv[1:] or ['introduction','ch01-s1']:
        build(entry)
