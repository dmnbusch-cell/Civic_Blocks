function guidedYear(){return s.level===1&&s.year===1}
function guidedBriefing(){
 const chosen=s.agenda.length>0;
 return '<div><div class="eyebrow">FIRST TOWN HALL · '+(chosen?'3':'1')+' OF 3</div><h2>'+
  (chosen?'Review your agenda before the vote':'Where can families find a home?')+'</h2></div>'+
  '<button class="primary" onclick="hearing()">'+(chosen?'Review proposals':'Hear from residents')+' →</button>';
}
function firstTownHall(){
 const {candidates,voices}=hearingAgenda();
 const current=validateAgenda(s);
 const cards=candidates.map(([i,d],k)=>{
  const index=s.agenda.findIndex(a=>a.i===i&&a.d===d);
  const selected=index>=0;
  const before=selected?validateAgenda(s,s.agenda.slice(0,index)):current;
  const result=validateAgenda(s,selected?s.agenda.slice(0,index+1):[...s.agenda,{i,d}]);
  const action=result.turn.actions.at(-1);
  let detail='';
  if(result.ok){
   const project=result.working.queue.at(-1);
   const leases=before.working.listings[d]-result.working.listings[d];
   const benefit=i===1?
    project.n+' homes planned for year '+project.due+'. Up to '+project.help+' households could leave the urgent list.':
    'Up to '+leases+' households can rent this year. Uses existing homes.';
   detail='<p>'+benefit+'</p><div class="decision-cost">'+money(action.cost)+' · '+action.points+
    (action.points===1?' staff point':' staff points')+(selected?'':' · '+money(result.working.cash)+' left')+'</div>';
  }
  return '<article><h3>'+city().names[d]+'</h3><p>'+voices[k]+'</p><b>'+policies[i].name+'</b>'+detail+
   '<div class="decision-actions"><button class="secondary" onclick="familyInterview('+d+',0,false,true)">Family interview</button>'+
   '<button class="primary" onclick="proposeAction('+i+','+d+')" '+(selected||!result.ok?'disabled':'')+'>'+
   (selected?'On the agenda':result.ok?'Add to agenda':result.error)+'</button></div></article>';
 }).join('');
 const remaining=agendaLimit-current.points;
 const status=current.ok?money(current.working.cash)+' available · '+remaining+' staff '+(remaining===1?'point':'points')+' left':current.error;
 openModal('<div class="eyebrow">FIRST TOWN HALL · 2 OF 3</div><h2>Rent now or build for later?</h2>'+
  '<p><b>'+status+'</b><br>'+(s.agenda.length?'Review or remove choices before the vote.':'Choose either, combine both or save the money.')+'</p>'+
  '<div class="first-choices">'+cards+'</div><button class="link" onclick="returnToAgenda()">Review agenda →</button>');
}
function updateDesk(check){
 const borrowing=s.agenda.some(a=>a.i===5||infrastructureBondPolicy(a.i));
 if(borrowing||check.gap<0)by('finances').open=true;
 by('planningTools').hidden=s.level!==2&&!s.elections.some(e=>e.won);
 by('capital').hidden=s.level!==2;
 by('scenarios').hidden=!s.elections.some(e=>e.won);
 by('districts').hidden=by('atlasLayer').value==='living';
 document.body.classList.toggle('first-year',s.year===1);
}
function openResources(){
 openModal('<div class="eyebrow">CITY HALL</div><h2>Explore Civic Blocks</h2><div class="resource-links">'+
  '<button class="secondary" onclick="openAdvisorPicker()">Meet the advisors</button>'+
  '<button class="secondary" onclick="openRoadmap()">Campaign map</button>'+
  '<button class="secondary" onclick="openArchive()">Program library</button>'+
  '<button class="secondary" onclick="minutes()">Council minutes</button>'+
  '<button class="secondary" onclick="restartDialog()">Replay or start a classroom term</button></div>');
}

function alternateMap(){
 const selector=by('atlasLayer');
 if(selector.options.length===3){
  for(const [id,label] of [['preservation','Inspection risk'],['housing','Project timeline'],['responsive','District blocks'],['construction','Animated model']]){
   selector.add(new Option(label,id));
  }
 }
 selector.value='housing';render();selector.focus();
}
