---
title: "第 01 期｜历史换题补档：线性算子与多项式"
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

## 思路分析

交换子恒有零迹，但单一整体零迹条件不能分辨每个特征值的约束。Jordan 分解允许在各对角块上分别取迹；充分性则利用幂零块的移位结构，构造一个能生成所有无常数项多项式的交换子。

## 证明

取可逆矩阵 $P$ 使 $P^{-1}AP=J=\operatorname{diag}(J_1,\ldots,J_s)$ 为 Jordan 标准型。令 $Y=P^{-1}XP$，原方程等价于

$$
JY-YJ=p(J).
$$

设第 $i$ 个 Jordan 块为 $J_i=\lambda_i I_{d_i}+N_i$。对角块方程是

$$
J_iY_{ii}-Y_{ii}J_i=p(J_i).
$$

取迹，由 $\operatorname{tr}(UV)=\operatorname{tr}(VU)$，得到

$$
0=\operatorname{tr}p(J_i)=d_i p(\lambda_i).
$$

这里 $p(J_i)$ 是对角元均为 $p(\lambda_i)$ 的上三角矩阵，且复数域特征为零，因此 $p(\lambda_i)=0$。故必要条件为

$$
p(\lambda)=0\qquad(\lambda\in\sigma(A)).
$$

反之，设该条件成立。对每个 $i$，由 $p(\lambda_i)=0$，存在多项式 $q_i$ 使

$$
p(\lambda_i+t)=tq_i(t),
\qquad p(J_i)=N_i q_i(N_i).
$$

令

$$
D_i=\operatorname{diag}(0,1,\ldots,d_i-1).
$$

按 Jordan 块上副对角线全为 $1$ 的约定，直接计算得

$$
N_iD_i-D_iN_i=N_i.
$$

取 $Y_i=D_i q_i(N_i)$，利用 $q_i(N_i)$ 与 $N_i$ 可交换，

$$
\begin{aligned}
J_iY_i-Y_iJ_i
&=(N_iD_i-D_iN_i)q_i(N_i)\\
&=N_i q_i(N_i)=p(J_i).
\end{aligned}
$$

因此 $Y=\operatorname{diag}(Y_1,\ldots,Y_s)$ 为一个解，从而 $X=PYP^{-1}$ 为原方程的解。充要条件得证。等价地，$A$ 的极小多项式的无重根部分整除 $p(t)$。

对 $p(t)=t^2-t$，可解仅要求 $A$ 的每个特征值属于 $\{0,1\}$，并不要求 Jordan 块均为一阶。例如取

$$
A=\begin{pmatrix}0&1\\0&0\end{pmatrix},
\qquad
X=\begin{pmatrix}0&0\\0&-1\end{pmatrix}.
$$

则 $AX-XA=-A=A^2-A$，但 $A^2=0\ne A$。故命题 $A^2=A$ 一般不成立。证毕。

## 可迁移的数学思想

- 对形如 $AX-XA=B$ 的矩阵方程，先将 $A$ 化为便于分块的形式；不能只取整个矩阵的迹而忽略各块。
- 若右端是 $A$ 的多项式，在 Jordan 块上应区分常数项和幂零部分。
- 特征值条件不控制 Jordan 块长度；需要证明矩阵多项式恒为零时，必须进一步检查极小多项式中的重数。

<!-- /daily-fold -->
