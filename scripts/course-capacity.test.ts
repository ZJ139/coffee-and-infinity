import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkBudgets} from './course-capacity.mjs';
import {fromCollection} from './course-delivery.mjs';

test('Publication uses two independent decimal GB limits',()=>{
  checkBudgets(1_000_000_000,1_000_000_000);
  checkBudgets(900_000_001,20_000_000);
  for(const bad of [1_000_000_001,-1,Infinity,NaN,2.5]) {
    assert.throws(()=>checkBudgets(bad,0));
    assert.throws(()=>checkBudgets(0,bad));
  }
});

test('Restoring a single reader preserves formula text, escaping and all assets',()=>{
  const unit={key:'example',name:'函数',note:'$x<y$ & $& $$ </script>'};
  const books=(rows:object[])=>JSON.stringify(rows).replaceAll('<','\\u003c');
  const doc=(name:string,rows:object[])=>'<title>'+name+' · 知识阅读器</title><script type="application/json" id="books">'+books(rows)+'</script><script>/* runtime */</script>';
  const all=doc('合订版',[{key:'other'},unit]);
  assert.equal(fromCollection(all,'example'),doc('函数',[unit]));
  assert.throws(()=>fromCollection(all,'missing'));
});
