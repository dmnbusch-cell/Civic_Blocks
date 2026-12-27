const cities={
 1:{name:'Bayfield',years:8,goal:95,cash:5,revenue:2,taxBaseMillions:1000,baseRate:10,otherRevenue:4,coreServices:12,rating:'A',approval:60,stock:300,policies:6,
 names:['Harbor Point','Maple Heights','Old Town'],need:[42,34,44],risk:[8,10,24],loss:[2,3,6],vacancies:[7,17,12],zoning:[18,0,10],
 details:['A busy waterfront with few vacant rentals. Builders compete for waterfront sites.','This hillside has more rental vacancies, but rents are too low to finance a zoning project.','Older apartments keep rents within reach. Several buildings need expensive repairs.'],
 voices:['“I have a voucher. I still need a landlord with a place I can rent.” — Jada, ferry worker','“My son found a place near school. The deposit and the move are the hard part.” — Luis, parent','“If our building closes for good, where will my neighbors go?” — Ruth, longtime resident']},
 2:{name:'Grandhaven',years:10,goal:190,cash:9,revenue:3,taxBaseMillions:4000,baseRate:10,otherRevenue:14,coreServices:51,rating:'AA',approval:60,stock:960,policies:10,
 names:['Ferry Landing','Market Square','Mill Quarter','North Gardens','Station Hill'],need:[46,53,45,42,54],risk:[8,12,28,12,16],loss:[2,3,6,3,4],vacancies:[7,6,17,16,11],zoning:[24,26,0,10,22],
 details:['A ferry connects waterfront workers to downtown. A tight rental market leaves voucher holders searching.','Jobs and shops bring people downtown. Construction can pay for itself, but few apartments are vacant.','Old mills stand beside worn apartment buildings. Builders need affordable land and extra financing here.','Garden apartments offer more vacancies. Existing renters want to stay as their buildings change hands.','New train service draws builders. Residents also need homes with support close to transit.'],
 voices:['“My ferry leaves at six. I need somewhere to live on this side of the water.” — Dani, deckhand','“I work upstairs from my old apartment. My new commute takes an hour.” — Amari, baker','“That empty lot has been fenced since I was little. What could we put there?” — Ren, student','“A buyer toured our building yesterday. Will my grandma get to stay?” — Luz, neighbor','“An apartment near the train and my support team would change my week.” — Kai, resident']}
};
const sum=values=>values.reduce((total,value)=>total+value,0);
function initial(level=1){
 const c=cities[level], blank=()=>c.names.map(()=>false);
 return {schema:2,mode:"classroom",marketSpread:0,agenda:[],level,year:1,cash:c.cash,stock:c.stock,need:[...c.need],displaced:[],risk:[...c.risk],preservation:null,preservationIntroduced:false,boilerChoice:null,access:c.names.map(()=>null),repairProjects:c.names.map(()=>null),sites:blank(),land:blank(),landUsed:blank(),acquired:blank(),busThrough:c.names.map(()=>0),pilotGap:blank(),busPlan:c.names.map(()=>null),priorityLane:blank(),curbVote:c.names.map(()=>null),trafficKnown:blank(),newHomes:c.names.map(()=>0),searchCases:c.names.map(()=>[0,0,0]),rentNeed:c.names.map(()=>0),rentBills:c.names.map(()=>0),listings:[...c.vacancies],queue:[],infrastructureProjects:[],infrastructureReserve:0,contributionRate:0,contracts:[],services:false,levy:false,bonds:[],history:[],research:[],d:0,proposal:null,unlocked:level===2,
  taxRate:c.baseRate,adoptedRate:c.baseRate,serviceCut:0,rating:c.rating,upgradeWatch:0,approval:c.approval,approvalHistory:[],events:[],elections:[],lost:null,fundedBudget:null};
}
// A playtest link gets its own save so returning players can try the opening.
const practiceCity=typeof location!=='undefined' && new URLSearchParams(location.search).get('practice')==='1';
const key=practiceCity?'civic-blocks-practice-v1':'civic-blocks-city-v1';
function loadCity(){
 let raw;
 try{
  raw=localStorage.getItem(key);
  const old=JSON.parse(raw),c=cities[old?.level??1];
  if(c&&old?.need?.length===c.names.length&&Array.isArray(old.history)){
   const state={...initial(old.level||1),...old};
   const districtValues=['need','risk','listings','busThrough','newHomes','rentNeed','rentBills'];
   const otherArrays=['priorityLane','sites','land','landUsed','acquired','busPlan','curbVote','pilotGap','trafficKnown','repairProjects','access','searchCases'];
   if(![1,2].includes(state.level)||!Number.isInteger(state.year)||state.year<1||state.year>c.years+1||
     !Number.isFinite(state.cash)||state.cash<0||!Number.isFinite(state.infrastructureReserve)||state.infrastructureReserve<0||
     !RATINGS.includes(state.rating)||!Number.isFinite(state.stock)||
     [...districtValues,...otherArrays].some(k=>!Array.isArray(state[k])||state[k].length!==c.names.length)||
     districtValues.some(k=>state[k].some(n=>!Number.isFinite(n)||n<0))||
     state.searchCases.some(v=>!Array.isArray(v)||v.length!==3||!v.every(n=>Number.isInteger(n)&&n>=0))||
     ['queue','contracts','events','approvalHistory','elections','infrastructureProjects','research'].some(k=>!Array.isArray(state[k]))||
     state.queue.some(q=>!Number.isInteger(q.d)||!c.names[q.d]||![q.n,q.due,q.help].every(Number.isFinite))||
     state.history.some(r=>!Number.isInteger(r.y))||
     state.infrastructureProjects.some(p=>!infrastructurePolicy(p.i)||!Number.isInteger(p.due)))throw Error('Invalid city save');
   for(const record of state.history)if(!Array.isArray(record.notes))record.notes=[];
   if(!Number.isFinite(state.adoptedRate))state.adoptedRate=c.baseRate;
   if(!SERVICE_CUTS.includes(state.serviceCut))state.serviceCut=0;
   if(!Array.isArray(state.displaced)||state.displaced.some(row=>
     !Number.isInteger(row?.d)||row.d<0||row.d>=c.names.length||
     !Number.isInteger(row.y)||row.y<1||row.y>=state.year||
     !Number.isInteger(row.n)||row.n<=0)||
     state.need.some((n,d)=>sum(state.displaced.filter(row=>row.d===d).map(row=>row.n))>n))state.displaced=[];
   if(!Array.isArray(state.fieldLedger))delete state.fieldLedger;
   if(!Array.isArray(state.siteLedger))delete state.siteLedger;
   if(!Array.isArray(old.bonds)&&old.bondIssued){
    const vote=old.history.find(h=>h.i===5||h.title==='Housing capital bond');
    const lastBudget=Math.min(old.year,c.years);
    const issued=vote?.y??Math.max(1,lastBudget-(5-(old.payments??0)));
    state.bonds=[{year:issued,d:Math.max(0,c.names.indexOf(vote?.place))}];
   }
   for(let d=0;d<c.names.length;d++){
    if(!old.pilotGap && state.busThrough[d]>0 && state.busThrough[d]===state.year-1)
     state.pilotGap[d]=corridor(state,d,state.year).overflow>0;
    if(corridor(state,d,state.year).overflow>0)state.trafficKnown[d]=true;
   }
   delete state.bondIssued;delete state.payments;
   // Budget model migration: price legacy bonds and re-adopt the current budget.
   state.bonds=state.bonds.map(normalizeBond);
   if(!Number.isFinite(state.taxRate))state.taxRate=state.adoptedRate=c.baseRate;
   if(state.year>1&&state.year<=c.years&&!Number.isFinite(state.fundedBudget?.deposit))state.fundedBudget=cityBudget(state,state.year);
   if(!Number.isFinite(state.fundedBudget?.deposit))state.fundedBudget=null;
   if(state.level===1&&!state.lost&&goals(state,completedYears(state)).some(g=>g.met))state.unlocked=true;
   const districtOK=Number.isInteger(state.d)&&state.d>=0&&state.d<c.names.length;
   if(!districtOK)state.d=0;
   const pending={i:old.proposal,d:state.d};
   const draft=old.schema===2?old.agenda:districtOK&&validAction(pending,c)?[pending]:[];
   state.schema=2;
   if(!Number.isInteger(state.seed)||state.mode!=='city')state.mode='classroom';
   if(![-.0025,0,.0025].includes(state.marketSpread))state.marketSpread=0;
   state.agenda=state.year<=c.years&&!state.lost&&!state.history.some(r=>r.y>=state.year)&&
     Array.isArray(draft)&&draft.length<=3+3*c.names.length&&draft.every(a=>validAction(a,c))?draft.map(({i,d})=>({i,d})):[];
   state.proposal=null;
   if(state.fundedBudget?.ds===0)state.fundedBudget.coverage=Infinity;
   return state;
  }
 }catch{}
 // Keep the unparsed original available for recovery before render autosaves.
 if(raw)try{localStorage.setItem(key+'-recovery',raw)}catch{}
 return typeof document==="undefined"?initial():newTerm();
}
// Stable catalog IDs. A financing package includes the project it pays for.
const agendaLimit=3;
const actionPoints=Object.freeze({
 0:1,1:2,2:2,3:1,4:1,5:2,6:1,7:1,8:2,9:2,
 10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:0,18:0,19:0,
 20:1,21:1,22:1,23:0,24:0,25:0,26:0,27:0,28:2,29:2,
 30:2,31:2,32:2,33:2,34:1,35:1,36:1,37:2,38:2,39:2
});
function validAction(a,c){
 return Number.isInteger(a?.i)&&Object.hasOwn(actionPoints,a.i)&&Number.isInteger(a.d)&&a.d>=0&&a.d<c.names.length;
}
function actionPlace({i,d}){
 return i>=28||[4,8,15].includes(i)?city().name:city().names[d];
}
function decisionKey({i,d}){
 if(i===4||i===15)return 'levy';
 if(contributionPolicy(i))return 'contribution';
 if(i>=25&&i<=27)return 'access-'+d;
 return i+'-'+d;
}
let s=loadCity();
function city(){return cities[s.level]}
function price(i){if(infrastructurePolicy(i))return round3(policies[i].cost-infrastructureCapitalShare(s,i));if(i===16)return rentQuote(s.d).creditDollars/1000000;return i===1&&s.land[s.d]?2:policies[i].cost}
// Budget, debt and approval rules live in budget.js.
// Read the committed queue without reordering it. Construction visits reference
// individual entries by index, even when projects share an opening year.
function districtSchedule(state,d){
 const years=new Map();
 let funded=0;
 for(const q of state.queue){
  if(q.d!==d)continue;
  const row=years.get(q.due)??{due:q.due,n:0,inspection:0,rain:0};
  row.n+=q.n;
  funded+=q.n;
  if(q.inspectionDelay)row.inspection+=q.n;
  if(q.weatherDelay)row.rain+=q.n;
  years.set(q.due,row);
 }
 const openings=[...years.values()].sort((a,b)=>a.due-b.due);
 return {funded,openings,due:openings[0]?.due??null};
}
function openingLabel(row){
 const reasons=[];
 if(row.inspection)reasons.push(row.inspection+' delayed by inspection');
 if(row.rain)reasons.push(row.rain+' delayed by rain');
 return row.n+' due Y'+row.due+(reasons.length?' ('+reasons.join(', ')+')':'');
}
function housingNeed(state){return sum(state.need)+sum(state.rentNeed)}
// Taxes above the starting rate (plus any levy) in the budget now in force.
function taxCollected(){
 const b=s.fundedBudget;
 return b?.year===s.year?b.taxAbove:0;
}
// A separate panel of housed, unassisted renters renews once each game year.
function rentQuote(d,tax=taxCollected()){
 const vacancies=city().vacancies[d];
 const pass=vacancies<=8?0.75:vacancies>=16?0.25:0.5;
 const assessed=200000;
 const annualCost=tax*assessed/city().taxBaseMillions;
 const monthly=Math.round(annualCost*pass/12);
 // Eight stable households per district, each with different monthly room after essentials.
 const cushions=[1,3,5,8,12,18,26,40];
 const gaps=cushions.map(room=>Math.max(0,monthly-room));
 return {monthly,annualCost,pass,cases:gaps.filter(Boolean).length,creditDollars:12*sum(gaps)};
}
function money(millions){
 if(millions<0)return '−'+money(-millions);
 return !Number.isInteger(millions)?'$'+Math.round(millions*1000000).toLocaleString():'$'+Number(millions.toFixed(6))+'M';
}
// Bond principal still owed after the payments funded through this year.
function remainingDebt(state=s){
 return outstanding(state,Math.min(state.year,cities[state.level].years));
}
function closures(state){
 const c=cities[state.level];
 return c.stock+sum(state.newHomes)+20*state.acquired.filter(Boolean).length-state.stock;
}
function goals(state,completed){
 const c=cities[state.level],net=state.stock-c.stock;
 const baseline=sum(c.risk.map((n,d)=>Math.min(n,Math.floor(completed/2)*c.loss[d])));
 const saved=baseline-closures(state),build=state.level===1?40:75,protect=state.level===1?22:45;
 return [
  {name:'Help families find homes',value:housingNeed(state),target:c.goal,unit:'households waiting',met:housingNeed(state)<=c.goal},
  {name:'Grow the affordable stock',value:net,target:build,unit:'net homes added',met:net>=build},
  {name:'Keep neighbors housed',value:saved,target:protect,unit:'closures avoided',met:saved>=protect}
 ];
}
function zoningMoves(state,d){
 const exposure=state.level===1?[0,0,6]:[0,8,0,0,6];
 return Math.min(state.risk[d],exposure[d]);
}
// Incremental peak trips relative to the original neighborhood. A financing
// source never changes these assumptions; only opened homes add travel demand.
// Fictional district service agreements. Costs are in millions per year.
function pilotPending(state,d){
 return state.pilotGap[d] && state.busPlan[d]===null && corridor(state,d,state.year).overflow>0;
}
function corridor(state,d,year){
 const spare=(state.level===1?[8,22,12]:[10,8,24,20,12])[d];
 const trips=Math.ceil(state.newHomes[d]*0.75)+(state.commute?.year===year&&state.commute.d===d?state.commute.trips:0);
 const plan=state.busPlan[d];
 const nightDemand=Math.min(4,Math.ceil(trips/5));
 const nightServed=Math.min(nightDemand,plan===20?4:plan===21?2:0);
 const missed=state.dispatch?.year===year&&state.dispatch.d===d?state.dispatch.missed:0;
 const shift=Math.max(0,Math.min(trips,(plan===20?14:plan===21?6:plan===22?10:0)+(state.busThrough[d]>=year&&year>0?14:0)+(state.priorityLane[d]?8:0))-missed);
 return {spare,trips,shift,nightDemand,nightServed,overflow:Math.max(0,trips-shift-spare),loadingLost:state.priorityLane[d]?2:0};
}
// Morning survey counts are fictional. The accessible pickup bay is reserved
// separately from loading and general parking in every design.
function curbSurvey(state,d){
 const demand=(state.level===1?[10,5,8]:[10,12,5,6,9])[d];
 const vote=state.curbVote[d],lane=state.priorityLane[d];
 const loadingBays=4-(lane?2:0)+Number(vote===17);
 const capacity=loadingBays*3,offPeak=vote===18?Math.min(4,demand):0;
 return {demand,capacity,loadingBays,offPeak,parkingLost:Number(vote===17),pickupBays:1,
  shortfall:Math.max(0,demand-offPeak-capacity),pending:lane&&vote===null&&demand>capacity};
}
function curbReport(state,d){
 const c=curbSurvey(state,d);
 return (c.demand-c.offPeak)+' peak stops for '+c.capacity+' delivery slots; '+c.shortfall+' lack a legal slot. '+c.offPeak+' stops moved off peak. General parking spaces converted: '+c.parkingLost+'. One accessible pickup bay stays reserved.';
}
// Open cases are a subset of the urgent list. Each has one main obstacle
// and a prospective rental outside the pool of ready-to-sign listings.
const searchBarriers=['need a participating owner','need a deposit','need a home near school or work'];
const searchLimits=[6,4,3];
function searchSummary(d){
 return s.searchCases[d].map((n,k)=>n+' '+searchBarriers[k]).join(' · ');
}
function registerSearchCases(d,count){
 // Illustrative neighborhood case mix, repeated for each new intake.
 const mix=city().vacancies[d]<10?[0,0,1,0,2]:[1,2,1,0,2];
 for(let k=0;k<count;k++)s.searchCases[d][mix[k%mix.length]]++;
}
function searchCapacity(i,d){
 return Math.min(s.searchCases[d][i-12],searchLimits[i-12]);
}
function repairHouseholds(state,d){
 const project=state.repairProjects[d];
 return project?.stage==='hearing'?Math.min(state.risk[d],project.homes):0;
}
function accessChoices(state,d){
 const a=state.access[d];
 if(!a||a.due||a.open||a.people.every(p=>p.done))return [];
 return [25,26,27].filter(i=>!a.votes.includes(i)&&(i!==27||a.people.some(p=>p.name==='Leo'&&!p.done)));
}
function accessLines(a){
 return a.people.map(p=>p.name+' · '+p.home+'. '+p.choice+'. '+(p.name==='Mira'?(a.due?'Temporarily away from her sister. ':'Her sister lives across the hall. '):(p.home.startsWith('Nearby')?'Near the shops, away from former neighbors. ':'In his original neighborhood. '))+p.days+' days waiting for permanent access. '+(p.done?'Case resolved.':'Case open.'));
}
function transitEligible(preventive){
 if(s.trafficKnown[s.d])return true;
 if(!preventive)return false;
 const projected={...s,newHomes:s.newHomes.slice()};
 for(const q of s.queue)if(q.d===s.d&&q.due<=s.year+2)projected.newHomes[s.d]+=q.n;
 return corridor(projected,s.d,s.year+2).overflow>0;
}
function availablePolicies(preventive=false){
 const base=Array.from({length:city().policies},(_,i)=>i);
 if(transitEligible(preventive)){if(!pilotPending(s,s.d)&&s.busPlan[s.d]===null)base.push(10);base.push(11)}
 if(pilotPending(s,s.d))base.push(20,21,22);
 if(sum(s.searchCases[s.d]))base.push(12,13,14);
 if(s.levy)base.push(15);
 if(rentQuote(s.d).cases)base.push(16);
 if(curbSurvey(s,s.d).pending)base.push(17,18,19);
 if(repairHouseholds(s,s.d))base.push(23,24);
 base.push(...accessChoices(s,s.d));
 if(preservationOpen(s))base.push(28,29,30);
 base.push(...infrastructureChoices(s,preventive),...contributionChoices(s),...infrastructureBondChoices(s,preventive));
 return base;
}
function reason(i,preventive=false){
 if((i===10||i===11)&&!transitEligible(preventive))return 'Transit plans open when current or funded housing puts this corridor over capacity.';
 if(i>=20&&i<=22&&!pilotPending(s,s.d))return "No pilot renewal is pending here.";
 if(i===10&&(pilotPending(s,s.d)||s.busPlan[s.d]!==null))return "This district has reached its pilot renewal decision.";
 if(i===10&&s.busThrough[s.d]>=s.year)return 'The extra buses are already running.';
 if(i===11&&s.priorityLane[s.d])return 'This corridor already has a priority lane.';
 if(i>=12&&i<=14&&!searchCapacity(i,s.d))return "No active voucher cases here need this help.";
 if(i===0&&s.need[s.d]<=sum(s.searchCases[s.d]))return "All waiting families here already have an open search case.";
 if(i===15&&!s.levy)return "The housing levy is already off.";
 if(i===16&&!rentQuote(s.d).cases)return "No renewal gaps to cover here this year.";
 if(i>=17&&i<=19&&!curbSurvey(s,s.d).pending)return "This block has no pending curb decision.";
 if(i===3 && s.repairProjects[s.d])return 'Finish the current repair project first.';
 if((i===23||i===24)&&!repairHouseholds(s,s.d))return 'No occupied repair project needs a tenant plan here.';
 if(i>=25&&i<=27&&!accessChoices(s,s.d).includes(i))return 'This access plan is unavailable here.';
 if(citywideGrant(i)&&!preservationOpen(s))return 'A two-year preservation vote is not available.';
 if(infrastructurePolicy(i)&&!infrastructureChoices(s,preventive).includes(i))return 'No unaddressed capacity shortfall or an expansion is already pending.';
 if(contributionPolicy(i)&&!contributionChoices(s).includes(i))return 'No change to developer contribution policy is available.';
 if(infrastructureBondPolicy(i)&&!infrastructureBondChoices(s,preventive).includes(i))return 'No eligible infrastructure borrowing need or bond market is closed.';
 if(i<0||(i>=city().policies&&(i<10||i>39)))return 'Graduate to Grandhaven to unlock this policy.';
 if(s.year>city().years)return 'Your council term is complete.';
 if(price(i)>s.cash)return 'The treasury cannot cover this proposal.';
 if(i===4&&s.levy)return 'The levy is already in effect.';
 if(i===5&&s.rating==='B')return 'At a B rating, investors will not buy new city bonds. Rebuild coverage first.';
 if(i===2&&s.sites[s.d])return 'This district already voted on its zoning site.';
 if((i===3||i===6)&&!s.risk[s.d])return 'No homes are currently on this district’s inspection list.';
 if(i===7&&(s.land[s.d]||s.landUsed[s.d]))return 'The land bank already secured this district’s parcel.';
 if(i===8&&s.services)return 'The city already committed its service team.';
 if(i===9&&s.acquired[s.d])return 'The nonprofit already purchased this district’s building.';
 return '';
}
// Displaced households are a subset of urgent need. Each cohort has a
// temporary place until the next year's placements have been made.
function displace(state,d,n){
 if(!n)return;
 state.need[d]+=n;
 state.displaced.push({d,y:state.year,n});
}
function housingStatus(state,year=completedYears(state),district=null){
 let temporary=0,homeless=0;
 for(const row of state.displaced){
  if(district!==null&&row.d!==district)continue;
  if(row.y===year)temporary+=row.n;
  if(row.y<year)homeless+=row.n;
 }
 return {temporary,homeless};
}
function placeHouseholds(k,n,occupied=false){
  // A preservation purchase helps sitting tenants only. Actual move-ins
  // serve the longest-displaced households in this district first.
  const unavailable=occupied?sum(s.displaced.filter(r=>r.d===k).map(r=>r.n)):0;
  const amount=Math.min(s.need[k]-unavailable,n);
  s.need[k]-=amount;
  if(!occupied){
   let left=amount;
   for(const row of s.displaced){
    if(row.d!==k)continue;
    const placed=Math.min(left,row.n);
    row.n-=placed;
    left-=placed;
   }
   s.displaced=s.displaced.filter(row=>row.n);
  }
  // If other programs house these families, retire any overlapping cases.
  let overlap=Math.max(0,sum(s.searchCases[k])-s.need[k]);
  for(let j=0;j<3&&overlap;j++){const closed=Math.min(s.searchCases[k][j],overlap);s.searchCases[k][j]-=closed;overlap-=closed}
  return amount}

function applyPolicy(i,d,notes,field){
 const c=city(),y=s.year,help=placeHouseholds;
 const cost=i===null?0:price(i);s.cash=Number((s.cash-cost).toFixed(6));
 if(field?.kind==='traffic')s.dispatch={year:y,d,missed:field.missed};
 const schedule=(n,slots,delay)=>s.queue.push({d,n,help:slots,due:y+delay});
 switch(i){
 case 37:case 38:case 39:{const base=infrastructureBasePolicy(i),p=infrastructurePlans[base],b=infrastructureBond(s,i),restricted=infrastructureCapitalShare(s,base);s.infrastructureReserve=round3((s.infrastructureReserve||0)-restricted);s.bonds.push(b);s.infrastructureProjects.push({i:base,due:y+1});notes.push(p.name+' funded by '+money(b.principal)+' bonds and '+money(restricted)+' restricted contributions. Fixed rate '+rateFor(b.rating,s.marketSpread)+' at issuance; '+money(b.payment)+' annual debt service plus '+money(p.annual)+' operations starting next year. '+(b.dedicatedTax?'Overlapping issue requires a dedicated property tax.':'Existing general revenue funds debt service.'));break;}
 case 34:case 35:case 36:s.contributionRate=contributionRates[i];notes.push('Future private zoning projects use a contribution of '+money(s.contributionRate)+' per modeled affordable home. Public affordable projects are exempt.');break;
 case 31:case 32:case 33:{const p=infrastructurePlans[i];const restricted=infrastructureCapitalShare(s,i);s.infrastructureReserve=round3((s.infrastructureReserve||0)-restricted);if(restricted)notes.push(money(restricted)+' from restricted developer receipts pays infrastructure capital.');s.infrastructureProjects.push({i,due:y+1});notes.push(p.name+' funded; adds '+p.capacity+' capacity units in year '+(y+1)+'. Annual operating commitment '+money(p.annual)+' starts next year.');break;}
 case 0:{
  const applicants=Math.min(20,s.need[d]-sum(s.searchCases[d]));
  const leased=help(d,Math.min(applicants,s.listings[d]));
  s.listings[d]-=leased;
  registerSearchCases(d,applicants-leased);
  notes.push(leased+' of '+applicants+' voucher holders signed leases. '+(applicants-leased)+' still need help from this search round.'+(sum(s.searchCases[d])?' Open cases in '+c.names[d]+': '+searchSummary(d)+'.':''));
  break}
 case 12:case 13:case 14:{
  const leased=Math.max(0,searchCapacity(i,d)-(field?.unmatched||0));
  s.searchCases[d][i-12]-=leased;help(d,leased);
  notes.push(leased+' voucher households signed existing leases with '+policies[i].name.toLowerCase()+'. '+sum(s.searchCases[d])+' voucher households in '+c.names[d]+' are still searching.');
  break}
 case 1:{const land=s.land[d];schedule(land?42:24,land?30:16,2);if(land){s.land[d]=false;s.landUsed[d]=true}notes.push((land?'Your land bank parcel lowered today’s cost and made room for 42':'Your financing closed the gap for 24')+' apartments. They open in year '+(y+2)+'.');break}
 case 2:{s.sites[d]=true;const feasibility=zoningFeasibility(s,d),n=feasibility.homes;if(n){
   const moves=zoningMoves(s,d);s.stock-=moves;s.risk[d]-=moves;displace(s,d,moves);
   if(moves){notes.push('The selected site includes '+moves+' occupied apartments on the inspection list. Redevelopment displaces those households this year.');addEvent(s,'Families displaced by redevelopment',-moves*cityScale(s))}
   schedule(n,n,1);s.queue.at(-1).contribution=feasibility.contribution;
  }notes.push(n?n+' affordable homes are due in year '+(y+1)+'.':(c.zoning[d]?'The contribution exceeds modeled project headroom; no builder broke ground.':'Rents would not cover construction costs here, so no builder broke ground.'));break}
 case 3:{
  const homes=Math.min(12,s.risk[d]);
  if(d===2){
   s.repairProjects[d]={stage:'hearing',homes};
   notes.push('The survey in '+c.names[d]+' found shared plumbing serving '+homes+' occupied homes. Work needs a tenant plan. Until crews start, these homes still face inspection.');
  }else{
   s.risk[d]-=homes;notes.push('Exterior repairs protected '+homes+' homes. Residents kept their kitchens and bathrooms.');
  }
  break}
 case 28:case 29:case 30:
  s.preservation={i,rounds:0};notes.push('Council set aside '+money(cost)+' for two annual rounds of '+policies[i].name.toLowerCase()+'.');break;
 case 25:case 26:case 27:{
  const a=s.access[d];a.votes.push(i);
  if(i===25)a.due=y+1;
  let moved=0;
  for(const p of a.people.filter(p=>!p.done)){
   if(field?.late?.includes(p.name))p.days+=7;
   if(i===25){
    p.home='Nearby accessible apartment during construction';p.choice='Accepted temporary housing with a guaranteed return';p.days+=365;
   }else if(p.name==='Leo'){
    p.home=i===26?'Ground floor of original building':'Nearby accessible building at protected rent';
    p.choice='Accepted the transfer';p.days+=i===26?90:30;p.done=true;moved++;
   }else p.choice='Declined a permanent move to stay across from her sister';
  }
  notes.push(i===25?'Accessible interim accommodation is included. The lift opens in year '+a.due+'.':i===26?'Two existing ground-floor units became accessible. '+(2-moved)+' remain available to other households.':moved+' household accepted a nearby home with protected rent.');
  break}
 case 23:case 24:{
  const homes=repairHouseholds(s,d),extra=field?.extra||0;
  // Each late request adds one household-day at the existing disruption rate.
  if(field?.waiting)addEvent(s,'Delayed tenant support',-Math.min(homes,field.waiting)*.05*cityScale(s));
  if(extra)addEvent(s,'Weekend repair disruption',-homes*extra*.05*cityScale(s));
  s.risk[d]-=homes;
  if(i===23){
   s.repairProjects[d]=null;
   notes.push(homes+' households each spent '+(7+extra)+' nights in nearby apartments with kitchens. All '+homes+' returned to their homes this year.');
  }else{
   s.repairProjects[d]={stage:'phased',homes,due:y+1};
   notes.push('Crews stabilized '+homes+' homes for inspection. Residents stay on site and use a shared temporary kitchen for '+(10+extra)+' days per household. Final work is due in year '+(y+1)+'.');
  }
  break}
 case 15:s.levy=false;notes.push('The levy ends next budget year. Bond payments still come due, so the housing fund shrinks unless council raises the tax rate or cuts services.');break;
 case 16:notes.push('Council pays '+money(cost)+' for one year of renter credits in '+c.names[d]+'. The credit covers the gap after essentials for '+rentQuote(d).cases+' households. Owners still bill the full rent.');break;
 case 4:s.levy=true;notes.push('Voters approved a property-tax levy. Owners contribute an extra $1M to each future city budget.');break;
 case 5:{const b=housingIssue(s,d);s.bonds.push(b);notes.push(b.dedicatedTax?'This overlapping issue adds '+money(b.payment)+' in annual property taxes for 20 years. A $200,000 property pays about $'+Math.round(b.payment*200000/c.taxBaseMillions)+' more per year. Higher bills reduce approval.':'The first issue draws on existing revenue for its payments.');schedule(BOND.homes,BOND.urgent,2);notes.push('Issue '+s.bonds.length+' funded '+BOND.homes+' affordable homes in '+c.names[d]+', opening in year '+(y+2)+'. Up to '+BOND.urgent+' households can leave the urgent list. Investors lent $'+b.principal+'M at '+rateFor(b.rating,s.marketSpread)+' ('+b.rating+' rating). The general fund owes '+money(b.payment)+' a year for '+b.term+' years, starting in year '+(y+1)+', before any money reaches housing.');break}
 case 6:{const n=Math.min(22,s.risk[d]);s.risk[d]-=n;s.contracts.push({d,n,end:y+3});notes.push(n+' homes can cover their operating bills. Their protection runs through year '+(y+2)+'.');break}
 case 7:s.land[d]=true;notes.push('The city secured a vacant parcel. Fund tax-credit apartments in '+c.names[d]+' to build on it.');break;
 case 8:s.services=true;schedule(30,26,1);notes.push('A provider signed on for 30 supportive homes. Its $1M annual service budget starts next year.');break;
 case 9:s.acquired[d]=true;s.stock+=20;notes.push('The nonprofit secured 20 occupied apartments at affordable rents. '+help(d,20,true)+' existing households left the urgent list. No new building was needed.');break;
 case 10:s.busThrough[d]=y+2;notes.push('Extra peak buses run in '+c.names[d]+' through year '+(y+2)+'. The $3M operating cost is paid up front.');break;
 case 20:case 21:case 22:{
  s.busPlan[d]=i;s.pilotGap[d]=false;
  const travel=corridor(s,d,y);
  notes.push(policies[i].name+' in '+c.names[d]+': '+travel.overflow+' peak trips still exceed capacity. '+travel.nightServed+' of '+travel.nightDemand+' late-shift riders can get home. City cost: '+money(cost)+' this year and each year after.');
  break}
 case 17:case 18:case 19:
  s.curbVote[d]=i;
  notes.push(policies[i].name+' in '+c.names[d]+'. '+curbReport(s,d));break;
 case 11:s.priorityLane[d]=true;notes.push('Buses now have permanent priority in '+c.names[d]+'. Two loading bays are unavailable at peak times.');break;
 default:notes.push('Council carried its unspent funds forward.');
 }
 return cost;
}

function finishYear(turn){
 const {start,oldNeed,oldStock,hadUnlock,notes,actions}=turn;
 const c=city(),y=s.year,help=placeHouseholds;
 const cost=round3(start-s.cash),i=actions[0]?.i??null,d=actions[0]?.d??s.d;
 const has=(id,district)=>actions.some(a=>a.i===id&&a.d===district);
 for(const contract of s.contracts.filter(x=>x.end===y)){s.risk[contract.d]+=contract.n;notes.push('Operating support expired for '+contract.n+' homes in '+c.names[contract.d]+'. They returned to the inspection list.')}
 s.contracts=s.contracts.filter(x=>x.end>y);
 for(const q of s.queue.filter(q=>q.due===y)){if(q.contribution){s.infrastructureReserve=round3((s.infrastructureReserve||0)+q.contribution);notes.push(money(q.contribution)+' developer contribution received for infrastructure capital only.');}s.stock+=q.n;s.newHomes[q.d]+=q.n;addEvent(s,'Ribbon cuttings for new homes',0.15*q.n*cityScale(s));notes.push(q.n+' homes opened in '+c.names[q.d]+'. '+help(q.d,q.help)+' households came off the urgent list.')}
 s.queue=s.queue.filter(q=>q.due>y);
 const trafficNews=[];
 for(let k=0;k<c.names.length;k++){
  const t=corridor(s,k,y);
  if(t.overflow&&!s.trafficKnown[k]){
   s.trafficKnown[k]=true;
   trafficNews.push(c.names[k]+' now has '+t.trips+' additional peak trips and room for '+t.spare+'. '+t.overflow+' trips exceed capacity. Transit proposals are now open.');
  }else if(has(10,k)||has(11,k)){
   trafficNews.push('In '+c.names[k]+', '+t.shift+' trips shift to buses and '+t.overflow+' still exceed corridor capacity.');
  }
  if(s.busThrough[k]===y)s.pilotGap[k]=corridor(s,k,y+1).overflow>0;
  if(s.busThrough[k]===y)trafficNews.push('The bus pilot in '+c.names[k]+' ends this year. With current buildings, '+corridor(s,k,y+1).overflow+' trips will exceed capacity next year unless council acts.');
 }
 for(const {i,d} of actions)if(i===11||(i>=17&&i<=19)){
  trafficNews.push(c.names[d]+' curb survey: '+curbReport(s,d)+(curbSurvey(s,d).pending?' A curb hearing is open.':''));
 }
 notes.push(...trafficNews);
 const grantReport=s.preservation?allocateGrant(s):null;
 if(grantReport&&s.preservation.rounds===2)s.preservation=null;
 if(y%2===0){const thin=(s.fundedBudget?.cut||0)>=0.1?1:0;const lost=s.risk.map((n,k)=>Math.min(n,c.loss[k]+thin));lost.forEach((n,k)=>{s.risk[k]-=n;s.stock-=n;displace(s,k,n)});if(sum(lost)){notes.push('Inspections closed '+sum(lost)+' homes. Their tenants joined the urgent list.'+(thin?' Service cuts left fewer code inspectors to catch problems early, so more buildings failed.':''));addEvent(s,'Building closures',-0.4*sum(lost)*cityScale(s))}}
 for(let k=0;k<c.names.length;k++){
  const project=s.repairProjects[k];
  if(project?.stage==='hearing'){
   project.homes=repairHouseholds(s,k);
   if(!project.homes){s.repairProjects[k]=null;notes.push('No occupied homes remain in the scheduled repair group in '+c.names[k]+'.');}
  }else if(project?.due===y){
   if(s.level===1&&k===2&&!s.access[k]){
    s.access[k]={year:y,homes:project.homes,votes:[],reserve:8000,due:0,open:false,
     people:['Mira','Leo'].slice(0,project.homes).map(name=>({name,home:'Third floor with stairs only',choice:'Awaiting an offer',days:0,done:false}))};
    notes.push('The liaison found residents without step-free access. An access hearing is open.');
   }else if(s.level===2&&k===2)notes.push('The liaison checked the entrance and lift. Residents have a step-free route.');
   notes.push('Phased repairs finished in '+c.names[k]+'. All '+project.homes+' households remained in their original homes.');
   s.repairProjects[k]=null;
  }
 }
 const accessNotes=[];
 for(const a of s.access.filter(Boolean)){
  if(a.due===y){
   a.open=true;a.due=0;
   for(const p of a.people.filter(p=>!p.done)){
    p.home='Original third-floor apartment with elevator access';p.choice='Returned as agreed';p.done=true;
   }
  }
  if(a.open){
   const income=a.homes*3500,draw=Math.min(a.reserve,Math.max(0,40000-income));
   a.reserve-=draw;a.gap=Math.max(0,40000-income-draw);
   accessNotes.push('Owner maintenance: $40,000 due; $'+income.toLocaleString()+' available from rent after expenses; $'+draw.toLocaleString()+' drawn from reserves.'+(a.gap?' Level 13 operating gap: $'+a.gap.toLocaleString()+' unfunded.':' The contract is funded.'));
  }
  if(a.year<y&&!a.due)for(const p of a.people.filter(p=>!p.done))p.days+=365;
  accessNotes.push(...accessLines(a));
 }
 notes.push(...accessNotes);
 // Use only this year's funded contract and actual vacancies remaining
 // after the agenda. Do not bypass a household's unresolved search barrier.
 const outreach=s.fundedBudget?.year===y?s.fundedBudget.outreach:0;
 if(outreach){
  const capacity=Math.floor(outreach*4);
  let placed=0;
  while(placed<capacity){
   const eligible=s.need.map((n,d)=>s.listings[d]>0?n-sum(s.searchCases[d]):0);
   const largest=Math.max(...eligible);
   if(largest<=0)break;
   const district=eligible.indexOf(largest);
   s.listings[district]--;
   placed+=help(district,1);
  }
  notes.push('Rental outreach used '+money(outreach)+' to place '+placed+' of up to '+capacity+' households in vacant rentals.');
 }
 s.listings=s.listings.map((n,k)=>Math.min(c.vacancies[k],n+Math.ceil(c.vacancies[k]/3)));
 s.need=s.need.map(n=>n+1);notes.push('One more household in each of the '+c.names.length+' districts needed help.');
 const rentTax=taxCollected(),priorRent=sum(s.rentNeed);
 const rentDelta=[];
 for(let k=0;k<c.names.length;k++){
  const q=rentQuote(k,rentTax),cases=has(16,k)?0:q.cases;
  rentDelta.push(cases-s.rentNeed[k]);
  s.rentNeed[k]=cases;s.rentBills[k]=q.monthly;
 }
 const rentEvent=rentTax||priorRent?'At year '+y+' renewals, citywide taxes above baseline were $'+rentTax+'M. '+sum(s.rentNeed)+' previously stable renter households now need help after credits ('+(sum(rentDelta)>0?'+':'')+sum(rentDelta)+' since last year). They still have their homes.':'';
 if(rentEvent)notes.push(rentEvent);
 const housing=housingStatus(s,y);
 if(housing.temporary||housing.homeless||turn.previousDisplaced){
  notes.push('Of the households waiting, '+housing.temporary+' have temporary housing and '+housing.homeless+' are experiencing homelessness.');
 }
 const settled=settleBudget(s,turn.visit);
 notes.push('Treasury opened at '+money(start)+'. Council spent '+money(cost)+'. Available balance: '+money(s.cash)+'.');
 notes.push(...settled.notes);
 if(y>=c.years&&!s.lost)notes.push('The term closes with '+money(s.cash)+' in the housing fund. The next council inherits '+money(debtService(y+1,s.bonds))+' of debt service in year '+(y+1)+' and '+money(outstanding(s,y))+' of bond principal.');
 if(s.level===1&&!s.lost&&goals(s,y).some(g=>g.met))s.unlocked=true;
 if(grantReport){
  grantReport.risk=s.risk.slice();
  notes.push(grantReport.protectedHomes+' homes repaired citywide; '+grantReport.retained+' households stayed or returned. '+grantReport.relocated+' relocated. '+sum(s.risk)+' homes remain at risk. '+money(grantReport.reserved)+' reserved for next year.');
 }
 const record={y,i,housing,visit:turn.visit,actions,event:turn.event,field:turn.field,site:turn.site,grantReport,accessNotes,rentEvent,rentDelta,trafficNews,approval:s.approval,rating:s.rating,election:s.elections.find(e=>e.y===y)||null,title:actions.length>1?actions.map(a=>policies[a.i].name+' · '+actionPlace(a)).join(' + '):i===null?'Carry funds forward':policies[i].name,place:actions.length>1||infrastructureBondPolicy(i)||contributionPolicy(i)||infrastructurePolicy(i)||citywideGrant(i)||i===4||i===15||i===null?c.name:c.names[d],notes,needChange:housingNeed(s)-oldNeed,stockChange:s.stock-oldStock};
 s.agenda=[];s.history.push(record);s.year=s.lost?c.years+1:s.year+1;s.proposal=null;return {record,graduated:!hadUnlock&&s.unlocked};
}

// Scripts and the independent single-motion sandbox retain their original timing.
function startTurn(){
 const turn={previousDisplaced:s.displaced.length,start:s.cash,oldNeed:housingNeed(s),oldStock:s.stock,hadUnlock:s.unlocked,notes:[],actions:[]};
 if(preservationOpen(s))s.preservationIntroduced=true;
 return turn;
}
function addPolicy(turn,i,d){
 s.d=d;
 const reserve=s.infrastructureReserve,issues=s.bonds.length;
 const field=turn.field;
 const cost=applyPolicy(i,d,turn.notes,field?.i===i&&field.d===d?field:null);
 if(i!==null)turn.actions.push({i,d,cost,points:actionPoints[i],restricted:round3(reserve-s.infrastructureReserve),borrowed:s.bonds[issues]?.principal||0});
}
function advanceSimulation(){
 if(s.year>city().years||(s.proposal!==null&&reason(s.proposal)))return null;
 const turn=startTurn();
 addPolicy(turn,s.proposal,s.d);
 return finishYear(turn);
}

// Synchronous adapter for older rules that read the current city from s.
let evaluatingCity=false;
function inWorkingCity(state,fn){
 if(evaluatingCity)throw Error('Nested city evaluation');
 const live=s;
 evaluatingCity=true;
 try{s=state;return fn()}finally{s=live;evaluatingCity=false}
}
function validateAgenda(state,agenda=state.agenda,inputs=state,settling=false){
 const working=structuredClone(state);
 // Resolve the visit before entering the simulation. Repair visits may need
 // their own dry run of earlier agenda items to identify the affected homes.
 const field=settling&&typeof fieldOutcome==='function'?fieldOutcome(working):null;
 return inWorkingCity(working,()=>{
  const c=city(),seen=new Set(),turn=startTurn();
  if(field){
   turn.field=field;
   if(turn.field?.kind==='systems')s.relief={year:s.year,amounts:turn.field.relief};
  }
  const result={ok:false,working,turn,points:0};
  function reject(error,index=null){return {...result,error,index}}
  if(s.year>c.years||s.lost||s.history.some(r=>r.y>=s.year))return reject('This year is already closed.');
  if(!Array.isArray(agenda))return reject('Invalid agenda.');
  const {taxRate,serviceCut}=inputs;
  if(!Number.isFinite(taxRate)||!Number.isInteger(taxRate/TAX_STEP)||
     Math.abs(taxRate-s.adoptedRate)>TAX_MOVE||taxRate<c.baseRate+TAX_MIN||
     taxRate>c.baseRate+TAX_MAX||!SERVICE_CUTS.includes(serviceCut)||
     (s.year===c.years&&(taxRate!==s.taxRate||serviceCut!==s.serviceCut)))return reject('Check tax and service limits.');
  s.taxRate=taxRate;s.serviceCut=serviceCut;s.proposal=null;
  if(!agenda.length)addPolicy(turn,null,s.d);
  for(const [index,a] of agenda.entries()){
   if(!validAction(a,c))return reject('Unknown policy or district.',index);
   const {i,d}=a;
   if(seen.has(decisionKey(a)))return reject('Choose one option for this decision this year.',index);
   seen.add(decisionKey(a));
   result.points+=actionPoints[i];
   if(result.points>agendaLimit)return reject('Only three staff points are available this year.',index);
   s.d=d;
   const why=reason(i,true);
   if(why)return reject(why,index);
   addPolicy(turn,i,d);
   if(!Number.isFinite(s.cash+s.infrastructureReserve)||s.cash<0||s.infrastructureReserve<0)return reject('Insufficient funds.',index);
  }
  s.d=state.d;
  result.budget=cityBudget(s,s.year+1);
  result.gap=budgetGap(s,null);
  if(result.gap<0)return reject('Balance next year’s budget before voting.');
  result.ok=true;
  return result;
 });
}
function previewAgenda(state,agenda=state.agenda,inputs=state){
 const result=validateAgenda(state,agenda,inputs);
 if(result.ok)result.outcome=inWorkingCity(result.working,()=>finishYear(result.turn));
 return result;
}
// Submitted fieldwork now feeds a bounded, visible approval swing into the
// same year-end result. Strong field decisions can protect a close election;
// missed support or a delayed site can put it at risk.
function fieldApprovalEffect(field){
 if(!field)return null;
 let value=0,label='Fieldwork results';
 switch(field.kind){
  case 'repair':
   if(field.served==null)return null;
   value=4*field.served/Math.max(1,field.homes)-(field.extra?4:1);
   label='Repair support and disruption';
   break;
  case 'search': {
   const count=field.sampleSize;
   const placed=count-field.unmatched;
   value=3*(placed-field.unmatched)/Math.max(1,count);
   label='Housing matches';
   break;
  }
  case 'access': {
   const count=field.participants;
   value=3*(count-2*field.late.length)/Math.max(1,count);
   label='Accessible visit results';
   break;
  }
  case 'systems':
   value=sum(field.relief)?Math.min(2,sum(field.relief)*.5):-2;
   label='Standby service teams';
   break;
  case 'traffic':
   value=2-2*field.missed;
   label='Transit dispatch';
   break;
 }
 return {label,value:Math.round(value*10)/10};
}
function visitEffect(state,field,site){
 if(state.visitYear===state.year&&state.winterHelp&&heatTrials[state.boilerChoice]){
  const cold=heatTrials[state.boilerChoice].hours<24;
  const helped=state.winterHelp===(cold?'stay':'credit');
  return {label:'Rae’s heating visit',value:helped?1:-1};
 }
 if(site)return {label:'Construction inspection',value:site.delay?-3:2};
 return fieldApprovalEffect(field);
}
function recordFieldEffect(turn,effect){
 if(!effect)return;
 const {value}=effect;
 turn.visit=effect;
 turn.notes.push(effect.label+' · '+(value>0?'+':'')+value+' points toward the four-year field visit score.');
}

function commitAgenda(expectedYear){
 if(expectedYear!==s.year||evaluatingCity)return null;
 const result=validateAgenda(s,s.agenda,s,true);
 if(!result.ok)return null;
 const outcome=inWorkingCity(result.working,()=>{
  const field=result.turn.field;
  if(field){
   s.fieldLedger=[...(s.fieldLedger||[]),{id:field.id,kind:field.kind}];
   result.turn.notes.push(field.report);
  }
  delete s.fieldDraft;
  if(typeof settleConstruction==='function')settleConstruction(s,result.turn);
  recordFieldEffect(result.turn,visitEffect(s,field,result.turn.site));
  if(s.mode==='city')applyOutlook(s,result.turn,cityEvent(s));
  return finishYear(result.turn);
 });
 s=result.working;
 return outcome;
}
