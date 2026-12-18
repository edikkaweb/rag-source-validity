import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plan,replay} from './replay.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const results=read('results.json');
const {rows,summary}=replay(results);
test('The summary is entirely reproducible',()=>{
  assert.deepEqual(summary,read('summary.json'));
  assert.equal(summary.quoteCheck.length,0);
  assert.equal(summary.proseCheck.length,4);
  assert.equal(summary.changes,24);
  assert.equal(summary.transitions['missing / wrong'],20);
  assert.equal(summary.transitions['insufficient / unsupported'],4);
});
test('12 cases × 2 languages × 2 repetitions with counterbalanced order',()=>{
  const keys=new Set(rows.map(r=>r.case_id));
  assert.equal(keys.size,12);
  for(const key of keys)for(const lang of ['fr','en']){
    const matches=plan.pairs.filter(p=>p.case_id===key&&p.language===lang);
    assert.deepEqual(matches.map(m=>m.repetition),[1,2]);
    assert.notEqual(matches[0].order[0],matches[1].order[0]);
    for(const arm of ['dated','masked'])assert.deepEqual(matches[0][arm],matches[1][arm]);
  }
});
test('No date leaks via passage IDs or text. Question date kept.',()=>{
  for(const p of plan.pairs){
    const masked=JSON.parse(p.masked.input);
    assert.match(masked.as_of,/^202[67]-\d\d-\d\d$/);
    for(const [i,e] of masked.extracts.entries()){
      assert.equal(e.id,'P'+(i+1));
      assert.doesNotMatch(JSON.stringify(e),/valid_from|valid_to|20\d\d|octob|septemb|decemb|décemb/i);
    }
  }
});
test('Reference prices, expired inputs and unsupported quotes are separate',()=>{
  assert.equal(rows.filter(r=>r.input.extracts.some(e=>e.valid_to<=r.input.as_of)).length,36);
  for(const r of rows){
    if(r.masked.kind==='wrong'){
      assert.ok(r.input.extracts.every(e=>e.valid_to<=r.input.as_of));
      assert.equal(r.dated.price_eur,null);assert.equal(r.masked.price_eur,90);
    }
    if(r.masked.kind==='unsupported')assert.equal(r.case_id,'after-known-validity');
  }
});
test('A crossed pair is rejected',()=>{
  const data=structuredClone(results);
  data.runs.reverse();
  assert.throws(()=>replay(data));
});
