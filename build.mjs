import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs';
import {replay} from './replay.mjs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const {rows,summary}=replay(JSON.parse(read('results.json')));
write('summary.json',JSON.stringify(summary,null,2)+'\n');
const csv=[['id','case','language','run','question_date','expected_status','reference_eur','dated_eur','dated_outcome','masked_eur','masked_outcome']];
for(const r of rows)csv.push([r.id,r.case_id,r.language,r.rep,r.input.as_of,r.expected,r.price,r.dated.price_eur,r.dated.kind,r.masked.price_eur,r.masked.kind]);
write('pairs.csv',csv.map(r=>r.join(',')).join('\r\n')+'\r\n');
mkdirSync('docs',{recursive:true});
for(const f of ['plan.json','results.json','summary.json','pairs.csv','PROTOCOL.md']) write('docs/'+f,read(f));
for(const lang of ['fr','en']){
 const pairs=Object.fromEntries(rows.filter(r=>r.language===lang).map(r=>[r.case_id+'-'+r.rep,r]));
 write('docs/pairs-'+lang+'.json',JSON.stringify({summary,pairs})+'\n');
 const en=lang==='en',t=(a,b)=>en?b:a;
 const title=t('Que change la date d’un tarif ?','What difference does a rate’s date make?');
 const target='https://www.edikka.com/'+t('bibliotheque/validite-des-sources-rag','en/library/rag-source-validity');
 const body=Object.values(pairs).filter(r=>r.rep===1).map(r=>{
  const count=Object.values(pairs).filter(x=>x.case_id===r.case_id);
  const label=a=>a.price_eur===null?(a.status==='clarify'?t('À préciser','Clarify'):t('Aucun prix','No price')):t(a.price_eur+' €','€'+a.price_eur);
  const result=arm=>count.map(x=>label(x[arm])).join(' / ');
  return '<tr><th scope="row"><a href="'+target+'?pair='+r.case_id+'#dates">'+r.input.as_of+' · '+r.case_id+'</a></th><td>'+result('dated')+'</td><td>'+result('masked')+'</td></tr>';
 }).join('');
 const h='<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+' · Edikka Atlas 2.0</title><link rel="stylesheet" href="style.css"><main><header><strong>EDIKKA / ATLAS 2.0</strong><a href="'+t('index-en.html','index.html')+'" lang="'+t('en','fr')+'">'+t('English','Français')+'</a></header><h1>'+title+'</h1><p>'+t('18 décembre 2026 · Corpus fictif · 48 paires de réponses','18 December 2026 · Fictional documents · 48 answer pairs')+'</p><p>'+t('Sur les 32 comparaisons où le corpus fixe un prix, 20 abstentions deviennent chacune un prix erroné quand les dates sont masquées. Les 12 autres paires gardent le montant correct.','Of 32 comparisons with a reference price, 20 switched from no quote to a wrong price when dates were hidden. The other 12 kept the right amount.')+'</p><p><a href="'+target+'#experiment">'+t('Choisir un tarif sur Edikka','Choose a rate on Edikka')+'</a></p><h2>'+t('Vérifier les réponses','Check the answers')+'</h2><table><caption>'+t('Français · essais 1 et 2 · prix mensuel HT','English · runs 1 and 2 · monthly rates excl. VAT')+'</caption><thead><tr><th scope="col">'+t('Cas','Case')+'</th><th scope="col">'+t('Avec dates','With dates')+'</th><th scope="col">'+t('Sans dates','No dates')+'</th></tr></thead><tbody>'+body+'</tbody></table><h2 id="replay">'+t('Refaire le calcul','Repeat the count')+'</h2><p>'+t('Seules les bornes de validité changent au sein d’une paire. La date de la question reste visible. Cinq questions de prix sur huit reprennent le même tarif expiré. Les 16 autres comparaisons sont distinctes, dont quatre prix de janvier sans preuve.','Only the validity fields change within a pair. The question date stays visible. Five of eight price questions reuse one expired price. The other 16 comparisons are separate and include four unsupported January quotes.')+'</p><nav>'+[['PROTOCOL.md',t('Protocole','Protocol')],['plan.json',t('Requêtes','Requests')],['results.json',t('Réponses','Responses')],['summary.json',t('Synthèse','Summary')],['pairs.csv',t('48 paires','48 pairs')],['atlas-2.zip',t('Kit hors ligne','Offline kit')],['SHA256SUMS.txt','SHA-256']].map(([href,text])=>'<a href="'+href+'">'+text+' · '+href.split('.').at(-1).toUpperCase()+'</a>').join(' ')+'</nav><p>'+t('Décompressez le kit, puis lancez','Unzip the kit, then run')+' <code>node replay.mjs</code> (Node.js 22+).</p><footer>Edikka · MIT / CC BY 4.0 · GPT-6.1 Sol</footer></main></html>\n';
 write('docs/'+t('index.html','index-en.html'),h);
}
