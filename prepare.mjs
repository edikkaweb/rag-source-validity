// Offline. Pass the unmodified series 1 experiment and a NEW file path.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const digest = x => createHash('sha256').update(x).digest('hex');
const original = readFileSync(process.argv[2]);
const v1 = JSON.parse(original);
assert.equal(v1.experiment_id,'rag-validity-v1-20261011');
const pairs = [];
for (const r of v1.runs.filter(r => r.mode==='lexical')) {
  const {case_id, language, repetition, request, expected} = r;
  const data = JSON.parse(request.input);
  const origins = data.extracts.map(p=>p.id);
  for (const [i,p] of data.extracts.entries()) {
    p.id='P'+(i+1);
    if (p.audience==='legacy') p.text = language==='fr'
      ? 'Les anciens contrats Atlas conservent 90 € HT par mois. La maintenance préventive est incluse ; la refonte reste exclue.'
      : 'Existing Atlas contracts retain EUR 90 excluding VAT per month. Preventive maintenance is included; redesign remains excluded.';
    assert.doesNotMatch(JSON.stringify({id:p.id,title:p.title,text:p.text}),/20\d\d|octob|septemb|decemb|décemb/i);
  }
  const dated={...request,input:JSON.stringify(data)};
  for(const p of data.extracts) { delete p.valid_from; delete p.valid_to; }
  const masked={...request,input:JSON.stringify(data)};
  const first=(Math.floor(pairs.length/2)+(language==='en'?1:0)+repetition)%2;
  pairs.push({id:case_id+'-'+language+'-'+repetition,case_id,language,repetition,origins,
    status:expected.status,price:expected.price_eur,order:first?['dated','masked']:['masked','dated'],dated,masked});
}
assert.equal(pairs.length,48);
const plan={version:'atlas-dates-2.0',source_sha256:digest(original),
  protocol_sha256:digest(readFileSync(new URL('./PROTOCOL.md',import.meta.url))),pairs};
writeFileSync(process.argv[3],JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
