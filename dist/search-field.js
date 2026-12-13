/* Sample cases represent real barrier groups in the simulation, not additional housing inventory. */
let searchFieldSession=null;
const searchFieldTypes=[
 {name:'Owner paperwork',family:'A voucher household with move-in funds',home:'Rental A · affordable, suitable location',barrier:'Owner has not completed program paperwork',policy:12},
 {name:'Deposit',family:'A voucher household without deposit savings',home:'Rental B · participating owner, suitable location',barrier:'Upfront deposit is unaffordable',policy:13},
 {name:'Location',family:'A voucher household needing access to school and work',home:'Rental C · participating owner, deposit covered',barrier:'Commute is unsuitable; a navigator must find an alternative',policy:14}
];
function searchVisit(agenda){
 const d=agenda.district,key=[s.level,s.year,d].join(':');
 if(s.searchFieldVisits?.[key])return false;
 if(!searchFieldSession||searchFieldSession.state!==s||searchFieldSession.key!==key){
  const counts=s.searchCases[d].slice(),active=counts.map((n,i)=>n>0?i:-1).filter(i=>i>=0);
  searchFieldSession={state:s,key,d,counts,active,answers:{},policy:null,feedback:'',matches:{},choice:null};
 }
 renderSearchVisit();return true;
}
function searchFieldAnswer(caseId,answer){
 const v=searchFieldSession;if(!v||!v.active.includes(caseId)||![-1,0,1,2].includes(answer))return;
 v.answers[caseId]=answer;v.feedback='';renderSearchVisit();
}
function searchFieldPolicy(policy){
 const v=searchFieldSession;if(!v||![12,13,14].includes(policy))return;
 v.policy=policy;v.feedback='';renderSearchVisit();
}
function searchFieldProjection(state,d,policy){
 const counts=state.searchCases[d].slice();
 const eligible=[12,13,14].includes(policy)&&state.cash>=policies[policy].cost;
 const matched=eligible?Math.min(counts[policy-12],searchLimits[policy-12]):0;
 return {matched,remaining:sum(counts)-matched,eligible};
}
/* Illustrative scarce-listing matching puzzle, independent of actual policy capacity. */
function rentalMatchingPuzzle(counts){
 const families=counts.map((n,i)=>n>0?i:-1).filter(i=>i>=0);
 return {families,units:[{name:'Oak Court',eligible:[0,1]},{name:'Station Apartments',eligible:[0,2]},{name:'Maple House',eligible:[0]}].slice(0,Math.max(1,families.length-1))};
}
function rentalMatchingScore(puzzle,matches){
 const used=new Set();let score=0;
 for(const f of puzzle.families){const u=matches[f];if(u===-1)continue;if(!Number.isInteger(u)||!puzzle.units[u]?.eligible.includes(f)||used.has(u))return -1;used.add(u);score++;}
 return score;
}
function rentalMatchingMax(puzzle){
 let best=0;function visit(i,m){if(i===puzzle.families.length){best=Math.max(best,rentalMatchingScore(puzzle,m));return}const f=puzzle.families[i];for(let u=-1;u<puzzle.units.length;u++)visit(i+1,{...m,[f]:u});}visit(0,{});return best;
}
function searchMatch(f,u){const v=searchFieldSession;if(!v||v.state!==s)return;v.matches[f]=u;v.feedback='';}
function searchChoice(i){const v=searchFieldSession;if(!v||v.state!==s)return;v.choice=i;v.feedback='';}
function rentalMatchingHtml(v){
 const p=rentalMatchingPuzzle(v.counts),names=['Owner paperwork household','Deposit household','School/work household'];
 return '<section class="rental-match"><h3>Match limited apartments</h3><p>Practice scenario: assume the relevant support has been arranged. These sample rentals are not additional simulation inventory. Maximize placements, using each suitable rental once; leave unmatched households waiting.</p>'+p.units.map((u,i)=>'<div class="motion"><b>'+u.name+'</b><p>Suitable for: '+u.eligible.map(f=>names[f]).join(', ')+'</p></div>').join('')+p.families.map(f=>'<label class="motion">'+names[f]+' <select onchange="searchMatch('+f+',Number(this.value))"><option value="-2">Choose apartment</option><option value="-1" '+(v.matches[f]===-1?'selected':'')+'>Remain waiting</option>'+p.units.map((u,i)=>'<option value="'+i+'" '+(v.matches[f]===i?'selected':'')+'>'+u.name+'</option>').join('')+'</select></label>').join('')+'</section>';
}
function searchTradeoffHtml(v){
 const options=[12,13,14].map(i=>({i,...searchFieldProjection(s,v.d,i)}));
 return '<section class="search-tradeoff"><h3>Compare program costs and reach</h3><p>Which affordable program places the most households this year? If tied, choose the least expensive. This is a comparison exercise, not a council vote.</p>'+options.map(o=>'<label class="motion"><input type="radio" name="search-choice" '+(v.choice===o.i?'checked':'')+' onchange="searchChoice('+o.i+')"> '+policies[o.i].name+' · '+money(policies[o.i].cost)+' · '+o.matched+' potential placements'+(o.eligible?'':' · unaffordable')+'</label>').join('')+'<label><input type="radio" name="search-choice" '+(v.choice===-1?'checked':'')+' onchange="searchChoice(-1)"> No affordable program places anyone</label></section>';
}
function searchBestChoices(state,d){
 const options=[12,13,14].map(i=>({i,...searchFieldProjection(state,d,i)})).filter(o=>o.eligible&&o.matched>0);
 if(!options.length)return [-1];const max=Math.max(...options.map(o=>o.matched));const best=options.filter(o=>o.matched===max);const cost=Math.min(...best.map(o=>policies[o.i].cost));return best.filter(o=>policies[o.i].cost===cost).map(o=>o.i);
}
function finishSearchField(){
 const v=searchFieldSession;if(!v||v.state!==s)return;
 if(!v.active.every(i=>v.answers[i]===i)){v.feedback='Match each household to the support that removes its actual barrier. A voucher alone does not resolve it.';renderSearchVisit();return}
 if(v.policy===null){v.feedback='Select one support program to inspect its placement limits.';renderSearchVisit();return}
 const puzzle=rentalMatchingPuzzle(v.counts);
 if(rentalMatchingScore(puzzle,v.matches)!==rentalMatchingMax(puzzle)){v.feedback='Match as many households as possible using suitable apartments only once. Mark remaining households as waiting.';renderSearchVisit();return}
 if(!searchBestChoices(s,v.d).includes(v.choice)){v.feedback='Compare affordable programs by placements first, then cost.';renderSearchVisit();return}
 s.searchFieldVisits={...(s.searchFieldVisits||{}),[v.key]:true};save();hearing();
}
function renderSearchVisit(){
 const v=searchFieldSession,d=v.d,options=['Landlord outreach','Deposit grant','School/work navigator'];
 const projection=searchFieldProjection(s,d,v.policy);
 openModal('<section class="search-field"><div class="eyebrow">FIELD VISIT · '+city().names[d]+'</div><h2>Find a home that works</h2><p>'+sum(v.counts)+' voucher households are still searching. These fictional sample cases represent the active barriers, not additional listings. Diagnose the barrier before attempting a placement.</p><div class="expansion-field-scene"><img src="art/expansion/housing-search.webp" alt="Illustrated housing assistance office"></div>'+v.active.map(i=>{const t=searchFieldTypes[i];return '<div class="motion"><h3>'+t.name+' · '+v.counts[i]+' households</h3><p>'+t.family+'</p><p>'+t.home+'</p><p>'+t.barrier+'</p><label>Choose the missing support <select onchange="searchFieldAnswer('+i+',Number(this.value))"><option value="-1">Choose support</option>'+options.map((o,k)=>'<option value="'+k+'" '+(v.answers[i]===k?'selected':'')+'>'+o+'</option>').join('')+'</select></label></div>'}).join('')+'<h3>Test one program this year</h3><p>Only one program can be selected at the council vote. Compare placement limits; this exercise does not spend funds or sign leases.</p><div class="traffic-controls">'+options.map((o,k)=>'<button class="secondary" aria-pressed="'+(v.policy===k+12)+'" onclick="searchFieldPolicy('+(k+12)+')">'+o+'</button>').join('')+'</div>'+(v.policy===null?'': '<div class="heat-readout"><p>Program cost: '+money(policies[v.policy].cost)+'</p><p><b>'+projection.matched+' potential placements</b> · '+projection.remaining+' still searching</p>'+(!projection.eligible?'<p>This program exceeds available cash.</p>':'')+'</div>')+rentalMatchingHtml(v)+searchTradeoffHtml(v)+'<p role="status">'+v.feedback+'</p><button class="primary" onclick="finishSearchField()">Return to council proposals →</button></section>');
}
