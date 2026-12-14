---
title: "第 010 期｜含参积分的局部性质"
description: "数学分析每日压轴题 · 含参反常积分"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析, 含参积分]
created_at: "2026-12-14"
updated_at: "2026-12-14"
math_font: cm-ams
page_style: s
---

## 问题 010

2026 年 12 月 14 日（北京时间）｜专题：含参反常积分。

设 $f:[0,\infty)\to[0,\infty)$ 连续，且反常积分 $\int_0^\infty f(t)\,dt$ 收敛。定义
$$
\Phi(x)=\int_0^\infty f(t)\cos(xt)\,dt
\quad(x\in\mathbb R),\qquad
F(R)=\int_R^\infty f(t)\,dt
\quad(R>0).
$$

（1）对每个固定的 $\alpha\in(0,2)$，证明下列两个条件等价：
$$
\Phi(0)-\Phi(h)=o(|h|^\alpha)\quad(h\to0),
$$
$$
F(R)=o(R^{-\alpha})\quad(R\to\infty).
$$

（2）证明有限极限
$$
\lim_{h\to0}\frac{\Phi(0)-\Phi(h)}{h^2}
$$
存在，当且仅当 $\int_0^\infty t^2f(t)\,dt<\infty$，并在存在时求出其值。进一步判断：将第（1）问的参数范围扩大到包含 $\alpha=2$，其等价结论是否仍成立？若不成立，给出满足题设全部条件的反例。

这里 $u(h)=o(|h|^\alpha)$ 表示 $\frac{u(h)}{|h|^\alpha}\to0$，尾积分的小 $o$ 记号同理。要求仅用本科数学分析方法证明，所有极限与积分的交换均须说明依据。

建议独立思考 35—45 分钟。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

把两个函数值之差合并成一个积分。分别考虑乘积 $|h|t$ 较小和较大的部分。若已知尾积分，怎样估计带有 $t^2$ 权的截断积分？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

反方向不能直接用单个参数值控制整个尾部：余弦会不断回到 $1$。尝试把参数在从 $0$ 到某个小正数的区间内取平均，再计算新的核函数。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

考察
$$
R\int_0^{1/R}\bigl(\Phi(0)-\Phi(h)\bigr)\,dh.
$$
所得核在 $t\ge R$ 时是否有统一正下界？处理第（2）问时，先固定积分截断点，再令 $h\to0$，与直接在整个半轴上交换极限作比较。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

记两个函数值之差为 $D(h)$。非负性使它成为没有抵消的积分，因而尾部质量应当决定它趋零的速度。不过，固定一个 $h$ 时，核 $1-\cos(ht)$ 在任意远处都有零点，不能从 $D(h)$ 直接读出整个尾积分的下界。所求需要一个在远处不再消失的核；对一小段参数取平均，正好可以去掉这些反复出现的零点。

另一个方向不必构造新核：在 $t=1/|h|$ 处分开，小乘积用二次估计，大乘积用有界性。为了把两部分都写成题设的尾积分，分部积分比直接逐项 Taylor 展开更合适。临界指数 $2$ 则须单独处理，因为小乘积区域中的二次项不再是高阶误差。

## 证明

令
$$
D(h)=\Phi(0)-\Phi(h)
=\int_0^\infty f(t)(1-\cos(ht))\,dt.
$$
由 $0\le1-\cos u\le\min\{u^2/2,2\}$，此积分对所有 $h$ 都存在，且 $D$ 非负、为偶函数。有限截断积分关于 $h$ 连续，截断后的误差至多为 $2F(A)$，与 $h$ 无关；故 $D$ 连续。

先设 $F(R)=o(R^{-\alpha})$，其中 $0<\alpha<2$。把 $F$ 在零点定义为 $\int_0^\infty f$，则 $F'=-f$。有限区间上分部积分给出
$$
\int_0^R t^2f(t)\,dt
=-R^2F(R)+2\int_0^R tF(t)\,dt
\le2\int_0^R tF(t)\,dt.
$$
任给 $\varepsilon>0$，取 $A$ 使 $t\ge A$ 时 $F(t)\le\varepsilon t^{-\alpha}$。于是对 $R>A$，
$$
0\le\int_0^R t^2f(t)\,dt
\le2\int_0^A tF(t)\,dt
+\frac{2\varepsilon}{2-\alpha}R^{2-\alpha}.
$$
除以 $R^{2-\alpha}$，先令 $R\to\infty$，再令 $\varepsilon\downarrow0$，得到
$$
\int_0^R t^2f(t)\,dt=o(R^{2-\alpha}).
$$
对 $h\ne0$ 取 $R=1/|h|$，分段估计得
$$
\begin{aligned}
0\le D(h)
&\le\frac{h^2}{2}\int_0^R t^2f(t)\,dt+2F(R)\\
&=o(|h|^\alpha).
\end{aligned}
$$

反过来，设 $D(h)=o(|h|^\alpha)$。对 $R>0$，定义参数平均
$$
A_R=R\int_0^{1/R}D(h)\,dh.
$$
给定 $\varepsilon>0$，充分大的 $R$ 使 $0<h\le1/R$ 时均有 $D(h)\le\varepsilon h^\alpha$，故
$$
0\le A_R\le\frac{\varepsilon}{\alpha+1}R^{-\alpha}.
$$
因此 $A_R=o(R^{-\alpha})$。

先把 $t$ 截断在 $[0,B]$ 上，连续函数在有限矩形上可交换积分次序。再令 $B\to\infty$，左侧误差至多为 $2F(B)$，右侧也由同一尾界控制，因而
$$
A_R=\int_0^\infty f(t)K\left(\frac tR\right)\,dt,
\qquad
K(u)=
\begin{cases}
1-\dfrac{\sin u}{u},&u>0,\\
0,&u=0.
\end{cases}
$$
这个核在 $[1,\infty)$ 上有统一正下界。事实上，$u-\sin u=\int_0^u(1-\cos v)\,dv>0$ 对每个 $u>0$ 成立，所以 $K$ 在紧区间 $[1,2]$ 上有正的最小值；而 $u\ge2$ 时 $K(u)\ge1-1/u\ge1/2$。因此存在固定的 $c>0$，使
$$
A_R\ge c\int_R^\infty f(t)\,dt=cF(R).
$$
于是 $F(R)=o(R^{-\alpha})$，第（1）问得证。

下面处理二次尺度。若
$$
M=\int_0^\infty t^2f(t)\,dt<\infty,
$$
则对每个固定 $B$，Taylor 公式在 $0\le t\le B$ 上给出一致极限
$$
\frac{1-\cos(ht)}{h^2}\longrightarrow\frac{t^2}{2}.
$$
具体地，差的绝对值至多为 $h^2B^4/24$，乘以 $f$ 后在有限区间积分仍趋于零。而对尾部，
$$
0\le\int_B^\infty
f(t)\frac{1-\cos(ht)}{h^2}\,dt
\le\frac12\int_B^\infty t^2f(t)\,dt.
$$
先选 $B$ 使右侧小，再令 $h\to0$，就得到
$$
\lim_{h\to0}\frac{D(h)}{h^2}=\frac M2.
$$

反之，若该极限为有限数 $\ell$，则 $\ell\ge0$。对任意固定 $B>0$，由非负性及有限区间上的一致极限，
$$
\frac12\int_0^B t^2f(t)\,dt
=\lim_{h\to0}\int_0^B
f(t)\frac{1-\cos(ht)}{h^2}\,dt
\le\ell.
$$
截断积分关于 $B$ 单调增加且有界，故 $M<\infty$。再用刚证的充分性知 $\ell=M/2$。这里没有预先假设无穷区间上可以交换极限。

第（1）问不能扩大到 $\alpha=2$。取连续非负函数
$$
f(t)=
\begin{cases}
1-t,&0\le t\le1,\\
0,&t>1.
\end{cases}
$$
它满足全部假设，且 $R\ge1$ 时 $F(R)=0$，因而 $F(R)=o(R^{-2})$。但
$$
\frac12\int_0^1t^2(1-t)\,dt=\frac1{24},
$$
所以 $D(h)/h^2\to1/24$，不可能有 $D(h)=o(h^2)$。

事实上，在本题非负且连续的条件下，$D(h)=o(h^2)$ 只能发生于 $f\equiv0$：此时上述必要性使 $\int_0^\infty t^2f(t)\,dt=0$，非负连续性先推出 $f(t)=0$ 对所有 $t>0$ 成立，再由连续性得到 $f(0)=0$。证毕。

## 条件与迁移

- 看到一个非负积分核有反复出现的零点，而结论要求控制整段尾部，应尝试对参数作平均，寻找远离零的统一下界。本题用的是有限参数积分，交换次序由截断及统一尾界完成。
- 已知尾积分而需要截断矩时，可对尾函数分部积分。范围 $\alpha<2$ 使固定有限区间的贡献除以 $R^{2-\alpha}$ 后消失；在临界指数处，这一机制不再成立。
- 非负性不仅排除了抵消，还允许从全积分控制任意固定截断积分。最容易误用的是只写 $1-\cos(ht)\sim h^2t^2/2$ 就在整个半轴积分：这一等价在无界的 $t$ 范围上不一致，二阶矩是否有限必须先证明。

本题为含参积分的强化训练，未核实具体题目出处，不作为科大原卷题标注。

<!-- /daily-fold -->
