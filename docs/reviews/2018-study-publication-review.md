# 2018 年英语一对照精讲发布验收

验收日期：2026-12-04。沿用已发布的 2017 年对照精讲结构，阅读、翻译与作文共用站内 Markdown 内容。

## 内容与原卷核对

- 核对来源：`public/files/english/exams/2018英一.pdf` 第 2—5、7—8 页；原卷及原图保持原始字节。
- 阅读：四篇完整原文、20 道题、80 个选项逐一核对。保留逐项直译、正误理由、干扰项类型、上下文证据与篇末总结，补充考场阅读过程和可迁移技巧。
- 独立转录保存在 `scripts/fixtures/2018-reading-source.json`，固定原卷 Git blob 与作文原图 SHA-256；测试覆盖全文、题干、选项与编辑核定答案。原卷未附答案表，不标称官方答案。
- 翻译：补齐原卷三段全文，保留五处画线范围，逐段紧接中文译文，再列第 46—50 题细致分析。保留双重否定、并列省略、情态和否定范围。
- 写作：完整 Q51/Q52 题面与原图；原有范文和模板文本保持不变。小作文正文约 95 词，大作文约 172 词；新增句式总结、任务限制与考试格式。图中是一名学生权衡两类选课标准。

## 网页验收

- 新建 `/english/2018-study/`，接入 2018 阅读年份目录、原卷页面及七篇讲解页面；2017 入口继续可用。
- 桌面 1363 px：原文与解析并排，各栏独立滚动；证据到题目、题目回证据均核验。
- 375 / 768 px iframe 视口：按原文、逐题作答、总结顺序纵向阅读，无横向页面溢出；375 px 核验原文到第 22 题及返回 P3。
- 段落翻译使用可展开区域；作文原图、邀请邮件右侧落款及大作文首行缩进有渲染回归测试。

## PDF 验收

- `public/files/english/2018-study-guide.pdf`：53 页，横向 A4，Fandol 宋体、Latin Modern Roman、暖白底与橙色定位证据，15 个目录书签。
- 阅读对照续页重复完整原文；逐段直译及长难句附于每篇后。翻译采用英文下接中文；写作保留题面、原图、范文、句式与模板。
- 已渲染检查全部 53 页；第 9、28 页另作独立页面渲染复核，原文完整可见。无缺页、文字越出页面或标题孤悬；XeLaTeX 无 Overfull / Missing character。
- PDF 文本校验覆盖 20 道题干、80 个选项及两道写作完整题面；边界检查通过。
- SHA-256：`45e185de080409fcc99f6d3b883ff541615f03f146853c53743ea96a5456bf38`。

## 生成方式

```sh
python3 scripts/build-english-study-pdf.py --year 2018
cd print/english
xelatex -interaction=nonstopmode -halt-on-error 2018-study-guide.tex
xelatex -interaction=nonstopmode -halt-on-error 2018-study-guide.tex
cp 2018-study-guide.pdf ../../public/files/english/2018-study-guide.pdf
```

依赖 Pandoc、XeLaTeX、xeCJK 和 Pillow。`scripts/build-english-2017-pdf.py` 保留原有调用入口；已发布 2017 PDF 不修改。中间 TeX/aux/图像文件不作为本次交付提交。

## 全站检查

- `npm run check`：通过。
- `node --import tsx --test scripts/*.test.ts`：180 / 180 通过，包含 2017 回归、2018 原卷核对、28 篇原有范文及模板保持检查。
- 全站构建：885 条公开内容，1182 个生成页面，成功。
- `npm run verify`：1192 个 HTML 页面、199138 处站内链接与资源引用通过（含既有静态页面）。
- 发布目录内 PDF 与已检查版本的 SHA-256 一致。
