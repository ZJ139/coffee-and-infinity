---
title: "第 005 期｜递推数列与渐近估计"
description: "2026 年 12 月 9 日｜科大真题递推数列专题与渐近估计深化"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析, 递推数列, 渐近估计]
created_at: "2026-12-09"
updated_at: "2026-12-09"
math_font: cm-ams
page_style: s
---

**日期：2026年12月9日（北京时间）｜专题：递推数列与渐近估计**

设 $x_0\in(0,\pi/2)$，数列 $\{x_n\}$ 满足

$$
x_{n+1}=\sin x_n,\qquad n=0,1,2,\ldots.
$$

（1）证明 $\{x_n\}$ 收敛，并求

$$
\lim_{n\to\infty}x_n,\qquad
\lim_{n\to\infty}n x_n^2.
$$

（2）求与初值无关的常数 $a,b$，并证明：对每个允许的初值 $x_0$，存在有限实数 $C=C(x_0)$，使得

$$
\frac{1}{x_n^2}
=an+b\log n+C
+O\!\left(\frac{\log n}{n}\right)
\qquad(n\to\infty).
$$

证明 $a,b$ 的唯一性，并据此把 $x_n^2$ 展开到余项为 $o(n^{-2})$ 的精度。

这里 $\log$ 表示自然对数，余项估计中的常数可以依赖初值。

第（1）问取自中国科学技术大学 2026 年数学分析考研试题一（2）；第（2）问为本页在该题基础上设计的深化训练，并非原卷题目。递推数列也见于 2016 年第 2 题、2019 年第三题。建议独立思考 30—40 分钟。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

先用单调有界性确定极限，再观察 $x-\sin x$ 的首个非零项。能否找到一个关于 $x_n$ 的简单变换，使相邻两项之差趋于非零常数？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

试令 $y_n=x_n^{-2}$。为研究第（2）问，Taylor 展开需要比求第一问时多保留一项。先得到 $y_n$ 的一阶增长，再把这个粗估计代回递推式，判断下一项累积起来是什么数量级。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

得到 $y_n=an+O(\log n)$ 后，再估计 $1/y_n$ 与 $1/(an)$ 的差。减去合适的线性项和对数项以后，要证明新数列的相邻差绝对可求和；仅证明相邻差趋于零，并不能保证收敛。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

正弦递推在零点附近的收缩非常慢：其导数在零点等于 $1$，直接按固定比例估计会丢失主要信息。真正决定衰减速度的是 $x-\sin x$ 中的三次项。

如果 $x_{n+1}-x_n$ 的主项是 $-x_n^3/6$，那么把 $x$ 换成 $x^{-2}$，其变化量就应当接近常数。这提示我们研究 $y_n=x_n^{-2}$。

第一问只需要这个相邻差的极限。第二问还要追踪相邻差中大小为 $1/n$ 的项，因为它逐项累加后会形成对数项。最后的常数项，则来自扣除主要增长后剩下的可求和误差。

## 解

由于 $0<\sin t<t$ 对 $0<t<\pi/2$ 成立，归纳可得

$$
0<x_{n+1}<x_n<\frac{\pi}{2}.
$$

所以 $x_n$ 单调下降且有下界，存在极限 $\ell\ge0$。由正弦函数的连续性，$\ell=\sin\ell$。又 $0\le\ell<\pi/2$，故只能有 $\ell=0$，即

$$
\lim_{n\to\infty}x_n=0.
\qquad (1)
$$

在零点附近，Taylor 公式给出

$$
\begin{aligned}
\frac{\sin t}{t}
&=1-\frac{t^2}{6}+\frac{t^4}{120}+O(t^6),\\
\left(\frac{\sin t}{t}\right)^2
&=1-\frac{t^2}{3}+\frac{2t^4}{45}+O(t^6),\\
\left(\frac{\sin t}{t}\right)^{-2}
&=1+\frac{t^2}{3}+\frac{t^4}{15}+O(t^6).
\end{aligned}
$$

因此

$$
\frac{1}{\sin^2 t}
=\frac{1}{t^2}+\frac13+\frac{t^2}{15}+O(t^4).
\qquad (2)
$$

令 $y_n=x_n^{-2}$。由式（1），$y_n\to+\infty$；将 $t=x_n$ 代入式（2），得到

$$
y_{n+1}-y_n
=\frac13+\frac{1}{15y_n}
+O\!\left(\frac{1}{y_n^2}\right).
\qquad (3)
$$

特别地，$y_{n+1}-y_n\to1/3$。将相邻差求和并取平均，

$$
\frac{y_n}{n}
=\frac{y_0}{n}
+\frac1n\sum_{k=0}^{n-1}(y_{k+1}-y_k)
\longrightarrow\frac13.
$$

这也可由 Stolz 定理得到。因此第（1）问的另一个极限为

$$
\lim_{n\to\infty}n x_n^2
=\lim_{n\to\infty}\frac{n}{y_n}
=3.
\qquad (4)
$$

下面提高估计的精度。由 $y_n/n\to1/3$，当 $n$ 充分大时，$y_n$ 被两个正常数倍的 $n$ 夹住。式（3）于是给出

$$
y_{n+1}-y_n=\frac13+O\!\left(\frac1n\right).
$$

从某个固定的充分大整数求和到 $n-1$，有限个初始项并入常数，便有

$$
y_n=\frac n3+O(\log n).
\qquad (5)
$$

利用式（5）以及 $y_n$ 与 $n$ 同阶，

$$
\frac1{y_n}-\frac3n
=\frac{n-3y_n}{n y_n}
=O\!\left(\frac{\log n}{n^2}\right).
\qquad (6)
$$

将式（6）代回式（3），得

$$
y_{n+1}-y_n
=\frac13+\frac{1}{5n}
+O\!\left(\frac{\log n}{n^2}\right).
\qquad (7)
$$

对 $n\ge2$ 定义

$$
z_n=y_n-\frac n3-\frac15\log n.
$$

由于 $\log(1+1/n)=1/n+O(n^{-2})$，由式（7）可得

$$
\begin{aligned}
z_{n+1}-z_n
&=y_{n+1}-y_n-\frac13
-\frac15\log\left(1+\frac1n\right)\\
&=O\!\left(\frac{\log n}{n^2}\right).
\end{aligned}
\qquad (8)
$$

而级数

$$
\sum_{n=2}^{\infty}\frac{\log n}{n^2}
$$

收敛，故式（8）说明 $z_n$ 的相邻差绝对可求和。于是 $\{z_n\}$ 为 Cauchy 数列，收敛于某个有限实数 $C=C(x_0)$。

对式（8）的尾部求和，并用积分比较估计，可得

$$
|z_n-C|
\le K\sum_{k=n}^{\infty}\frac{\log k}{k^2}
=O\!\left(\frac{\log n}{n}\right),
$$

其中 $K$ 是与初值有关的常数。因此

$$
\frac{1}{x_n^2}
=\frac n3+\frac15\log n+C
+O\!\left(\frac{\log n}{n}\right).
\qquad (9)
$$

所求系数为

$$
a=\frac13,\qquad b=\frac15.
$$

若另有一对系数 $\widetilde a,\widetilde b$ 也满足题设展开，固定任一允许的初值，将它与式（9）相减，得到

$$
\left(\widetilde a-\frac13\right)n
+\left(\widetilde b-\frac15\right)\log n
+(\widetilde C-C)
=O\!\left(\frac{\log n}{n}\right).
$$

先除以 $n$ 并令 $n\to\infty$，可得 $\widetilde a=1/3$；再除以 $\log n$ 并取极限，可得 $\widetilde b=1/5$。所以这两个系数唯一，且确实不依赖初值。

最后，将式（9）写为

$$
y_n=\frac n3(1+\varepsilon_n),\qquad
\varepsilon_n
=\frac{3\log n}{5n}+\frac{3C}{n}
+O\!\left(\frac{\log n}{n^2}\right).
$$

这里 $\varepsilon_n=O(\log n/n)\to0$。利用
$(1+\varepsilon_n)^{-1}=1-\varepsilon_n+O(\varepsilon_n^2)$，得到

$$
\begin{aligned}
x_n^2
&=\frac3n
-\frac{9\log n}{5n^2}
-\frac{9C}{n^2}
+O\!\left(\frac{(\log n)^2}{n^3}\right)\\
&=\frac3n
-\frac{9\log n}{5n^2}
-\frac{9C}{n^2}
+o(n^{-2}).
\end{aligned}
\qquad (10)
$$

这就是所需精度的展开。

## 可迁移的方法

**从递推的首个非线性项选择变换。** 本题的变化量是三次量级，而 $x^{-2}$ 的导数是 $-2x^{-3}$，两者相乘恰好消去变量的主要幂次。这解释了为什么倒数平方会把递推转化为接近等差的增长。

**先证明粗估计，再把它代回递推式。** 从 $y_n\sim n/3$ 出发，先得到式（5），再得到式（6）。每一次提高精度，都使用上一层已经证明的估计；不能直接把渐近等价当作任意精度的误差控制。

**用相邻差的累积判断修正项。** 常数项累积成线性增长，$1/n$ 项累积成对数增长。扣除这两项以后，可求和的剩余相邻差才保证存在有限常数项。

## 易错处与复盘

$x_{n+1}/x_n\to1$ 不能推出 $n x_n^2$ 的极限；它没有提供衰减的具体速度。

只得到 $y_n=n/3+o(n)$，尚不足以证明式（9）中余项的精度。必须通过式（5）和式（6）补上误差估计。

$z_{n+1}-z_n\to0$ 也不足以推出 $z_n$ 收敛。这里用到的是更强的绝对可求和性，它同时给出了收敛速度。

完成后合上解答，检查自己能否重建三个关键连接：从三次变化量想到倒数平方；从线性增长识别对数修正；从可求和的相邻差得到常数项与尾项估计。

<!-- /daily-fold -->
