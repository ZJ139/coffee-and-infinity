---
title: "第 12 期｜超平面上的行列式"
description: "高等代数每日压轴题第 12 期。题面默认显示，三级提示与完整解答按需展开。"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-19"
updated_at: "2026-12-19"
math_font: cm-ams
page_style: s
---

2026 年 12 月 19 日 · 第 12 期  
经典命题改编与原创编排，不标称考研真题。  
建议用时：35—40 分钟。

## 题目

设 $A\in M_n(\mathbb R)$ 为实对称正定矩阵，$n\geq2$。记其不同特征值为
$$
0<\lambda_1<\cdots<\lambda_s,
$$
相应特征子空间为 $E_1,\ldots,E_s$。

对任意单位向量 $v\in\mathbb R^n$，取 $n\times(n-1)$ 矩阵 $U$，使其列向量构成超平面 $v^\perp$ 的一组标准正交基，定义
$$
D_A(v)=\frac{\det(U^TAU)\,(v^TAv)}{\det A}.
$$

（1）证明 $D_A(v)$ 与 $U$ 的选取无关。确定 $D_A(v)$ 在所有单位向量上的完整取值范围，并用 $A$ 的特征值和特征子空间描述达到两端值的全部单位向量。

（2）给定 $\theta\in[\lambda_1,\lambda_s]$，在附加条件
$$
v^TAv=\theta
$$
下，确定 $D_A(v)$ 的完整取值范围，描述达到两端值的全部单位向量，并证明所得区间中的每一个值都能达到。

须处理重特征值、$\theta$ 恰为特征值以及 $s=1$ 的情形。不得直接引用现成的正定矩阵最优不等式。

<!-- daily-fold:提示 1 · 点击展开 -->

令 $Q=(U,v)$。把 $Q^TAQ$ 写成分块矩阵，同时比较它的行列式与逆矩阵的右下角元素，尝试消去随 $v$ 改变的高阶行列式。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

将 $v$ 正交分解到各个不同特征值的特征子空间，记各分量的长度平方为 $p_i$。这些数非负、和为 $1$，并且每一组这样的数都能由某个单位向量实现。将题中的附加条件也改写成关于 $p_i$ 的等式。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

对正数 $a<b$，比较 $1/x$ 与连接 $(a,1/a)$、$(b,1/b)$ 的直线，直接计算两者的差：
$$
\frac1x-\frac{a+b-x}{ab}
=\frac{(x-a)(x-b)}{abx}.
$$
求上端值时选最小和最大特征值；求下端值时，关注夹住 $\theta$ 的相邻不同特征值。等号条件也要从这个差式中读出。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 解答

题目把一个随超平面变化的高阶行列式与一个方向上的二次型放在一起，直接展开行列式会使变化的基和变化的向量混杂。值得注意的是，超平面与法向量恰好拼成整个空间的一组正交基：在这个基下，压缩矩阵是一个主子块，而法向量对应最后一个坐标。为了消去主子块的行列式，应当同时观察整个矩阵的行列式与逆矩阵最后一个对角元。化简以后，所有几何选择都能归结为各特征子空间上分量的长度平方；附加条件固定其中一个加权平均值，问题便转化为在这个平均值固定时控制另一个平均值。

先说明定义与所选基无关。若 $\widetilde U$ 是同一超平面的另一组标准正交基组成的矩阵，则存在 $(n-1)$ 阶正交矩阵 $R$，使 $\widetilde U=UR$，故
$$
\det(\widetilde U^TA\widetilde U)
=\det(R^T)\det(U^TAU)\det R
=\det(U^TAU).
$$
其余两项只依赖 $A,v$，所以定义成立。

令 $Q=(U,v)$，则 $Q$ 正交，且
$$
Q^TAQ=
\begin{pmatrix}
B&b\\
b^T&a
\end{pmatrix},
\qquad
B=U^TAU,\quad a=v^TAv.
$$
因为 $A$ 正定，$B$ 也正定：对非零 $y\in\mathbb R^{n-1}$，$Uy\ne0$，因而 $y^TBy=(Uy)^TA(Uy)>0$。于是 $B$ 可逆。用分块消元得到
$$
\det A=\det B\,(a-b^TB^{-1}b).
$$
另一方面，求上述分块矩阵的逆的最后一列，相当于解
$$
By+bz=0,\qquad b^Ty+az=1.
$$
由第一式得 $y=-B^{-1}bz$，代入第二式得到
$$
z=\frac1{a-b^TB^{-1}b}.
$$
逆矩阵为 $Q^TA^{-1}Q$，故这个 $z$ 正是 $v^TA^{-1}v$。因此
$$
\det(U^TAU)=\det A\,(v^TA^{-1}v),
$$
进而
$$
D_A(v)=(v^TAv)(v^TA^{-1}v).
$$
这一步也适用于 $n=2$，此时 $B$ 只有一阶。

由实对称矩阵的谱定理，不同特征子空间相互正交，且它们的正交直和为 $\mathbb R^n$。唯一地写成
$$
v=v_1+\cdots+v_s,\qquad v_i\in E_i,
\qquad p_i=\|v_i\|^2.
$$
单位长度条件及两个二次型分别成为
$$
\sum_{i=1}^s p_i=1,\qquad
v^TAv=\sum_{i=1}^s\lambda_i p_i,\qquad
v^TA^{-1}v=\sum_{i=1}^s\frac{p_i}{\lambda_i}.
$$
这里每一组非负且和为 $1$ 的 $p_i$ 都可以实现：在每个 $E_i$ 中任选一个单位向量 $e_i$，令
$$
v=\sum_{i=1}^s\sqrt{p_i}\,e_i.
$$
不同 $e_i$ 两两正交，故这个向量满足全部指定的分量长度。这样，后面取得的端点及中间权重都确实对应原问题中的向量。

若 $s=1$，则 $A=\lambda_1I_n$，所有单位向量均满足
$$
D_A(v)=1,\qquad v^TAv=\lambda_1.
$$
两问的取值集合都为 $\{1\}$，所有单位向量都达到两端。以下设 $s\geq2$，记
$$
m=\lambda_1,\qquad M=\lambda_s.
$$

先求无附加限制时的范围。由 Cauchy–Schwarz 不等式，
$$
\left(\sum_i\lambda_i p_i\right)
\left(\sum_i\frac{p_i}{\lambda_i}\right)
\geq
\left(\sum_i p_i\right)^2=1.
$$
等号成立当且仅当向量 $(\sqrt{\lambda_i p_i})_i$ 与 $(\sqrt{p_i/\lambda_i})_i$ 成比例，即所有满足 $p_i>0$ 的 $\lambda_i$ 相同。因此，下端值为 $1$，全部取等向量恰为属于某一个特征子空间的单位向量；该特征值不必是最小或最大特征值。

对每个 $\lambda_i\in[m,M]$，
$$
\frac1{\lambda_i}\leq\frac{m+M-\lambda_i}{mM},
$$
因为两边之差为
$$
\frac{(\lambda_i-m)(\lambda_i-M)}{mM\lambda_i}\leq0.
$$
等号恰在 $\lambda_i=m$ 或 $M$ 时成立。令 $c=\sum_i\lambda_i p_i$，对不等式加权求和，得到
$$
\begin{aligned}
D_A(v)
&\leq \frac{c(m+M-c)}{mM}\\
&=\frac{(m+M)^2}{4mM}
-\frac{\left(c-\frac{m+M}{2}\right)^2}{mM}\\
&\leq\frac{(m+M)^2}{4mM}.
\end{aligned}
$$
达到最后的上端值，必须同时满足：只有最小、最大特征子空间的分量非零，且 $c=(m+M)/2$。这等价于
$$
v=v_1+v_s,\qquad
v_1\in E_1,\quad v_s\in E_s,\qquad
\|v_1\|^2=\|v_s\|^2=\frac12.
$$
这些条件也充分。

为确认不存在取值空隙，取单位向量 $e_1\in E_1$、$e_s\in E_s$，令
$$
v=\sqrt{1-t}\,e_1+\sqrt t\,e_s,\qquad 0\leq t\leq\frac12.
$$
代入得到
$$
D_A(v)=1+\frac{(M-m)^2}{mM}\,t(1-t).
$$
右侧随 $t$ 从 $0$ 到 $1/2$ 连续严格增加，恰好连接上述两端。因此第（1）问的完整范围为
$$
\left[1,\frac{(m+M)^2}{4mM}\right].
$$

现在固定 $v^TAv=\theta$。权重满足
$$
\sum_i p_i=1,\qquad \sum_i\lambda_i p_i=\theta.
$$
此时
$$
D_A(v)=\theta\sum_i\frac{p_i}{\lambda_i},
$$
其中 $\theta>0$ 已固定。前面的端点直线估计立即给出上端值
$$
D_{\max}(\theta)=\frac{\theta(m+M-\theta)}{mM}.
$$
它由仅在两个端点上分配权重实现，全部取等向量恰满足
$$
\begin{gathered}
v=v_1+v_s,\qquad v_1\in E_1,\quad v_s\in E_s,\\
\|v_1\|^2=\frac{M-\theta}{M-m},\qquad
\|v_s\|^2=\frac{\theta-m}{M-m}.
\end{gathered}
$$
当 $\theta=m$ 或 $M$ 时，其中一个分量为零，这仍是完整的等号描述。

求下端值时，若 $\theta=\lambda_j$ 是特征值，前面的 Cauchy–Schwarz 估计给出 $D_A(v)\geq1$，而任意 $E_j$ 中的单位向量都达到 $1$。结合等号条件与固定平均值可知：此时下端值为 $1$，全部取等向量恰是 $E_j$ 中的单位向量。

若 $\theta$ 不是特征值，唯一地选取相邻的不同特征值
$$
a=\lambda_j<\theta<\lambda_{j+1}=b.
$$
所有特征值均位于 $(a,b)$ 之外，所以
$$
\frac1{\lambda_i}-\frac{a+b-\lambda_i}{ab}
=\frac{(\lambda_i-a)(\lambda_i-b)}{ab\lambda_i}
\geq0.
$$
等号恰在 $\lambda_i=a$ 或 $b$ 时成立。加权求和并利用固定平均值，得到
$$
D_A(v)\geq\frac{\theta(a+b-\theta)}{ab}.
$$
取权重
$$
p_j=\frac{b-\theta}{b-a},\qquad
p_{j+1}=\frac{\theta-a}{b-a},
$$
其余权重为零，就能达到下端值。全部取等向量恰满足
$$
\begin{gathered}
v=v_j+v_{j+1},\qquad v_j\in E_j,\quad v_{j+1}\in E_{j+1},\\
\|v_j\|^2=\frac{b-\theta}{b-a},\qquad
\|v_{j+1}\|^2=\frac{\theta-a}{b-a}.
\end{gathered}
$$

综上，固定 $\theta$ 时的下端值为
$$
D_{\min}(\theta)=
\begin{cases}
1,&\theta\in\{\lambda_1,\ldots,\lambda_s\},\\
\displaystyle\frac{\theta(\lambda_j+\lambda_{j+1}-\theta)}
{\lambda_j\lambda_{j+1}},
&\lambda_j<\theta<\lambda_{j+1}.
\end{cases}
$$
上端值为前述 $D_{\max}(\theta)$。

最后证明固定条件下也没有取值空隙。令 $p^-$、$p^+$ 分别为已构造的下端和上端权重，取
$$
p(t)=(1-t)p^-+tp^+,\qquad 0\leq t\leq1.
$$
它仍非负、和为 $1$，且加权平均值始终等于 $\theta$。用前述 $v(t)=\sum_i\sqrt{p_i(t)}e_i$ 实现这些权重，则
$$
D_A(v(t))=(1-t)D_{\min}(\theta)+tD_{\max}(\theta).
$$
因此完整范围恰为闭区间 $[D_{\min}(\theta),D_{\max}(\theta)]$。如果两端相等，区间退化为一点；例如只有两个不同特征值时，固定 $\theta$ 就会出现这种情况。以上描述始终使用整个特征子空间与分量长度，不依赖特征值是否重根，故重特征值情形也已全部包含。

正定性保证压缩矩阵可逆，也保证所有特征值为正，使比较倒数时不会改变不等号方向。最容易遗漏的是：固定平均值之后，下端不能只用最小、最大特征值刻画，而要看夹住参数的相邻不同特征值。另一方面，任何权重优化都必须补上向量可实现性的说明，才能真正回答原问题的全部取值与全部等号情形。

这类题的识别信号是“超平面压缩行列式与法向量同时出现”。先将两者放进同一组正交基，常可用分块消元把高阶行列式化为一维量。随后若条件与目标都是同一对称矩阵的函数所给出的二次型，就可以转到谱分量长度平方；固定一个平均值时，用一条在实际谱点上有确定上下关系的直线作比较，并从差式中的零点直接确定等号支撑。

迁移自检：若 $A$ 的不同特征值恰为 $1,2,5$，并规定 $v^TAv=2$，求 $D_A(v)$ 的范围，说明达到两个端点的全部向量的谱分量条件。

<!-- daily-fold:点击核对迁移自检 -->

范围为
$$
\left[1,\frac85\right].
$$
下端由特征值 $2$ 的特征子空间中的全部单位向量达到。上端要求特征值 $2$ 的分量为零，并且在特征值 $1$、$5$ 对应特征子空间上的分量长度平方分别为 $3/4$、$1/4$。子空间内的方向可任意选择。

<!-- /daily-fold -->

<!-- /daily-fold -->
