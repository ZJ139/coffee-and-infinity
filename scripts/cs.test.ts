import {AiRoute} from '../src/cs/ai/AiRoute';
import {months,aiLessons,monthUrl,aiUrl,downloads} from '../src/cs/ai/course';
import {CsAiMonth,csEntryCount} from '../src/cs/ComputerScience';
import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {createElement} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tracks,lessons,motionLessons,motionChecks,motionUrl,weatherLessons,weatherChecks,weatherUrl,campusLessons,campusChecks,campusUrl,projects,budgetLessons,budgetChecks,budgetUrl,checksFor} from '../src/cs/catalog';
import {CsHome,CsLesson,CsCourse,CsSearchRows,CsLab,CsMotion,CsWeather,CsCampus,CsBudget} from '../src/cs/ComputerScience';
import {budgetProgram} from '../src/cs/BudgetLab';
import {campusProgram} from '../src/cs/CampusMap';
import {weatherProgram} from '../src/cs/WeatherPlot';
import {Layout} from '../src/components';

test('CS indexes, search and lesson links agree and remain readable without client scripts',()=>{
  const home=render(createElement(CsHome));
  const search=render(createElement(CsSearchRows));
  const lab=render(createElement(CsLab));
  assert.equal(new Set(lessons.map(l=>l.url)).size,lessons.length);
  assert.ok(lab.includes('id="cs-editor"')&&lab.includes('id="cs-input"'));
  for(const track of tracks){
    const directory=render(createElement(CsCourse,{track}));
    assert.ok(home.includes('href="'+track.url+'"'));
    for(const l of lessons.filter(l=>l.track===track)){
      assert.match(l.url,/^\/cs\/[a-z-]+\/[a-z-]+\/$/);
      for(const index of [home,directory,search])assert.ok(index.includes('href="'+l.url+'"'),l.url);
      const html=render(createElement(CsLesson,{lesson:l}));
      assert.ok(html.includes('href="'+track.url+'"'));
      for(const id of ['editor','run','stop','example','expected','complete'])assert.ok(html.includes('id="cs-'+id+'"'));
      for(const s of [...l.paragraphs,l.explanation,l.task,l.hint,l.extension])assert.equal(s.split('`').length%2,1);
    }
  }
  for(const path of ['/math/','/english/','/cs/python/']){
    const html=render(createElement(Layout,{path,title:'目录',children:null}));
    assert.equal(html.includes('src="/cs.js"'),path.startsWith('/cs/'));
    assert.equal(html.includes('href="/cs.css"'),path.startsWith('/cs/'));
    assert.equal(html.includes('href="/cs/" aria-current="page"'),path.startsWith('/cs/'));
  }
});

test('Python unit shortcuts cover every lesson once, with a separate closed self-check',()=>{
  const track=tracks.find(t=>t.id==='python')!;
  const course=lessons.filter(l=>l.track===track);
  assert.equal(course.length,17);
  const directory=render(createElement(CsCourse,{track}));
  const fragments=(html:string)=>[...html.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  const units=[...directory.matchAll(/<details class="lecture-toc-chapter" id="([^"]+)"[^>]*>(.*?)<\/details>/gs)];
  assert.deepEqual(units.map(m=>m[1]),['lessons','python-functions','python-motion','python-weather','python-campus','python-budget']);
  assert.deepEqual(fragments(directory),units.map(m=>m[1]));
  const groups=units.map(m=>[...m[2].matchAll(/data-cs-lesson="([^"]+)"/g)].map(link=>link[1]));
  assert.deepEqual(groups.map(g=>g.length),[3,3,2,3,3,3]);
  assert.deepEqual(groups.flat(),course.map(l=>l.key));
  for(const l of course){
    assert.ok(l.review,l.key);
    for(const text of [l.review.question,l.review.answer]){
      assert.ok(text.trim(),l.key);
      assert.equal(text.split('`').length%2,1,l.key);
    }
    const html=render(createElement(CsLesson,{lesson:l}));
    assert.deepEqual(fragments(html),['cs-sample','cs-editor-title','cs-review'],l.key);
    for(const id of fragments(html))assert.equal(html.split('id="'+id+'"').length,2,l.key);
    const review=html.split('id="cs-review">')[1].split('</section>')[0];
    assert.match(review,/<p>.+?<\/p><details><summary>核对答案<\/summary><p>.+?<\/p><\/details>/s,l.key);
    assert.match(review,/<details><summary>进阶思考<\/summary>/,l.key);
  }
});

test('the motion project reuses existing lesson URLs, progress keys and public checks',()=>{
  const project=render(createElement(CsMotion));
  assert.ok(render(createElement(CsHome)).includes('href="'+motionUrl+'"'));
  assert.equal(motionLessons.length,6);
  assert.deepEqual(motionLessons.map(l=>l.key),[...motionChecks.keys()]);
  assert.equal((project.match(/data-cs-lesson=/g)||[]).length,motionLessons.length);
  for(const l of motionLessons){
    assert.ok(project.includes('data-cs-lesson="'+l.key+'"'));
    assert.ok(project.includes('href="'+l.url+'"'));
    const html=render(createElement(CsLesson,{lesson:l}));
    assert.ok(html.includes('href="'+motionUrl+'"'));
    assert.equal((html.match(/data-cs-call=/g)||[]).length,4);
    assert.equal((html.match(/data-cs-want=/g)||[]).length,4);
  }
});

test('weather course, independent draft and integrated report agree with all nine lessons',()=>{
  const html=render(createElement(CsWeather));
  const home=render(createElement(CsHome));
  assert.ok(home.includes('href="'+weatherUrl+'"')&&home.includes('CS04')&&home.includes('CS05'));
  assert.equal(weatherLessons.length,9);
  assert.deepEqual(weatherLessons.map(l=>l.key),[...weatherChecks.keys()]);
  assert.ok(html.includes('data-cs-key="weather-report"'));
  assert.equal((html.match(/data-cs-lesson=/g)||[]).length,9);
  for(const l of weatherLessons){
    assert.equal(motionChecks.has(l.key),false);
    assert.ok(html.includes('data-cs-lesson="'+l.key+'"'));
    assert.ok(html.includes('href="'+l.url+'"'));
    assert.equal(checksFor(l.key)?.length,4);
    const lesson=render(createElement(CsLesson,{lesson:l}));
    assert.ok(lesson.includes('href="'+weatherUrl+'"'));
    assert.equal((lesson.match(/data-cs-call=/g)||[]).length,4);
  }
  assert.equal((weatherProgram.match(/^def /gm)||[]).length,9);
  for(const [hour,expected] of [[4,'4 时估计值 4.0 ℃'],[5,'5 时观测值 3.0 ℃'],[9,'9 时超出观测范围']] as const){
    const report=execFileSync('python3',['-c',weatherProgram.replace('target = 4','target = '+hour)],{encoding:'utf8',timeout:5000});
    assert.deepEqual(report.trimEnd().split('\n'),[
      '跳过坏记录 5,?', '观测表 [(0, 2.0), (2, 6.0), (5, 3.0), (8, 9.0)]',expected,
      '时间平均气温 4.9375 ℃','留出 2 时的绝对误差 3.6 ℃','留出 5 时的绝对误差 4.5 ℃'
    ]);
  }
});

test('campus map, project lessons, navigation and downloadable Python use the same roads',()=>{
  const html=render(createElement(CsCampus));
  assert.ok(render(createElement(CsHome)).includes('href="'+campusUrl+'"'));
  assert.equal(campusLessons.length,9);
  assert.deepEqual(campusLessons.map(l=>l.key),[...campusChecks.keys()]);
  assert.equal((html.match(/data-cs-lesson=/g)||[]).length,9);
  assert.ok(html.includes('data-cs-key="campus-route"'));
  assert.equal((html.match(/data-road=/g)||[]).length,8);
  assert.equal((html.match(/data-place=/g)||[]).length,7);
  for(const [index,l] of campusLessons.entries()){
    assert.equal(motionChecks.has(l.key)||weatherChecks.has(l.key),false);
    assert.ok(html.includes('data-cs-lesson="'+l.key+'"')&&html.includes('href="'+l.url+'"'));
    assert.equal(checksFor(l.key)?.length,4);
    const lesson=render(createElement(CsLesson,{lesson:l}));
    assert.ok(lesson.includes('href="'+campusUrl+'"'));
    assert.ok(lesson.includes('href="'+(campusLessons[index+1]?.url??campusUrl+'#cs-report')+'"'));
    assert.equal((lesson.match(/data-cs-call=/g)||[]).length,4);
  }
  assert.equal((campusProgram.match(/^def /gm)||[]).length,9);
  const run=(code:string)=>execFileSync('python3',['-c',code],{encoding:'utf8',timeout:5000}).trimEnd();
  const output=run(campusProgram);
  assert.match(output,/A—B—E 2 段 300\.0 米/);
  assert.match(output,/A—C—D—E 3 段 180\.0 米/);
  assert.match(output,/乙更短$/);
  assert.match(run(campusProgram.replace('eps = 10','eps = 24')),/无法确定$/);
  assert.match(run(campusProgram.replace('closed = []','closed = ["DC"]')),/A—C—F—D—E 4 段 220\.0 米/);
  assert.match(run(campusProgram.replace('"A", "E"','"A", "A"')),/A 0 段 0 米/);
  assert.equal(run(campusProgram.replace('closed = []','closed = ["AC", "AB"]')),'A 到 E 不可达');
});

test('campus routes match all simple paths for every closure and ordered pair',()=>{
  const harness=`
import sys, math, itertools
exec(sys.stdin.read())
metres = {"AB":150, "BE":150, "AC":60, "CD":60, "DE":60, "CF":50, "DF":50, "FG":60}
assert set(points) == set("ABCDEFG") and roads == list(metres)
assert edges == [(a, b, w) for (a, b), w in metres.items()]
assert all(distance(points[a], points[b]) == w for (a, b), w in metres.items())

# Enumerate directly from the road list, independently of build_graph.
def paths(open_roads, path, goal, cost=0):
    if path[-1] == goal:
        yield path, cost
        return
    for key in open_roads:
        if path[-1] in key:
            v = key.replace(path[-1], "")
            if v not in path:
                yield from paths(open_roads, path + [v], goal, cost + metres[key])

for mask in range(256):
    opened = [key for i, key in enumerate(metres) if mask & (1 << i)]
    g = build_graph(points, [(a, b, metres[a+b]) for a, b in opened])
    for s, t in itertools.product(points, repeat=2):
        options = list(paths(opened, [s], t))
        few = bfs(g, s, t)
        best, short = dijkstra(g, s, t)
        case = (opened, s, t)
        assert reachable(g, s, t) == bool(options), case
        if not options:
            assert (few, best, short) == ([], math.inf, []), case
            continue
        assert few == min((p for p, _ in options), key=len), case
        assert (short, best) in options and best == min(w for _, w in options), case
        costs, used = [], []
        for path in (few, short):
            assert first_visits(path) == path, case
            keys = {"".join(sorted(pair)) for pair in zip(path, path[1:])}
            used.append(keys)
            total = sum(metres[k] for k in keys)
            costs.append(total)
            assert path_sum([dict(g[a])[b] for a, b in zip(path, path[1:])]) == total, case
            ratio = detour([points[k] for k in path])
            assert (ratio is None if s == t else math.isclose(ratio, total / math.dist(points[s], points[t]))), case
        n = len(used[0] ^ used[1])
        expected = "乙更短" if costs[0] - best > n * eps else "无法确定"
        assert compare_routes(*costs, n, eps) == expected, case

# Reversed insertion order distinguishes queue order from heap tie-breaking.
g = build_graph("ABCDG", [("A","C",0), ("A","B",0), ("C","D",3), ("B","D",3)])
assert bfs(g, "A", "D") == ["A","C","D"]
assert dijkstra(g, "A", "D") == (3, ["A","B","D"])
assert dijkstra(g, "A", "G") == (math.inf, [])
`;
  execFileSync('python3',['-c',harness],{input:campusProgram,timeout:10000});
});

test('Python examples, starters, solutions and console errors run through the same wrapper as the worker',()=>{
  const worker=readFileSync('public/cs-worker.js','utf8');
  const wrapper=worker.split('py.runPython(`')[1].split('`);')[0];
  const units=[...lessons,...aiLessons];
  const checksOf=(key:string)=>checksFor(key)??aiLessons.find(l=>l.key===key)?.checks;
  const cases=units.flatMap(l=>{
    const checks=checksOf(l.key);
    return [{code:l.example},{code:l.starter,checks},{code:l.solution,checks}];
  });
  cases.push({code:'print("sample")',checks:motionChecks.get('python/differences')},
    {code:'print(input())'},{code:'if True print(0)'},{code:'print("x"*16001)'});
  const harness=`
import json, sys
env = {"standard_input":"coffee\\n"}
for program in json.load(sys.stdin):
    ns = dict(env, source_code=program["code"], lesson_checks=json.dumps(program.get("checks", [])))
    exec(compile(${JSON.stringify(wrapper.trim().replace(/json\.dumps\(/,'result = json.dumps('))},"worker","exec"), ns)
    print(ns["result"])
`;
  const results=execFileSync('python3',['-c',harness],{input:JSON.stringify(cases),encoding:'utf8',timeout:10000}).trim().split('\n').map(s=>JSON.parse(s));
  units.forEach((l,i)=>{
    const [example,initial,answer]=results.slice(i*3,i*3+3);
    for(const result of [example,initial,answer])assert.equal(result.error,'',l.key);
    assert.ok(example.output.trim().length);
    assert.notEqual(initial.output.trimEnd(),l.expected,l.key);
    assert.equal(answer.output.trimEnd(),l.expected,l.key);
    assert.equal(answer.results.length,checksOf(l.key)?.length??0,l.key);
    for(const result of answer.results)assert.equal(result.pass,true,l.key);
    if(answer.results.length)assert.ok(initial.results.some((result:{pass:boolean})=>!result.pass),l.key);
  });
  assert.equal(results.at(-4).output,'sample\n');
  assert.match(results.at(-4).results[0].error,/NameError/);
  assert.equal(results.at(-3).output,'coffee\n');
  assert.match(results.at(-2).error,/SyntaxError/);
  assert.match(results.at(-1).error,/16000/);
});

test('45 lessons connect to four distinct projects and the final nine lead back to the budget report',()=>{
  assert.deepEqual(tracks.map(t=>t.lessons.length),[17,14,14]);
  assert.equal(lessons.length,45);
  assert.deepEqual(projects.map(p=>p.url),[motionUrl,weatherUrl,campusUrl,budgetUrl]);
  assert.equal(new Set(projects.flatMap(p=>p.units.map(l=>l.key))).size,33);
  const indexes=[render(createElement(CsHome)),...tracks.map(track=>render(createElement(CsCourse,{track})))];
  for(const index of indexes)for(const p of projects)assert.ok(index.includes('href="'+p.url+'"'),p.url);
  assert.deepEqual([...budgetChecks.keys()],tracks.flatMap(t=>t.lessons.slice(-3).map(l=>l.key)));
  assert.deepEqual(budgetLessons.map(l=>l.key),[...budgetChecks.keys()]);
  const html=render(createElement(CsBudget));
  assert.ok(html.includes('data-cs-key="budget-plan"')&&html.includes('id="cs-report"'));
  assert.equal((html.match(/data-plan=/g)||[]).length,8);
  assert.equal((html.match(/data-cs-lesson=/g)||[]).length,9);
  for(const [i,l] of budgetLessons.entries()){
    assert.ok(html.includes('data-cs-lesson="'+l.key+'"')&&html.includes('href="'+l.url+'"'));
    const lesson=render(createElement(CsLesson,{lesson:l}));
    assert.ok(lesson.includes('href="'+budgetUrl+'"'));
    assert.ok(lesson.includes('href="'+(budgetLessons[i+1]?.url??budgetUrl+'#cs-report')+'"'));
    assert.equal(checksFor(l.key)?.length,4);
    assert.equal((lesson.match(/data-cs-call=/g)||[]).length,4);
    assert.ok(budgetProgram.includes(l.solution.split('\nprint(')[0].trimEnd()));
  }
});

test('budget report compares greedy and exact choices, adjacent budgets, rounding and uncertainty',()=>{
  const run=(code:string)=>execFileSync('python3',['-c',code],{encoding:'utf8',timeout:5000}).trimEnd();
  assert.deepEqual(run(budgetProgram).split('\n'),[
    '贪心 A+B 成本 5 收益 14','最优 B+C 成本 7 收益 18',
    '预算 6 最高收益 16','预算 7 最高收益 18','预算 8 最高收益 18',
    '每项误差至多 1 时，首个方案始终唯一最优 False',
    '按单位 2 保守取整后的最高收益 16','候选子集 8 背包更新尝试 15'
  ]);
  const tie=budgetProgram.replace('(4, 10)','(4, 8)').replace('budget = 7','budget = 6');
  assert.match(run(tie),/最优 A\+B 成本 5 收益 14\n最优 A\+C 成本 6 收益 14/);
  assert.match(run(budgetProgram.replace('budget = 7','budget = 0')),/最优 不选 成本 0 收益 0\n预算 0 最高收益 0/);
  const fine=budgetProgram.replace('eps = 1','eps = 0.5').replace('unit = 2','unit = 1');
  assert.match(run(fine),/始终唯一最优 True\n按单位 1 保守取整后的最高收益 18/);
});

test('budget functions agree with bit masks on 8200 instances and with independent score perturbations',()=>{
  const harness=`
import sys, math
from itertools import product
exec(sys.stdin.read())
for bad in [(-1,), (3,), (0, 0), (1, 0), (True,)]:
    assert not valid_plan(items, 99, bad), bad

# All lists of at most three items, including identical items and zero scores.
catalog = list(product([1, 2, 3], [0, 2, 3]))
for n in range(4):
    choices = [tuple(i for i in range(n) if mask & (1 << i)) for mask in range(1 << n)]
    assert list(subsets(n)) == sorted(choices, key=lambda p: (len(p), p))
    for data in product(catalog, repeat=n):
        costs = [c for c, v in data]
        sums = {p: (sum(costs[i] for i in p), sum(data[i][1] for i in p)) for p in choices}
        assert all(totals(data, p) == sums[p] for p in choices), data
        # Every cost divides six. This integer key preserves density and tie order.
        order = sorted(range(n), key=lambda i: -data[i][1] * (6 // costs[i]))
        values = []
        for b in range(10):
            case = (data, b)
            scores = {p: v for p, (c, v) in sums.items() if c <= b}
            assert all(valid_plan(data, b, p) == (p in scores) for p in choices), case
            values.append(max(scores.values()))
            assert knapsack(data, b) == values, case
            assert optimal_plans(data, b) == sorted(p for p in scores if scores[p] == values[-1]), case
            chosen = ()
            for i in order:
                candidate = tuple(sorted(chosen + (i,)))
                if candidate in scores:
                    chosen = candidate
            assert greedy(data, b) == chosen, case
            attempts = sum(c <= k for c in costs for k in range(b + 1))
            assert work_counts(costs, b) == (len(choices), attempts), case
            for u in (1, 2, 3):
                blocks, cap = scale_budget(costs, b, u)
                assert (blocks, cap) == ([math.ceil(c/u) for c in costs], math.floor(b/u)), case
                assert all(p in scores for p in choices if sum(blocks[i] for i in p) <= cap), case

        # A linear score difference attains its minimum at a corner of the error box.
        corners = [{p: sum(data[i][1] + delta[i] for i in p) for p in choices}
                   for delta in product((-1, 1), repeat=n)]
        for p, q in product(choices, repeat=2):
            assert stable(data, p, q, 1) == all(s[p] > s[q] for s in corners), (data, p, q)
`;
  execFileSync('python3',['-c',harness],{input:budgetProgram,timeout:10000});
});

test('the 52-week AI route keeps twenty practicals separate and connects both ways to Python',()=>{
  assert.deepEqual(months.map(m=>m.rows.length),[4,4,5,4,4,5,4,4,5,4,4,5]);
  const route=render(createElement(AiRoute,{digits:readFileSync('src/cs/ai/digits.py','utf8')}));
  const program=readFileSync('src/cs/ai/project/scores.py','utf8');
  const month=render(createElement(CsAiMonth,{program}));
  const home=render(createElement(CsHome)),python=render(createElement(CsCourse,{track:tracks[0]}));
  const search=render(createElement(CsSearchRows));
  assert.equal((search.match(/data-entry-id=/g)||[]).length,csEntryCount);
  for(const index of [home,python,search]){
    assert.ok(index.includes('href="'+aiUrl+'"'));
    assert.ok(index.includes('href="'+monthUrl+'"'));
  }
  assert.equal((route.match(/data-ai-week=/g)||[]).length,52);
  assert.equal((route.match(/data-ai-note=/g)||[]).length,12);
  assert.equal(aiLessons.length,20);
  assert.equal(new Set([...lessons,...aiLessons].map(l=>l.key)).size,65);
  assert.equal((month.match(/data-cs-lesson=/g)||[]).length,20);
  for(const path of Object.values(downloads))assert.ok(month.includes('href="'+path+'"'));
  for(const [index,l] of aiLessons.entries()){
    assert.equal(l.number,index+1);
    assert.equal(l.checks.length,4,l.key);
    assert.ok(l.related.length>0);
    assert.ok(month.includes('href="'+l.url+'"')&&search.includes('href="'+l.url+'"'));
    assert.match(l.id,/^[a-z][a-z-]+$/);
    const html=render(createElement(CsLesson,{lesson:l}));
    assert.equal((html.match(/data-cs-call=/g)||[]).length,4);
    assert.ok(html.includes('href="'+(aiLessons[index+1]?.url??monthUrl+'#project')+'"'));
    assert.ok(html.includes('data-cs-key="'+l.key+'"'));
    for(const ref of l.related){
      assert.ok(html.includes('href="'+ref.url+'"'));
      assert.ok(render(createElement(CsLesson,{lesson:ref})).includes('href="'+l.url+'"'));
    }
  }
  assert.match(execFileSync('python3',['-c',program],{encoding:'utf8'}),/有效 10 条，跳过 3 条/);
  assert.match(execFileSync('python3',['-B','src/cs/ai/project/test_scores.py'],{encoding:'utf8'}),/10 项检查全部通过/);
});
