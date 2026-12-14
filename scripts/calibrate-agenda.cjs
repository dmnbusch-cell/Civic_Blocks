// Families are priorities, not fixed sequences. No access to future elections.
const assert=require('node:assert/strict');
const ctx=require('./check-gameplay.cjs');
const vm=require('node:vm');
vm.runInContext(`
const families={
 placement:[0,13,14,12,16],
 growth:[1,2,0,11],
 protection:[24,3,6,29,0],
 mixed:[24,33,31,32,11,1,2,0,3],
 borrowing:[5],
 reserve:[3,0,1],
 // Holdouts
 acquisition:[9,7,1,3,0],
 reform:[2,11,24,3,13,0]
};
function agendaRun(level,family,fiscal,seed){
 s=initial(level);
 if(seed!==undefined){s.mode="city";s.seed=seed}
 const trace=[];
 let peak=s.cash;
 while(s.year<=city().years){
  const y=s.year,yearEnd=y===city().years;
  if(!yearEnd){
   const target=city().baseRate+({low:-.5,steady:0,invest:.5}[fiscal]);
   s.taxRate=Math.min(s.adoptedRate+1,Math.max(s.adoptedRate-1,target));
   s.serviceCut=0;
   while(!validateAgenda(s).ok&&s.taxRate<s.adoptedRate+1)s.taxRate+=TAX_STEP;
   for(const cut of SERVICE_CUTS){if(validateAgenda(s).ok)break;s.serviceCut=cut}
  }
  const districts=city().names.map((_,d)=>d);
  let check=validateAgenda(s);
  for(const i of families[family]){
   if(check.points+actionPoints[i]>agendaLimit||(!check.working.cash&&policies[i].cost>0))continue;
   const score=d=>{
    const st=check.working;
    if(i===0)return Math.min(st.listings[d],st.need[d]-sum(st.searchCases[d]));
    if(i===3||i===6)return st.risk[d];
    if(i===2)return city().zoning[d]-zoningMoves(st,d);
    if(i===1||i===5)return st.need[d]-st.newHomes[d]-sum(st.queue.filter(q=>q.d===d).map(q=>q.n));
    return st.need[d];
   };
   for(const d of districts.slice().sort((a,b)=>score(b)-score(a))){
    if([0,2].includes(i)&&score(d)<=0)continue;
    if(i===1&&y+2>city().years)continue;
    const next=[...s.agenda,{i,d}],candidate=validateAgenda(s,next);
    if(!candidate.ok||family==='reserve'&&candidate.working.cash<2)continue;
    s.agenda=next;check=candidate;break;
   }
  }
  const r=commitAgenda(y);
  if(!r)throw Error([level,family,fiscal,y,check.error]);
  peak=Math.max(peak,s.cash);
  assert.ok(s.cash>=0&&s.infrastructureReserve>=0&&Number.isFinite(s.approval));
  assert.equal(Math.round(city().approval+sum(approvalParts(s,y).map(p=>p[1]))),s.approval);
  trace.push({y,actions:r.record.actions,approval:s.approval,cash:s.cash,need:housingNeed(s),stock:s.stock,
   gaps:infrastructureSurvey(s,y).map(v=>v.gap),debt:outstanding(s,y),coverage:s.fundedBudget?.coverage,
   tax:s.taxRate,cut:s.serviceCut,rating:s.rating});
 }
 const goalsMet=goals(s,completedYears(s)).filter(g=>g.met).map(g=>g.name.split(' ')[0]);
 return {level,family,fiscal,seed,peak,trace,elections:s.elections,goalsMet,won:!s.lost&&goalsMet.length>0};
}
this.agendaRun=agendaRun;this.families=Object.keys(families);
`,ctx);
const rows=[];
for(const level of [1,2])for(const family of ctx.families)for(const fiscal of ['steady','low','invest']){
 if(!process.argv.includes('--holdout')&&['acquisition','reform'].includes(family))continue;
 const seeds=process.argv.includes('--seeds')?[11,29,47,71,103,251,503,1021]:[undefined];
 for(const seed of seeds)rows.push(ctx.agendaRun(level,family,fiscal,seed));
}
for(const level of [1,2]){
 const city=rows.filter(r=>r.level===level);
 const wins=city.filter(r=>r.won);
 assert.ok(new Set(wins.map(r=>r.family)).size>=3);
 assert.deepEqual([...new Set(wins.flatMap(r=>r.goalsMet))].sort(),['Grow','Help','Keep']);
 for(const seed of new Set(city.map(r=>r.seed))){
  const sample=wins.filter(r=>r.seed===seed);
  assert.ok(new Set(sample.map(r=>r.family)).size>=3);
  assert.deepEqual([...new Set(sample.flatMap(r=>r.goalsMet))].sort(),['Grow','Help','Keep']);
 }
 assert.ok(!wins.some(r=>r.family==='borrowing'),'Repeated debt exploit');
 assert.ok(wins.some(r=>r.family==='growth'&&r.goalsMet.includes('Grow')));
 assert.ok(wins.some(r=>city.some(t=>t.family===r.family&&t.seed===r.seed&&!t.won)),'No fiscal sensitivity');
}
console.log(JSON.stringify(rows,null,2));
