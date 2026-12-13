// Deterministic policy stress test using production simulation, no UI or API costs.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ctx={localStorage:{getItem:()=>null,setItem:()=>{}},console};
vm.createContext(ctx);
vm.runInContext(['policies.js','preservation.js','infrastructure-model.js','budget.js','simulation.js','hearings.js'].map(f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8')).join('\n')+`
function legal(i,d){s.d=d;return i===null||!reason(i)}
function candidates(ids){for(const i of ids){for(const d of city().names.keys())if(legal(i,d))return [i,d]}return [null,0]}
function growth(){return candidates([1,2,5,0])}
function distributedGrowth(){const order=city().names.map((_,d)=>d).sort((a,b)=>(s.newHomes[a]+sum(s.queue.filter(q=>q.d===a).map(q=>q.n)))-(s.newHomes[b]+sum(s.queue.filter(q=>q.d===b).map(q=>q.n))));for(const i of [1,2,0])for(const d of order)if(legal(i,d))return [i,d];return [null,0]}
function infrastructure(borrow){const ids=infrastructureChoices(s);return candidates(borrow?ids.map(i=>i+6):ids)}
function strategy(name){
 if(name==='save')return [null,0];
 if(name==='bonds')return candidates([5]);
 if(name==='credits')return candidates([1,0]);
 if(name==='preserve')return candidates([3,24,23,9,0]);
 if(name==='zoning')return candidates([2,1,0]);
 if(name==='growth-only')return growth();
 if(name==='distributed')return distributedGrowth();
 if(name==='balanced'){const p=infrastructure(false);if(p[0]!==null)return p;const order=city().names.map((_,d)=>d).sort((a,b)=>corridor(s,b,s.year).overflow-corridor(s,a,s.year).overflow);for(const d of order){if(corridor(s,d,s.year).overflow<8)continue;for(const i of [21,22,10,11])if(legal(i,d))return [i,d]}if(sum(s.risk)>12&&s.year%3===0)return candidates([24,23,3,0]);return distributedGrowth();}
 if(name==='cash-infrastructure'||name==='bond-infrastructure'||name==='contributions'){
  if(name==='contributions'&&!s.contributionRate&&contributionChoices(s).includes(34))return [34,0];
  if(name==='contributions'&&s.contributionRate){for(const d of city().names.keys())if(legal(2,d)&&zoningFeasibility(s,d).feasible)return [2,d]}
  const p=infrastructure(name==='bond-infrastructure');if(p[0]!==null)return p;
  return growth();
 }
 return hearingAgenda().candidates[0];
}
function simulate(level,name,fiscal){
 s=initial(level);let peakCash=s.cash,trace=[],peakGap=0,emergency=0,actions=[],minCoverage=Infinity;
 while(s.year<=city().years){
  const year=s.year;
  const [i,d]=strategy(name);s.d=d;s.proposal=legal(i,d)?i:null;
  if(s.year<city().years){
   if(fiscal==='defend'){
    const c=city(),m=millsForCoverage(s,nextBudget(),1.75);
    if(m>0)s.taxRate=round3(Math.min(c.baseRate+TAX_MAX,s.adoptedRate+TAX_MOVE,s.taxRate+m));
   }
   for(let k=0;k<40&&budgetGap()<0;k++){
    const c=city(),limit=Math.min(c.baseRate+TAX_MAX,s.adoptedRate+TAX_MOVE);
    if(fiscal==='cuts-first'&&s.serviceCut<.15){s.serviceCut=SERVICE_CUTS[SERVICE_CUTS.indexOf(s.serviceCut)+1];continue}
    if(s.taxRate+TAX_STEP<=limit){s.taxRate=round3(s.taxRate+TAX_STEP);continue}
    if(s.serviceCut<.15){s.serviceCut=SERVICE_CUTS[SERVICE_CUTS.indexOf(s.serviceCut)+1];continue}break;
   }
  }
  const r=advanceSimulation();if(!r)throw Error('Simulation stalled '+level+' '+name+' '+s.year);
  if(s.year<=year||s.history.length!==year)throw Error('Incorrect annual progression');
  function check(value,key){
   if(typeof value==='number'&&!Number.isFinite(value)&&!(key==='coverage'&&value===Infinity&&s.fundedBudget.ds===0))throw Error('Invalid '+key);
   if(value&&typeof value==='object')for(const [k,v] of Object.entries(value))check(v,k);
  }
  check(s);
  if(s.cash<-.001||s.infrastructureReserve<-.001)throw Error('Negative balance');
  peakCash=Math.max(peakCash,s.cash);
  trace.push({year,d,policy:r.record.i,approval:s.approval,cash:s.cash,restricted:s.infrastructureReserve,
   debt:outstanding(s,year),coverage:s.fundedBudget?.ds?s.fundedBudget.coverage:null,rating:s.rating,
   tax:s.taxRate,cuts:s.serviceCut,gaps:infrastructureSurvey(s).map(x=>x.gap),goals:goals(s,year).map(g=>g.value)});
  actions.push(r.record.i);emergency+=r.record.notes.filter(n=>n.includes('emergency tax increase')).length;
  peakGap=Math.max(peakGap,...infrastructureSurvey(s).map(r=>r.gap));
  if(s.fundedBudget?.ds>0)minCoverage=Math.min(minCoverage,s.fundedBudget.coverage);
 }
 const completed=completedYears(s),goalsMet=goals(s,completed).filter(g=>g.met).length;
 return {level,name,fiscal,completed,goalsMet,objectives:goals(s,completed).filter(g=>g.met).map(g=>g.name),elections:s.elections,peakCash,trace,lost:!!s.lost,approval:s.approval,rating:s.rating,tax:s.taxRate,cuts:s.serviceCut,cash:round3(s.cash),homes:sum(s.newHomes),need:housingNeed(s),debt:outstanding(s,completed),minCoverage:Number.isFinite(minCoverage)?round3(minCoverage):null,peakGap,endGaps:infrastructureSurvey(s).map(r=>r.gap),infrastructure:s.infrastructureProjects.length,restricted:round3(s.infrastructureReserve),emergency,actions};
}
this.simulate=simulate;`,ctx);
function calibrate(){
const results=[];
for(const level of [1,2])for(const name of ['save','bonds','credits','preserve','zoning','growth-only','cash-infrastructure','bond-infrastructure','contributions','hearing','distributed','balanced'])for(const fiscal of ['tax-first','cuts-first','defend'])results.push(ctx.simulate(level,name,fiscal));
for(const r of results){if(!Number.isFinite(r.cash)||r.cash<-.001||r.restricted<0)throw Error('Invalid fiscal result '+JSON.stringify(r))}
return results;
}
module.exports=calibrate;
if(require.main===module)console.log(JSON.stringify(calibrate(),null,2));
