function guidedYear(){return s.level===1&&s.year===1}
// The guide follows a real council turn. Only the player's reading preference
// travels with the save. The simulation still evaluates all three goals.
function guidingTurn(){
 return s.year<=city().years && s.turnGuide!==false && !s.turnGuide?.hidden &&
  s.turnGuide?.year===s.year;
}
function followedGoal(){
 const index=s.turnGuide?.goal;
 return Number.isInteger(index)&&index>=0&&index<3?index:null;
}
function openHowTo(){
 if(s.year>city().years){report();return}
 followGoal(followedGoal());
}
function followGoal(goal){
 s.turnGuide={year:s.year,goal};
 render();
 by('tourTitle').focus({preventScroll:true});
 by('turnGuide').scrollIntoView({block:'start'});
 if(goal!==null)dictionary.teach(['Household','Affordable stock','Closure'][goal],'Agenda');
}
function hideTurnGuide(){
 s.turnGuide={goal:followedGoal(),hidden:true};
 render();
 by('hearing').querySelector('button').focus();
}
function goalTarget(g,k){
 return k===0?g.target+' or fewer households waiting':
  k===1?'Add '+g.target+' homes after losses':'Prevent '+g.target+' closures';
}
function electionReminder(){
 const vote=nextElection(),margin=s.approval-WIN_APPROVAL;
 const prior=s.approvalHistory.at(-2)?.approval??city().approval;
 const drop=prior-s.approval;
 const show=vote&&s.year>=2&&s.year<=city().years&&(margin<=4||drop>=3);
 const box=by('electionReminder');
 box.hidden=!show;
 if(!show){box.replaceChildren();return}
 const gap=margin===0?'right at the threshold':Math.abs(margin)+' point'+(Math.abs(margin)===1?'':'s')+(margin<0?' below':' above')+' the threshold';
 box.innerHTML='<b>Year '+vote+' election · '+WIN_APPROVAL+'% needed</b> Your approval is '+s.approval+'%'+
  (drop>0?', down '+drop+' since last year':'')+'. You’re '+gap+'. '+
  '<button class="link" onclick="openBudget()">See what affects approval →</button>';
}
function renderTurnGuide(check){
 electionReminder();
 const panel=by('turnGuide');
 panel.hidden=!guidingTurn();
 const list=goals(s,completedYears(s)),k=followedGoal(),goal=list[k];
 const compact=panel.hidden&&goal&&!s.turnGuide?.hidden&&s.year<=ELECTION_EVERY;
 panel.classList.toggle('compact',!!compact);
 if(compact){
  panel.hidden=false;
  panel.innerHTML='<b id="tourTitle">'+goal.name+'</b> · '+goal.value+' '+goal.unit+
   ' · target '+(k===0?'≤ ':'≥ ')+goal.target+' <button class="link" onclick="openHowTo()">Show guide</button>';
  return;
 }
 if(panel.hidden){panel.replaceChildren();return}
 const election=nextElection();
 const tips=[
  'Cash you can spend now', 'Homes open today', 'Families who need help',
  'Funded but still being built',election?'Need '+WIN_APPROVAL+'% in year '+election:'Last election complete',
  'Affects the cost of new loans'
 ];
 by('stats').querySelectorAll('.stat strong').forEach((number,i)=>{
  const hint=document.createElement('span');
  hint.className='stat-tip';
  hint.textContent=tips[i];
  number.after(hint);
 });
 const title=goal?'Read the city · '+goal.name:'Your goal in '+city().name;
 const start='<p>Pick a goal to follow this year. To win, meet any one goal by the end of year '+city().years+' and win every election.</p>'+
  '<div class="goal-options">'+list.map((g,i)=>
   '<button id="'+['tourNext','trackGrowth','trackProtection'][i]+'" onclick="followGoal('+i+')">'+
   '<b>'+g.name+'</b><span>'+goalTarget(g,i)+'</span></button>').join('')+'</div>';
 const lessons=[
  'Renting a vacant home can shorten the waiting list without adding a building. Compare Households in need with Affordable homes.',
  'Funding a building starts construction. Count the homes when people can move in, then subtract any homes that closed.',
  'Repairs protect homes at risk. After inspections, compare how many closed with how many would have closed without help.'
 ];
 const district='Try another neighborhood on the map. In '+city().names[s.d]+
  ', '+(s.need[s.d]+s.rentNeed[s.d])+' households need help and '+s.risk[s.d]+' homes are at risk.';
 panel.innerHTML='<div class="guide-head"><h2 id="tourTitle" tabindex="-1">'+title+'</h2>'+
  '<button class="link" id="tourSkip" onclick="hideTurnGuide()">Skip guide</button></div>'+
  (goal?'<p><b>'+goalTarget(goal,k)+'</b> · '+goal.value+' '+goal.unit+' now. '+
   '<button class="link" onclick="followGoal(null)">Change goal</button></p><p>'+lessons[k]+'</p>':start);
 const chosen=s.agenda.length>0;
 const prompt=chosen?'You can remove a proposal or change the order. <a href="#plan">Go to agenda ↓</a>':
  guidedYear()?([
   'Which proposal helps families move this year?',
   'Which proposal adds homes, and when will they open?',
   'How much would each plan leave for repairs? Find “'+policies[3].name+'” in the Budget Workshop.'
  ][k]||'Compare the proposals. Who can move now and who has to wait?'):
  'Compare the proposals. Check who benefits and when, then add one to your agenda.';
 by('hearing').querySelector('h2').insertAdjacentHTML('afterend','<p class="hall-task">'+prompt+'</p>');
 const plan=by('plan');
 const points=agendaLimit-check.points;
 const drafted=check.working;
 const leases=sum(s.listings)-sum(drafted.listings);
 const builds=drafted.queue.slice(s.queue.length);
 const effect=check.ok?[
  leases>0?'Up to '+leases+' households could rent existing homes this year.':'',
  ...builds.map(q=>q.n+' planned homes count when they open in year '+q.due+' or later.')
 ].filter(Boolean).join(' '):'';
 const reminder=chosen&&check.ok?
  '<b>'+money(check.working.cash)+' and '+points+' staff '+(points===1?'point':'points')+' left.</b> '+
  effect+' Check Budget &amp; financing below. Higher taxes can cost you approval.':
  !chosen?district+' Leave the agenda empty to carry your money forward.':'Resolve the issue above before voting.';
 plan.insertAdjacentHTML('beforeend','<div class="vote-tip"><p>'+reminder+'</p>'+
  '<button class="link" onclick="hearing()">'+(chosen?'Compare proposals again':'Hear from residents')+' →</button>'+
  '<p>One vote advances a year. If a field visit opens, report back and finish the vote. Voters remember each visit for four years.</p></div>');
}
function guideRecap(record){
 if(s.turnGuide?.hidden||!s.turnGuide||record.y>ELECTION_EVERY&&s.turnGuide.year!==record.y||followedGoal()===null)return '';
 const k=followedGoal(),g=goals(s,record.y)[k];
 const change=[record.needChange,record.stockChange][k];
 const result=Number.isFinite(change)?(g.value-change)+' → '+g.value+' '+g.unit:g.value+' '+g.unit+' so far';
 const pending=sum(s.queue.map(q=>q.n));
 const lesson=k===2?'Compare actual losses with expected closures through this year.':
  k===1&&pending?pending+' funded homes are still waiting to open.':
  k===0?'New requests can offset the households you helped.':'Openings and losses both count.';
 return '<div class="vote-tip"><b>'+g.name+'</b><p>'+result+' · '+goalTarget(g,k)+'.</p><p>'+lesson+'</p></div>';
}

function guidedBriefing(){
 const chosen=s.agenda.length>0;
 return '<div><div class="eyebrow">FIRST TOWN HALL</div><h2>'+
  (chosen?'Review your agenda before the vote':'Rent now or build for later?')+'</h2></div>'+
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
 const tips=[
  'Compare who can sign a lease now with who has to wait for construction.',
  'Which choice adds homes? Check when those homes will open.',
  'Neither proposal repairs homes. In the Budget Workshop choose “'+policies[3].name+'”. In Old Town, also add a tenant plan to start work.'
 ];
 const tip=guidingTurn()?tips[followedGoal()]:null;
 const status=current.ok?money(current.working.cash)+' available · '+remaining+' staff '+(remaining===1?'point':'points')+' left':current.error;
 openModal('<div class="eyebrow">FIRST TOWN HALL</div><h2>Rent now or build for later?</h2>'+
  '<p><b>'+status+'</b><br>'+(s.agenda.length?'Review or remove choices before the vote.':'Choose either, combine both or save the money.')+'</p>'+
  (tip?'<p class="choice-tip">'+tip+' Adding a proposal only changes your draft.</p>':'')+
  '<div class="first-choices">'+cards+'</div><button class="link" onclick="returnToAgenda()">Review agenda →</button>'+
  (tip&&followedGoal()===2?'<button class="secondary" onclick="by(\'dialog\').close();browseActions()">Find repairs in the Budget Workshop →</button>':''));
 dictionary.teachPolicies(...candidates.map(([i])=>i));
}
function housingAlert(){
 const year=completedYears(s);
 const {temporary,homeless}=housingStatus(s,year);
 if(!temporary&&!homeless)return '';
 const finished=s.year>city().years;
 const districts=city().names.map((name,d)=>{
  const h=housingStatus(s,year,d);
  if(!h.temporary&&!h.homeless)return '';
  const label=finished?name:'<button class="link" onclick="selectDistrict('+d+');browseActions()">'+name+' →</button>';
  return '<p>'+label+' · '+h.temporary+' temporary · '+h.homeless+' without a home</p>';
 }).join('');
 return '<section class="vote-tip housing-alert"><b>Households displaced from their homes</b>'+districts+
  '<p>These households are already on the waiting list.</p>'+
  (finished?'':'<p>Temporary stays end after this year’s vote. Help people move in time with vouchers or homes opening here. Repairs can prevent more closures.</p>')+'</section>';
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
 const c=city();
 const finePrint = "<p>The housing fund starts with $" + c.cash + "M. At the starting tax rate, " + c.name + "'s general fund leaves $" + c.revenue + "M a year for housing after core city services — before bond payments and other commitments. One more household per district needs help each year. Every second year, some unrepaired homes close.</p><p>Each district also tracks eight households renting without assistance. At annual renewal, owners of an example $200,000-per-unit property recover 25%, 50% or 75% of any tax above the year-1 level through rent, depending on local vacancies. Rent pressure falls at renewal when taxes fall.</p><p>Cranes mark funded homes under construction. When those homes open, check the district's road capacity. If the new trips exceed it, your council can hear transit proposals.</p>";
 openModal('<div class="eyebrow">CITY HALL</div><h2>Explore Civic Blocks</h2><div class="resource-links">'+
  '<button class="secondary" onclick="playBayfieldIntro()">Replay Bayfield intro</button>'+
  '<button class="secondary" onclick="openAdvisorPicker()">Meet the advisors</button>'+
  '<button class="secondary" onclick="openRoadmap()">Campaign map</button>'+
  '<button class="secondary" onclick="openArchive()">Program library</button>'+
  '<button class="secondary" onclick="minutes()">Council minutes</button>'+
  '<button class="secondary" onclick="restartDialog()">Replay or start a classroom term</button></div>'+
  '<details class="year-notes"><summary>How housing, rent and taxes work</summary>'+finePrint+'</details>');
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
