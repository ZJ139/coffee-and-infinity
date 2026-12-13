---
title: "第 01 期｜历史换题补档：秩与线性空间"
description: "历史换题补档，不计新期次"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-08"
updated_at: "2026-12-13"
math_font: cm-ams
page_style: s
---

据历史推送记录恢复题面与核心命题，证明和提示重新整理；非逐字原稿，未核实具体题目出处。

建议用时 30—45 分钟。

## 题目

设 $1\le r<n$，$\mathcal V\subset M_n(\mathbb R)$ 是线性子空间，且每个 $A\in\mathcal V$ 都满足 $\operatorname{rank}A\le r$。

证明 $\dim\mathcal V\le nr$，并构造达到等号的例子。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

取 $\mathcal V$ 中达到最大秩 $k$ 的矩阵，通过同时施加固定的可逆行列变换，将其标准化为 $\operatorname{diag}(I_k,0)$。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

对任意 $X\in\mathcal V$ 考察 $A_0+tX$。在左上角可逆时使用分块消元，利用最大秩约束推出右下块为零，再得到两个非对角块的乘积为零。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

将矩阵投影到前 $k$ 行。分析投影核的右下及左下块，并利用乘积关系的极化限制投影像中的右上块；让维数估计中共同核的维数抵消。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 投影的核怎样限制像

固定一个最大秩矩阵后，左上方的一块已经用完了所有允许的秩。右下角便不能再提供新方向。接下来还差一个关键问题，右上角和左下角能否各自任意变化？

**证明。** 记空间内的最大秩为 $k$。若 $k=0$ 则结论成立。否则同时对全空间左、右乘固定可逆矩阵，把一个最大秩元化为 $A_0=\operatorname{diag}(I_k,0)$。此变换保持维数和各矩阵的秩。写

$$
X=\begin{pmatrix}A&B\\ C&D\end{pmatrix}\in\mathcal V.
$$

当 $t$ 充分小时，$I_k+tA$ 可逆。对 $A_0+tX$ 作分块消元，左上角已贡献秩 $k$，所以

$$
tD-t^2C(I_k+tA)^{-1}B=0.
$$

先除以 $t$ 令 $t\to0$，得 $D=0$。再除去余下的 $t^2$ 令 $t\to0$，得 $CB=0$。

现在只记录前 $k$ 行，即取投影 $\pi(X)=(A,B)$。其核中的矩阵只可能剩下左下角 $C_0$。把刚才的乘积关系用于 $X$ 和 $X+X_0$，其中 $X_0\in\ker\pi$，相减得

$$
C_0 B=0.
$$

令 $E$ 为所有这类 $C_0$ 的核的交，记 $\dim E=e$。每个 $B$ 都把 $\mathbb R^{n-k}$ 映入 $E$，而每个 $C_0$ 都在 $E$ 上为零。于是

$$
\begin{aligned}
\dim\operatorname{Im}\pi&\le k^2+e(n-k),\\
\dim\ker\pi&\le(k-e)(n-k).
\end{aligned}
$$

相加恰得 $\dim\mathcal V\le nk\le nr$。取仅前 $r$ 行允许非零的全体矩阵，维数为 $nr$，且每个矩阵的秩都不超过 $r$，故界能取到。

**回看。** 只用 $D=0$ 会多算 $k(n-k)$ 个参数。利用投影核中可以任意加入的 $C_0$，就把“同一个矩阵内部的乘积为零”变成“整个投影像都落在公共核中”。两项维数恰好此消彼长。

<!-- /daily-fold -->
