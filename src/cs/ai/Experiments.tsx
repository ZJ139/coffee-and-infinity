import React from 'react';
import {MathLabel} from '../../MathLabel';

export function Today(){
  return <details className="ai-experiment" id="today">
    <summary>一分钟实验 · 今天解了 7 道题，比过去高多少？</summary>
    <p>过去五天分别解出 1、2、3、4、5 道题。先把滑块移到 3，再移到 7。为什么两种算法先给出相同的数，后来却不一样了？</p>
    <label htmlFor="cs-ai-today">第六天的解题数　<output htmlFor="cs-ai-today" id="cs-ai-number">7</output></label>
    <input id="cs-ai-today" type="range" min="0" max="10" defaultValue="7" disabled/>
    <div className="ai-comparison" aria-live="polite">
      <div>沿用前五天的标准<output id="cs-ai-frozen">2.83</output></div>
      <div>六天一起重新计算<output id="cs-ai-mixed">1.69</output></div>
    </div>
    <details><summary>为什么会变？</summary>
      <p><MathLabel text={String.raw`用 $z=\frac{x-\mu}{\sigma}$ 衡量今天离平均水平有多远。只看过去五天，$\mu=3$、$\sigma=\sqrt{2}$。今天解了 $7$ 道，算得 $z=2\sqrt{2}$。`}/></p>
      <p>如果只想描述六天的整体表现，可以一起统计。如果要模拟用过去的数据评价今天，把今天也算进去就改变了比较的基准。第 1 周最后一讲会用程序检验这件事。</p>
    </details>
  </details>;
}

export function Projection(){
  return <figure className="ai-experiment">
    <figcaption>四点实验 · 保留的方差越多，分类就越准吗？</figcaption>
    <p>蓝圆和橙三角分别表示两类。四个点等概率出现。拖动滑块，左右两列越分越开，投影后同一列的两个类别仍然重合。</p>
    <svg viewBox="0 0 360 158" role="img" aria-label="投影前两类沿纵向分开，投影到横轴后两种标记重合">
      <g textAnchor="middle" fill="currentColor" fontSize="13">
        <text x="85" y="18">原始两维</text><text x="275" y="18">只留横坐标</text>
        <text x="85" y="148">最优准确率 100%</text><text x="275" y="148">最优准确率 50%</text>
      </g>
      <path d="M5 80H165 M85 32V126 M195 80H355" stroke="currentColor" fill="none"/>
      {[-1,1].map(sign=><g key={sign} data-ai-sign={sign} transform={'translate('+(sign*48)+' 0)'}>
        <circle cx="85" cy="46" r="6.5" fill="var(--s-navy)"/>
        <path d="M85 105l8 14H77Z" fill="var(--selected)"/>
        <path d="M275 72a8 8 0 0 0 0 16Z" fill="var(--s-navy)"/>
        <path d="M275 72a8 8 0 0 1 0 16Z" fill="var(--selected)"/>
      </g>)}
    </svg>
    <label htmlFor="cs-ai-scale">横坐标绝对值　<output id="cs-ai-extent">20</output></label>
    <input id="cs-ai-scale" type="range" min="2" max="30" defaultValue="20" disabled/>
    <p>保留方差比例　<output id="cs-ai-ratio">99.75%</output>。图中横纵轴比例不同。</p>
    <details><summary>写成一个反例</summary>
      <p><MathLabel text={String.raw`令 $Y,Z$ 独立且分别等概率取 $\pm1$，标签为 $Y$，特征为 $(aZ,Y)$，其中 $a>1$。只中心化时，第一主成分是横坐标方向，解释方差比为 $\frac{a^2}{a^2+1}$。`}/></p>
      <p>知道横坐标以后，两种标签仍然各占一半。放大无关的特征，足以让保留的方差比例逼近 100%，却无法提高投影后的最佳分类准确率。</p>
    </details>
  </figure>;
}

export function DigitReference({source}:{source:string}){
  return <details className="ai-experiment"><summary>第 5 月对照实验 · 多答对一张图说明了什么？</summary>
    <p>使用 scikit-learn 1.8.0，训练、验证、测试分别有 1,077、360、360 张图。多数类基线答对 37 张，逻辑回归答对 350 张，保留 99% 方差后用 52 个主成分做逻辑回归答对 351 张。</p>
    <p>宏平均 F1 分别约为 0.0186、0.9724、0.9751。一次划分中只差一张图，无法断定降维会稳定地提高准确率。下列代码只评估验证集，请在已安装 NumPy 和 scikit-learn 的本地环境或 Colab 运行。</p>
    <pre className="cs-code" tabIndex={0}><code>{source}</code></pre>
  </details>;
}
