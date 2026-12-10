---
title: "第 03 期｜约束之外，能否补成半正定？"
description: "受限二次型、增广矩阵惯性与奇异情形的补全"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-10"
updated_at: "2026-12-10"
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

## 证明与构造

令 $m=n-r$。选 $Z\in\mathbb R^{n\times m}$ 的列为 $N$ 的基。因 $C$ 行满秩，可逐列求解 $CY=I_r$，得到 $Y\in\mathbb R^{n\times r}$。若 $Zu+Yv=0$，左乘 $C$ 得 $v=0$，再由 $Z$ 列独立得 $u=0$。故

$$
P=(Z,Y)\quad\text{可逆},\qquad CP=(0,I_r).\qquad (1)
$$

置

$$
B=Z^{\mathsf T}AZ,\qquad D=Z^{\mathsf T}AY,\qquad E=Y^{\mathsf T}AY.
$$

$B$ 正是限制二次型在所选基下的矩阵，故其惯性为 $(p,q,z)$。本题始终使用合同变换，不能把它误写为相似变换。

### 增广变量为何能直接吸收交叉项

增广二次型在 $x=Zu+Yv$ 下成为

$$
u^{\mathsf T}Bu+2u^{\mathsf T}Dv+v^{\mathsf T}Ev+2v^{\mathsf T}\lambda.
$$

作代换

$$
\mu=\lambda+D^{\mathsf T}u+\frac12Ev.\qquad (2)
$$

它可逆，因为 $u,v$ 不变，并可唯一还原 $\lambda$。代入后上式恰为

$$
u^{\mathsf T}Bu+2v^{\mathsf T}\mu.
$$

再令 $a=(v+\mu)/\sqrt2$、$b=(v-\mu)/\sqrt2$，则 $2v^{\mathsf T}\mu=a^{\mathsf T}a-b^{\mathsf T}b$。两次代换均可逆，由惯性定律得到

$$
\operatorname{In}\begin{pmatrix}A&C^{\mathsf T}\\C&0\end{pmatrix}=(p+r,q+r,z).\qquad (3)
$$

特别地，零特征值个数只取决于限制型的退化程度；全过程未要求 $A$ 或 $B$ 可逆。

### 零方向是半正定补全的真正障碍

由式（1），补全矩阵合同于

$$
P^{\mathsf T}(A+C^{\mathsf T}HC)P=
\begin{pmatrix}B&D\\D^{\mathsf T}&E+H\end{pmatrix}.\qquad (4)
$$

若式（4）半正定，取 $v=0$ 得 $B\succeq0$。对任意 $u\in\ker B$ 和任意 $v$，在向量 $(su,v)$ 上的值为

$$
2s u^{\mathsf T}Dv+v^{\mathsf T}(E+H)v.
$$

它须对所有 $s\in\mathbb R$ 非负，因此 $u^{\mathsf T}Dv=0$。于是必要条件为

$$
B\succeq0,\qquad\ker B\subseteq\ker D^{\mathsf T}.\qquad (5)
$$

解释其内在含义：每个 $x\in N$ 唯一写作 $Zu$，且

$$
x\in R\iff Bu=0.
$$

又因 $P^{\mathsf T}$ 可逆，

$$
AZu=0\iff P^{\mathsf T}AZu=0
\iff Bu=0\text{ 且 }D^{\mathsf T}u=0.
$$

所以式（5）的第二个条件恰好等价于 $R\subseteq\ker A$。仅要求限制型半正定并不充分。

### 不求逆，仍能得到全部补全

假设式（5）成立。实对称矩阵满足

$$
\operatorname{im}B=(\ker B)^\perp.
$$

理由是 $B^{\mathsf T}=B$ 给出像与核正交，两边维数又都为 $m-\dim\ker B$。式（5）说明 $D$ 每一列都与 $\ker B$ 正交，故可逐列解线性方程，选取任意

$$
L\in\mathbb R^{m\times r},\qquad BL=D.\qquad (6)
$$

直接展开得

$$
\begin{aligned}
&u^{\mathsf T}Bu+2u^{\mathsf T}Dv+v^{\mathsf T}(E+H)v\\
&=(u+Lv)^{\mathsf T}B(u+Lv)
+v^{\mathsf T}(E+H-L^{\mathsf T}BL)v.
\end{aligned}\qquad (7)
$$

由 $B\succeq0$，若末项矩阵半正定，则整个式子非负；反之取 $u=-Lv$，便知该条件也是必要的。因此全部解为

$$
\boxed{H=L^{\mathsf T}BL-E+S,\qquad S=S^{\mathsf T}\succeq0.}\qquad (8)
$$

这同时证明充分性与穷尽性。若另一个解为 $L+K$，则 $BK=0$，从而

$$
(L+K)^{\mathsf T}B(L+K)=L^{\mathsf T}BL.
$$

故式（8）的下界不依赖线性方程求解时所选的自由参数。若 $B=0$，条件自动简化为 $D=0$，式（8）成为 $H=-E+S$；这一极端奇异情形也已覆盖。

算法明确为：求 $\ker C$ 的基与右逆 $Y$；算 $B,D,E$；检验 $B\succeq0$ 及方程 $BL=D$ 是否可解；可解时任取一解，按式（8）输出全部 $H$。不需要引入广义逆定理。

### 参数例：边界上为何会突然无解

取 $Z=(e_1,e_2)$、$Y=e_3$，则

$$
B=\operatorname{diag}(1,t),\quad D=\begin{pmatrix}1\\1\end{pmatrix},\quad E=0.
$$

由式（3），四阶增广矩阵的惯性为

$$
\begin{cases}
(3,1,0),&t>0,\\
(2,1,1),&t=0,\\
(2,2,0),&t<0.
\end{cases}\qquad (9)
$$

$t>0$ 时，$L=(1,1/t)^{\mathsf T}$，式（8）给出

$$
h\ge 1+\frac1t.\qquad (10)
$$

$t<0$ 时，限制型已有负方向，任何 $h$ 都不能改变它，故无解。$t=0$ 时，$B$ 虽半正定，但 $e_2\in R$ 而 $A_0e_2=e_3\ne0$，仍无解。也可直接把 $x=(0,s,1)^{\mathsf T}$ 代入，得到 $2s+h$，它不可能对所有 $s$ 非负。

## 构造动机与考场迁移

看到“只允许加 $C^{\mathsf T}HC$”，先问哪些方向永远不变：答案是 $\ker C$。选核的基，再补一个右逆，便把抽象约束转成坐标 $v$，同时保留可实际计算的基矩阵。

增广型中的自由变量 $\lambda$ 可以吸收任意交叉项，故式（2）无需任何非退化假设。半正定补全却没有这个自由变量，必须先处理零方向：一个零二次项若还与别的方向耦合，就会留下可任意变号的一次项。两问的区别正是本题的关键观察。

熟悉的配方法在 $B$ 奇异时仍可用，但逻辑顺序必须是“验证 $D\in\operatorname{im}B$（逐列）→ 解 $BL=D$ → 配方”。把 $B^{-1}$ 机械替换成某个矩阵，跳过像空间条件，会遗漏边界无解。

这些方法可迁移到带线性约束的极值、实对称分块矩阵的半正定判别、二次型退化方向与对偶配对。这里需要实对称性、$C$ 行满秩；若在复数空间使用，应把转置改为共轭转置并相应改为 Hermitian 型。不能直接把惯性结论套到任意非对称矩阵上。

## 5 分钟闭卷重构

合上解答，重建三件事：核基与右逆为何组成一组基；式（2）的两个修正项及其系数；为何零方向条件恰好保证 $BL=D$ 可解。

迁移自检：把本题“半正定补全”改为“正定补全”，存在性条件是什么？第（3）问的 $h$ 又如何改变？

<!-- daily-fold:点击核对迁移自检 -->

正定补全存在当且仅当 $B\succ0$，即限制型在 $N$ 上正定。必要性由限制得到；充分性由式（7）取 $S\succ0$ 得到，因为 $(u,v)\mapsto(u+Lv,v)$ 可逆。此时 $L=B^{-1}D$，全部解为 $H=D^{\mathsf T}B^{-1}D-E+S$，其中 $S\succ0$。第（3）问仅在 $t>0$ 时存在，且 $h>1+1/t$；等号时为半正定但非正定。

<!-- /daily-fold -->

<!-- /daily-fold -->
