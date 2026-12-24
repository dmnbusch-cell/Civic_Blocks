function showYearScene(page=0){
 const r=s.history.at(-1);
 if(!r)return;
 const finished=s.year>city().years,graduate=s.level===1&&s.unlocked&&!s.lost;
 const headings=[r.election&&!r.election.won?'Voters chose a new council':'The council voted','What changed on the block',finished?'What the next council inherits':'Looking ahead to year '+s.year];
 const signed=n=>n>0?'+'+n:String(n);
 const cityChange='<div class="changes"><span>'+signed(r.stockChange)+' affordable homes</span><span>'+signed(r.needChange)+' households needing help</span></div>';
 let caption;
 if(page===0){
  caption='<h3>'+r.title+' · '+r.place+'</h3><p>'+r.notes[0]+'</p>';
  caption+=guideRecap(r);
  if(r.event?.message)caption+='<p><b>City news</b> · '+r.event.message+'</p>';
  if(r.field&&r.field.kind!=='repair')caption+='<p><b>Field report</b> · '+r.field.report+'</p>';
  if(r.site)caption+='<p><b>Site report</b> · '+r.site.message+'</p>';
  if(r.visit)caption+='<p class="choice-tip"><b>'+htmlText(r.visit.label)+'</b> · '+signed(r.visit.value)+' toward approval for four years. All visits together can shift approval by up to 6 points.</p>';
  const prev=s.history.at(-2),was=prev?.approval??city().approval;
  if(r.election)caption+='<div class="bond-panel"><b>Election night · '+r.election.approval+'% approval</b><p>'+(r.election.won?'Voters kept this council in office. The next election follows after year '+(r.y+ELECTION_EVERY)+'.':'The council needed '+WIN_APPROVAL+'%. Voters chose new leadership.')+'</p></div>';
  else if(Number.isFinite(r.approval))caption+='<p>Approval: '+was+'% → <b>'+r.approval+'%</b>'+(nextElection()?' · election after year '+nextElection():'')+'.</p>';
  const credit=r.notes.find(n=>/downgraded|upgrade from|positive outlook|close to the floor|emergency tax/.test(n));
  if(credit)caption+='<div class="bond-panel"><b>From the rating agencies</b><p>'+credit+'</p></div>';
 }
 else if(page===1)caption=cityChange+'<p>'+city().name+' now has '+s.stock+' affordable homes. '+housingNeed(s)+' households still need help.</p>'+r.notes.filter(n=>/homes opened|Inspections closed|Redevelopment displaces|Had you chosen/.test(n)).map(n=>'<p>'+n+'</p>').join('');
 else{
  const schedule=city().names.map((name,d)=>{
   const {funded,openings}=districtSchedule(s,d);
   return funded?'<li><b>'+name+' · '+funded+' funded</b><br>'+openings.map(openingLabel).join(' · ')+
    (finished?'':' <button class="link" onclick="viewRecapDistrict('+d+')">View '+name+' →</button>')+'</li>':'';
  }).join('');
  caption=(schedule?'<h3>Scheduled openings</h3><ul class="recap-dates">'+schedule+'</ul>':'<p>No funded homes are waiting to open.</p>')+'<p>Housing fund: '+money(s.cash)+'. Credit rating: '+s.rating+'. Bond principal owed: '+money(remainingDebt())+'.'+(s.fundedBudget&&s.fundedBudget.year===s.year?' Year '+s.year+' budget: '+money(s.fundedBudget.ds)+' debt service, coverage '+coverageText(s.fundedBudget.coverage)+', '+money(s.fundedBudget.deposit)+' to housing.':'')+'</p>'+(finished?'':'<p><button class="link" onclick="openBudget()">Review next year’s tax rate and services ↗</button></p>');
 }
 if(page===1&&r.housing){
  const {temporary,homeless}=r.housing;
  const prior=s.history.at(-2)?.housing;
  if(temporary||homeless||prior?.homeless||prior?.temporary){
   caption+='<div class="bond-panel"><b>Housing after displacement</b><p>Of those waiting, '+temporary+' have a temporary place to stay. Households experiencing homelessness: '+(prior?.homeless||0)+' → '+homeless+'.</p>'+
    (homeless?'<p>When temporary stays run out, families may need shelter. Voters want the council to find homes for them.</p>':'')+
    (!finished&&(temporary||homeless)?'<p>Look for rentals in the affected neighborhoods. The people who lost homes first get first choice.</p>':'')+'</div>';
  }
 }
 if(page===2)for(const a of (r.actions||[r]).filter(a=>a.i===0||(a.i>=12&&a.i<=14))){
  const d=a.d??city().names.indexOf(r.place);
  if(d>=0&&sum(s.searchCases[d]))caption+='<div class="bond-panel"><b>Families still looking in '+city().names[d]+'</b><p>'+searchSummary(d)+'.</p><p>These households are already counted on the urgent list.</p></div>';
 }
 if(page===1&&r.field?.kind==='repair'){
  caption+='<div class="bond-panel"><b>Residents of '+city().names[r.field.d]+'</b><p>'+htmlText(r.field.report)+'</p></div>';
 }
 if(page===1&&r.grantReport){
  const g=r.grantReport;
  caption+='<h3>Preservation this year</h3><p>'+g.protectedHomes+' affordable homes repaired. '+g.retained+' original households stayed or returned; '+g.relocated+' relocated. '+money(g.reserved)+' remains committed.</p><table class="compare"><tr><th>District</th><th>Repaired</th><th>Still at risk</th></tr>'+city().names.map((n,d)=>'<tr><th>'+n+'</th><td>'+g.awards[d]+'</td><td>'+g.risk[d]+'</td></tr>').join('')+'</table>';
 }
 if(page===1&&r.accessNotes?.length)caption+='<div class="bond-panel"><b>Resident access report</b>'+r.accessNotes.map(line=>'<p>'+line+'</p>').join('')+'</div>';
 if(page===1&&r.rentEvent){
  caption+='<div class="bond-panel"><b>At the kitchen table</b><p>'+r.rentEvent+'</p>'+city().names.map((n,k)=>'<p>'+n+' · +$'+s.rentBills[k]+'/month on the lease · '+s.rentNeed[k]+' families still short</p>').join('')+'</div>';
 }
 if(page>0&&r.trafficNews?.length)caption+='<div class="bond-panel"><b>Getting around</b>'+r.trafficNews.map(note=>'<p>'+note+'</p>').join('')+'</div>';
 const primary=page<2?'<button class="primary" onclick="showYearScene('+(page+1)+')">'+(page===0?'See the neighborhood':'Look ahead')+' →</button>':graduate?'<button class="primary" onclick="graduation()">Meet Grandhaven →</button>':finished?'<button class="primary" onclick="report()">'+(s.lost?'See why voters said no →':'Read term report →')+'</button>':'<button class="primary" onclick="by(\'dialog\').close()">Back to council →</button>';
 openModal('<section class="street-recap">'+(page===0&&r.election?electionArtwork(r):window.streetScene(r,page))+'<div class="eyebrow">YEAR '+r.y+' · SCENE '+(page+1)+' OF 3</div><h2>'+headings[page]+'</h2>'+caption+yearVisualHtml(r,page)+(graduate&&page===2?'<p><b>Grandhaven is unlocked.</b></p>':'')+'<div class="recap-nav">'+(page?'<button class="secondary" onclick="showYearScene('+(page-1)+')">← Back</button>':'')+primary+'</div><details class="year-notes"><summary>Full council minutes</summary>'+entry(r)+'</details></section>');
}

// Jump only after settlement, without changing the next agenda.
function viewRecapDistrict(d){
 by('dialog').close();
 by('atlasLayer').value='places';
 selectDistrict(d);
 const panel=by('districtDelivery');
 if(panel){panel.focus();panel.scrollIntoView({block:'center'})}
}
