// A submitted field plan is inert until council settles the same agenda.
// IDs bind the plan to its city, year, affected district and specific action.
function fieldCase(state){
 if(state.visitYear===state.year||state.siteDraft?.id)return null;
 const next=(kind,a)=>{
  const key=[state.level,state.year,a.i,a.d].join('-');
  const task={kind,i:a.i,d:a.d,id:kind+'-1-'+key};
  if(kind==='repair'&&state.fieldDraft?.id!==task.id){
   // An earlier vote can survey a building or change its occupied count.
   const prior=state.agenda.slice(0,state.agenda.indexOf(a));
   const prefix=prior.length?validateAgenda(state,prior).working:state;
   task.homes=repairHouseholds(prefix,a.d);
   task.id='repair-2-'+key+'-'+task.homes;
  }
  return task;
 };
 const used=kind=>state.fieldLedger?.some(r=>r.kind===kind);
 for(const [kind,ids] of [['access',[25,26,27]],['repair',[23,24]],['search',[12,13,14]],['traffic',[10,11,20,21,22]]]){
  if(used(kind))continue;
  const a=state.agenda.find(a=>ids.includes(a.i));
  if(!a)continue;
  if(kind==='search'&&!state.searchCases[a.d][a.i-12])continue;
  if(kind==='traffic'&&!corridor(state,a.d,state.year).trips)continue;
  return next(kind,a);
 }
 if(!used('systems')&&infrastructureSurvey(state).some(r=>r.gap>0))return next('systems',{i:null,d:0});
 return null;
}
function fieldModel(state,task,picks){
 const models={search:matchModel,repair:repairModel,access:accessModel,systems:systemsModel,traffic:trafficModel};
 return models[task.kind](state,task,picks);
}
function fieldOutcome(state){
 const task=fieldCase(state),draft=state.fieldDraft;
 if(!task||draft?.id!==task.id||!draft.submitted||!Array.isArray(draft.picks))return null;
 const result=fieldModel(state,task,draft.picks);
 return result.ready?{...task,...result.outcome,report:result.report}:null;
}
function fieldVisit(){
 const task=fieldCase(s);
 if(!task||fieldOutcome(s))return false;
 if(s.fieldDraft?.id!==task.id||!Array.isArray(s.fieldDraft.picks)||s.fieldDraft.submitted)
  s.fieldDraft={id:task.id,picks:[]};
 showField();return true;
}
function fieldChoice(id,index,value){
 const task=fieldCase(s),draft=s.fieldDraft;
 if(!task||task.id!==id||draft?.id!==id||draft.submitted)return;
 const model=fieldModel(s,task,draft.picks);
 if(index===-1)draft.picks=[];
 else if(index===-2){
  if(!model.ready)return;
  draft.submitted=true;save();by('dialog').close();render();by('advance').focus();return;
 }else if(Number.isInteger(index)&&Number.isInteger(value)&&model.groups[index]?.options[value]){
  if(model.unavailable?.(index,value))return;
  if(task.kind==='repair'&&task.id.startsWith('repair-2-')&&value<2){
   // Moving a crew frees its previous day for resident support.
   const previous=draft.picks.indexOf(value);
   if(previous>=0)draft.picks[previous]=2;
  }
  draft.picks[index]=value;
 }else return;
 showField(index,value);
}
function showField(index=-1,value=0){
 const task=fieldCase(s),draft=s.fieldDraft;
 const model=fieldModel(s,task,draft.picks);
 const scroll=by('dialog').scrollTop;
 const click=(k,v=0)=>'onclick="fieldChoice(\''+task.id+'\','+k+','+v+')"';
 if(task.kind==='repair'&&task.id.startsWith('repair-2-')){
  showRepairBoard(task,model,draft.picks,click);
 }else{
  const groups=model.groups.map((g,k)=>'<fieldset><legend>'+g.label+'</legend>'+
   g.options.map((label,v)=>'<button class="secondary" id="pick-'+k+'-'+v+'" aria-pressed="'+(draft.picks[k]===v)+'" '+click(k,v)+'>'+label+'</button>').join('')+'</fieldset>').join('');
  openModal('<section class="field-game"><div class="eyebrow">FIELD VISIT · '+(task.kind==='systems'?city().name:city().names[task.d])+
   '</div><h2>'+model.title+'</h2>'+model.scene+'<p>'+model.intro+'</p>'+groups+
   '<p class="heat-readout" role="status">'+model.report+'</p><button class="primary" '+click(-2)+(model.ready?'':' disabled')+'>Report to council →</button>'+
   '<div class="site-tools"><button class="link" '+click(-1)+'>Start over</button><button class="link" onclick="by(\'dialog\').close()">Pause & save</button></div></section>');
 }
 save();
 if(index>=0){by('dialog').scrollTop=scroll;by('pick-'+index+'-'+value)?.focus({preventScroll:true})}
}
function fieldScene(name,alt){
 return '<div class="expansion-field-scene"><img src="art/expansion/'+name+'.webp" alt="'+alt+'"></div>';
}
function choicesMade(groups,picks){
 return groups.every((g,k)=>Number.isInteger(picks[k])&&!!g.options[picks[k]]);
}
