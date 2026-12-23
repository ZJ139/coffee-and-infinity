import React from 'react';

// Only recorded points are measurements. The connecting segments are a model.
const positions=[0,3,5,4,8,10];
const x=(i:number)=>40+72*i, y=(s:number)=>218-17*s;
const start=1, length=2, end=start+length;

export function MotionPlot(){
  return <figure className="cs-plot" data-positions={JSON.stringify(positions)}>
    <div>
      <svg viewBox="0 0 440 268" role="img" aria-labelledby="cs-plot-title cs-plot-desc">
        <title id="cs-plot-title">小车的位置随时间的变化</title>
        <desc id="cs-plot-desc">从第 0 秒到第 5 秒，位置依次为 {positions.join('、')} 米。橙色线段表示选中的时段。</desc>
        <text x="14" y="22">位置（米）</text>
        <text x="420" y="262" textAnchor="end">时间（秒）</text>
        {[0,5,10].map(n=><g key={n}>
          <line x1="30" x2="420" y1={y(n)} y2={y(n)} stroke="var(--line)"/>
          <text x="22" y={y(n)+5} textAnchor="end">{n}</text>
        </g>)}
        {positions.map((s,i)=><g key={i}>
          <line x1={x(i)} x2={x(i)} y1={y(s)} y2={y(0)} stroke="var(--line)"/>
          <text x={x(i)} y="240" textAnchor="middle">{i}</text>
        </g>)}
        {positions.slice(1).map((s,i)=>
          <line key={i} data-segment="" className={i>=start&&i<end?'active':''}
            x1={x(i)} y1={y(positions[i])} x2={x(i+1)} y2={y(s)}/>)}
        {positions.map((s,i)=><g key={i}>
          <circle cx={x(i)} cy={y(s)} r="5" fill="var(--s-navy)" stroke="white" strokeWidth="2"/>
          <text className="cs-position" x={x(i)} y={y(s)-12} textAnchor="middle">{s}</text>
        </g>)}
      </svg>
      <p>每秒记录一次位置。橙色线段标出选中的时段。折线假设相邻两次记录之间小车匀速行驶，据此估算路程。</p>
    </div>
    <figcaption>
      <label htmlFor="cs-width">持续时间 <span id="cs-width-label">{length} 秒</span></label>
      <input id="cs-width" type="range" min="1" max={positions.length-1} defaultValue={length} disabled/>
      <label htmlFor="cs-from">起始时刻 <span id="cs-from-label">第 {start} 秒</span></label>
      <input id="cs-from" type="range" min="0" max={positions.length-1-length} defaultValue={start} disabled/>
      <output htmlFor="cs-from cs-width" id="cs-window">
        <span id="cs-span">第 1 秒至第 3 秒</span>
        <strong id="cs-net">净位移 1 米 · 路程 3 米</strong>
        <span id="cs-work">4 − 3 = 1 米，先向右 2 米，再向左 1 米。</span>
      </output>
      <button className="button" id="cs-best" type="button" disabled>找出净位移最大的时段</button>
      <p>若有并列，取最早的起点。试试持续 3 秒，能找到另一个答案吗？</p>
    </figcaption>
  </figure>;
}
