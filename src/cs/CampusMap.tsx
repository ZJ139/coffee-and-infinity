import React from 'react';
import {campusLessons} from './catalog';

// Metres, with the south gate at the origin. Each road is a straight segment.
const points:Record<string,[number,number]>={
  A:[0,0], B:[90,120], C:[60,0], D:[120,0], E:[180,0], F:[90,-40], G:[90,-100]
};
const names:Record<string,string>={A:'南门',B:'钟楼',C:'花园',D:'食堂',E:'图书馆',F:'球场',G:'宿舍'};
const labels:Record<string,[number,number]>={
  A:[49,273],B:[256,47],C:[154,195],D:[250,195],E:[348,273],F:[256,321],G:[256,399]
};
const roads=['AB','BE','AC','CD','DE','CF','DF','FG'];
const offsets=[[ -27,-3],[27,-3],[0,-13],[0,-13],[0,-13],[-26,16],[26,16],[-22,7]];
const x=(key:string)=>58+points[key][0]*1.6;
const y=(key:string)=>232-points[key][1]*1.6;
const edges=roads.map(id=>{
  const [a,b]=id,[u,v]=points[a],[s,t]=points[b];
  const length=Math.round(Math.hypot(u-s,v-t));
  if(length**2!==(u-s)**2+(v-t)**2)throw Error('Expected an integral length: '+id);
  return {id,a,b,length};
});

// Each lesson separates its import(s) and definition from the sample run by a blank line.
const definitions=campusLessons.map(lesson=>{
  const head=lesson.solution.split('\n\n',1)[0];
  if(!/^def /m.test(head))throw new Error('Missing campus function: '+lesson.key);
  return head;
}).join('\n\n');

export const campusProgram=`# 地图参数，关闭路段可写成 ["CD", "FG"]
start, goal = "A", "E"
closed = []
eps = 10  # 每段的测量误差上界，单位为米

points = ${JSON.stringify(points)}
roads = ${JSON.stringify(roads)}

${definitions}

# 每条路双向通行。封路后仍保留孤立的地点。
edges = []
for key in roads:
    a, b = key
    if key not in closed and b + a not in closed:
        length = distance(points[a], points[b])
        edges.append((a, b, length))
graph = build_graph(points, edges)

if not reachable(graph, start, goal):
    print(start, "到", goal, "不可达")
else:
    few = bfs(graph, start, goal)
    best, short = dijkstra(graph, start, goal)
    routes = []
    totals = []
    for name, path in [("甲 · 路段最少", few), ("乙 · 距离最短", short)]:
        assert first_visits(path) == path
        lengths = []
        used = set()
        for a, b in zip(path, path[1:]):
            lengths.append(dict(graph[a])[b])
            used.add(tuple(sorted((a, b))))
        total = path_sum(lengths)
        routes.append(used)
        totals.append(total)
        print(name, "—".join(path), len(lengths), "段", total, "米")
        ratio = detour([points[k] for k in path])
        if ratio is not None:
            print("绕行比", round(ratio, 3))
    assert totals[1] == best
    if routes[0] == routes[1]:
        print("两种方法选中同一条路线")
    else:
        # 同一条路共用一次测量，两边相减时抵消。
        n = len(routes[0] ^ routes[1])
        print("非共享路段", n, "段，差值误差至多", n * eps, "米")
        print(compare_routes(totals[0], totals[1], n, eps))`;

function Place({label,id,value}:{label:string;id:string;value:string}){
  return <label>{label}
    <select defaultValue={value} id={'cs-'+id} disabled>
      {Object.entries(names).map(([k,name])=><option key={k} value={k}>{k} {name}</option>)}
    </select>
  </label>;
}

export function CampusMap(){
  return <figure className="cs-plot cs-campus-map" data-campus={JSON.stringify(edges)}>
    <div>
      <svg viewBox="0 0 404 426" role="img" aria-labelledby="cs-map-title cs-map-desc">
        <title id="cs-map-title">校园步行路网</title>
        <desc id="cs-map-desc">七个地点，八条双向路。南门经花园、食堂到图书馆共 180 米。</desc>
        {edges.map(({id,a,b,length},i)=>{
          const mx=(x(a)+x(b))/2,my=(y(a)+y(b))/2;
          return <g key={id} data-road={id} className={['AC','CD','DE'].includes(id)?'active':''}>
            <line x1={x(a)} y1={y(a)} x2={x(b)} y2={y(b)}/>
            <path transform={'translate('+mx+' '+my+')'} d="M-8 -8L8 8M8 -8L-8 8"/>
            <text x={mx+offsets[i][0]} y={my+offsets[i][1]}>{length}</text>
          </g>;
        })}
        {Object.entries(names).map(([k,name])=><g key={k} data-place={k} className={'AE'.includes(k)?'endpoint':''}>
          <circle cx={x(k)} cy={y(k)} r="16"/>
          <text x={x(k)} y={y(k)+7}>{k}</text>
          <text x={labels[k][0]} y={labels[k][1]}>{name}</text>
        </g>)}
      </svg>
      <p>数字为路长（米）。深蓝实心点表示起终点，橙线表示所选路线，交叉标记表示封路。所有道路均可双向通行。</p>
    </div>
    <figcaption>
      <div className="cs-places">
        <Place label="起点" id="origin" value="A"/><Place label="终点" id="goal" value="E"/>
      </div>
      <div className="cs-choices" role="group" aria-label="选择地图上显示的路线">
        <button type="button" className="button" data-cost="hops" aria-pressed="false" disabled>
          <strong>路段最少 · BFS</strong><span id="cs-hops">A—B—E · 2 段 · 300 米</span>
        </button>
        <button type="button" className="button" data-cost="metres" aria-pressed="true" disabled>
          <strong>距离最短 · Dijkstra</strong><span id="cs-metres">A—C—D—E · 3 段 · 180 米</span>
        </button>
      </div>
      <output id="cs-itinerary" aria-live="polite">60 + 60 + 60 = 180 米。多走 1 段，少走 120 米。</output>
      <details className="cs-trace">
        <summary>查看搜索过程</summary>
        <p id="cs-trace-rule"/>
        <ol id="cs-steps"><li>南门出发，到花园 60 米，到钟楼 150 米。</li></ol>
      </details>
      <div className="cs-road-heading">
        <span id="cs-closure-label">封闭路段（可多选）</span>
        <button className="button" type="button" id="cs-reopen" disabled>恢复初始地图</button>
      </div>
      <div className="cs-closures" role="group" aria-labelledby="cs-closure-label">
        {edges.map(({id,a,b})=><button type="button" className="button" key={id}
          data-close={id} aria-pressed="false" aria-label={id+' '+names[a]+'至'+names[b]} disabled>{id}</button>)}
      </div>
    </figcaption>
  </figure>;
}
