---
title: "第 003 期｜积分理论"
description: "积分理论 · 历史推送重构版"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-07"
updated_at: "2026-12-07"
math_font: cm-ams
page_style: s
---

据历史推送记录恢复题面与核心命题，证明和提示重新整理；非逐字原稿，未核实具体题目出处。

建议用时 30—45 分钟。

## 题目

设 $\mathcal F$ 为定义在 $(0,\infty)$ 上的实值连续函数构成的函数类，其中每个 $f\in\mathcal F$ 均存在 $0<a<b<\infty$，使 $f$ 在 $[a,b]$ 外恒为零。

令

$$
Q(f)=\int_0^\infty\int_0^\infty
\frac{f(x)f(y)}{x+y}\,dy\,dx.
$$

求使下式对所有 $f\in\mathcal F$ 成立的最小常数 $C$：

$$
Q(f)\le C\int_0^\infty f(x)^2\,dx.
$$

证明最佳常数的锐性，并判断是否存在非零函数达到等号。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

尝试对 $2f(x)f(y)$ 使用带权平方恒非负，并选择只与 $x/y$ 有关的权重，使对另一个变量的积分得到常数。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

计算 $\int_0^\infty\sqrt{x/y}\,(x+y)^{-1}\,dy$；把估计写成一个非负余项的精确恒等式。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

等号所要求的函数可能不属于原函数类。尝试取其连续截断，或者用 $x=e^s$ 把齐次核变成仅依赖 $s-t$ 的核。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

核 $1/(x+y)$ 具有齐次性，普通的无权估计不能得到有限的最佳常数。引入与尺度比有关的权函数后，积分估计化为常数；锐性来自形式等号函数在越来越宽的尺度区间上的连续截断。

## 证明

对 $x>0$，代换 $y=xt$ 得

$$
\begin{aligned}
\int_0^\infty\frac{\sqrt{x/y}}{x+y}\,dy
&=\int_0^\infty\frac{dt}{\sqrt t(1+t)}\\
&=2\int_0^\infty\frac{du}{1+u^2}
=\pi.
\end{aligned}
$$

由于 $f$ 连续且紧支于 $(0,\infty)$，各项积分均存在。展开平方，再用上述恒等式及交换 $x,y$ 的对称性，得到精确余项公式

$$
\begin{aligned}
\pi\int_0^\infty f(x)^2\,dx-Q(f)
&=\frac12\int_0^\infty\int_0^\infty\\
&\quad\frac{\bigl[f(x)(x/y)^{1/4}
-f(y)(y/x)^{1/4}\bigr]^2}{x+y}\,dy\,dx.
\end{aligned}
$$

因此 $Q(f)\le\pi\int_0^\infty f^2$。将同样的上界应用于 $|f|$，还得 $|Q(f)|\le\pi\int_0^\infty f^2$。

若达到上式中的等号，则连续的非负余项被积函数在 $(0,\infty)^2$ 上恒为零，故

$$
\sqrt x\,f(x)=\sqrt y\,f(y),\qquad x,y>0.
$$

所以 $f(x)=c/\sqrt x$。由紧支性知 $c=0$，即只有零函数达到等号。

下面证明常数不可减小。令 $x=e^s$，定义 $g(s)=e^{s/2}f(e^s)$。则

$$
\int_0^\infty f(x)^2\,dx
=\int_{\mathbb R}g(s)^2\,ds
$$

且

$$
Q(f)=\int_{\mathbb R}\int_{\mathbb R}
g(s)g(t)K(s-t)\,dt\,ds,
\qquad K(v)=\frac1{2\cosh(v/2)}.
$$

由 $z=e^{v/2}$ 可得

$$
\int_{\mathbb R}K(v)\,dv
=2\int_0^\infty\frac{dz}{1+z^2}
=\pi.
$$

取 $R>1$，令 $g_R$ 为连续函数：

$$
g_R(s)=
\begin{cases}
1,&|s|\le R,\\
R+1-|s|,&R<|s|<R+1,\\
0,&|s|\ge R+1.
\end{cases}
$$

定义 $f_R(x)=x^{-1/2}g_R(\log x)$，则 $f_R\in\mathcal F$，且

$$
0<\int_0^\infty f_R^2=\int_{\mathbb R}g_R^2\le2R+2.
$$

固定 $r>0$，令 $R>r$。当 $|s|\le R-r$ 且 $|s-t|\le r$ 时，$g_R(s)=g_R(t)=1$。因为 $K$ 和 $g_R$ 均非负，

$$
Q(f_R)\ge(2R-2r)\int_{-r}^r K(v)\,dv.
$$

于是

$$
\liminf_{R\to\infty}
\frac{Q(f_R)}{\int_0^\infty f_R^2}
\ge\int_{-r}^r K(v)\,dv.
$$

再令 $r\to\infty$，右端趋于 $\pi$；结合已证的上界，得到

$$
\lim_{R\to\infty}
\frac{Q(f_R)}{\int_0^\infty f_R^2}=\pi.
$$

故最佳常数为 $\pi$，并且不存在非零等号函数。证毕。

## 可迁移的数学思想

- 齐次积分核可通过尺度代换寻找使边缘积分成为常数的权；配方不仅给出上界，也能提供等号信息。
- 当形式等号函数不属于允许的函数类时，应构造满足原条件的近极值序列，不能直接将其代入。
- 对数变量把乘法尺度转化为加法平移；连续截断的长平台提供精确的锐性估计。

<!-- /daily-fold -->
