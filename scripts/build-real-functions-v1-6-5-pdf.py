#!/usr/bin/env python3
"""Typeset §6.5 from its web manuscript using the accepted §6.4 article layout."""
import json
import re
import shutil
import subprocess
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
STEM = 'real-functions-v1-6-5'
SOURCE = ROOT / 'content/notes/real-functions-v1'
OUTPUT = ROOT / 'outputs' / STEM
SITE_URL = json.loads((ROOT / 'site.config.json').read_text())['siteUrl']


def latex(markdown):
    return subprocess.run(
        ['pandoc', '--from=markdown+tex_math_dollars', '--to=latex',
         '--shift-heading-level-by=-1', '--wrap=none'],
        input=markdown, text=True, capture_output=True, check=True,
    ).stdout


def main():
    manuscript = (SOURCE / 'ch06-s5.md').read_text().split('---', 2)[2].strip()
    intro, rest = manuscript.split('**本节目次**\n', 1)
    body = rest[rest.index('## 6.5.1 '):].split('[返回实变函数-v1总目次]')[0]
    body = re.sub(r'^> ?', '', body, flags=re.M)
    body = re.sub(r'\\qquad\\text\{\((6\.5\.\d+)\)\}', r'\\tag{\1}', body)
    body = re.sub(r'\]\((/[^ )]+)\)', lambda m: '](' + urljoin(SITE_URL, m[1][1:]) + ')', body)
    body = re.sub(r'\[(\d+)\]\(#问题-复习-[^)]+\)', r'[\1](#review-\1)', body)
    body = re.sub(r'^(### 问题 复习 (\d+)　[^\n]+)$', r'\1 {#review-\2}', body, flags=re.M)

    body_tex = latex(body)
    body_tex = body_tex.replace(r'\[', r'\begin{equation*}').replace(r'\]', r'\end{equation*}')
    body_tex = re.sub(
        r'\\section\{(6\.5\.\d+ [^}]+)\}',
        lambda m: r'\Needspace{8\baselineskip}\section[\S{}' + m[1] + ']{' + m[1] + '}',
        body_tex,
    )
    body_tex = body_tex.replace(r'\subsection{', r'\Needspace{6\baselineskip}\subsection{')
    body_tex = re.sub(r'\\textbf\{(定义 |命题 |定理 |推论 |引理 )',
                      r'\\Needspace{5\\baselineskip}\\textbf{\1', body_tex)

    previous = (ROOT / 'print/real-functions-v1-6-4.tex').read_text()
    preamble, separator, _ = previous.partition(r'\end{center}')
    if not separator or r'6.4 $L^2$空间' not in preamble:
        raise ValueError('The accepted §6.4 article title or preamble has changed.')
    preamble = preamble.replace(r'6.4 $L^2$空间', r'6.5 $L^p$空间的对偶')
    preamble = preamble.replace('6.4 L2空间', '6.5 Lp空间的对偶')
    preamble = preamble.replace(r'\usepackage{assets/tex/cm-bea}', r'\usepackage{assets/tex/cm-bea,assets/tex/s-style-boxes}')
    preamble = preamble.replace(r'\begin{document}', r'\bookmarksetup{depth=2}' + '\n' + r'\begin{document}')
    tex = ROOT / 'print' / (STEM + '.tex')
    tex.write_text(
        preamble + separator + '\n' + latex(intro) +
        r'\begingroup\setlength{\parskip}{0pt}\tableofcontents\endgroup' +
        '\n' + body_tex + '\n' + r'\end{document}' + '\n'
    )
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for _ in range(3):
        subprocess.run(
            ['xelatex', '-no-shell-escape', '-interaction=nonstopmode', '-halt-on-error',
             f'-output-directory={OUTPUT}', str(tex)], cwd=ROOT, check=True,
        )
    shutil.copy2(OUTPUT / (STEM + '.pdf'), SOURCE / (STEM + '.pdf'))


if __name__ == '__main__':
    main()
