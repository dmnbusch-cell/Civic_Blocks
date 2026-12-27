// A first vote uses the same proposal IDs, draft, budget checks and settlement
// as the council desk. Players can take their draft to the full desk at any time.
function canUseBallot(){
 return guidedYear() && s.mode==='city' && !s.history.length && !s.fieldDraft && !s.siteDraft &&
  s.taxRate===city().baseRate && !s.serviceCut && !s.queue.length &&
  s.agenda.every(a=>firstProposals().some(b=>a.i===b.i&&a.d===b.d)) &&
  validateAgenda(s).ok;
}

if(practiceCity)document.querySelector('.brand').lastChild.textContent=' Practice city';

// Preserve existing plans and opt-outs when loading a saved city.
if(s.opening===undefined && s.turnGuide===undefined && !s.unlocked &&
   !s.research.length && !s.agenda.length && canUseBallot())s.opening='choose';

function firstProposals(){
 return hearingAgenda().candidates.map(([i,d])=>({i,d})).reverse();
}

function openingChoice(i){
 if(!guidedYear()||s.opening!=='choose')return;
 const proposal=firstProposals().find(a=>a.i===i);
 if(!proposal)return;
 const selected=s.agenda.some(a=>a.i===i);
 const draft=selected?s.agenda.filter(a=>a.i!==i):[...s.agenda,proposal];
 if(!validateAgenda(s,draft).ok)return;
 s.agenda=draft;
 s.d=draft.at(-1)?.d??0;
 render();
 by('opening').querySelector('[data-choice="'+i+'"]').focus({preventScroll:true});
}

function focusOpening(){
 window.scrollTo(0,0);
 by('openingTitle').focus({preventScroll:true});
}

function enterCouncil(visit=false){
 s.opening=false;
 render();
 window.scrollTo(0,0);
 by('hearing').querySelector('button')?.focus({preventScroll:true});
 if(visit){
  if(caseRequired())boilerCase();
  else if(!constructionVisit())hearing();
 }
}

function openingCard({i,d}){
 const preview=validateAgenda(s,[{i,d}]);
 const price=money(preview.turn.actions[0].cost);
 const project=preview.working.queue.at(-1);
 const rent=i===0;
 const effect=rent?(s.listings[d]-preview.working.listings[d])+' households can move in now':
  project.n+' new homes planned for year '+project.due;
 const active=s.agenda.some(a=>a.i===i);
 return '<button class="proposal" data-choice="'+i+'" aria-pressed="'+active+'">'+
  '<img src="art/'+(rent?'pilot/house':'expansion/housing-construction-2')+'.webp" alt="">'+
  '<span><strong>'+(rent?'Help pay rent':'Build apartments')+'</strong><span>'+effect+'</span></span>'+
  '<b>'+price+'</b><i aria-hidden="true">'+(active?'✓':'+')+'</i></button>';
}

function openingBallot(){
 const check=validateAgenda(s);
 const selected=s.agenda.length;
 return '<div class="opening-meta">Your first vote <b>'+money(s.cash)+' budget</b></div>'+
  '<h1 id="openingTitle" tabindex="-1">'+housingNeed(s)+' households need homes.</h1>'+
  '<p>Choose one project or fund both.</p>'+
  '<div class="proposals">'+firstProposals().map(openingCard).join('')+'</div>'+
  '<div id="ballotStatus" role="status">'+(selected?
    money(s.cash-check.working.cash)+' selected · '+money(check.working.cash)+' left':'')+'</div>'+
  '<button id="firstVote" class="cast-vote" '+(selected?'':'hidden disabled')+'>Vote & finish year 1 →</button>';
}

function openingResult(){
 const record=s.history[0];
 const project=s.queue[0];
 const moved=record.firstLeases;
 const need=housingNeed(s);
 const before=need-record.needChange;
 const incoming=moved+record.needChange;
 const visit=caseRequired()?'Visit Rae’s building':constructionCase(s)?'Visit the building site':'Go to town hall';
 return '<div class="opening-meta">Vote passed <b>Year 1 complete</b></div>'+
  '<h1 id="openingTitle" tabindex="-1">'+(moved?moved+' households signed leases.':
    project.n+' apartments funded.')+'</h1>'+
  (project?'<p>'+city().names[project.d]+' · '+(moved?project.n+' new homes planned':'Move-in planned')+' for year '+project.due+'.</p>':'')+
  '<div class="opening-impact"><div>Waiting list <strong>'+before+' → '+need+'</strong></div>'+
  '<div>Next budget <strong>'+money(s.cash)+'</strong></div></div>'+
  '<p>'+incoming+' more households joined the list this year.</p>'+
  '<button class="cast-vote" id="nextYear">Year 2 · '+visit+' →</button>'+
  '<button class="opening-report" id="openReport">See the full year-end report</button>';
}

function renderOpening(){
 const stage=by('opening');
 const first=s.history[0];
 const result=s.opening==='result'&&s.year===2&&first?.y===1&&first.actions?.length&&
  Number.isFinite(first.firstLeases)&&(first.firstLeases>0||s.queue.length>0);
 const eligible=canUseBallot();
 by('quickVote').hidden=!eligible;
 by('quickVote').onclick=()=>{s.opening='choose';render();focusOpening()};
 if(s.opening==='choose'&&!eligible)s.opening=false;
 const active=s.level===1&&(result||s.opening==='choose');
 document.body.classList.toggle('new-council',active);
 stage.hidden=!active;
 by('fullCity').hidden=!active;
 if(!active){stage.replaceChildren();return false}
 const actions=result?s.history[0].actions:s.agenda;
 const pins=actions.map(({i,d})=>'<span class="project-pin pin-'+i+'">'+city().names[d]+'</span>').join('');
 stage.innerHTML='<div class="opening-map"><div class="opening-place"><span>Harbor town</span>Bayfield</div>'+
  pins+'<button class="replay-intro" onclick="playBayfieldIntro()">Replay intro</button></div><section class="opening-panel">'+(result?openingResult():openingBallot())+'</section>';
 by('fullCity').onclick=()=>enterCouncil();
 if(result){
  by('nextYear').onclick=()=>enterCouncil(true);
  by('openReport').onclick=()=>{enterCouncil();showYearScene(0)};
 }else{
  stage.querySelectorAll('[data-choice]').forEach(button=>{
   button.onclick=()=>openingChoice(Number(button.dataset.choice));
  });
  by('firstVote').onclick=()=>{if(s.agenda.length&&guidedYear())yearEnd()};
 }
 return true;
}
