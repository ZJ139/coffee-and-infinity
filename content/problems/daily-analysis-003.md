---
title: "第 003 期｜积分理论"
description: "积分理论 · 历史推送重构版"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-07"
updated_at: "2026-12-13"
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

分母在同时放大两个自变量时有简单的变化规律。怎样把共同的伸缩化成平移？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

令 $x=e^s$。先让右边的平方积分在新变量中仍是平方积分，再看双重积分的核依赖哪一个变量。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

用平移前后两个函数之差的平方刻画等号。若非零常数函数不在允许范围内，怎样让支撑紧的函数在有限平移下只损失很少的比例？

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 伸缩、平移与等号

把 $x,y$ 同时放大相同倍数，分母也恰好放大相同倍数。要把这一点用到底，可以把伸缩变成平移。换元后既要看分母，也要让右边的平方积分保持原样，这就决定了新函数前面的因子。

**解。** 令 $x=e^s,\ y=e^t$，把 $dx=e^s\,ds$ 中的 $e^s$ 平分给两个相同的因子。写

$$
g(s)=e^{s/2}f(e^s),\qquad
K(u)=\frac{1}{e^{u/2}+e^{-u/2}}.
$$

于是 $g$ 是实轴上的连续紧支撑函数，反过来任意这样的 $g$ 都对应 $f(x)=x^{-1/2}g(\log x)\in\mathcal F$。直接换元得

$$
\begin{aligned}
\int_0^\infty f^2(x)\,dx&=\int_{\mathbb R}g^2(s)\,ds,\\
Q(f)&=\int_{\mathbb R}K(u)\int_{\mathbb R}g(s)g(s-u)\,ds\,du.
\end{aligned}
$$

平移保持平方积分。由 $v=e^{u/2}$ 得 $\int_{\mathbb R}K=2\int_0^\infty(1+v^2)^{-1}\,dv=\pi$，故展开平方便有

$$
\pi\int_0^\infty f^2-Q(f)
=\frac12\int_{\mathbb R}K(u)
\int_{\mathbb R}\bigl(g(s)-g(s-u)\bigr)^2\,ds\,du.
$$

各项绝对可积，因为 $2|g(s)g(s-u)|\le g^2(s)+g^2(s-u)$。右端非负。取 $|u|$ 大于支撑区间长度时，两份支撑不交，内积分恰为 $2\int g^2$。故 $g\ne0$ 时上式严格为正。

还需排除更小的常数。既然损失来自平移，就让函数在一条很长的区间上保持常值。取 $g_R$ 在 $[-R,R]$ 上等于 $1$，在两侧各用长度 $1$ 的直线段降至零，其余处为零。令 $f_R$ 为对应函数。固定 $M>0$，当 $R>M$ 且 $|u|\le M$ 时，两段常值区间重叠的长度至少为 $2R-M$。由 $g_R\ge0$，

$$
\frac{Q(f_R)}{\int_0^\infty f_R^2}
\ge\frac{2R-M}{2R+2}\int_{-M}^M K(u)\,du.
$$

先让 $R\to\infty$，再让 $M\to\infty$，下极限至少为 $\pi$。故最小常数是 $\pi$，只有零函数取等号。

**回看。** 平移不改变的非零常值函数不可能有紧支撑，但等号条件仍然指明了逼近方法。先固定平移范围，再加宽常值区间，边缘损失的比例就趋于零。

<!-- /daily-fold -->
