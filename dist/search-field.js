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
  searchFieldSession={state:s,key,d,counts,active,answers:{},policy:null,feedback:''};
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
 const matched=eligible?searchCapacity(policy,d):0;
 return {matched,remaining:sum(counts)-matched,eligible};
}
function finishSearchField(){
 const v=searchFieldSession;if(!v||v.state!==s)return;
 if(!v.active.every(i=>v.answers[i]===i)){v.feedback='Match each household to the support that removes its actual barrier. A voucher alone does not resolve it.';renderSearchVisit();return}
 if(v.policy===null){v.feedback='Select one support program to inspect its placement limits.';renderSearchVisit();return}
 s.searchFieldVisits={...(s.searchFieldVisits||{}),[v.key]:true};save();hearing();
}
function renderSearchVisit(){
 const v=searchFieldSession,d=v.d,options=['Landlord outreach','Deposit grant','School/work navigator'];
 const projection=searchFieldProjection(s,d,v.policy);
 openModal('<section class="search-field"><div class="eyebrow">FIELD VISIT · '+city().names[d]+'</div><h2>Find a home that works</h2><p>'+sum(v.counts)+' voucher households are still searching. These fictional sample cases represent the active barriers, not additional listings. Diagnose the barrier before attempting a placement.</p><div class="repair-visual"><img src="art/pilot/house.webp" alt="Illustrated rental home"><img src="art/pilot/apartments.webp" alt="Illustrated apartment building"></div>'+v.active.map(i=>{const t=searchFieldTypes[i];return '<div class="motion"><h3>'+t.name+' · '+v.counts[i]+' households</h3><p>'+t.family+'</p><p>'+t.home+'</p><p>'+t.barrier+'</p><label>Choose the missing support <select onchange="searchFieldAnswer('+i+',Number(this.value))"><option value="-1">Choose support</option>'+options.map((o,k)=>'<option value="'+k+'" '+(v.answers[i]===k?'selected':'')+'>'+o+'</option>').join('')+'</select></label></div>'}).join('')+'<h3>Test one program this year</h3><p>Only one program can be selected at the council vote. Compare placement limits; this exercise does not spend funds or sign leases.</p><div class="traffic-controls">'+options.map((o,k)=>'<button class="secondary" aria-pressed="'+(v.policy===k+12)+'" onclick="searchFieldPolicy('+(k+12)+')">'+o+'</button>').join('')+'</div>'+(v.policy===null?'': '<div class="heat-readout"><p>Program cost: '+money(policies[v.policy].cost)+'</p><p><b>'+projection.matched+' potential placements</b> · '+projection.remaining+' still searching</p>'+(!projection.eligible?'<p>This program exceeds available cash.</p>':'')+'</div>')+'<p role="status">'+v.feedback+'</p><button class="primary" onclick="finishSearchField()">Return to council proposals →</button></section>');
}
