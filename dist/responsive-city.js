/* Read-only art layer: one pictogram per metric, not a literal building count. */
function renderResponsiveCity(state){
 const root=document.getElementById('responsiveCity');
 if(!root)return;
 const c=cities[state.level];
 const img=(name,cls='')=>'<img class="'+cls+'" src="art/pilot/'+name+'.webp" alt="">';
 root.replaceChildren();
 c.names.forEach((name,d)=>{
  const opened=state.newHomes[d]||0, risk=state.risk[d]||0;
  const pipeline=state.queue.filter(q=>q.d===d).reduce((n,q)=>n+q.n,0);
  const travel=corridor(state,d,Math.min(state.year,c.years));
  const card=document.createElement('button');card.type='button';card.className='responsive-district';card.setAttribute('aria-pressed',String(d===state.d));
  const housing=opened>=30?'tower':opened>=12?'apartments':opened>0?'rowhouses':'house';
  const condition=risk>0?'at-risk':'maintained';
  const repair=state.repairProjects?.[d]?.stage==='phased';
  card.innerHTML='<strong></strong><div class="responsive-block">'+img(housing)+img(condition)+(pipeline?img('crane','working'):'')+(repair?img('renovation'):'')+'</div><div class="responsive-road '+(travel.overflow>0?'congested':'')+'">'+(travel.trips?img('car','moving'):'')+(travel.shift?img('bus','moving bus'):'')+'</div><small>'+opened+' new homes · '+pipeline+' funded<br>'+risk+' at risk · '+travel.overflow+' trips over capacity</small>';
  card.querySelector('strong').textContent=name;card.onclick=()=>selectDistrict(d);root.append(card);
 });
}
function pilotBoilerArt(trial,done){
 const state=trial?(trial.hours===24?'heating':'idle'):'fault';
 return '<div class="pilot-boiler"><img src="art/pilot/boiler-scene.webp" alt="Illustrated basement mechanical room"><div class="pilot-boiler-status"><img class="'+(state==='heating'?'working':'')+'" src="art/pilot/'+state+'.webp" alt=""><span>'+(done?'Assessment complete':trial?(trial.hours===24?'Electric heat operating':'Existing heat remains limited'):'Heating fault under investigation')+'</span></div></div>';
}

/* The field visit is observational: experiments never commit a policy or spend city funds. */
let trafficVisitKey='',trafficVisitState=null,trafficPreview=0,trafficTried=new Set(),trafficSolved=new Set(),trafficAllocation=0,trafficFeedback='',busStopStage=0;
function trafficVisit(agenda,returnToCouncil=false){
 const d=agenda.district;
 if(!Number.isInteger(d))return false;
 const key=[s.level,s.year,d,agenda.curb?'curb':agenda.pilot?'pilot':'traffic'].join(':');
 if(key!==trafficVisitKey||trafficVisitState!==s){trafficVisitKey=key;trafficVisitState=s;trafficPreview=0;trafficTried=new Set();trafficSolved=new Set();trafficAllocation=0;trafficFeedback='';busStopStage=0}
 if(returnToCouncil&&trafficSolved.size>=2){s.trafficFieldVisits={...(s.trafficFieldVisits||{}),[key]:true};save();return false}
 if(s.trafficFieldVisits?.[key])return false;
 openTrafficField(d,Boolean(agenda.curb));return true;
}
function trafficExperiment(state,d,mode,isCurb){
 const draft={...state,priorityLane:state.priorityLane.slice(),busThrough:state.busThrough.slice(),curbVote:state.curbVote.slice()};
 if(isCurb){if(mode===1)draft.curbVote[d]=17;if(mode===2)draft.curbVote[d]=18}
 else {if(mode===1)draft.busThrough[d]=state.year+2;if(mode===2)draft.priorityLane[d]=true}
 return {travel:corridor(draft,d,state.year),curb:curbSurvey(draft,d)};
}
function selectTrafficExperiment(d,isCurb,i){trafficPreview=i;trafficAllocation=0;trafficFeedback='';busStopStage=0;openTrafficField(d,isCurb)}
function allocateStreetSlot(d,isCurb,delta){const x=trafficExperiment(s,d,trafficPreview,isCurb);const cap=isCurb?x.curb.capacity:x.travel.spare;trafficAllocation=Math.max(0,Math.min(cap,trafficAllocation+delta));openTrafficField(d,isCurb)}
function checkStreetAllocation(d,isCurb){const x=trafficExperiment(s,d,trafficPreview,isCurb);const demand=isCurb?x.curb.demand-x.curb.offPeak:Math.max(0,x.travel.trips-x.travel.shift);const cap=isCurb?x.curb.capacity:x.travel.spare;const correct=Math.min(demand,cap);if(trafficAllocation===correct){if(trafficPreview>0)trafficSolved.add(trafficPreview);trafficFeedback='Correct. '+(demand-correct)+' requests remain unserved; no capacity was invented.'}else trafficFeedback=trafficAllocation<correct?'There are still requests and unused slots. Allocate more.':'You allocated more slots than the demand requires. Reduce the allocation.';openTrafficField(d,isCurb)}
function streetAllocationPanel(d,isCurb,now){const demand=isCurb?now.curb.demand-now.curb.offPeak:Math.max(0,now.travel.trips-now.travel.shift),cap=isCurb?now.curb.capacity:now.travel.spare;return '<section class="street-allocation"><h3>Allocate '+(isCurb?'delivery':'road')+' slots</h3><p>'+demand+' requests compete for '+cap+' slots. Assign as many as possible without exceeding demand or capacity. '+(isCurb?'The accessible pickup bay is reserved separately.':'Bus riders have already been removed from road demand.')+'</p><div class="slot-board" aria-hidden="true">'+Array.from({length:cap},(_,i)=>'<span class="'+(i<trafficAllocation?'slot-used':'')+'">'+(i<trafficAllocation?'●':'○')+'</span>').join('')+'</div><p><b>'+trafficAllocation+' allocated</b> · '+Math.max(0,demand-trafficAllocation)+' waiting · '+(cap-trafficAllocation)+' unused</p><button class="secondary" '+(trafficAllocation===0?'disabled':'')+' onclick="allocateStreetSlot('+d+','+isCurb+',-1)">Remove slot</button> <button class="secondary" '+(trafficAllocation===cap?'disabled':'')+' onclick="allocateStreetSlot('+d+','+isCurb+',1)">Assign slot</button> <button class="secondary" onclick="checkStreetAllocation('+d+','+isCurb+')">Check allocation</button><p role="status">'+trafficFeedback+'</p><p>'+trafficSolved.size+' of 2 alternative layouts completed.</p></section>'}
/* The stop sequence illustrates the selected alternative; shifted trips are not bus occupancy. */
function busStopPanel(d,isCurb,t){
 if(isCurb||!t.shift)return '';
 const stages=['Approaching the stop','Stopped at the curb','Doors open for boarding','Departing the stop'];
 return '<section class="bus-stop-panel"><h3>Operate the bus stop</h3><div class="bus-stop-scene"><img src="art/expansion/bus-motion-'+busStopStage+'.webp" alt="'+stages[busStopStage]+'"></div><p role="status">'+stages[busStopStage]+' · '+t.shift+' modeled peak trips shifted to buses across this corridor.</p><p>Illustrative stop sequence, not the passenger count of one vehicle.</p><button class="secondary" onclick="advanceBusStop('+d+')">'+['Stop at curb','Open doors','Depart safely','Replay arrival'][busStopStage]+'</button></section>';
}
function advanceBusStop(d){
 if(trafficVisitState!==s||!Number.isInteger(d)||!trafficExperiment(s,d,trafficPreview,false).travel.shift)return;
 busStopStage=(busStopStage+1)%4;openTrafficField(d,false);
}
function openTrafficField(d,isCurb){
 if(trafficPreview>0)trafficTried.add(trafficPreview);
 const now=trafficExperiment(s,d,trafficPreview,isCurb),t=now.travel,c=now.curb;
 const options=isCurb?['Current curb','Timed loading bay','Off-peak deliveries']:['Current service','Peak bus pilot','Priority bus lane'];
 const carCount=Math.min(6,Math.ceil(Math.max(0,t.trips-t.shift)/5));
 const cars=Array.from({length:carCount},(_,i)=>'<img class="traffic-car" alt="" src="art/pilot/car.webp" style="--delay:'+(-i*2.4)+'s;--speed:'+(t.overflow?17:9)+'s">').join('');
 openModal('<section class="traffic-field"><div class="eyebrow">FIELD VISIT · '+city().names[d]+'</div><h2>Observe the morning rush</h2><p>Allocate capacity in both alternative street layouts before returning to council. These experiments do not adopt a policy or spend city funds.</p><div class="traffic-stage"><img class="traffic-backdrop" src="art/expansion/transit-intersection.webp" alt="Illustrated urban intersection"><div class="traffic-overlay" aria-hidden="true">'+cars+(t.shift?'<img class="traffic-bus" src="art/pilot/bus.webp" alt="">':'')+'</div></div><div class="traffic-controls">'+options.map((name,i)=>'<button class="secondary" aria-pressed="'+(i===trafficPreview)+'" onclick="selectTrafficExperiment('+d+','+isCurb+','+i+')">'+name+'</button>').join(' ')+'</div><div class="heat-readout"><p>Additional peak trips: '+t.trips+' · shifted to buses: '+t.shift+' · <b>'+t.overflow+' over road capacity</b></p><p>Peak delivery slots: '+c.capacity+' · <b>'+c.shortfall+' stops without a slot</b> · '+c.offPeak+' off peak. Accessible pickup bays: '+c.pickupBays+'.</p></div>'+busStopPanel(d,isCurb,t)+streetAllocationPanel(d,isCurb,now)+'<p>Which approach helps commuters, and what does it cost local shops?</p><button class="primary" '+(trafficSolved.size<2?'disabled':'')+' onclick="hearing(true)">Return to council proposals →</button></section>');
}
