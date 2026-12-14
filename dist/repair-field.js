// Version 1 stays available for players with a repair visit already saved.
function legacyRepairModel(state,{d,i},picks){
 const n=repairHouseholds(state,d)||Math.min(12,state.risk[d]);
 const options=['Move support','Pipe crew','Inspection'];
 const groups=['Monday','Tuesday','Wednesday','Thursday'].map(label=>({label,options}));
 let ready=false,pipes=0,passed=false;
 const events=[];
 for(const choice of picks.slice(0,4)){
  if(choice===0&&!ready){ready=true;events.push('Residents settled')}
  else if(choice===1&&ready&&pipes<2){pipes++;events.push('Pipe section '+pipes+' done')}
  else if(choice===2&&pipes===2&&!passed){passed=true;events.push('Inspected')}
  else events.push('Crew waiting');
 }
 const extra=passed?0:2;
 const nights=i===23?7+extra:0;
 return {title:'Save the Building',scene:fieldScene('repair-interior','Occupied apartment under repair'),groups,
  intro:'One crew per day for '+n+' homes. Set up '+(i===23?'nearby apartments':'a shared kitchen')+' before opening two sections of pipe. The inspector needs both sections finished. Missing Thursday’s sign-off adds a weekend to the repair.',
  ready:choicesMade(groups,picks),outcome:{extra},report:events.join(' → ')+
   (choicesMade(groups,picks)?'. '+(nights?nights+' nights away for each household.':(10+extra)+' days with a shared kitchen.'):'')};
}

// Version 2. The maintenance team has one van. The inspector visits after
// the morning shift. Resident requests partition the affected households.
const repairDays=['Monday','Tuesday','Wednesday','Thursday'];
function repairModel(state,task,picks){
 if(task.id?.startsWith('repair-1-'))return legacyRepairModel(state,task,picks);
 const {i,d}=task,away=i===23;
 const homes=task.homes??repairHouseholds(state,d);
 const early=(state.level+state.year+d)%2===0;
 const visit=early?2:3,latePart=early?1:0;
 const weights=away?[3,1,2,2]:[1,3,3,1];
 const needs=away?['School rides','Laundry pickup','Clinic rides','Return visits']:
  ['Grocery runs','Meal delivery','Kitchen access','Laundry pickup'];
 // Largest requests move with the support plan. Round cumulative shares so
 // even small projects never represent more households than actually live here.
 let assigned=0;
 const requests=weights.map((_,k)=>{
  const total=Math.round(homes*sum(weights.slice(0,k+1))/sum(weights));
  const today=total-assigned;assigned=total;return today;
 });
 const groups=repairDays.map((day,k)=>({label:day,options:['East pipe','West pipe',needs[k]]}));
 const sections=new Set(),covered=[],feedback=[];
 let served=0;
 for(let k=0;k<4;k++){
  const pick=k>visit?2:picks[k];
  if(pick===2){
   served+=requests[k];
   if(requests[k])covered.push(needs[k]);
   feedback.push(requests[k]?'Support booked':'No requests');
  }else if(pick!==0&&pick!==1)feedback.push('Choose a job');
  else{sections.add(pick);feedback.push('Crew booked')}
 }
 const unavailable=(day,k)=>k!==2&&(day>visit||(day===0&&k===latePart));
 const ready=picks.length<=4&&choicesMade(groups.slice(0,visit+1),picks)&&
  !picks.some((k,day)=>unavailable(day,k))&&picks.filter(k=>k===0||k===1).length===sections.size;
 const extra=sections.size===2?0:2;
 const waiting=homes-served;
 const duration=(away?7:10)+extra;
 const disruption=away?duration+' nights away with a guaranteed return':duration+' days using a shared kitchen';
 const report=(extra?'Missed inspection. The backup team adds two days. ':'Inspection passed. ')+
  homes+(homes===1?' household · ':' households · ')+disruption+'. '+served+' received same-day support'+
  (covered.length?' ('+covered.join(', ').toLowerCase()+')':'')+'. '+waiting+' needed next-day support.';
 return {title:'Save the Building',groups,ready,unavailable,away,homes,visit,latePart,requests,feedback,
  sections:sections.size,served,report,outcome:{extra,waiting,served,duration}};
}

// Validate the entire amended agenda, including policies after this one.
// No spending or change to the resident plan occurs until council votes.
function repairAlternative(state,task){
 const agenda=state.agenda.map(a=>a.d===task.d&&a.i===task.i?{...a,i:a.i===23?24:23}:a);
 const check=validateAgenda(state,agenda);
 return {agenda,ok:check.ok,error:check.error};
}
function changeRepairPlan(id){
 const task=fieldCase(s);
 if(task?.kind!=='repair'||task.id!==id||s.fieldDraft?.id!==id||s.fieldDraft.submitted)return;
 const option=repairAlternative(s,task);
 if(!option.ok)return;
 s.agenda=option.agenda;
 const next=fieldCase(s);
 s.fieldDraft={id:next.id,picks:[]};
 showField();
 by('changeRepair')?.focus();
}

function showRepairBoard(task,model,picks,click){
 const {away,homes,visit,latePart,groups,requests,feedback,served,sections,ready}=model;
 const option=repairAlternative(s,task);
 const cards=groups.map(({label,options},day)=>{
  if(day>visit)return '<div class="auto-day"><b>'+label+'</b><span>'+options[2]+'</span><small>Automatic · '+requests[day]+' covered after inspection</small></div>';
  const jobs=options.map((name,k)=>{
   const support=k===2;
   const unavailable=model.unavailable(day,k);
   const note=support?requests[day]+(requests[day]===1?' request':' requests'):unavailable?'Part in transit':'';
   return '<button class="secondary" id="pick-'+day+'-'+k+'" aria-pressed="'+(picks[day]===k)+'" '+
    (unavailable?'disabled':click(day,k))+'>'+name+(note?'<small>'+note+'</small>':'')+'</button>';
  }).join('');
  return '<fieldset><legend>'+label+(day===visit?' · inspection':'')+'</legend>'+jobs+
   '<small class="repair-status">'+feedback[day]+'</small></fieldset>';
 }).join('');
 const plan=away?'Nearby apartments · $500,000':'Stay on site · no added cost';
 const alternate=away?'Stay home · shared kitchen for 10 days':'Offer 7 nights nearby · $500,000';
 const summary=ready?model.report:sections+' of 2 pipes ready for inspection · '+served+' of '+homes+' requests covered';
 openModal(`<section class="field-game repair-board">
  <div class="eyebrow">FIELD VISIT · ${city().names[task.d]} · ${homes} HOMES</div>
  <h2>Save the Building</h2>
  <div class="repair-brief"><img src="art/expansion/repair-interior.webp" alt="Occupied apartment during plumbing repairs">
   <div><b>${plan}</b>
   <p>${away?'“Dad needs a kitchen for his meals.” Families can opt into seven nights nearby with a guaranteed return.':'“Our neighbors help with school pickups.” Families stay home and share a kitchen for ten days. Final work finishes next year.'}</p>
   <button class="link" id="changeRepair" onclick="changeRepairPlan('${task.id}')" ${option.ok?'':'disabled'}>${alternate}</button>
   <small>${option.ok?'Changing the agenda clears this schedule.':htmlText(option.error)}</small></div>
  </div>
  <p>Send one van each morning. Moving a crew frees its old slot for residents. Uncovered requests wait a day and can lower approval.</p>
  <div class="repair-window">The ${latePart?'west':'east'} part arrives Tuesday. Finish both pipes by ${repairDays[visit]} afternoon or add two days of disruption.</div>
  <div class="repair-days">${cards}</div>
  <p class="heat-readout" role="status">${summary}</p>
  <button class="primary" ${click(-2)} ${ready?'':'disabled'}>Report to council →</button>
  <div class="site-tools"><button class="link" ${click(-1)}>Start over</button><button class="link" onclick="by('dialog').close()">Pause & save</button></div>
 </section>`);
}
