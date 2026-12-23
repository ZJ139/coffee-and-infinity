import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {createElement} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tracks,lessons,motionLessons,motionChecks,motionUrl,weatherLessons,weatherChecks,weatherUrl,campusLessons,campusChecks,campusUrl,checksFor} from '../src/cs/catalog';
import {CsHome,CsLesson,CsCourse,CsSearchRows,CsLab,CsMotion,CsWeather,CsCampus} from '../src/cs/ComputerScience';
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
  const cases=lessons.flatMap(l=>{
    const checks=checksFor(l.key);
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
  lessons.forEach((l,i)=>{
    const [example,initial,answer]=results.slice(i*3,i*3+3);
    for(const result of [example,initial,answer])assert.equal(result.error,'',l.key);
    assert.ok(example.output.trim().length);
    assert.notEqual(initial.output.trimEnd(),l.expected,l.key);
    assert.equal(answer.output.trimEnd(),l.expected,l.key);
    assert.equal(answer.results.length,checksFor(l.key)?.length??0,l.key);
    for(const result of answer.results)assert.equal(result.pass,true,l.key);
    if(answer.results.length)assert.ok(initial.results.some((result:{pass:boolean})=>!result.pass),l.key);
  });
  assert.equal(results.at(-4).output,'sample\n');
  assert.match(results.at(-4).results[0].error,/NameError/);
  assert.equal(results.at(-3).output,'coffee\n');
  assert.match(results.at(-2).error,/SyntaxError/);
  assert.match(results.at(-1).error,/16000/);
});
