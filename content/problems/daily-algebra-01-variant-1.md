---
title: "第 01 期｜历史换题补档：秩与线性空间"
description: "历史换题补档，不计新期次"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-08"
updated_at: "2026-12-08"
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

## 思路分析

秩约束本身不是线性条件。但在一个达到最大秩的矩阵附近，秩不能增加；把这一约束展开到低阶，便能得到对所有矩阵块的统一线性及双线性限制。

## 证明

取 $A_0\in\mathcal V$，使 $k=\operatorname{rank}A_0$ 为 $\mathcal V$ 内最大秩。若 $k=0$，则 $\mathcal V=\{0\}$，结论成立。以下设 $k>0$。通过固定可逆矩阵左乘、右乘，保持空间维数及每个矩阵的秩不变，不妨设

$$
A_0=\begin{pmatrix}I_k&0\\0&0\end{pmatrix}.
$$

记 $m=n-k$。对任意 $X\in\mathcal V$，分块写作

$$
X=\begin{pmatrix}B_X&C_X\\D_X&E_X\end{pmatrix}.
$$

对充分小的非零实数 $t$，$I_k+tB_X$ 可逆。因 $A_0+tX\in\mathcal V$ 且秩不超过 $k$，分块消元给出

$$
tE_X-t^2D_X(I_k+tB_X)^{-1}C_X=0.
$$

除以 $t$ 并令 $t\to0$，得 $E_X=0$。代回，再除以 $t^2$ 并令 $t\to0$，得

$$
D_XC_X=0.
$$

对 $X+Y$ 使用此式，并减去 $D_XC_X=D_YC_Y=0$，得到极化关系

$$
D_XC_Y+D_YC_X=0
\qquad(X,Y\in\mathcal V).
$$

考虑线性投影 $\Phi:\mathcal V\to M_{k\times n}(\mathbb R)$，$\Phi(X)=(B_X,C_X)$。记 $\mathcal K=\ker\Phi$，则每个 $Y\in\mathcal K$ 只可能有左下块 $D_Y$ 非零。令

$$
L=\bigcap_{Y\in\mathcal K}\ker D_Y\subset\mathbb R^k,
\qquad \ell=\dim L.
$$

由于 $C_Y=0$，极化关系说明 $D_YC_X=0$ 对所有 $X\in\mathcal V$、$Y\in\mathcal K$ 成立，故 $\operatorname{Im}C_X\subset L$。因此

$$
\dim\operatorname{Im}\Phi\le k^2+\ell m.
$$

另一方面，$\mathcal K$ 中的元素由 $D_Y$ 唯一确定，且 $D_Y$ 在 $L$ 上为零，所以

$$
\dim\mathcal K\le m(k-\ell).
$$

由秩—零化度定理，

$$
\begin{aligned}
\dim\mathcal V
&=\dim\operatorname{Im}\Phi+\dim\mathcal K\\
&\le k^2+\ell m+m(k-\ell)\\
&=kn\le rn.
\end{aligned}
$$

取所有仅前 $r$ 行可任意、其余行全为零的矩阵组成的空间。该空间维数为 $rn$，其中所有矩阵的秩均不超过 $r$，故等号可达。证毕。

## 可迁移的数学思想

- 对线性矩阵空间中的全局秩上界，优先选取最大秩元素作为分块坐标的基准。
- 对恒为零的二次表达式使用极化，可以获得两个任意元素之间的交叉约束。
- 当投影核限制投影像时，应利用共同核或共同像建立互补维数估计，而不是独立估计两个部分。

<!-- /daily-fold -->
