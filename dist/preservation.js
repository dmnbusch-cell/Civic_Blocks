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
function boilerCase(option,adopt=false){
 const d=caseDistrict(),name=city().names[d];
 const cards=[
 ['Seal drafts','8 warm hours this winter; 24 next winter. The sample electric bill stays at $55.'],
 ['Install electric heat','24 warm hours this winter. Peak electrical load rises by 36 kW against 25 kW of headroom. The sample bill rises to $95, above Rae’s $80 budget.'],
 ['Connect to district heat','8 warm hours this winter; 24 next winter. The owner pays the heat supplier. Local pumps add 2 kW and the sample electric bill stays at $55.']
 ];
 if(adopt&&Number.isInteger(option)&&cards[option]&&s.boilerChoice==null&&s.year<=city().years){
  s.boilerChoice=option;save();
 }
 const chosen=cards[s.boilerChoice],trial=cards[option];
 openModal('<img class="council-still" src="art/family.webp" alt=""><div class="eyebrow">BUILDING CASE · '+name+'</div><h2>The cold bedroom</h2><p>At this demonstration property, the boiler supplies 72 kW on a day that needs 100. The building has a separate rehabilitation grant for one heating intervention.</p><blockquote>“At bedtime my daughter carries her quilt to the couch. Heat is included in our rent. I have $80 a month set aside for electricity.” — Rae</blockquote><p>'+sum(s.risk)+' homes citywide are on the inspection list. This survey describes one property.</p>'+
 (chosen?'<h3>'+chosen[0]+'</h3><p>'+chosen[1]+'</p>':cards.map(([label],i)=>'<button class="secondary" onclick="boilerCase('+i+')">Try '+label.toLowerCase()+'</button>').join(' ')+(trial?'<section class="bond-panel"><h3>'+trial[0]+'</h3><p>'+trial[1]+'</p><meter min="0" max="24" value="'+(option===1?24:8)+'" aria-label="Warm hours this winter"></meter><p><button class="primary" onclick="boilerCase('+option+',true)">Choose this for Rae’s building</button></p></section>':''))+
 '<p><button class="primary" onclick="preservationHearing()">Return to City Hall</button></p>');
}
function preservationHearing(){
 openModal('<div class="eyebrow">CITYWIDE PRESERVATION</div><h2>Can we keep homes faster than we lose them?</h2>'+preservationTable()+
 '<p>Each grant reserves two years of funding now. Construction limits how many homes crews can repair each year. In this scenario, some residents move during repairs. A funded return plan helps them come back.</p>'+
 '<button class="secondary" onclick="boilerCase()">Investigate one building</button>'+
 (s.boilerChoice!=null?'<p>Your building case is recorded. Compare whether a citywide grant should emphasize deep repairs, geographic reach, or tenant protections.</p>':'')+
 (preservationOpen(s)?preservationPlans.map((p,k)=>'<div class="motion"><b>'+p.name+' · '+money(p.cost)+'</b><p>'+p.summary+'</p><p>First-round awards: '+previewAwards(28+k)+'</p><button class="primary" '+(s.cash<p.cost?'disabled':'')+' onclick="proposeGrant('+(28+k)+')">'+(s.cash<p.cost?'Insufficient housing funds':'Propose this program')+'</button></div>').join('')+'<button class="secondary" onclick="proposeGrant(null)">Defer and carry funds forward</button>':lastPreservationStatus()));
}
function lastPreservationStatus(){
 if(s.preservation)return '<p>Program adopted: '+policies[s.preservation.i].name+'. Funding remaining for future rounds: '+money(s.preservation.rounds===1?policies[s.preservation.i].cost/2:0)+'.</p>';
 return '<p>A citywide grant vote opens from year two when projected closures across multiple districts exceed openings due this year and next, with two budget years available.</p>';
}
function proposeGrant(i){
 if(!preservationOpen(s)||(i!==null&&(!citywideGrant(i)||reason(i))))return;
 s.proposal=i;s.alternative=null;by('dialog').close();render();
}

for(const plan of preservationPlans){
 policies.push({...plan,tag:'CITYWIDE PRESERVATION',timing:'Two annual rounds',desc:plan.summary,trade:'Funding is reserved at adoption.',url:policies[3].url});
}
