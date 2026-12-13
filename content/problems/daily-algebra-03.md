---
title: "第 03 期｜约束之外，能否补成半正定？"
description: "受限二次型、增广矩阵惯性与奇异情形的补全"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-10"
updated_at: "2026-12-13"
math_font: cm-ams
page_style: s
---

高等代数 · 第 03 期 · 2026 年 12 月 10 日

经典惯性与半正定补全命题的综合改编，非院校真题。建议用时 35—40 分钟。

## 题目

设 $A\in M_n(\mathbb R)$ 为实对称矩阵，$C\in\mathbb R^{r\times n}$ 行满秩，$1\le r<n$，令 $N=\ker C$。实对称矩阵的惯性记作 $\operatorname{In}(A)=(n_+(A),n_-(A),n_0(A))$，依次表示正、负、零特征值的个数。设二次型 $x^{\mathsf T}Ax$ 限制在 $N$ 上的惯性为 $(p,q,z)$。

**（1）** 不假设 $A$ 可逆，证明

$$
\operatorname{In}\begin{pmatrix}A&C^{\mathsf T}\\ C&0\end{pmatrix}=(p+r,q+r,z).
$$

要求给出明确的可逆变量代换，不能仅引用增广矩阵惯性公式。

**（2）** 定义限制双线性型的根空间

$$
R=\{x\in N:y^{\mathsf T}Ax=0\text{ 对所有 }y\in N\}.
$$

证明：存在实对称矩阵 $H\in M_r(\mathbb R)$ 使

$$
A+C^{\mathsf T}HC\succeq0
$$

当且仅当限制二次型在 $N$ 上半正定，且 $R\subseteq\ker A$。进一步给出全部这样的 $H$ 的可计算参数表示；你的表示必须覆盖限制二次型奇异的情形，不得把奇异矩阵直接求逆。

**（3）** 对

$$
A_t=\begin{pmatrix}1&0&1\\0&t&1\\1&1&0\end{pmatrix},\qquad C=\begin{pmatrix}0&0&1\end{pmatrix},\qquad t\in\mathbb R,
$$

分别求增广矩阵的惯性及使 $A_t+C^{\mathsf T}hC\succeq0$ 的全部实数 $h$。特别说明 $t=0$ 时的障碍。

先独立思考 12—15 分钟，再按需展开提示；最后留 5 分钟闭卷重构。

<!-- daily-fold:提示 1 · 点击展开 -->

选 $Z$ 的列为 $N$ 的基，再选 $Y$ 满足 $CY=I_r$。证明 $P=(Z,Y)$ 可逆。把原向量写成 $x=Zu+Yv$，此时约束恰好是 $Cx=v$。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

记 $B=Z^{\mathsf T}AZ$、$D=Z^{\mathsf T}AY$、$E=Y^{\mathsf T}AY$。增广二次型变成

$$
u^{\mathsf T}Bu+2u^{\mathsf T}Dv+v^{\mathsf T}Ev+2v^{\mathsf T}\lambda.
$$

能否只平移自由变量 $\lambda$，同时消去中间两项？这里不需要求 $B^{-1}$。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

半正定补全必须先检查零方向：若 $Bu=0$，沿 $(su,v)$ 改变实数 $s$，一次项必须消失。由此推出 $\ker B\subseteq\ker D^{\mathsf T}$。利用实对称矩阵的像与核正交，证明存在 $L$ 满足 $BL=D$，再作配方。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 用约束本身作坐标

两个问题都只允许改动约束之外的部分。若把 $Cx$ 本身选作一组坐标，增广矩阵里多出的变量就能吸收交叉项，补全问题里不能改动的零方向也会直接显现。

**证明。** 取 $Z$ 的列为 $N$ 的一组基。由 $C$ 行满秩，逐列解出 $CY=I_r$。于是

$$
x=Zu+Yv,\qquad v=Cx
$$

是可逆代换，因为 $v$ 唯一，且 $x-Yv$ 在 $N$ 中有唯一坐标 $u$。记

$$
B=Z^{\mathsf T}AZ,\quad D=Z^{\mathsf T}AY,\quad E=Y^{\mathsf T}AY.
$$

增广二次型等于

$$
u^{\mathsf T}Bu+2u^{\mathsf T}Dv+v^{\mathsf T}Ev+2v^{\mathsf T}\lambda.
$$

除第一项外，每一项都含 $v$，故将它们一并写成 $2v^{\mathsf T}w$，即令 $w=\lambda+D^{\mathsf T}u+Ev/2$。这是对 $\lambda$ 的可逆平移。再取 $s=(v+w)/\sqrt2,\ t=(v-w)/\sqrt2$，得到

$$
u^{\mathsf T}Bu+\|s\|^2-\|t\|^2.
$$

由惯性定律得 $(p+r,q+r,z)$。整个过程都不要求 $A$ 或 $B$ 可逆。

**半正定补全。** 现在只能把 $E$ 换成 $E+H$，故必有 $B\succeq0$。若 $Bu=0$，将 $(au,v)$ 代入新二次型，得到

$$
2a u^{\mathsf T}Dv+v^{\mathsf T}(E+H)v\ge0\qquad(a\in\mathbb R).
$$

一次项必须消失，故 $\ker B\subseteq\ker D^{\mathsf T}$。这正是题设的根空间条件，因为 $R=Z\ker B$，并且

$$
(Z,Y)^{\mathsf T}AZu=\binom{Bu}{D^{\mathsf T}u}.
$$

反过来，这个核包含关系说明 $D$ 每一列都在 $(\ker B)^\perp=\operatorname{Im}B$ 中。由此只须解相容方程 $BL=D$，任取一解，就能配方为

$$
\begin{aligned}
x^{\mathsf T}(A+C^{\mathsf T}HC)x
={}&(u+Lv)^{\mathsf T}B(u+Lv)\\
&+v^{\mathsf T}(E+H-L^{\mathsf T}BL)v.
\end{aligned}
$$

取 $u=-Lv$ 可见第二项非负也是必要的。故在题给两条件下，全部解为

$$
H=L^{\mathsf T}BL-E+S,\qquad S=S^{\mathsf T}\succeq0.
$$

若改选另一解，差的各列都在 $\ker B$，故 $L^{\mathsf T}BL$ 不变。

例中 $B=\operatorname{diag}(1,t),D=(1,1)^{\mathsf T},E=0$。增广惯性依次为

$$
\begin{cases}
(3,1,0),&t>0,\\
(2,1,1),&t=0,\\
(2,2,0),&t<0.
\end{cases}
$$

当 $t>0$ 时取 $L=(1,1/t)^{\mathsf T}$，得全部 $h\ge1+1/t$。$t<0$ 时限制型已有负方向。$t=0$ 时限制型虽半正定，但 $e_2\in R$ 而 $A_0e_2=e_3$，代入 $(0,a,1)^{\mathsf T}$ 得 $2a+h$，任何固定 $h$ 都无济于事。

**回看。** 配方遇到奇异块，先沿其核把自变量任意放大。若交叉项不消失，补多大的常数都没用。若它消失，这一条件本身就保证配方所需的方程可解。

**闭卷自检。** 改成正定补全时，应怎样改动条件和例中的 $h$？

<!-- daily-fold:点击核对迁移自检 -->

当且仅当 $B\succ0$，即限制型正定。必要性由限制得到。此时 $L=B^{-1}D$，配方中 $(u,v)\mapsto(u+Lv,v)$ 可逆，故全部解恰为 $H=D^{\mathsf T}B^{-1}D-E+S$，其中 $S\succ0$。例中必须有 $t>0$ 且 $h>1+1/t$。

<!-- /daily-fold -->

<!-- /daily-fold -->
