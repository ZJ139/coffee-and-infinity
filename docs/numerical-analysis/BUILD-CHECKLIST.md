# 数值分析 · 课程建设清单

教材为 Endre Süli 与 David F. Mayers 合著的 *An Introduction to Numerical Analysis*（Cambridge University Press，2003）。中文讲义保留原书章节、定义、定理、例与习题编号。正文独立讲解，原书未交代的条件、补充证明、勘误和独立训练分别标明。无需将原书上传至公开仓库。

[课程首页](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/) · [导读](https://zj139.github.io/coffee-and-infinity/notes/02d32997ca02560c5a06b91a/) · [习题索引与校注](https://zj139.github.io/coffee-and-infinity/notes/f22c773fbdd0db22f62514b9/)

## 范围与顺序

目录以教材印刷第 iii—vi 页为准。14 章 106 节含章末注记。§5.7.1、§5.7.2 从属于 §5.7，章末习题与附录另计。目录只链接实际存在的讲义，发布进度与正式站验收分别核对。

| 批次 | 教材范围 | 学习目标 |
| --- | --- | --- |
| N01 | §1.1—1.4 | 从残差和不动点构造可判停的算法，再用松弛和牛顿法加速 |
| N02 | §1.5—1.8 | 从差商过渡到割线法，对照二分法的区间保证，讨论全局行为，完成习题 1.9 起的余题 |
| N03 | §2.1—2.6 | 共享同一次消元与 LU 分解，比较选主元和多右端项的代价 |
| N04 | §2.7—2.10 | 从病态线性方程组到最小二乘，区分问题的条件与计算稳定性 |
| N05 | 第 3 章 | 利用正定性、带状结构与单调性 |
| N06 | 第 4 章 | 将第一章的方法推广到向量，讨论局部与全局收敛 |
| N07、N08 | §5.1—5.6、§5.7—5.11 | 从对称变换和特征值定位过渡到 QR 迭代、逆迭代与扰动 |
| N09、N10 | 第 6、7 章 | 从插值误差到数值微分、复化求积与外推 |
| N11、N12 | 第 8、9 章 | 比较一致最佳逼近与正交投影 |
| N13、N14 | 第 10、11 章 | 正交多项式如何给出高斯节点，分片低次多项式如何保留光滑性 |
| N15、N16 | §12.1—12.5、§12.6—12.13 | 单步法、线性多步法、稳定性与刚性 |
| N17、N18 | 第 13、14 章 | 从边值问题的差分离散到有限元与后验误差估计 |

每批可按内容密度再拆分。后续先核对实际目录与线上状态，避免重复。参考附录 A 的分析结论时就地写明所需条件。附录 B 作为教材历史资料另列。

## N01 校核记录

- [导读](https://zj139.github.io/coffee-and-infinity/notes/02d32997ca02560c5a06b91a/)从复化中点法切入，给出测量误差与计算成本的权衡。独立于 106 节。
- §1.1—1.4 对应印刷第 1—25 页，定义 1.1—1.7、定理 1.1—1.9、例 1.1—1.8，含章末第 35—37 页习题 1.1—1.8。每节 4 道原创训练，均有解答。
- 校注重点为定理 1.6 的有限步命中、定理 1.7 的松弛因子符号与习题 1.2 的定义域。习题 1.4、1.6、1.7 各自明确收敛阶所需条件。
- 网页源稿、独立 TeX 与逐节 A4 PDF 同步生成。导读、四节正文依次为 3、4、9、5、11 页。印刷版按指定傅里叶反演参考文档，正文使用 Fandol 宋体，标题加粗宋体，标准 Computer Modern 数学字形。
- 本地检查了 8 张数表 39 行、3 幅矢量图、33 个节内目录目标、8 个跨页习题目标。导读、正文、校注页共 1284 组公式图与 MathML。正式验收查对应提交的 Publish mathematics website 工作流中 verify-live 作业，逐一核对规范网址和 PDF 散列值。

## 复核与重建

```sh
python3 scripts/check-numerical-analysis.py
python3 scripts/draw-numerical-analysis.py
python3 scripts/build-numerical-analysis-pdf.py
npm run check
npm test
npm run build
npm run verify
node scripts/verify-numerical-analysis-live.mjs
```

插图使用 Matplotlib 和 NumPy。排印使用 Pandoc、XeLaTeX、xeCJK 与仓库字体。重建单节可向 PDF 脚本传入 ch01-s2 等稿件名。正式站复核需 Playwright 及 Chromium。课程发布提交标题含“数值分析”时，Pages 部署后自动检查 320、390、820、1440 像素宽度、目录与实验、公式及下载文件。
