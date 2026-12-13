---
title: "第 01 期｜历史换题补档：线性算子与多项式"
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

设 $n\ge1$，$A\in M_n(\mathbb C)$，$p\in\mathbb C[t]$。求矩阵方程

$$
AX-XA=p(A)
$$

可解的充要条件，并在条件成立时构造一个解。

特别地，若存在 $X$ 使 $AX-XA=A^2-A$，是否必有 $A^2=A$？说明理由。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

对方程直接取迹只能得到一个整体约束。将 $A$ 化为 Jordan 标准型，分别观察每个对角 Jordan 块所对应的方程。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

若 $J=\lambda I+N$，且 $p(\lambda)=0$，则 $p(J)$ 必是 $N$ 的倍式。尝试找到对角矩阵 $D$ 使 $ND-DN=N$。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

对每个 Jordan 块单独构造解，再拼成分块对角矩阵。最后考察非零二阶幂零 Jordan 块是否满足特殊方程。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 在每个块上取迹

对交换子取迹只能得到 $\sum_\lambda m_\lambda p(\lambda)=0$，不同特征值的贡献可能抵消。能否把每个特征值单独留下？在分块对角基下，交换子的每个对角块本身还是交换子，恰好可以逐块取迹。

**解。** 充要条件是 $p$ 在 $A$ 的每个特征值上都为零。取 $S^{-1}AS=J=\operatorname{diag}(J_1,\ldots,J_s)$，置 $Y=S^{-1}XS$。若 $J_i=\lambda I+N$ 为 $d$ 阶块，则第 $i$ 个对角块的方程是

$$
J_iY_{ii}-Y_{ii}J_i=p(J_i).
$$

左端迹为零，而右端上三角且对角元全为 $p(\lambda)$，故 $d\,p(\lambda)=0$。这就证了必要性。

反过来，若 $p(\lambda)=0$，写 $p(t)=(t-\lambda)q_i(t)$，于是 $p(J_i)=Nq_i(J_i)$。因 $q_i(J_i)$ 与 $J_i$ 交换，只须先造出一个交换子等于 $N$。取对角阵 $D$ 时，$ND-DN$ 的上副对角元正是相邻对角元之差。因此取

$$
D=\operatorname{diag}(0,1,\ldots,d-1),\qquad
Y_i=Dq_i(J_i),
$$

就有 $J_iY_i-Y_iJ_i=(ND-DN)q_i(J_i)=p(J_i)$。这也适用于 $d=1$。拼成 $X=S\operatorname{diag}(Y_1,\ldots,Y_s)S^{-1}$ 即得一解。

特别地，取

$$
A=\begin{pmatrix}0&1\\0&0\end{pmatrix},\qquad
X=\begin{pmatrix}0&0\\0&-1\end{pmatrix}.
$$

则 $AX-XA=-A=A^2-A$，但 $A^2=0\ne A$。

**回看。** 上面的构造能产生每个块中所有不含常数项的 $N$ 的多项式。因此可解性只看 $p$ 在谱上的值。要使 $p(A)=0$，还要让根的重数足以消去最长的链。

<!-- /daily-fold -->
