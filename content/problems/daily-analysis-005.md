---
title: "第 005 期｜几何积分与向量场"
description: "2026 年 12 月 9 日自动推送存档"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-09"
updated_at: "2026-12-09"
math_font: cm-ams
page_style: s
---

**日期：2026年12月9日（北京时间）｜专题：⑤几何积分与向量场**

设 $Q=(-1,1)^3$。对于定义在 $\mathbb R^3$ 上的向量场 $G$，记

$$
\operatorname{supp}G
=\overline{\{(x,y,z):G(x,y,z)\ne0\}}.
$$

称 $G$ 光滑，是指各分量具有任意阶连续偏导数。

设 $F=(F_1,F_2,F_3)$ 是光滑向量场，$\operatorname{supp}F$ 是包含于 $Q$ 的紧集，并且

$$
\operatorname{div}F
=\frac{\partial F_1}{\partial x}
+\frac{\partial F_2}{\partial y}
+\frac{\partial F_3}{\partial z}=0
\qquad((x,y,z)\in\mathbb R^3).
$$

证明：存在光滑向量场 $A$，其支集也是包含于 $Q$ 的紧集，满足

$$
\operatorname{curl}A=F.
$$

进一步判断：对每个这样的 $F$，是否都能选取上述 $A$，使它同时满足

$$
\operatorname{div}A=0?
$$

若不能，请构造反例并严格证明。

本页为 2026 年 12 月 9 日已核实的自动推送记录，未核实具体题目出处。建议先独立思考 30—45 分钟。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

暂时放下支集要求，尝试令 $A_1=0$，沿 $x$ 方向积分来满足旋度方程中的两个分量。剩余分量是否恰由 $\operatorname{div}F=0$ 保证？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

这种原函数在 $x$ 足够大时可能留下一个只依赖 $y,z$ 的“尾部”。检查尾部两个分量的偏导关系。能否将它写成某个标量函数的梯度，再作不改变旋度的修正？

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

附加条件是否可行，可以先寻找必要的积分约束。比较

$$
\iiint_{\mathbb R^3}xF_2\,dV,\qquad
\iiint_{\mathbb R^3}A_3\,dV,\qquad
\iiint_{\mathbb R^3}\operatorname{div}(zA)\,dV.
$$


<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

直接沿一个坐标积分，是求向量势最自然的尝试。然而，紧支函数的原函数未必紧支：离开原支集后，它可能变成一个非零常数。这里的“常数”还依赖另外两个坐标，形成整条向右延伸的尾部。

真正有用的观察是：原场的无散条件不仅保证旋度方程成立，还迫使这个二维尾部满足恰当微分条件。因此可以把尾部写成梯度。旋度消灭梯度，便允许我们用一个经过截断的梯度把尾部精确消掉，而不破坏原方程。

至于同时无散，继续尝试修改公式并不经济。紧支性使积分分部没有边界项，因而可以把两个微分条件压缩成一个关于 $F$ 的积分约束；构造违反该约束的 $F$，即可证明不可能。

## 证明

由 $\operatorname{supp}F$ 紧含于 $Q$，可以选取 $0<a<1$，使

$$
\operatorname{supp}F\subset(-a,a)^3.
$$

定义

$$
A^{(0)}(x,y,z)
=
\left(
0,\,
\int_{-\infty}^{x}F_3(t,y,z)\,dt,\,
-\int_{-\infty}^{x}F_2(t,y,z)\,dt
\right).
$$

所有积分的被积函数均在固定有界区间外为零，因此可按参数求任意阶偏导数。于是 $A^{(0)}$ 光滑，并且

$$
\begin{aligned}
(\operatorname{curl}A^{(0)})_1
&=-\int_{-\infty}^{x}
  \bigl(\partial_yF_2+\partial_zF_3\bigr)(t,y,z)\,dt\\
&=\int_{-\infty}^{x}\partial_tF_1(t,y,z)\,dt
=F_1(x,y,z),\\
(\operatorname{curl}A^{(0)})_2
&=-\partial_xA^{(0)}_3=F_2,\\
(\operatorname{curl}A^{(0)})_3
&=\partial_xA^{(0)}_2=F_3.
\end{aligned}
\qquad (1)
$$

这里积分下端的 $F_1$ 为零，来自其紧支性。

当 $x\le -a$ 时，$A^{(0)}=0$；当 $x\ge a$ 时，

$$
A^{(0)}(x,y,z)=(0,B(y,z),C(y,z)),
$$

其中

$$
B(y,z)=\int_{\mathbb R}F_3(t,y,z)\,dt,
\qquad
C(y,z)=-\int_{\mathbb R}F_2(t,y,z)\,dt.
$$

这两个函数均光滑，并在 $|y|\ge a$ 或 $|z|\ge a$ 时为零。由无散条件，

$$
\begin{aligned}
\partial_zB-\partial_yC
&=\int_{\mathbb R}
  (\partial_zF_3+\partial_yF_2)(t,y,z)\,dt\\
&=-\int_{\mathbb R}\partial_tF_1(t,y,z)\,dt
=0.
\end{aligned}
\qquad (2)
$$

为了消除尾部，定义

$$
\psi(y,z)=\int_{-\infty}^{y}B(s,z)\,ds.
$$

由式（2）及 $C(s,z)$ 在 $s\le-a$ 时为零，

$$
\begin{aligned}
\partial_y\psi(y,z)&=B(y,z),\\
\partial_z\psi(y,z)
&=\int_{-\infty}^{y}\partial_zB(s,z)\,ds\\
&=\int_{-\infty}^{y}\partial_sC(s,z)\,ds
=C(y,z).
\end{aligned}
\qquad (3)
$$

此处还必须证明 **$\psi$ 本身没有留下新的尾部**。

当 $y\le-a$ 时，定义直接给出 $\psi=0$；当 $|z|\ge a$ 时，$B(s,z)$ 对所有 $s$ 都为零，故仍有 $\psi=0$。固定任意 $y\ge a$，式（3）给出

$$
\partial_z\psi(y,z)=C(y,z)=0
\qquad(z\in\mathbb R).
$$

所以 $\psi(y,z)$ 关于 $z$ 是常数，而这个常数在 $z\ge a$ 时等于零。因此

$$
\operatorname{supp}\psi\subset[-a,a]^2.
\qquad (4)
$$

取光滑函数 $\chi:\mathbb R\to[0,1]$，满足

$$
\chi(x)=0\quad(x\le-a),\qquad
\chi(x)=1\quad(x\ge a).
$$

这样的函数可以明确构造：令

$$
\rho(t)=
\begin{cases}
\exp\!\left(-\dfrac1{a^2-t^2}\right),&|t|<a,\\
0,&|t|\ge a,
\end{cases}
\qquad
\chi(x)=
\frac{\displaystyle\int_{-\infty}^{x}\rho(t)\,dt}
{\displaystyle\int_{\mathbb R}\rho(t)\,dt}.
$$

端点处各阶导数均为零，因为指数衰减快于任意负幂；具体地，
$s^{-m}e^{-1/s}\to0$（$s\downarrow0$）对每个非负整数 $m$ 成立。

现在令

$$
A=A^{(0)}-\nabla\bigl(\chi(x)\psi(y,z)\bigr).
\qquad (5)
$$

混合偏导数可交换，故梯度场的旋度为零。结合式（1），

$$
\operatorname{curl}A=F.
$$

式（3）还将式（5）写成

$$
A=
\left(
-\chi'(x)\psi,\,
A^{(0)}_2-\chi(x)B,\,
A^{(0)}_3-\chi(x)C
\right).
\qquad (6)
$$

当 $x\le-a$ 时，各项均为零；当 $x\ge a$ 时，$\chi=1$、$\chi'=0$，尾部恰好抵消。当 $|y|\ge a$ 或 $|z|\ge a$ 时，由原场的支集条件及式（4），各项也都为零。因此

$$
\operatorname{supp}A\subset[-a,a]^3\subset Q.
$$

这就证明了所需向量势的存在性，也涵盖 $F\equiv0$ 的情形。

下面证明，一般不能再要求 $\operatorname{div}A=0$。

对任意光滑紧支向量场 $A$，若 $\operatorname{curl}A=F$，则

$$
F_2=\partial_zA_1-\partial_xA_3.
$$

在 $\mathbb R^3$ 上积分分部，所有边界项均因紧支性消失，得到

$$
\begin{aligned}
\iiint_{\mathbb R^3}xF_2\,dV
&=\iiint_{\mathbb R^3}
  \left(x\partial_zA_1-x\partial_xA_3\right)\,dV\\
&=\iiint_{\mathbb R^3}A_3\,dV.
\end{aligned}
\qquad (7)
$$

若同时 $\operatorname{div}A=0$，则

$$
\operatorname{div}(zA)=A_3+z\operatorname{div}A=A_3.
$$

对一个包含 $\operatorname{supp}A$ 的大立方体应用散度定理，边界通量为零，故

$$
\iiint_{\mathbb R^3}A_3\,dV=0.
$$

所以这两个条件共同要求

$$
\iiint_{\mathbb R^3}xF_2\,dV=0.
\qquad (8)
$$

取

$$
\eta(t)=
\begin{cases}
\exp\!\left(-\dfrac1{1-4t^2}\right),&|t|<\frac12,\\
0,&|t|\ge\frac12,
\end{cases}
\qquad
\varphi(x,y,z)=\eta(x)\eta(y)\eta(z),
$$

并令

$$
F=(-\partial_y\varphi,\ \partial_x\varphi,\ 0).
$$

则 $F$ 光滑，支集包含于 $[-\tfrac12,\tfrac12]^3$，且

$$
\operatorname{div}F
=-\partial_x\partial_y\varphi
+\partial_y\partial_x\varphi=0.
$$

然而 $\varphi\ge0$ 且不恒为零，因此

$$
\iiint_{\mathbb R^3}xF_2\,dV
=\iiint_{\mathbb R^3}x\partial_x\varphi\,dV
=-\iiint_{\mathbb R^3}\varphi\,dV<0,
$$

与式（8）矛盾。

故此 $F$ 虽然存在支集紧含于 $Q$ 的光滑向量势，却不存在同时无散的光滑紧支向量势。证毕。

---

## 可迁移的数学思想

- **原函数产生尾部时，先研究尾部满足的方程。** 本题的尾部并非任意二维向量场，而是受无散条件约束的梯度场。识别这种结构，才能精确修正，避免截断引入新误差。

- **需要保留微分方程时，在算子的零空间内修正。** 因为 $\operatorname{curl}\nabla h=0$，减去梯度可以调整支集而保持旋度。这里选择的是 $\nabla(\chi\psi)$，其完整乘积求导至关重要。

- **多个局部条件是否兼容，可以用整体积分检测。** 紧支性让积分分部无边界项；乘上坐标函数后，导数方程转化成矩约束。本题只需一个一阶矩，就能排除所有候选向量势。这个约束在本证明中只是必要条件，并未证明它充分。

## 最容易误用的地方

直接给 $A^{(0)}$ 乘截断函数通常会失败，因为

$$
\operatorname{curl}(\theta A^{(0)})
=\theta F+\nabla\theta\times A^{(0)},
$$

额外项没有理由为零。另一方面，“无散场存在向量势”也不自动保证向量势具有指定支集，更不保证能够同时无散；这正是题目两层要求的区别。

<!-- /daily-fold -->
