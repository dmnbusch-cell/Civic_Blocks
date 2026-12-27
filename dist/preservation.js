// A council grant covers two annual rounds. Money for both is set aside at adoption.
const preservationPlans = [
 {name:'Target major repair grants',cost:3,slots:8,method:'target',summary:'Repair up to eight homes each year in the district facing the most closures.'},
 {name:'Spread small rehabilitation grants',cost:2,slots:6,method:'spread',summary:'Repair up to six homes each year, rotating awards across threatened districts.'},
 {name:'Require funded tenant return plans',cost:3,slots:6,method:'return',summary:'Repair up to six homes each year across districts. Moving support and a return guarantee are included.'}
];
function citywideGrant(i){return Number.isInteger(i)&&i>=28&&i<=30;}
function lossSurvey(state){
 const c=cities[state.level],thin=Number((state.fundedBudget?.cut||0)>=0.1);
 return state.risk.map((homes,d)=>Math.min(homes,c.loss[d]+thin));
}
function preservationOpen(state){
 const losses=lossSurvey(state);
 const openings=sum(state.queue.filter(q=>q.due>=state.year&&q.due<=state.year+1).map(q=>q.n));
 return state.year>=2 && state.year<cities[state.level].years && !state.preservation &&
  losses.filter(Boolean).length>=2 && sum(losses)>openings;
}
function allocateGrant(state){
 const grant=state.preservation, plan=preservationPlans[grant.i-28],losses=lossSurvey(state);
 const awards=state.risk.map(()=>0);
 const order=losses.map((_,d)=>d).sort((a,b)=>losses[b]-losses[a]||state.risk[b]-state.risk[a]||a-b);
 if(plan.method==='target'){
  const d=order[0];awards[d]=Math.min(plan.slots,state.risk[d]);
 }else{
  let slots=plan.slots;
  while(slots && order.some(d=>awards[d]<state.risk[d])){
   for(const d of order)if(slots&&awards[d]<state.risk[d]){awards[d]++;slots--;}
  }
 }
 const protectedHomes=sum(awards);
 // One in four funded households needs a move. Without a funded return plan,
 // half of that group finds another place rather than returning.
 const moving=Math.floor(protectedHomes/4);
 const relocated=plan.method==='return'?0:Math.ceil(moving/2);
 awards.forEach((n,d)=>{state.risk[d]-=n;});
 grant.rounds++;
 return {awards,protectedHomes,retained:protectedHomes-relocated,relocated,
  reserved:grant.rounds===1?plan.cost/2:0};
}
function preservationTable(){
 const losses=lossSurvey(s);
 return '<table class="compare"><caption>Next scheduled inspection under current conditions</caption><tr><th>District</th><th>Homes at risk</th><th>Projected closures</th></tr>'+city().names.map((n,d)=>'<tr><th>'+n+'</th><td>'+s.risk[d]+'</td><td>'+losses[d]+'</td></tr>').join('')+'</table>';
}
function caseDistrict(){return 2;}
function previewAwards(i){
 const draft={...s,risk:s.risk.slice(),preservation:{i,rounds:0}};
 const round=allocateGrant(draft);
 return city().names.map((name,d)=>round.awards[d]?name+' '+round.awards[d]:'').filter(Boolean).join(' · ')+'. '+round.retained+' original households expected to stay or return.';
}
const heatTrials=[
 {name:'Seal the drafts',hours:8,bill:55,peak:0,detail:'Insulation cuts heat loss next winter. Rae still needs a warm place to sleep tonight.'},
 {name:'Install electric heat',hours:24,bill:95,peak:36,detail:'The bedroom warms up now. The new load exceeds the feeder’s 25 kW of spare capacity.'},
 {name:'Connect district heat',hours:8,bill:55,peak:2,detail:'The owner pays for heat from the main. The connection will be ready next winter.'}
];
function caseComplete(){return Number.isInteger(s.boilerChoice)&&!!heatTrials[s.boilerChoice];}
function caseRequired(){return !caseComplete()&&preservationOpen(s);}
function inspectBoiler(bit){
 if(caseComplete()||![1,2].includes(bit))return;
 s.boilerClues=(s.boilerClues||0)|bit;save();boilerCase();
}
function chooseHeatTrial(i){
 if(caseComplete()||s.boilerClues!==3||!heatTrials[i])return;
 s.boilerTrial=i;save();boilerCase();
}
function arrangeWinterHelp(option){
 const trial=heatTrials[s.boilerTrial];
 if(caseComplete()||s.boilerClues!==3||!trial)return;
 if(!['stay','credit'].includes(option))return;
 s.winterHelp=option;
 s.winterReport=option==='stay'?'Rae has a heated room tonight. '+(trial.bill>80?'The bill still exceeds her budget.':'The bill fits her budget.'):
  'A $15 building grant credit lowers this month’s bill to $'+(trial.bill-15)+'. '+(trial.hours<24?'The bedroom still loses heat at night.':'The feeder still needs attention.');
 s.visitYear=s.year;s.boilerChoice=s.boilerTrial;save();render();boilerCase();
}
function boilerCase(hint=''){
 const done=caseComplete(),bits=s.boilerClues||0;
 const trial=heatTrials[done?s.boilerChoice:s.boilerTrial];
 const roomWarm=trial?.hours===24;
 const bill=trial?.bill??55;
 const marked=bit=>(bits&bit)?' ✓':'';
 openModal('<section class="heat-game"><div class="eyebrow">FIELD VISIT · '+city().names[caseDistrict()]+'</div><h2>One winter night at Rae’s</h2>'+
 (!done&&bits!==3?'<p>'+(bits?'Now check the '+(bits===1?'meter box':'bedroom')+'.':'Check the bedroom and meter box.')+'</p>':'')+
 '<div class="heat-room '+(roomWarm?'heated':'')+'"><div class="heat-window" aria-hidden="true"><i></i><i></i><i></i></div><div class="heat-bed" aria-hidden="true"></div><div class="heat-radiator" aria-hidden="true"><i>≈</i></div>'+
 '<button class="heat-pin room-pin" onclick="inspectBoiler(1)" '+(done?'disabled':'')+'>Bedroom'+marked(1)+'</button><button class="heat-pin meter-pin" onclick="inspectBoiler(2)" '+(done?'disabled':'')+'>Meter box'+marked(2)+'</button></div>'+
 (trial?pilotBoilerArt(trial,done):'')+
 (bits&1?'<p><b>Bedroom thermometer</b> · The apartment stays warm for only 8 of the 24 hours on the coldest day. “By bedtime my daughter brings her quilt to the couch,” says Rae.</p>':'')+
 (bits&2?'<p><b>Meter box</b> · The electric bill is $55. Rae has $80 a month for electricity. The street feeder has 25 kW to spare.</p>':'')+
 (!done&&bits===3?'<p>Try a heating plan using the building’s separate grant.</p>'+heatTrials.map((t,i)=>'<button class="secondary" aria-pressed="'+(t===trial)+'" onclick="chooseHeatTrial('+i+')">'+t.name+'</button>').join(' '):'')+
 (trial?'<div class="heat-readout"><b>'+trial.name+'</b><p>Warm hours this winter: '+trial.hours+'/24 <meter min="0" max="24" value="'+trial.hours+'"></meter></p><p>Winter electric bill: <strong>$'+bill+'</strong> · Extra peak load: '+trial.peak+' kW</p><p>'+trial.detail+'</p></div>':'')+
 (!done&&trial?'<p>Rae needs a warm room tonight and a bill she can afford. Which problem is still urgent after your heating plan? Voters will remember how you helped.</p><button class="secondary" onclick="arrangeWinterHelp(\'stay\')">Heated overnight stay</button> <button class="secondary" onclick="arrangeWinterHelp(\'credit\')">$15 utility credit</button>':'')+
 (done&&s.winterReport?'<p>'+htmlText(s.winterReport)+'</p>':'')+
 (done?'<p>Field visit complete. The city survey lists '+sum(s.risk)+' homes at risk. Where should the council direct its grant money?</p><button class="primary" onclick="preservationHearing()">Return to City Hall</button>':'')+'</section>');
}
function preservationHearing(){
 if(caseRequired()){boilerCase();return;}
 openModal('<div class="eyebrow">CITYWIDE PRESERVATION</div><h2>Can we keep homes faster than we lose them?</h2>'+preservationTable()+
 '<p>Each grant reserves two years of funding now. Construction limits how many homes crews can repair each year. In this scenario, some residents move during repairs. A funded return plan helps them come back.</p>'+
 '<button class="secondary" onclick="boilerCase()">'+(caseComplete()?'Revisit Rae’s building':'Visit Rae’s building')+'</button>'+
 (s.boilerChoice!=null?'<p>Your building case is recorded. Compare whether a citywide grant should emphasize deep repairs, geographic reach, or tenant protections.</p>':'')+
 (preservationOpen(s)?preservationPlans.map((p,k)=>'<div class="motion"><b>'+p.name+' · '+money(p.cost)+'</b><p>'+p.summary+'</p><p>First-round awards: '+previewAwards(28+k)+'</p><button class="primary" '+(s.cash<p.cost?'disabled':'')+' onclick="proposeGrant('+(28+k)+')">'+(s.cash<p.cost?'Insufficient housing funds':'Propose this program')+'</button></div>').join('')+'<button class="secondary" onclick="proposeGrant(null)">Defer and carry funds forward</button>':lastPreservationStatus()));
 dictionary.teach("Preservation", "Grant");
}
function lastPreservationStatus(){
 if(s.preservation)return '<p>Program adopted: '+policies[s.preservation.i].name+'. Funding remaining for future rounds: '+money(s.preservation.rounds===1?policies[s.preservation.i].cost/2:0)+'.</p>';
 return '<p>A citywide grant vote opens from year two when projected closures across multiple districts exceed openings due this year and next, with two budget years available.</p>';
}
function proposeGrant(i){
 if(caseRequired()){boilerCase();return;}
 if(!preservationOpen(s)||(i!==null&&(!citywideGrant(i)||reason(i))))return;
 proposeAction(i,s.d);
}

for(const plan of preservationPlans){
 policies.push({...plan,tag:'CITYWIDE PRESERVATION',timing:'Two annual rounds',desc:plan.summary,trade:'Funding is reserved at adoption.',url:policies[3].url});
}
