---
title: "第 007 期｜振荡积分的误差能有多小？"
description: "从周期平均深入到两阶误差，确定所有聚点与极限存在的条件。"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-11"
updated_at: "2026-12-13"
math_font: cm-ams
page_style: s
---

数学分析 · 第 007 期 · 2026 年 12 月 11 日（北京时间）

本题从周期平均的经典命题出发，追问其误差，属于深化训练。建议独立思考 35—45 分钟。

## 问题 007

给定实函数 $f\in C^2[0,1]$。对每个实数 $\lambda>0$，定义

$$
E_f(\lambda)=\int_0^1 f(x)|\cos(\lambda x)|\,dx
-\frac2\pi\int_0^1f(x)\,dx .
$$

**（1）** 证明 $E_f(\lambda)=O(\lambda^{-1})$。求当 $\lambda\to+\infty$ 时，$\lambda E_f(\lambda)$ 的全部聚点，并把所得集合的端点显式写出。

**（2）** 给出 $\lambda^2 E_f(\lambda)$ 在 $\lambda\to+\infty$ 时有有限极限的充要条件，求出此极限。进一步刻画何时有 $E_f(\lambda)=o(\lambda^{-2})$。

这里的聚点指沿某个实数列 $\lambda_n\to+\infty$ 得到的有限极限。不得预先把参数限制为周期的整数倍。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

把两项合到同一个积分中。所得周期函数的平均值是多少？对它从零开始积分，经过一个完整周期后，原函数的值发生怎样的变化？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

分部积分时单独保留上端点的项。检查第一次得到的原函数在一个周期内是否也具有零平均值，可利用关于半个周期的对称性。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

第二个原函数的周期平均未必为零。把它拆成常数与零均值函数，再用固定相位的序列 $\lambda_n=n\pi+s$ 检验极限是否唯一。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 把相位留在端点

完整周期的贡献可以相互抵消，末尾剩下的那一段却随 $\lambda$ 移动。要看清放大后的误差，就得保留这段相位。一个自然的做法是先减去均值，再把每个周期内尚未抵消的面积记成原函数。

**解。** 令

$$
g(t)=|\cos t|-\frac2\pi,\quad
P(t)=\int_0^t g(s)\,ds,\quad Q(t)=\int_0^t P(s)\,ds.
$$

$g$ 的周期是 $\pi$，一周期积分为零，故 $P$ 也是周期函数。由 $g(\pi-t)=g(t)$ 得 $P(\pi-t)=-P(t)$，故 $P$ 也有零均值，$Q$ 仍以 $\pi$ 为周期且 $Q(\pi-t)=Q(t)$。在 $[0,\pi/2]$ 上，

$$
P(t)=\sin t-\frac{2t}{\pi},\qquad
Q(t)=1-\cos t-\frac{t^2}{\pi}.
$$

利用 $P(0)=Q(0)=0$ 连续作两次分部积分，两问便归到同一个等式上，

$$
\begin{aligned}
E_f(\lambda)
&=\frac{f(1)P(\lambda)}{\lambda}
-\frac{f'(1)Q(\lambda)}{\lambda^2}\\
&\quad+\frac1{\lambda^2}\int_0^1 f''(x)Q(\lambda x)\,dx.\qquad (1)
\end{aligned}
$$

由有界性，$\lambda E_f(\lambda)=f(1)P(\lambda)+O(1/\lambda)$。在前半周期，$P$ 从零升至最大值后又降至零。由 $P'(t)=\cos t-2/\pi$，最大值为

$$
M=\sqrt{1-\frac4{\pi^2}}-\frac2\pi\arccos\frac2\pi.
$$

另一半由反对称性确定。所以 $E_f=O(1/\lambda)$，全部聚点恰为 $[-|f(1)|M,|f(1)|M]$。确实，区间外的值不可能出现，区间内的任意值都能选定一个相位 $s$，令 $\lambda_j=j\pi+s$ 得到。$f(1)=0$ 时区间退化为单点。

**再放大一阶。** 若 $\lambda^2E_f$ 有有限极限，则 $\lambda E_f\to0$，必有 $f(1)=0$。式（1）中最后一项只需算平均，但 $Q$ 的平均已不为零。由对称性，

$$
\mu=\frac2\pi\int_0^{\pi/2}
\left(1-\cos t-\frac{t^2}{\pi}\right)dt
=1-\frac2\pi-\frac{\pi}{12}>0.
$$

正性也可由前半周期内 $P>0$、$Q(0)=0$ 看出。为证明平均公式，把 $[0,1]$ 切成长度为 $\pi/\lambda$ 的整段及一个余段。在每个整段上，从 $f''$ 中减去左端点值，不改变它与 $Q(\lambda x)-\mu$ 的乘积积分。以 $\omega$ 表示 $f''$ 的连续模，整段误差之和与余段误差合计至多为

$$
\|Q-\mu\|_\infty
\left(\omega(\pi/\lambda)+\frac{\pi}{\lambda}\|f''\|_\infty\right)\longrightarrow0.
$$

所以当 $f(1)=0$ 时，

$$
\lambda^2E_f=-f'(1)Q(\lambda)+\mu\bigl(f'(1)-f'(0)\bigr)+o(1).
$$

取相位 $0$ 与 $\pi/2$，对应的 $Q$ 值为 $0$ 与 $1-\pi/4$，故还必须有 $f'(1)=0$。反过来，这两个条件成立就有

$$
\lim_{\lambda\to\infty}\lambda^2E_f(\lambda)
=-\left(1-\frac2\pi-\frac{\pi}{12}\right)f'(0).
$$

因此 $E_f=o(\lambda^{-2})$ 当且仅当 $f(1)=f'(1)=f'(0)=0$。

**回看。** 端点项要看固定相位，积分项要看周期均值。只取整周期会同时抹去两个端点项。最后一次改用分段抵消，恰好只需要 $f''$ 连续。

<!-- /daily-fold -->
