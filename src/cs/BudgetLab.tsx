import React from 'react';
import {budgetLessons} from './catalog';

const gear=[
  {name:'A 支架',cost:2,score:6},
  {name:'B 话筒',cost:3,score:8},
  {name:'C 录音机',cost:4,score:10}
];
const initial=7;
const maxBudget=24;
const source=gear.map(p=>'('+p.cost+', '+p.score+')').join(', ');

// Keep imports, generator bodies and nested helpers, excluding each lesson's demo.
const definitions=budgetLessons.map(l=>{
  const start=l.solution.indexOf('\nprint(');
  const head=l.solution.slice(0,start).trimEnd();
  if(start<0||!/^def /m.test(head))throw new Error('Missing budget function: '+l.key);
  return head;
}).join('\n\n');

export const budgetProgram=`# 依次为支架 A、话筒 B、录音机 C 的（成本，收益）
items = [${source}]
budget = ${initial}
unit = 2  # 成本向上、预算向下取整的单位
eps = 1   # 每件器材的收益可独立上下浮动的点数

${definitions}

# 保留所有可行方案，用它们独立核对动态规划。
names = "ABC"
assert len(items) == len(names) and budget >= 0
assert all(c > 0 and v >= 0 for c, v in items)
feasible = {}
for choice in subsets(len(items)):
    if valid_plan(items, budget, choice):
        feasible[choice] = totals(items, choice)[1]
best = max(feasible.values())
plans = optimal_plans(items, budget)
assert plans == sorted(p for p in feasible if feasible[p] == best)
assert not valid_plan(items, budget, (0, 0))
values = knapsack(items, budget + 1)
assert values[budget] == best

pick = greedy(items, budget)
for title, group in [("贪心", [pick]), ("最优", plans)]:
    for choice in group:
        assert valid_plan(items, budget, choice)
        label = "+".join(names[i] for i in choice) or "不选"
        cost, score = totals(items, choice)
        print(title, label, "成本", cost, "收益", score)
for b in range(max(0, budget - 1), budget + 2):
    print("预算", b, "最高收益", values[b])

# 与每一个不同的可行方案比较，不能只检查第二名。
first = plans[0]
robust = all(stable(items, first, p, eps) for p in feasible if p != first)
print("每项误差至多", eps, "时，首个方案始终唯一最优", robust)
costs = [c for c, v in items]
rounded, limit = scale_budget(costs, budget, unit)
coarse = [(rounded[i], v) for i, (c, v) in enumerate(items)]
print("按单位", unit, "保守取整后的最高收益", knapsack(coarse, limit)[limit])
count, updates = work_counts(costs, budget)
print("候选子集", count, "背包更新尝试", updates)`;

function Setting({name,field,value,min,max}:{name:string;field:string;value:number;min:number;max:number}){
  return <select aria-label={name+'的'+field} defaultValue={value} disabled>
    {Array.from({length:max-min+1},(_,i)=><option key={i} value={min+i}>{min+i}</option>)}
  </select>;
}

// Server-render the default case so the example is readable without JavaScript.
const examples=[
  ['不选',0,0,'可行'],['A',2,6,'可行'],['B',3,8,'可行'],['C',4,10,'可行'],
  ['A+B',5,14,'可行'],['A+C',6,16,'可行'],['B+C',7,18,'最优'],['A+B+C',9,24,'超支']
];
export function BudgetLab(){
  return <figure className="cs-plot cs-budget-lab" data-budget-lab="">
    <div>
      <label htmlFor="cs-budget">总预算 <span id="cs-limit">{initial}</span></label>
      <input type="range" min="0" max={maxBudget} step="1" id="cs-budget" defaultValue={initial} disabled/>
      <table>
        <caption className="sr-only">调整器材的成本和收益</caption>
        <thead><tr><th scope="col">器材</th><th scope="col">成本</th><th scope="col">收益</th></tr></thead>
        <tbody>{gear.map(({name,cost,score})=>
          <tr key={name} data-gear={name[0]}>
            <th scope="row">{name}</th>
            <td><Setting name={name} field="成本" value={cost} min={1} max={8}/></td>
            <td><Setting name={name} field="收益" value={score} min={0} max={16}/></td>
          </tr>)}</tbody>
      </table>
      <div className="cs-budget-buttons">
        <button type="button" className="button" id="cs-tie" disabled>试试并列最优</button>
        <button type="button" className="button" id="cs-original" disabled>恢复初值</button>
      </div>
      <p>每种器材至多买一件，可以有结余。贪心法按单位成本的收益从高到低尝试，同值按字母顺序。买不起就跳过。</p>
    </div>
    <figcaption>
      <div aria-live="polite" aria-atomic="true">
        <div className="cs-caption">最优方案</div>
        <strong id="cs-winners">B+C · 成本 7 · 收益 18</strong>
        <p id="cs-greedy">贪心方案 A+B · 成本 5 · 收益 14</p>
        <p id="cs-gap">贪心少得 4 分，还剩 2 个预算单位。</p>
      </div>
      <h2>再多一个预算单位呢？</h2>
      <ol id="cs-near" aria-label="相邻预算的最高收益">
        {[6,7,8].map((v,i)=><li key={v} aria-current={v===initial?'true':undefined}>
          <span>预算 {v}</span><span className="cs-bar"><i style={{width:i?'100%':'88.89%'}}/></span>
          <strong>{i?18:16} 分</strong>
        </li>)}
      </ol>
      <details id="cs-enumerate"><summary>核对全部八种组合</summary>
        <table>
          <thead><tr>{['方案','成本','收益','判断'].map(t=><th scope="col" key={t}>{t}</th>)}</tr></thead>
          <tbody>{examples.map(([label,cost,score,state])=>
            <tr key={label} data-plan={label} className={state==='最优'?'best':''}>
              <th scope="row">{label}</th><td>{cost}</td><td>{score}</td><td>{state}</td>
            </tr>)}</tbody>
        </table>
        <p id="cs-recurrence">只用 A、B 最多得 14 分。选 C 后还剩 3，配上 B 得 18 分。两者取大。</p>
      </details>
    </figcaption>
  </figure>;
}
