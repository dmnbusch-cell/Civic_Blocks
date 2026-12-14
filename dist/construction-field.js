// A representative delivery case, once per city. The queue entry is retained
// by index, district, size and due year so a stale case cannot affect a new site.
function constructionCase(state){
 if(state.siteLedger?.length||Object.keys(state.constructionFieldVisits||{}).length)return null;
 const index=state.queue.findIndex(q=>q.due>=state.year&&q.due<=cities[state.level].years);
 if(index<0)return null;
 const q=state.queue[index],seed=(state.level*17+state.year*7+q.d*3+q.n)%3;
 const id=['site',1,state.level,state.year,index,q.d,q.n,q.due].join('-');
 return {id,seed,index,d:q.d,n:q.n,due:q.due};
}
const siteJobs=[
 ['Pour foundations',[]],
 ['Unload framing kit',[]],
 ['Connect water',[]],
 ['Raise frame',[0,1]],
 ['Run plumbing',[0,2]],
 ['Seal roof',[3]],
 ['Test sprinklers',[3,4]],
 ['Safety inspection',[5,6]],
 ['Prepare move-in kits',[]]
];
const siteShifts=5;
// A shift is simultaneous. Newly unlocked work always starts next shift.
function siteStatus(site,shifts){
 if(!Array.isArray(shifts)||shifts.length>siteShifts)return null;
 const done=new Set();
 function reasonFor(i){
  if(done.has(i))return 'Complete';
  const prereqs=siteJobs[i][1].filter(j=>!done.has(j));
  if(prereqs.length)return 'Needs '+prereqs.map(j=>['foundation','kit','water','frame','pipes','roof','sprinklers'][j]).join(' + ');
  if(site.seed===0&&i===1&&!shiftsDone)return 'Truck arrives on shift 2';
  if(site.seed===1&&i===2&&!shiftsDone)return 'Water crew arrives on shift 2';
  if(site.seed===2&&i===0&&!shiftsDone)return 'Rain clears on shift 2';
  return '';
 }
 let shiftsDone=0;
 for(const jobs of shifts){
  if(!Array.isArray(jobs)||jobs.length>2||new Set(jobs).size!==jobs.length||
    jobs.some(i=>!Number.isInteger(i)||!siteJobs[i]||reasonFor(i)))return null;
  for(const i of jobs)done.add(i);
  shiftsDone++;
 }
 const finished=done.has(7)||shiftsDone===siteShifts;
 return {done,finished,delay:finished&&!done.has(7)?1:0,locks:siteJobs.map((_,i)=>reasonFor(i))};
}
function siteOutcome(state){
 const site=constructionCase(state),draft=state.siteDraft;
 if(!site||draft?.id!==site.id||!draft.submitted)return null;
 const status=siteStatus(site,draft.shifts);
 if(!status?.finished)return null;
 return {...site,delay:status.delay,completed:status.done.size};
}
function settleConstruction(state,turn){
 const outcome=siteOutcome(state);
 if(!outcome)return;
 const q=state.queue[outcome.index];
 q.due+=outcome.delay;q.inspected=true;
 if(outcome.delay)q.inspectionDelay=true;
 const message=city().names[q.d]+' · '+q.n+' homes '+(outcome.delay?
  'missed the safety inspection. Move-in shifts to year '+q.due+'.':
  'passed inspection. Move-in stays on schedule for year '+q.due+'.');
 turn.notes.push(message);
 turn.site={...outcome,message};
 state.siteLedger=[outcome.id];
 delete state.siteDraft;
}
function constructionVisit(){
 const site=constructionCase(s);
 if(!site||siteOutcome(s))return false;
 if(s.siteDraft?.id!==site.id||!siteStatus(site,s.siteDraft.shifts)||!Array.isArray(s.siteDraft.picks)){
  s.siteDraft={id:site.id,seed:site.seed,shifts:[],picks:[]};
 }
 save();renderSite();
 return true;
}
function siteCommand(id,shift,cmd){
 const draft=s.siteDraft,site=constructionCase(s);
 if(!site||id!==site.id||draft?.id!==id||draft.submitted||draft.shifts.length!==shift)return;
 const status=siteStatus(site,draft.shifts);
 if(!status)return;
 if(cmd==='restart'){draft.shifts=[];draft.picks=[]}
 else if(cmd==='submit'){
  if(!status.finished)return;
  draft.submitted=true;
  save();by('dialog').close();render();by('advance').focus();return;
 }else if(status.finished)return;
 else if(cmd==='run'){
  const shifts=[...draft.shifts,draft.picks];
  if(!siteStatus(site,shifts))return;
  draft.shifts=shifts;draft.picks=[];
 }else{
  if(!Number.isInteger(cmd)||!siteJobs[cmd]||status.locks[cmd])return;
  if(draft.picks.includes(cmd))draft.picks=draft.picks.filter(i=>i!==cmd);
  else if(draft.picks.length<2)draft.picks.push(cmd);
 }
 save();renderSite(typeof cmd==='number'?cmd:null);
}

function renderSite(focus=null){
 const scroll=by('dialog').scrollTop;
 const site=constructionCase(s),draft=s.siteDraft,step=draft.shifts.length;
 const {done,finished,delay,locks}=siteStatus(site,draft.shifts);
 const command=value=>'onclick="siteCommand(\''+site.id+'\','+step+','+(typeof value==='number'?value:"'"+value+"'")+')"';
 const stage=done.has(7)?3:done.has(3)?2:done.has(0)?1:0;
 const picture='<div class="site-picture"><img src="art/expansion/housing-construction-'+stage+'.webp" alt="'+
  ['Site excavation','Foundation in place','Building frame','Completed apartments'][stage]+'">'+
  expansionMotion('worker-motion',[0,1,2,3],'Construction crew')+
  '<strong>'+city().names[site.d]+' · '+site.n+' homes</strong></div>';
 const cards=siteJobs.map(([name],i)=>{
  const picked=draft.picks.indexOf(i),assigned=picked>=0;
  const status=assigned?'Crew '+(picked+1):locks[i]||(i===8?'Optional':'Available');
  return '<button id="job'+i+'" '+command(i)+' aria-pressed="'+assigned+'" class="'+(done.has(i)?'built':'')+'" '+
   (locks[i]||(!assigned&&draft.picks.length===2)?'disabled':'')+'>'+name+'<small>'+status+'</small></button>';
 }).join('');
 const affected=Math.min(s.queue[site.index].help,s.need[site.d]);
 const summary=delay?'The inspection window closed. '+site.n+' homes will open in year '+(site.due+1)+
  ' instead of year '+site.due+'. Still needed: '+siteJobs.slice(0,8).filter((_,i)=>!done.has(i)).map(t=>t[0]).join(', ')+'.':
  'The building passed inspection. '+site.n+' homes stay on track for year '+site.due+'.';
 const controls=finished?'<p role="status" tabindex="-1">'+summary+' Up to '+affected+' households on the waiting list could move in then.</p>'+
  '<button class="primary" '+command('submit')+'>Report to council →</button>':
  '<p>Assign up to two crews each shift. Pass inspection by shift five or opening slips one year. Each job takes one shift.</p>'+
  '<div class="site-progress" tabindex="-1" role="status">Shift '+(step+1)+' of 5 · '+draft.picks.length+' / 2 crews assigned</div>'+
  '<div class="site-jobs">'+cards+'</div><button class="primary" '+command('run')+'>'+
  (draft.picks.length?'Run shift '+(step+1):'Wait one shift')+'</button>';
 openModal('<section class="site-game"><div class="eyebrow">FIELD VISIT · CONSTRUCTION MANAGER</div><h2>'+
  (finished?(delay?'Move-in delayed':'Ready for residents'):'Bring the crews on site')+'</h2>'+picture+controls+
  '<div class="site-tools"><button class="link" '+command('restart')+'>Restart site</button><button class="link" onclick="by(\'dialog\').close()">Pause & save</button></div></section>');
 const target=focus===null?by('modal').querySelector('[role=status]'):by('job'+focus);
 if(focus!==null)by('dialog').scrollTop=scroll;
 target?.focus({preventScroll:true});
}
