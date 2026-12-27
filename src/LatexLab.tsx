import React from 'react';

export const sample = String.raw`\documentclass[11pt,a4paper]{article}
\usepackage[margin=23mm]{geometry}
\usepackage{amsmath,amssymb,amsthm}
\pagestyle{empty}

\begin{document}
\section*{A telescoping sum}
For every integer \(n \geq 1\),
\begin{align*}
  \sum_{k=1}^n \frac{1}{k(k+1)}
    &= \sum_{k=1}^n
       \left(\frac{1}{k}-\frac{1}{k+1}\right)\\
    &= 1-\frac{1}{n+1}.
\end{align*}
Letting \(n \to \infty\), we obtain
\[
  \sum_{k=1}^\infty \frac{1}{k(k+1)}=1.
\]
\end{document}`;

export function LatexLab() {
  return <section className="collection-page wrap" id="latex-lab">
    <link rel="stylesheet" href="/latex/editor.css"/>
    <script type="module" src="/latex/editor.js?v=5"/>
    <header className="page-heading">
      <div className="breadcrumb"><a href="/">首页</a><span>/</span><a href="/math/">数学</a><span>/</span><span>LaTeX</span></div>
      <h1>LaTeX 编译器</h1>
      <p>在浏览器里把源码编译为 PDF。文稿留在本机，英文首次编译和预览约需加载 10.2 MB，中文首次约需加载 33 MB。</p>
    </header>
    <noscript>请启用 JavaScript 后使用编译器。</noscript>
    <div className="tex-workspace">
      <section>
        <div className="tex-tools">
          <label htmlFor="tex-source">main.tex</label>
          <button type="button" id="tex-save" className="button">保存源码</button>
          <button type="button" id="tex-compile" className="button primary">编译</button>
          <button type="button" id="tex-stop" className="button" hidden>停止</button>
        </div>
        <textarea id="tex-source" rows={21} defaultValue={sample} autoComplete="off" spellCheck={false}
          autoCapitalize="off" autoCorrect="off" aria-describedby="tex-help" />
        <p className="result-count" id="tex-help">英文用 pdfLaTeX，中文自动用 XeLaTeX。按 Ctrl / ⌘ + Enter 编译。</p>
        <details id="tex-log" hidden><summary>编译日志</summary><pre/></details>
      </section>
      <section aria-label="PDF 预览">
        <div className="tex-tools">
          <span>PDF 预览</span>
          <a className="button" id="tex-download" download="main.pdf" hidden>下载 PDF</a>
        </div>
        <p role="status" id="tex-status">试着编译求和示例，或替换为自己的文稿。</p>
        <nav className="tex-tools" id="tex-pages" aria-label="PDF 翻页" hidden>
          <button type="button" className="button" id="tex-prev">上一页</button>
          <span id="tex-number" aria-live="polite"/>
          <button type="button" className="button" id="tex-next">下一页</button>
        </nav>
        <canvas id="tex-output" role="img" aria-label="编译后的 PDF 页面" hidden/>
      </section>
    </div>
    <details><summary>支持的文档和宏包</summary>
      <p>可用 article、report、book 及常用 AMS 数学宏包，也包含 geometry、mathtools、bm、xcolor、tcolorbox、tikz/pgfplots、hyperref、titlesec、enumitem、booktabs、caption、fancyhdr、listings 等常用数学讲义宏包。含中文或 ctex、xeCJK、fontspec、unicode-math 的文稿自动改用 XeLaTeX，中文字体为方正书宋简体与方正黑体简体，数学字体为 Latin Modern Math 正常字重；英文文稿的数学字体为 Computer Modern 正常字重。仅编译单个文档，不支持外部图片或自行安装宏包。</p>
      <p>手机建议从短文档开始。源码只保留在本页，离开前请保存。遇到错误时可打开编译日志查看行号。</p>
      <p><a href="/latex/runtime/NOTICE.txt">SwiftLaTeX 源码与许可</a> · <a href="/latex/pdfjs/LICENSE">PDF.js 许可</a></p>
    </details>
  </section>;
}
