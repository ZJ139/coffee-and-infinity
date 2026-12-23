import React from 'react';
import {weatherLessons} from './catalog';

// Reuse the nine tested definitions without the lesson-specific print calls.
const functions=weatherLessons.map(lesson=>{
  const head=lesson.solution.split(/\n(?=\S)/,1)[0].trimEnd();
  if(!head.startsWith('def '))throw new Error('Missing weather function: '+lesson.key);
  return head;
}).join('\n\n');

export const weatherProgram=String.raw`# 试着把查询时刻改为 5 或 9
target = 4
verified = "5,3\n0,2\n2,5"
incoming = "8,9\n2,7\n5,?"

${functions}

# 校验第二份记录，保留被跳过的原文
a = parse_readings(verified)
b = []
for line in incoming.splitlines():
    row = read_one(line)
    if row is None:
        print("跳过坏记录", line)
    else:
        b.append(row)

# 先按时刻合并，再对同一时刻取平均
merged = merge_readings(sort_readings(a), sort_readings(b))
means = group_means(merged)
rows = []
for hour in means:
    rows.append((hour, means[hour]))
print("观测表", rows)

# 命中记录时直接读取，超出观测范围就停止估计
pair = bracket(rows, target)
if pair is None:
    print(target, "时超出观测范围")
else:
    left, right = pair
    if left == right:
        print(target, "时观测值", rows[left][1], "℃")
    else:
        y = interpolate(rows[left], rows[right], target)
        print(target, "时估计值", round(y, 6), "℃")

if len(rows) >= 2:
    print("时间平均气温", round(time_mean(rows), 6), "℃")
for i in range(1, len(rows) - 1):
    error = holdout(rows, i)
    print("留出", rows[i][0], "时的绝对误差", round(error, 6), "℃")`;

const samples=[[0,2],[2,6],[5,3],[8,9]];
const x=(hour:number)=>40+45*hour,y=(temp:number)=>220-18*temp;
export function WeatherPlot(){
  const points=samples.map(([t,v])=>x(t)+','+y(v)).join(' ');
  return <figure className="cs-plot cs-weather-plot" data-weather={JSON.stringify(samples)}>
    <div>
      <svg viewBox="0 0 440 274" role="img" aria-labelledby="cs-weather-title cs-weather-desc">
        <title id="cs-weather-title">气温观测与分段线性插值</title>
        <desc id="cs-weather-desc">0、2、5、8 时的模拟气温依次是 2、6、3、9 摄氏度。查询结果显示在图旁。</desc>
        <text x="14" y="23">气温（℃）</text>
        <text x="423" y="267" textAnchor="end">时刻（时）</text>
        {[0,5,10].map(n=><g key={n}>
          <line x1="31" x2="420" y1={y(n)} y2={y(n)} stroke="var(--line)"/>
          <text x="22" y={y(n)+5} textAnchor="end">{n}</text>
        </g>)}
        {Array.from({length:9},(_,i)=><text key={i} x={x(i)} y="242" textAnchor="middle">{i}</text>)}
        <polygon id="cs-area" points={'40,220 '+points+' 400,220'} fill="var(--wash)"/>
        <polyline id="cs-curve" points={points} stroke="var(--s-navy)" strokeWidth="3" fill="none" strokeLinejoin="round"/>
        <line id="cs-gap" x1="0" x2="0" y1="0" y2="0" stroke="var(--selected)" strokeWidth="2.5"/>
        <line id="cs-probe" x1={x(4)} x2={x(4)} y1={y(4)} y2={y(0)} stroke="var(--selected)" strokeWidth="2"/>
        {samples.map(([t,v])=><g key={t} data-observation={t}>
          <circle cx={x(t)} cy={y(v)} r="5" strokeWidth="2"/>
          <text className="cs-position" x={x(t)+(t===5?12:0)} y={y(v)+(t===5?25:-13)} textAnchor="middle">{v}</text>
        </g>)}
        <circle id="cs-query" cx={x(4)} cy={y(4)} r="7" fill="var(--selected)" stroke="white" strokeWidth="2"/>
      </svg>
      <p>模拟观测用蓝点标出，空心点表示暂时隐去的记录。橙点是查询结果。折线下的面积除以 8 小时，得到这段时间的平均气温。</p>
    </div>
    <figcaption>
      <div role="group" aria-label="选择参与插值的记录" className="cs-observations">
        {[[0,'全部保留'],[2,'隐去 2 时'],[5,'隐去 5 时']].map(([t,label])=>
          <button key={t} type="button" data-omit={t} className="button" aria-pressed={t===0} disabled>{label}</button>)}
      </div>
      <label htmlFor="cs-hour">查询时刻 <span id="cs-hour-label">4 时</span></label>
      <input id="cs-hour" type="range" min="0" max="8" step="0.5" defaultValue="4" disabled/>
      <output htmlFor="cs-hour" id="cs-estimate">
        <strong id="cs-temperature">4 时估计值 4 ℃</strong>
        <span id="cs-calculation">从 2 时到 5 时，3 小时下降 3 ℃。4 时距起点 2 小时。</span>
        <span id="cs-error" hidden/>
        <span id="cs-mean">时间平均气温 4.9375 ℃</span>
      </output>
      <p>隐去记录后，查询时刻会移到该点。拖动滑块可以继续查看其他时刻。</p>
    </figcaption>
  </figure>;
}
