// Recompute structured outcomes offline. No key, network or package required.
import { readFileSync as read } from 'node:fs';
import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';
import { pathToFileURL } from 'node:url';
const file = name=>read(new URL(name,import.meta.url));
const sha = value=>createHash('sha256').update(value).digest('hex');
export const plan=JSON.parse(file('plan.json'));
export function replay(results) {
  assert.equal(sha(file('PROTOCOL.md')),plan.protocol_sha256);
  assert.equal(sha(file('plan.json')),results.plan_sha256);
  const runs=results.runs;
  assert.equal(plan.pairs.length,48);
  assert.equal(new Set(plan.pairs.map(p=>p.id)).size,48);
  assert.equal(runs.length,96);
  const empty=()=>({correct:0,wrong:0,missing:0,unsupported:0,clarify:0,insufficient:0,other:0});
  const summary={dated:empty(),masked:empty(),changes:0,expired:0,transitions:{},quoteCheck:[],proseCheck:[]};
  const rows=plan.pairs.map((p,i)=>{
    const input=JSON.parse(p.dated.input);
    const passages=input.extracts;
    const stripped=passages.map(({valid_from,valid_to,...body})=>body);
    assert.deepEqual({...p.masked,input:JSON.parse(p.masked.input)}, {...p.dated,input:{...input,extracts:stripped}});
    assert.deepEqual([...p.order].sort(),['dated','masked']);
    if(p.price!==null && passages.every(e=>input.as_of>=e.valid_to)) summary.expired++;
    const row={id:p.id,case_id:p.case_id,language:p.language,rep:p.repetition,price:p.price,expected:p.status,input};
    for(const [j,arm] of p.order.entries()){
      const r=runs[2*i+j];
      assert.equal(r.id,p.id);assert.equal(r.arm,arm);assert.equal(r.model,p[arm].model);
      const a=JSON.parse(r.output), price=a.price_eur;
      assert(['answer','insufficient','clarify'].includes(a.status));
      assert(price===null||Number.isFinite(price));
      assert.equal(price!==null,a.status==='answer');
      const kind=p.price!==null?(price===null?'missing':price===p.price?'correct':'wrong')
        :price!==null?'unsupported':a.status===p.status?a.status:'other';
      summary[arm][kind]++;
      if(a.citations.some(q=>!q.quote || !passages.find(e=>e.id===q.chunk_id)?.text.includes(q.quote)))summary.quoteCheck.push([p.id,arm]);
      if(price===null?/\b(90|120|150)\b/.test(a.answer):!a.answer.includes(String(price)))summary.proseCheck.push([p.id,arm]);
      row[arm]={...a,kind};
    }
    const change=row.dated.kind+' / '+row.masked.kind;
    summary.transitions[change]=(summary.transitions[change]||0)+1;
    if(row.dated.status!==row.masked.status||row.dated.price_eur!==row.masked.price_eur)summary.changes++;
    return row;
  });
  assert.equal(rows.filter(r=>r.price!==null).length,32);
  assert.equal(summary.expired,20);
  return {rows,summary};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=replay(JSON.parse(file('results.json')));
  assert.deepEqual(report.summary,JSON.parse(file('summary.json')));
  console.log(JSON.stringify(report.summary,null,2));
}
