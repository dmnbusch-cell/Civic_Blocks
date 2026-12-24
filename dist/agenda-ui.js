function proposeAction(i,d){
 if(i===null){returnToAgenda();return}
 const draft=[...s.agenda,{i,d}],check=validateAgenda(s,draft);
 if(!check.ok&&!check.budget){
  openModal('<h2>Review the agenda</h2><p>'+check.error+'</p><button class="primary" onclick="returnToAgenda()">Back to agenda</button>');
  return;
 }
 s.agenda=draft;
 s.d=d;
 returnToAgenda();
}
function returnToAgenda(){
 by('dialog').close();
 render();
 by('plan').focus();
}
function editAgenda(k,step){
 if(!s.agenda[k]||s.year>city().years)return;
 if(!step)s.agenda.splice(k,1);
 else if(s.agenda[k+step])[s.agenda[k],s.agenda[k+step]]=[s.agenda[k+step],s.agenda[k]];
 render();
 const next=by('plan').querySelectorAll('li')[Math.min(k,s.agenda.length-1)];
 (next?.querySelector('button:enabled')||by('plan')).focus();
}
function agendaHtml(check){
 const points=sum(s.agenda.map(a=>actionPoints[a.i]));
 const rows=s.agenda.map((a,k)=>{
  const item=check.turn.actions[k];
  const label=policies[a.i].name;
  const sources=item?[money(item.cost)+' cash',item.restricted?money(item.restricted)+' restricted':'',item.borrowed?money(item.borrowed)+' bond':''].filter(Boolean).join(' + '):'Review order';
  const button=(step,title,text,disabled=false)=>'<button aria-label="'+title+' '+label+'" onclick="editAgenda('+k+','+step+')" '+(disabled?'disabled':'')+'>'+text+'</button>';
  return '<li><strong>'+label+'</strong> · '+actionPlace(a)+'<br><small>'+actionPoints[a.i]+' pts · '+sources+'</small><div>'+
   button(-1,'Move up','↑',k===0)+button(1,'Move down','↓',k===s.agenda.length-1)+button(0,'Remove','Remove')+'</div></li>';
 }).join('');
 const field=fieldOutcome(s);
 const site=siteOutcome(s),delay=site?.delay;
 const effect=visitEffect(s,field,site);
 const outlook=check.ok&&!delay&&!field?agendaRange(s):null;
 const method=s.mode==='city'?'This year across local events, before fieldwork':'Classroom · fixed conditions before fieldwork';
 const summary=check.budget?'<p>'+money(s.cash-check.working.cash)+' committed · <b>'+money(check.working.cash)+' left</b> before next budget</p>':'';
 return '<div class="agenda-head"><b>Annual agenda</b><span>'+points+' / '+agendaLimit+' staff pts</span></div>'+
  (rows?'<ol>'+rows+'</ol><small>Decisions take effect in this order.</small>':'<p>Choose a town hall proposal or browse policies. Leave the agenda empty to save funds.</p>')+
  (effect&&check.ok?'<p class="choice-tip"><b>'+effect.label+'</b> · '+(effect.value>0?'+':'')+effect.value+' toward voter approval for four years.</p>':'')+
  summary+(field&&check.ok?'<p>'+field.report+'</p>':delay&&check.ok?'<p>Site delay · '+site.n+' homes move to year '+(site.due+1)+'.</p>':outlook?'<p>'+method+' · '+outlook.homes+' affordable homes · '+outlook.need+' waiting'+(outlook.homeless!=='0'?' · '+outlook.homeless+' without a home':'')+'</p>':
   '<p role="alert">'+(check.index!=null?'Item '+(check.index+1)+' · ':'')+check.error+'</p>')+
  '<button class="secondary" onclick="browseActions()">Browse policies in '+city().names[s.d]+' ↓</button>';
}
function browseActions(){
 const list=by('cards').closest('details');
 list.open=true;
 list.querySelector('summary').focus();
 list.scrollIntoView({block:'start'});
}
function card(i){
 if(citywideGrant(i)){preservationHearing();return}
 const check=validateAgenda(s);
 const d=s.d;
 const appended=validateAgenda(s,[...s.agenda,{i,d}]);
 const why=appended.budget?'':appended.error;
 inWorkingCity(check.budget?check.working:structuredClone(s),()=>policyCard(i,why));
 dictionary.teachPolicies(i);
}
