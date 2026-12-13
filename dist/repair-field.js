/* Educational sequencing exercise; does not modify repair economics. */
let repairVisitSession=null;
const repairSteps=[
 [{id:'relocate',label:'Arrange nearby homes with kitchens'},{id:'pipes',label:'Replace shared plumbing'},{id:'return',label:'Inspect and return residents home'}],
 [{id:'kitchen',label:'Set up shared temporary kitchen'},{id:'stabilize',label:'Stabilize plumbing for inspection'},{id:'finish',label:'Complete final work next year'}]
];
function repairVisit(agenda){
 const d=agenda.district,key=[s.level,s.year,d].join(':');
 if(s.repairFieldVisits?.[key])return false;
 if(!repairVisitSession||repairVisitSession.state!==s||repairVisitSession.key!==key)repairVisitSession={state:s,key,d,mode:0,order:[],solved:[],feedback:''};
 renderRepairVisit();return true;
}
function repairMode(mode){const v=repairVisitSession;if(!v||![0,1].includes(mode))return;v.mode=mode;v.order=[];v.feedback='';renderRepairVisit()}
function repairStep(id){const v=repairVisitSession;if(!v||!repairSteps[v.mode].some(x=>x.id===id)||v.order.includes(id))return;v.order.push(id);v.feedback='';renderRepairVisit()}
function resetRepairSequence(){repairVisitSession.order=[];repairVisitSession.feedback='';renderRepairVisit()}
function checkRepairSequence(){
 const v=repairVisitSession;if(!v)return;
 if(repairSteps[v.mode].every((x,i)=>v.order[i]===x.id)){if(!v.solved.includes(v.mode))v.solved.push(v.mode);v.feedback='Sequence complete. Residents have kitchen access before plumbing work begins.'}
 else v.feedback='Arrange tenant accommodations first, then plumbing work, then the final inspection or completion.';
 renderRepairVisit();
}
function finishRepairVisit(){
 const v=repairVisitSession;if(!v||v.state!==s||v.solved.length!==2)return;
 s.repairFieldVisits={...(s.repairFieldVisits||{}),[v.key]:true};save();hearing();
}
function renderRepairVisit(){
 const v=repairVisitSession,d=v.d,homes=repairHouseholds(s,d),steps=repairSteps[v.mode],relocate=v.mode===0;
 const cost=relocate?policies[23].cost:policies[24].cost;
 const selected=v.order.map(id=>steps.find(x=>x.id===id).label);
 openModal('<section class="repair-field"><div class="eyebrow">FIELD VISIT · '+city().names[d]+'</div><h2>Keep the building habitable</h2><p>'+homes+' occupied homes need a plumbing plan. Arrange the work in a safe sequence for both approaches before comparing council proposals.</p><div class="expansion-field-scene"><img src="art/expansion/repair-interior.webp" alt="Illustrated apartment kitchen and plumbing repair area"></div><div class="field-illustration"><img src="art/expansion/preservation-motion-'+(v.solved.includes(v.mode)?3:1)+'.webp" alt="Illustrative repair approach"></div><div class="traffic-controls"><button class="secondary" aria-pressed="'+relocate+'" onclick="repairMode(0)">Temporary homes</button><button class="secondary" aria-pressed="'+(!relocate)+'" onclick="repairMode(1)">Occupied repairs</button></div><div class="heat-readout"><p>Additional cost: '+money(cost)+' · '+(relocate?'Finish this year':'Finish next year')+'</p><p>'+homes*(relocate?7:0)+' household-nights away · '+homes*(relocate?0:10)+' household-days using a shared kitchen</p>'+((relocate&&s.cash<cost)?'<p>This plan exceeds available city cash. Study it for comparison; it is not an available council proposal.</p>':'')+'</div><h3>Arrange the work</h3><div class="repair-choices">'+[steps[1],steps[2],steps[0]].map(x=>'<button class="secondary" '+(v.order.includes(x.id)?'disabled':'')+' onclick="repairStep(\''+x.id+'\')">'+x.label+'</button>').join('')+'</div><ol class="repair-order">'+selected.map(x=>'<li>'+x+'</li>').join('')+'</ol><button class="secondary" onclick="resetRepairSequence()">Reset sequence</button> <button class="secondary" '+(v.order.length!==3?'disabled':'')+' onclick="checkRepairSequence()">Check sequence</button><p role="status">'+v.feedback+'</p><p>'+v.solved.length+' of 2 approaches completed. Your experiments do not spend city funds.</p><button class="primary" '+(v.solved.length!==2?'disabled':'')+' onclick="finishRepairVisit()">Return to council proposals →</button></section>');
}
