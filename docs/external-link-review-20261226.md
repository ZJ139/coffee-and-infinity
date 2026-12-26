# Coffee & Infinity 外链复核记录

## 访问受限的 5 处引用，第二轮复核

本轮核对[发布后巡检](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51930717146)中在 Chrome 仍受限的 5 个网址。核对标题、版本和正文后，4 个网址有可阅读的对应内容，共更新 9 个链接。保留期刊引用文字、课程路径和下载入口。下方首轮记录保留当时的检查结果。

| 来源 | 处理 | 读者打开后看到的内容 |
|---|---|---|
| [AI 学习路线](https://zj139.github.io/coffee-and-infinity/cs/ai/) | 更新 4 处 | 《动手学深度学习》官方中文 PyTorch 版 2.0.0，约 30.9 MB。分别定位到 [softmax 回归](https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=123)、[卷积神经网络](https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=235)、[注意力评分函数](https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=411)、[多头注意力](https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=422)。若阅读器忽略页码参数，可手动跳到 PDF 第 123、235、411、422 页。 |
| [城市树木降温研究](https://zj139.github.io/coffee-and-infinity/english/72a0d01f93d035a78730c340/) | 更新 2 处 | [ETH Zürich 馆藏正式版](https://www.research-collection.ethz.ch/server/api/core/bitstreams/8d4445f8-73dd-4d88-916d-8e8f5962737f/content#page=2)第 2 页是论文首页。标题和 DOI 10.1038/s43247-024-01908-4 吻合，摘要包含 182 项研究、110 个城市或地区。文中的馆藏说明和完整 PDF 入口保留。 |
| [熟词生义](https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/) | 更新 2 处 | [有道收录的 Collins 双解词条](https://dict.youdao.com/w/eng/place/#collinsResult)，可直接查看 place 表示获准加入团队或机构的义项。桌面、手机和平板尺寸均在 Chrome 中验证。 |
| [2014 年阅读 Text 3 题源](https://zj139.github.io/coffee-and-infinity/english/916747702448d83a5aa03737/) | 更新 1 处 | [Nature 的公开网页存档](https://web.archive.org/web/20261011131606/https://www.nature.com/articles/498138a)保留 Young upstarts 的正文和 DOI 10.1038/498138a。2017 年和 2026 年两个存档的六个正文段落文字一致。Chrome 可读，自动请求遇到 HTTP 429 限流。 |
| [Roth 消去定理](https://zj139.github.io/coffee-and-infinity/essays/475ab189790df47f4acbd98c/) | 保留 | Flanders 与 Wimmer 的 1977 年论文 DOI 10.1137/0132058 在 OpenAlex 和 Semantic Scholar 均标为非开放获取。未找到可直接阅读的同一论文全文，保留 [SIAM 原址](https://epubs.siam.org/doi/10.1137/0132058)。 |

[期刊全文索引核对](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51931520349) · [教材及论文 PDF 验证](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51931970325) · [章节起始页](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51932208845) · [词典跨设备验证](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51932510739) · [社论正文核对](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51932830766)

## 首轮记录

2026 年 12 月 26 日按[上次全站巡检](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51925736536)的顺序复核了 12 个页面上的 16 处记录，共 13 个不同网址。按来源页和目标网址计数，同一页指向同一网址的多处链接只计一次。

## 复核结果

5 处引用改指正确目标，6 处在 Chrome 中直接核实了标题，另 5 处有安全验证或服务限制，保留原址。访问受限的条目仍可能在后续自动巡检中出现。

| 序号 | 站内位置 | 原巡检结果 | 处理 | 核实依据 |
|---|---|---|---|---|
| 1 | [AI 学习计划](https://zj139.github.io/coffee-and-infinity/cs/ai/) | HTTP 403 | 保留 | 《动手学深度学习》中文站显示安全验证。[官方项目](https://github.com/d2l-ai/d2l-zh#readme)仍将 zh.d2l.ai 列为第二版入口。 |
| 2 | [省略与替代](https://zj139.github.io/coffee-and-infinity/english/1b1767c5bab87aa7a011e059/) | HTTP 403 | 保留 | Chrome 返回 200，剑桥语法页标题与 Comparison clauses 一致。 |
| 3 | [2003 阅读原文](https://zj139.github.io/coffee-and-infinity/english/3063fad6e61cdd78a46762ba/) | 连接重置 | **替换** | 旧域名落到无关页面。改指 [RANE Worldview](https://worldview.ranenetwork.com/)，Chrome 返回 200。 |
| 4 | [每日一文 · 城市树木](https://zj139.github.io/coffee-and-infinity/english/72a0d01f93d035a78730c340/) | HTTP 503 | 保留 | Springer Nature 返回 503。[DOI 登记](https://doi.org/10.1038/s43247-024-01908-4)的题名、目标网址与该文一致。 |
| 5 | [长难句索引](https://zj139.github.io/coffee-and-infinity/english/916747702448d83a5aa03737/) | HTTP 503 | 保留 | Springer Nature 返回 503。[DOI 登记](https://doi.org/10.1038/498138a)确认题名为 Young upstarts，指向原网址。 |
| 6 | [强调句](https://zj139.github.io/coffee-and-infinity/english/d36e78a7cd985b0e4e366dc0/) | HTTP 403 | 保留 | Chrome 返回 200，剑桥语法页标题与 Cleft sentences 一致。 |
| 7 | [2003 阅读直译](https://zj139.github.io/coffee-and-infinity/english/f2f780c6ee463640c7c1de4b/) | 连接重置 | **替换** | 旧域名落到无关页面。改指 [RANE Worldview](https://worldview.ranenetwork.com/)，Chrome 返回 200。 |
| 8 | [熟词生义 · address](https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/) | HTTP 403 | 保留 | Chrome 返回 200，剑桥词条标题为 ADDRESS，与引用一致。 |
| 9 | [熟词生义 · mark](https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/) | HTTP 403 | 保留 | Chrome 返回 200，剑桥词条标题为 MARK，与引用一致。 |
| 10 | [熟词生义 · qualified](https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/) | HTTP 403 | 保留 | Chrome 返回 200，剑桥词条标题为 QUALIFIED，与引用一致。 |
| 11 | [熟词生义 · trial](https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/) | HTTP 403 | 保留 | Chrome 返回 200，剑桥词条标题为 TRIAL，与引用一致。 |
| 12 | [熟词生义 · place](https://zj139.github.io/coffee-and-infinity/english/f620a9049b98b14133fa0ec8/) | HTTP 403 | 保留 | [Collins 词条](https://www.collinsdictionary.com/dictionary/english/place)显示安全验证，未能核实当前正文。没有证据表明该词条已撤下。 |
| 13 | [2003 年份页 · 原文](https://zj139.github.io/coffee-and-infinity/english/translation/years/2003/) | 连接重置 | **替换** | 旧域名落到无关页面。改指 [RANE Worldview](https://worldview.ranenetwork.com/)，Chrome 返回 200。 |
| 14 | [2003 年份页 · 直译](https://zj139.github.io/coffee-and-infinity/english/translation/years/2003/translation/) | 连接重置 | **替换** | 旧域名落到无关页面。改指 [RANE Worldview](https://worldview.ranenetwork.com/)，Chrome 返回 200。 |
| 15 | [Roth 消去定理](https://zj139.github.io/coffee-and-infinity/essays/475ab189790df47f4acbd98c/) | HTTP 403 | 保留 | SIAM 显示安全验证。[DOI 登记](https://doi.org/10.1137/0132058)的矩阵方程论文题名与原网址一致。 |
| 16 | [离散与连续 · 参考资料](https://zj139.github.io/coffee-and-infinity/essays/a9f9e26819ab19f3652fef62/) | 证书校验失败 | **替换** | 旧 PDF 在 Chrome 中可下载，但首页是另一篇论文。改指[作者公开样章第 9 页](https://web.mst.edu/~bohner/sample.pdf#page=9)，标题与引用一致。 |

## 两个改动的依据

- 英语一 2003 年 Text 1 的原文写作 `www.Straitford.com`。该域名跳转至无关页面。根据文中的 George Friedman、Austin 和情报分析业务，定位到 Stratfor。[Stratfor 官网](https://www.stratfor.com/)和原 Worldview 入口都跳转到 [RANE Worldview](https://worldview.ranenetwork.com/)。两份阅读材料保留试卷拼写和标点，更新链接指向和悬停说明。
- 讲义引用的 [The Time Scales Calculus](https://doi.org/10.1007/978-1-4612-0201-1_1) 是 Bohner 与 Peterson 合著的第一章。原文件 `bpexp.pdf` 首页题名为 A Survey of Exponential Functions on Time Scales。新链接来自 [Bohner 的书籍主页](https://web.mst.edu/~bohner/bope.html)，PDF 第 9 页为第一章首页，书内页码为 1。第 13 页开始讨论时标导数。

## 访问受限的条目

三篇期刊文章均已比对 Crossref 记录与 DOI 重定向。Collins 的 place 词条有 2026 年 10 月 5 日的成功归档记录，本次访问遇到安全验证，不能据此确认当前正文可读。以上判断均未关闭证书校验，也未将访问受限的状态改记为成功。

[浏览器与 DOI 核对](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51926980775) · [原 PDF 题名](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51927292179) · [新网址与归档记录](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51927439621) · [新章节页码核对](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51927550153)
