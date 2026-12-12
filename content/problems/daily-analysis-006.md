---
title: "第 006 期｜带积分约束的端点导数估计"
description: "求最佳常数，判断等号能否达到，并刻画接近等号时的二阶导数。"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-10"
updated_at: "2026-12-12"
math_font: cm-ams
page_style: s
---

数学分析 · 第 006 期 · 2026 年 12 月 10 日（北京时间）

本题为一元微分与积分估计的综合训练，非原卷题。建议独立思考 35—45 分钟。

## 问题 006

设 $\mathcal F$ 由满足下列条件的实函数 $f\in C^2[0,1]$ 组成。

$$
f(0)=f(1)=0,\qquad
\int_0^1 f(x)\,dx=0,\qquad
|f''(x)|\le 1\quad(0\le x\le1).
$$

**（1）** 求 $C=\sup_{f\in\mathcal F} f'(0)$，判断上确界能否达到，并构造一列符合全部约束的函数，使其在零点的导数趋于 $C$。

**（2）** 接近最优时，二阶导数的形状是否随之确定？求最大的指数 $\alpha>0$，使得存在一个固定的分段连续函数 $G$ 和常数 $K>0$，对每个 $f\in\mathcal F$ 均有

$$
\int_0^1 |f''(t)-G(t)|\,dt
\le K\bigl(C-f'(0)\bigr)^\alpha .
$$

给出这样的 $G$，并说明它在连续点处为何被唯一确定。无需优化 $K$。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

暂把 $g=f''$ 看作已知。由两端的函数值能否反算 $f'(0)$？再把零积分条件改写成关于 $g$ 的一个等式。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

在表示 $f'(0)$ 的积分里加上零积分的任意倍数。新权函数的符号如果关于中点反对称，就能和约束中的对称权函数配合。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

把上界与实际值之差写成带权的绝对误差。权函数有零点，不能直接除掉它。先挖去零点附近宽度为 $\delta$ 的小区间，再平衡两部分误差。最后用构造出的近似最优函数检验这个指数。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

由 $f(1)=0$ 倒推出导数，再直接取绝对值，只能得到 $\tfrac12$。这个估计允许二阶导数处处等于 $-1$，可这样的函数在区间内部恒正。要利用零积分条件，关键是让取绝对值所要求的符号与零积分条件相容。同一个符号还会告诉我们，接近等号时应当比较哪两个函数。

## 证明

令 $g=f''$。由带积分余项的 Taylor 公式，

$$
f(x)=xf'(0)+\int_0^x(x-t)g(t)\,dt.
$$

取 $x=1$，再对原式关于 $x$ 积分。被积函数在闭三角形上连续，可以交换积分次序，故

$$
\begin{aligned}
f'(0)&=-\int_0^1(1-t)g(t)\,dt,\\
2\int_0^1 f(x)\,dx
&=f'(0)+\int_0^1(1-t)^2g(t)\,dt\\
&=-\int_0^1t(1-t)g(t)\,dt .
\end{aligned}
$$

反过来，任何连续的 $g$ 只要满足 $|g|\le1$ 及 $\int_0^1t(1-t)g(t)\,dt=0$，按上两式确定初始斜率并二次积分，就得到一个属于 $\mathcal F$ 的函数。

### 最佳常数与连续性的代价

把为零的加权积分乘以 $2$，加到初始斜率的表达式中。记

$$
w(t)=(1-t)(2t-1),\qquad
G(t)=\operatorname{sgn}(2t-1),
$$

其中取 $\operatorname{sgn}(0)=0$。这样选系数 $2$ 是为了让变号点恰好落在对称中心。于是

$$
\begin{aligned}
f'(0)&=\int_0^1 w(t)g(t)\,dt
\le\int_0^1 |w(t)|\,dt\\
&=\frac12\int_0^1|2t-1|\,dt=\frac14 .
\end{aligned}
$$

倒数第二个等号来自代换 $t\mapsto1-t$ 后取平均。若达到等号，连续非负函数 $|w|-wg$ 的积分为零，从而它处处为零。这迫使 $g$ 在中点左侧恒为 $-1$，在中点右侧的开区间上恒为 $1$，与连续性矛盾。

对 $0<\varepsilon<\tfrac12$，把跳跃换成一小段直线，令

$$
g_\varepsilon(t)=
\begin{cases}
-1,&t\le \tfrac12-\varepsilon,\\
\dfrac{t-\tfrac12}{\varepsilon},&
|t-\tfrac12|<\varepsilon,\\
1,&t\ge\tfrac12+\varepsilon .
\end{cases}
$$

它连续，绝对值不超过 $1$，又关于中点反对称，故加权积分精确为零。相应地取

$$
\begin{aligned}
f_\varepsilon(x)
={}&\int_0^x(x-t)g_\varepsilon(t)\,dt\\
&-x\int_0^1(1-t)g_\varepsilon(t)\,dt .
\end{aligned}
$$

由前面的逆向构造，$f_\varepsilon\in\mathcal F$。由于 $|g|\le1$，逐点有 $|w|-wg=|w|\,|g-G|$。在中点两侧令 $t=\tfrac12\pm s$，两侧的 $|w|$ 之和为 $2s$，故

$$
\begin{aligned}
\frac14-f_\varepsilon'(0)
&=\int_0^\varepsilon 2s\left(1-\frac{s}{\varepsilon}\right)ds
=\frac{\varepsilon^2}{3},\\
\int_0^1|g_\varepsilon-G|\,dt
&=2\int_0^\varepsilon\left(1-\frac{s}{\varepsilon}\right)ds
=\varepsilon .
\end{aligned}
$$

取 $\varepsilon=\tfrac1{4n}$ 就得到所求函数列。因此 $C=\tfrac14$，且上确界不能达到。

### 从带权误差恢复普通误差

对任意 $f\in\mathcal F$ 记 $D=C-f'(0)>0$。前面的逐点等式给出

$$
D=\int_0^1 |w(t)|\,|g(t)-G(t)|\,dt .
$$

设 $d(t)=\min\{|t-\tfrac12|,1-t\}$。这两个距离的较大者至少为 $\tfrac14$，故

$$
|w(t)|=2(1-t)|t-\tfrac12|\ge \tfrac12d(t).
$$

在 $d(t)<\delta$ 的部分，总长度至多为 $3\delta$，误差至多为 $2$。在其余部分，$|w|\ge\tfrac{\delta}{2}$。于是对任意 $\delta>0$ 都有

$$
\int_0^1|g-G|\,dt\le 6\delta+\frac{2D}{\delta}.
$$

取 $\delta=\sqrt D$ 即得所求估计，其中 $K=8$，$\alpha=\tfrac12$。

若另有分段连续函数 $H$ 对某个正指数也满足要求，代入 $f_\varepsilon$，由三角不等式可得 $\int_0^1|H-G|\,dt=0$。因此两者在每个共同连续点取值相同，改变有限个分点的值不影响估计。

最后仍用 $f_\varepsilon$。任何可行的指数都必须满足

$$
\varepsilon\le K\left(\frac{\varepsilon^2}{3}\right)^\alpha .
$$

若 $2\alpha>1$，两边除以 $\varepsilon$ 再令它趋于零便产生矛盾。故最大指数为 $\boxed{\tfrac12}$。

## 考场迁移

**先把约束变成可以加进去的零。** 同一个线性量往往有许多积分表示。只要新权函数的符号能满足原约束，取绝对值才有希望给出最佳常数。

**检查等号函数是否仍在题设的函数类中。** 这里理想的二阶导数有跳跃。对称地抹平跳跃，既保住矩条件，又能精确计算损失。

**由等号反推稳定性。** 若误差只受到带权控制，应先找权函数的全部零点。忽略端点 $1$ 也会使直接除以权函数的估计失效。

<!-- /daily-fold -->
