---
title: "第 001 期｜极限与空间结构"
description: "极限与空间结构 · 历史推送重构版"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-05"
updated_at: "2026-12-05"
math_font: cm-ams
page_style: s
---

据历史推送记录恢复题面与核心命题，证明和提示重新整理；非逐字原稿，未核实具体题目出处。

建议用时 30—45 分钟。

## 题目

设 $f:(0,\infty)\to\mathbb R$ 连续。已知对每个 $x\in[1,2]$，数列 $\{f(nx)\}_{n\ge1}$ 都收敛于有限值，该极限允许依赖于 $x$。

证明存在 $L\in\mathbb R$，使

$$
\lim_{t\to+\infty}f(t)=L.
$$

从而上述所有数列的极限相同。要求用闭区间套论证所需的闭集覆盖结论，不直接引用 Baire 定理。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

固定 $\varepsilon>0$，把每个参数 $x$ 对应的柯西条件按起始指标分类。利用连续性判断这些参数集合的闭性。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

若一个非退化闭区间由可数个相对闭集覆盖，而每个闭集均不含非退化子区间，能否逐次选择长度趋于零的闭区间，最后得到一个不属于任何闭集的点？

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

在某个具有统一尾项控制的子区间内固定一点 $c$。对于充分大的实数 $t$，试取 $n=\lfloor t/c\rfloor$ 与 $x=t/n$。将 $f(t)=f(nx)$ 和固定指标的函数值比较。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

逐点收敛没有给出统一的柯西指标，也不能直接断言不同射线上的极限相同。关键是先在参数区间的某个子区间内获得统一尾项控制，再借助取整把任意充分大的实数写成该子区间内的参数与大整数之积。

## 证明

任取 $\varepsilon>0$。对正整数 $N$，令

$$
E_N=\left\{x\in[1,2]:
|f(nx)-f(mx)|\le\frac{\varepsilon}{4},
\quad n,m\ge N\right\}.
$$

每个 $E_N$ 是相对闭集，因为它是连续函数的闭逆像的交。由每条数列的柯西性，

$$
[1,2]=\bigcup_{N=1}^{\infty}E_N.
$$

断言某个 $E_N$ 含有非退化闭区间。否则，每个 $E_N$ 均不含非退化子区间。取 $I_0=[1,2]$。已构造非退化闭区间 $I_{k-1}$ 后，其内部必有不属于 $E_k$ 的点；由相对闭性，可在该点附近取非退化闭区间 $I_k$，使

$$
I_k\subset\operatorname{int}I_{k-1}\setminus E_k,
\qquad |I_k|\le 2^{-k}.
$$

闭区间套定理给出 $x_*\in\bigcap_{k\ge1}I_k$，而 $x_*\notin E_k$ 对每个 $k$ 成立，与覆盖关系矛盾。故存在 $a<b$ 及 $N$，使 $[a,b]\subset E_N$。

固定 $c\in(a,b)$。由 $x\mapsto f(Nx)$ 在 $c$ 连续，存在 $\delta>0$，使 $|x-c|<\delta$ 时

$$
|f(Nx)-f(Nc)|<\frac{\varepsilon}{4}.
$$

对充分大的 $t$，令 $n=\lfloor t/c\rfloor$，$x=t/n$。由于 $n\le t/c<n+1$，

$$
0\le x-c<\frac{c}{n}.
$$

因此当 $t$ 足够大时，$n\ge N$，且 $x\in[a,b]$、$|x-c|<\delta$。由 $x\in E_N$，

$$
\begin{aligned}
|f(t)-f(Nc)|
&\le |f(nx)-f(Nx)|\\
&\quad+|f(Nx)-f(Nc)|\\
&<\frac{\varepsilon}{2}.
\end{aligned}
$$

于是对充分大的任意 $s,t$，有 $|f(s)-f(t)|<\varepsilon$。这正是函数在无穷远处具有有限极限的柯西条件。具体地，$\{f(k)\}$ 收敛于某个 $L$；固定充分大的 $t$，让上述估计中的 $s=k\to\infty$，即得 $f(t)\to L$。

对每个固定的 $x\in[1,2]$，有 $nx\to\infty$，从而 $f(nx)\to L$。证毕。

## 可迁移的数学思想

- 逐点成立但指标依赖参数时，将参数按统一误差阈值与起始指标分层；闭性和完备性可以提供局部一致控制。
- 证明全实数极限时，可以用取整把连续变量连接到离散序列，但必须核实参数最终确实进入受控子区间。
- 不可在没有统一性证明时直接交换参数极限与序列极限；本题用固定的 $N$ 和连续性避开这一困难。

<!-- /daily-fold -->
