/* Accessibility case exercise. Resident consent and simulated costs are read-only. */
let accessFieldSession=null;
function accessFieldPlans(state,d){
 const a=state.access[d];if(!a)return [];
 return accessChoices(state,d).map(i=>({i,cost:policies[i].cost,affordable:state.cash>=policies[i].cost,
 outcomes:a.people.filter(p=>!p.done).map(p=>({name:p.name,accept:i===25||p.name==='Leo',days:i===25?365:i===26?90:30})),
 maintenance:i===25?40000:0}));
}
function accessFieldVisit(agenda){
 const d=agenda.district,plans=accessFieldPlans(s,d),key=[s.level,s.year,d,s.access[d].votes.join(',')].join(':');
 if(!plans.length||s.accessFieldVisits?.[key])return false;
 if(!accessFieldSession||accessFieldSession.state!==s||accessFieldSession.key!==key)accessFieldSession={state:s,key,d,plan:plans[0].i,answers:{},solved:[],feedback:''};
 renderAccessField();return true;
}
function chooseAccessFieldPlan(i){const v=accessFieldSession;if(!v||!accessFieldPlans(s,v.d).some(p=>p.i===i))return;v.plan=i;v.answers={};v.feedback='';renderAccessField()}
function accessFieldAnswer(name,value){const v=accessFieldSession;if(!v)return;v.answers[name]=value}
function checkAccessField(){
 const v=accessFieldSession,p=accessFieldPlans(s,v.d).find(x=>x.i===v.plan);
 if(!p)return;
 if(!p.outcomes.every(o=>v.answers[o.name]===(o.accept?'accept':'decline'))){v.feedback='Read each resident’s preference. An available unit is not a successful placement unless the resident accepts it.';renderAccessField();return}
 if(!v.solved.includes(p.i))v.solved.push(p.i);v.feedback='Correct. Only accepted offers can resolve a resident’s case.';renderAccessField();
}
function finishAccessField(){const v=accessFieldSession;if(!v||v.state!==s||!accessFieldPlans(s,v.d).every(p=>v.solved.includes(p.i)))return;s.accessFieldVisits={...(s.accessFieldVisits||{}),[v.key]:true};save();hearing()}
function renderAccessField(){
 const v=accessFieldSession,a=s.access[v.d],plans=accessFieldPlans(s,v.d),p=plans.find(x=>x.i===v.plan),income=a.homes*3500,draw=Math.min(a.reserve,Math.max(0,40000-income)),gap=Math.max(0,40000-income-draw);
 openModal('<section class="access-field"><div class="eyebrow">FIELD VISIT · '+city().names[v.d]+'</div><h2>A route home</h2><p>Compare every remaining access plan. Respect each resident’s choice rather than treating any vacant apartment as a successful placement.</p><div class="repair-visual"><img src="art/pilot/apartments.webp" alt="Illustrated apartment building"><img src="art/pilot/walkers.webp" alt="Illustrated residents"></div><div class="traffic-controls">'+plans.map(x=>'<button class="secondary" aria-pressed="'+(x.i===p.i)+'" onclick="chooseAccessFieldPlan('+x.i+')">'+policies[x.i].name+'</button>').join('')+'</div><p>City cost: '+money(p.cost)+' · '+policies[p.i].timing+(p.affordable?'':' · Not currently affordable')+'</p>'+p.outcomes.map(o=>'<div class="motion"><h3>'+o.name+'</h3><p>'+(o.name==='Mira'?'Wants to return to her original apartment across from her sister; declines permanent transfers.':'Willing to accept an accessible home in the building or nearby at protected rent.')+'</p><p>'+(p.i===25?'Temporary accessible housing with guaranteed return':p.i===26?'Permanent ground-floor transfer':'Permanent nearby transfer with protected rent')+'</p><label>Resident response <select onchange="accessFieldAnswer(\''+o.name+'\',this.value)"><option value="">Choose response</option><option value="accept" '+(v.answers[o.name]==='accept'?'selected':'')+'>Accept</option><option value="decline" '+(v.answers[o.name]==='decline'?'selected':'')+'>Decline</option></select></label></div>').join('')+(p.i===25?'<div class="heat-readout"><p>Annual owner maintenance: $40,000. At current scenario income, $'+income.toLocaleString()+' is available from rent after expenses, with $'+draw.toLocaleString()+' drawn from reserves in the first operating year.</p><p>Illustrative first-year unfunded gap: $'+gap.toLocaleString()+'.</p></div>':'')+'<button class="secondary" onclick="checkAccessField()">Check resident responses</button><p role="status">'+v.feedback+'</p><p>'+v.solved.length+' of '+plans.length+' plans reviewed. No policy has been adopted.</p><button class="primary" '+(plans.every(x=>v.solved.includes(x.i))?'':'disabled')+' onclick="finishAccessField()">Return to council proposals →</button></section>');
}
