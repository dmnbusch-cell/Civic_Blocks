const by=id=>document.getElementById(id);
const art=i=>(infrastructureBondPolicy(i)||contributionPolicy(i)||infrastructurePolicy(i))?'<img src="art/pilot/crane.webp" alt="Infrastructure construction">':'<canvas data-policy="'+i+'" aria-hidden="true"></canvas>';
const parade='<canvas data-graduation aria-hidden="true"></canvas>';
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
function openModal(html){
 by('modal').querySelector('audio')?.pause();
 by('modal').innerHTML=html;
 if(!by('dialog').open)by('dialog').showModal();
 by('dialog').scrollTop=0;window.paintScenes?.();
}
function selectDistrict(d){
 if(!Number.isInteger(d)||d<0||d>=city().names.length)return;
 if(d!==s.d){s.proposal=null;s.alternative=null}
 s.d=d;render();
}
window.selectDistrict=selectDistrict;
function render(){
 const c=city(),finished=s.year>c.years;
 document.body.dataset.city=String(s.level);
 by('chapter').textContent='CITY '+s.level+' / 2 · '+(s.level===1?'HARBOR TOWN':'METROPOLIS');
 by('heading').textContent='A home in '+c.name;
 by('year').textContent=s.lost?'VOTED OUT':finished?'TERM COMPLETE':'YEAR '+s.year+' / '+c.years;
 by('mission').textContent=s.level===1?'Earn Grandhaven’s invitation by reaching any one of the three housing goals.':'Meet any one housing goal at the end of your ten-year term.';
 by('routeLabel').innerHTML=goalPanel();
 by('hearing').innerHTML=finished?'':'<div><div class="eyebrow">THIS YEAR’S TOWN HALL</div><h2>'+hearingAgenda().title+'</h2></div><button class="primary" onclick="hearing()">Compare proposals →</button>';
 by('destination').textContent=s.level===2?'★ Bayfield graduate':s.unlocked?'★ Enter Grandhaven →':'Next city · Grandhaven';
 by('destination').onclick=s.level===1&&s.unlocked?graduation:campaign;
 const dsNext=debtService(Math.min(s.year+1,c.years),s.bonds);
 by('debt').textContent=s.bonds.length?'Bond ledger · '+money(dsNext)+' debt service next year · '+s.rating+' rating':'Municipal bond ledger';
 by('mapTitle').textContent=c.name+' city map';
 by('citymap').setAttribute('aria-label','Illustrated map of '+c.name+'. Use the district buttons to explore.');
 const el=nextElection();
 const stats=[['$','HOUSING FUND',money(s.cash),'#f8e2ad'],['⌂','AFFORDABLE HOMES',s.stock,'#d7e3c7'],['♧','HOUSEHOLDS IN NEED',housingNeed(s),'#f3d3bd'],['▥','HOMES IN PIPELINE',sum(s.queue.map(q=>q.n)),'#d3dfeb'],['☺','APPROVAL'+(el&&!finished?' · VOTE Y'+el:''),s.approval+'%',s.approval>=56?'#d7e3c7':s.approval>=WIN_APPROVAL?'#f8e2ad':'#f3c3b5'],['◆','CREDIT RATING',s.rating,'#dcd6ee']];
 by('stats').innerHTML=stats.map(([icon,label,val,color])=>'<div class="stat"><span class="icon" style="background:'+color+'">'+icon+'</span><div><small>'+label+'</small><strong>'+val+'</strong></div></div>').join('');
 by('districts').innerHTML=c.names.map((n,i)=>'<button class="'+(i===s.d?'on':'')+'" aria-pressed="'+(i===s.d)+'" onclick="selectDistrict('+i+')">'+n+'</button>').join('');
 by('district').textContent=c.names[s.d];by('detail').textContent=c.details[s.d]+' '+(s.need[s.d]+s.rentNeed[s.d])+' households need help. '+s.risk[s.d]+' homes are on the inspection list.'+(s.land[s.d]?' Your land bank owns a site here.':'');by('voice').textContent=c.voices[s.d];
 if(s.newHomes[s.d]){
  const transit=corridor(s,s.d,Math.min(s.year,c.years));
  by('detail').textContent+=' Opened homes add '+transit.trips+' peak trips. Buses absorb '+transit.shift+'; '+transit.overflow+' exceed road capacity.';
 }
 if(s.priorityLane[s.d])by('detail').textContent+=' Curb survey: '+curbReport(s,s.d);
 if(sum(s.searchCases[s.d]))by('detail').textContent+=' Voucher case review: '+searchSummary(s.d)+'.';
 if(s.fundedBudget||s.rentBills[s.d]){
  const q=rentQuote(s.d);
  if(q.monthly||s.rentBills[s.d])by('detail').textContent+=' Last renewal: +$'+s.rentBills[s.d]+'/month before credits, '+s.rentNeed[s.d]+' households over budget. Current funded taxes imply +$'+q.monthly+'/month at renewal.';
 }
 const i=s.proposal;
 by('bondVote').innerHTML=!finished&&i===5?bondSummary(s.d):'';
 renderBudgetDesk();
 by('plan').textContent=s.lost?'Voters replaced this council after year '+s.lost.y+'.':finished?'Your council term is complete.':i===null?'Compare the town-hall proposals, bring your own, or save this year’s funds.':policies[i].name+' · '+((infrastructureBondPolicy(i)||contributionPolicy(i)||infrastructurePolicy(i)||citywideGrant(i)||i===4||i===15)?c.name:c.names[s.d])+(i===5?' · borrow $'+BOND.principal+'M at '+rateFor(s.rating):' · '+money(price(i)));
 const gap=finished?0:budgetGap();
 by('advance').textContent=finished?'Read term report':caseRequired()?'Visit Rae’s building →':gap<0?'Balance next year’s budget first':i===null?'Save funds & end year →':(i===5||infrastructureBondPolicy(i))?'Issue bond & end year →':'Fund proposal & end year →';
 by('cards').innerHTML=availablePolicies().map(i=>{const p=policies[i];return '<button class="card" onclick="card('+i+')">'+art(i)+'<span class="tag">'+p.tag+(i===5?' · $'+BOND.principal+'M issue':' · '+money(price(i)))+'</span><h3>'+p.name+'</h3><p>'+p.summary+'</p></button>'}).join('');
 renderAtlas();window.paintScenes?.();window.drawCity?.(s.d,s.newHomes,{level:s.level,names:c.names,queue:s.queue});save();
}
// Debt service and coverage by year under the current levers, assuming no
// later votes. Years after the term are marked; the levy ends with the term.
function bondSchedule(issues,first,last){
 const rows=[];
 for(let year=first;year<=last;year++){
  const b=cityBudget(s,year,{bonds:issues});
  rows.push('<tr><th scope="row">'+year+(year>city().years?'*':'')+'</th><td>'+money(b.ds)+'</td><td>'+coverageText(b.coverage)+'</td><td>'+money(b.deposit)+'</td></tr>');
 }
 return '<div class="bond-scroll"><table class="bond-table"><caption>All issues · today’s tax rate and service level</caption><thead><tr><th>Year</th><th>Debt service</th><th>Coverage</th><th>To housing¹</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div><p class="bond-note">¹ Deposit to the housing fund after core services, bonds and committed services.'+(last>city().years?' *After this council’s term.':'')+'</p>';
}
function floorOf(state){return Math.min(RATING_FLOOR[state.rating],RATING_FLOOR.A)}
function bondMath(d){
 const c=city(),b=newBond(s.year,d,s.rating,s.bonds),base=cityBudget(s,s.year+1),withBond=cityBudget(s,s.year+1,{bonds:[...s.bonds,b]});
 const mills=millsForCoverage(s,withBond,floorOf(s));
 return {c,b,base,withBond,mills,interest:round3(b.payment*b.term-b.principal),indicated:indicatedRating(withBond,s.cash+withBond.deposit)};
}
function bondTaxMessage(b,c){
 if(!b.dedicatedTax)return 'The first issue uses existing general revenue for debt service, leaving less for housing.';
 return 'Another issue is still being repaid. This vote adds a dedicated property tax of '+money(b.payment)+' each year for '+b.term+' years. A property assessed at $200,000 pays about $'+Math.round(b.payment*200000/c.taxBaseMillions)+' more per year. Higher bills reduce approval and can reach renters at renewal.';
}
function bondSummary(d){
 const {c,b,base,withBond,mills,indicated}=bondMath(d);
 return '<div class="bond-panel"><b>What this vote buys</b><p>Borrow $'+b.principal+'M at '+rateFor(s.rating)+' ('+s.rating+' rating) for '+BOND.homes+' apartments in '+c.names[d]+', opening in year '+(s.year+2)+'. The general fund owes '+money(b.payment)+' a year for '+b.term+' years. '+bondTaxMessage(b,c)+'</p><p>Next year debt service rises from '+money(base.ds)+' to '+money(withBond.ds)+', coverage from '+coverageText(base.coverage)+' to '+coverageText(withBond.coverage)+', and the housing deposit from '+money(base.deposit)+' to '+money(withBond.deposit)+'.'+(indicated!==s.rating?' At today’s tax rate, agencies would see a '+indicated+' credit.':'')+(mills?' Keeping coverage at '+floorOf(s)+'× takes about +'+mills+' mills or equivalent service cuts.':'')+'</p></div>';
}
function bondPreview(){
 const {c,b,base,withBond,mills,interest,indicated}=bondMath(s.d),issues=[...s.bonds,b],first=s.year+1,last=Math.min(s.year+6,c.years+2);
 const per100k=b.payment*100000/c.taxBaseMillions;
 return '<section class="bond-panel"><h3>What are taxpayers buying?</h3><p><b>$'+b.principal+'M to build · '+money(interest)+' interest · '+money(round3(b.payment*b.term))+' repaid over '+b.term+' years</b></p><p>Issue '+issues.length+' would fund '+BOND.homes+' apartments in '+c.names[s.d]+' in year '+(s.year+2)+'. Investors price the bond at the city’s '+s.rating+' rating: '+rateFor(s.rating)+' a year, fixed. The first payment is due in year '+first+', ahead of every housing program.</p><h3>Who pays?</h3><p>'+bondTaxMessage(b,c)+'</p><h3>What about the credit rating?</h3><p>Coverage next year: '+coverageText(base.coverage)+' → '+coverageText(withBond.coverage)+'. '+(indicated!==s.rating&&RATINGS.indexOf(indicated)>RATINGS.indexOf(s.rating)?'That is below the '+s.rating+' floor, so expect a downgrade to '+RATINGS[RATINGS.indexOf(s.rating)+1]+' and pricier future borrowing unless you raise taxes or cut services'+(mills?' (about +'+mills+' mills)':'')+'.':'That stays within the '+s.rating+' range.')+'</p>'+bondSchedule(issues,first,last)+'</section>';
}
function ledger(){
 const c=city(),issued=s.bonds.length,through=Math.min(s.year,c.years),first=through+1;
 const list=s.bonds.map((b,k)=>'<li>Issue '+(k+1)+' · '+c.names[b.d]+' · Year '+b.year+' · '+b.rating+' at '+(b.rate*100).toFixed(2)+'%<br>'+(b.legacy?'Earlier five-payment issue':b.purpose==='infrastructure'?infrastructurePlans[b.project].name:BOND.homes+' apartments')+' · '+money(b.payment)+' a year, years '+(b.year+1)+'–'+(b.year+b.term)+' · '+money(round3(bondBalance(b,through)))+' still owed</li>').join('');
 const last=issued?Math.min(Math.max(...s.bonds.map(b=>b.year+b.term)),first+7):0;
 openModal('<div class="eyebrow">CITY TREASURY</div><h2>Housing bond ledger</h2><p>City credit rating: '+ratingBadge(s.rating)+' · New bonds cost '+rateFor(s.rating)+'.</p>'+(issued?'<p>'+issued+' issue'+(issued===1?'':'s')+' · '+money(round3(sum(s.bonds.map(b=>b.principal))))+' borrowed · <b>'+money(outstanding(s,through))+' principal still owed</b>.</p><ul>'+list+'</ul>'+(last>=first?bondSchedule(s.bonds,first,last):'<p>All scheduled payments are complete.</p>'):'<p>The city has issued no municipal bonds. Open the housing capital bond card to see what the first project would cost.</p>')+'<p><button class="link" onclick="openBudget()">Open the city budget ↗</button></p>');
}
function card(i){
 if(citywideGrant(i)){preservationHearing();return;}
 const c=city(),p=policies[i],why=reason(i);
 let trade=p.trade;
 if(i===2&&s.level===2)trade='Each district has one candidate site. In '+c.names[s.d]+', '+(c.zoning[s.d]?'the plan is expected to yield '+c.zoning[s.d]+' affordable homes next year.':'the expected rents cannot cover construction. The council can rezone, but the builder will wait.');
 if((i===4||i===5||i===15)&&s.year<c.years){
  const next=nextBudget(s,i);
  trade+=' Under this vote, next year’s taxes above the year-1 level would total '+money(next.taxAbove)+'. At renewal, that implies an extra $'+rentQuote(s.d,next.taxAbove).monthly+' per month for the example apartment in '+c.names[s.d]+'. Next year’s housing deposit would be '+money(next.deposit)+' with debt service coverage of '+coverageText(next.coverage)+'.';
 }
 if(i===2){const f=zoningFeasibility(s,s.d);trade+=' Current contribution: '+money(f.rate)+' per modeled affordable home. '+(f.feasible?f.homes+' homes and '+money(f.contribution)+' restricted receipts upon opening.':'No construction is feasible under current terms.');}
 if(infrastructureBondPolicy(i)){const b=infrastructureBond(s,i),next=nextBudget(s,i);trade+=' Borrow '+money(b.principal)+' at earned '+b.rating+' rating ('+rateFor(b.rating)+'); annual debt service '+money(b.payment)+', projected coverage '+coverageText(next.coverage)+'. '+bondTaxMessage(b,c);}
 if(infrastructurePolicy(i))trade+=' Restricted capital reserve: '+money(s.infrastructureReserve||0)+'. Applied to this project: '+money(infrastructureCapitalShare(s,i))+'.';
 if(contributionPolicy(i))trade+=' '+c.names.map((name,d)=>{const f=zoningFeasibility(s,d,contributionRates[i]);return name+': '+f.homes+' potential homes, '+money(f.contribution)+' upon opening';}).join(' · ')+'.';
 if(i===16)trade+=' The '+money(price(16))+' appropriation covers '+rentQuote(s.d).cases+' modeled households in '+c.names[s.d]+'.';
 if(i===0)trade+=' This year the search team can match up to '+s.listings[s.d]+' households here. After leases are signed, up to '+Math.ceil(c.vacancies[s.d]/3)+' listings return each year.';
 if(i>=12&&i<=14)trade+=" With current cases in "+c.names[s.d]+", this vote can help "+searchCapacity(i,s.d)+" families sign a lease.";
 if(i===2&&zoningMoves(s,s.d)&&c.zoning[s.d])trade+=' The site includes '+zoningMoves(s,s.d)+' occupied affordable homes. Their households would join the urgent list immediately.';
 if(i===1&&s.land[s.d])trade='Your secured site brings the city cost down to $2M. In two years it delivers 42 homes, with 30 available to households on the urgent list.';
 openModal(art(i)+'<div class="eyebrow">'+p.tag+'</div><h2>'+p.name+'</h2><b>'+(i===5?'$'+BOND.principal+'M borrowed at '+rateFor(s.rating):money(price(i))+' upfront')+' · '+p.timing+'</b><p>'+p.desc+'</p><h3>What could happen?</h3><p>'+trade+'</p>'+(i===5&&s.year<=c.years?bondPreview():'')+(p.url?'<p><a target="_blank" rel="noopener" href="'+p.url+'">Read the real policy ↗</a></p>':'')+'<button class="primary" id="choose" '+(why?'disabled':'')+'>'+(why||'Propose for '+((infrastructureBondPolicy(i)||contributionPolicy(i)||infrastructurePolicy(i)||citywideGrant(i)||i===4||i===15)?c.name:c.names[s.d]))+'</button>');
 by('choose').onclick=()=>{s.proposal=i;s.alternative=null;by('dialog').close();render()};
}
function graduation(){
 if(s.level!==1||!s.unlocked)return;
 if(caseRequired()){boilerCase();return;}
 openModal(parade+'<div class="eyebrow">CITY 2 UNLOCKED</div><h2>Grandhaven elected you!</h2><p>You earned a housing goal in Bayfield. A bigger city now needs your housing council.</p><p><b>Five neighborhoods · $9M opening budget · Four new policies</b></p><p>Secure vacant land, buy occupied apartments, fund building operations, or pair homes with support services. Your Bayfield record travels with you. Grandhaven has its own budget.</p><button class="primary" id="enter">Take office in Grandhaven →</button>');
 by('enter').onclick=()=>{
  if(s.level!==1||!s.unlocked)return;
  const previous=s;s=initial(2);s.bayfield={year:previous.year,need:housingNeed(previous),stock:previous.stock,history:previous.history,research:previous.research,debt:remainingDebt(previous)};
  by('dialog').close();render();window.scrollTo?.(0,0);
 };
}
function campaign(){
 if(s.level===1){openModal('<div class="eyebrow">CITY CAMPAIGN</div><h2>Next stop, Grandhaven</h2><p>Meet any one of Bayfield’s three housing goals at the end of a year to earn a seat on Grandhaven’s council. The seat stays unlocked if you choose to finish your Bayfield term.</p><p>Grandhaven has five districts, a ten-year term and four additional policy choices.</p>');return}
 const b=s.bayfield;
 openModal(parade+'<div class="eyebrow">YOUR CAMPAIGN</div><h2>Bayfield graduate</h2>'+(b?'<p>You left Bayfield with '+b.stock+' affordable homes and '+b.need+' households needing help after '+(b.year-1)+' years.'+(Number.isFinite(b.debt)?' Bayfield’s taxpayers still owed $'+b.debt+'M in scheduled bond payments.':'')+'</p><details><summary>Bayfield council record</summary>'+b.history.map(entry).join('')+researchList(b.research)+'</details>':'')+'<p>Your new assignment is to finish Grandhaven’s ten-year term with any one housing goal met.</p>');
}
function yearEnd(){
 if(caseRequired()){boilerCase();return;}
 if(s.year>city().years){report();return}
 if(budgetGap()<0){openBudget();return}
 if(constructionVisit())return;
 if(infrastructureVisit())return;
 const other=s.alternative,comparison=other?forecast(other[0],other[1]).immediate:null;
 const alternativeName=other?motionTitle(other[0],other[1]):'';
 const before=yearVisualSnapshot(s,s.year);
 const result=advanceSimulation();if(!result)return;
 result.record.visual={before,after:yearVisualSnapshot(s,Math.min(result.record.y+1,city().years))};
 s.alternative=null;
 const r=result.record;
 if(comparison)r.notes.push('Had you chosen '+alternativeName+', this year would end with '+comparison.need+' households waiting and '+comparison.homes+' affordable homes. Your vote produced '+housingNeed(s)+' waiting and '+s.stock+' homes.');
 render();
 showYearScene();
}
function entry(h){
 const signed=n=>n>0?'+'+n:String(n);
 return '<div class="report"><h3>Year '+h.y+' · '+h.title+'</h3><b>'+h.place+'</b>'+(Number.isFinite(h.needChange)?'<div class="changes"><span>'+signed(h.stockChange)+' affordable homes</span><span>'+signed(h.needChange)+' needing help</span></div>':'')+h.notes.map(n=>'<p>'+n+'</p>').join('')+'</div>';
}
function report(){
 const c=city(),done=completedYears(s),scores=goals(s,done),won=!s.lost&&scores.some(g=>g.met);
 const title=s.lost?'Voters chose a new council':won?(s.level===2?'Grandhaven met its housing goal!':'Bayfield met its goal!'):'The housing challenge continues';
 const lostText=s.lost?'<div class="bond-panel"><b>Election after year '+s.lost.y+': '+s.lost.approval+'% approval</b><p>The council needed '+WIN_APPROVAL+'%. Here is what residents were reacting to:</p>'+approvalTable()+'</div>':'';
 openModal((won?parade:'')+'<div class="eyebrow">CITY '+s.level+' · TERM REPORT</div><h2>'+title+'</h2>'+lostText+'<p>Housing goals met: '+(scores.filter(g=>g.met).map(g=>g.name).join(', ')||'none')+'.</p><div class="goal-list">'+goalPanel()+'</div><p>You began with '+sum(c.need)+' households needing help. You finished with <b>'+housingNeed(s)+'</b> against a goal of '+c.goal+' or fewer.</p>'+c.names.map((n,d)=>'<p>'+n+' · '+c.need[d]+' → '+(s.need[d]+s.rentNeed[d])+' households in need.</p>').join('')+'<p>'+s.stock+' affordable homes remain. '+sum(s.queue.map(q=>q.n))+' homes are still to open. '+sum(c.names.map((_,d)=>corridor(s,d,done).overflow))+' peak trips exceed road capacity citywide.</p><p>Housing fund: '+money(s.cash)+'. Credit rating: '+s.rating+'. Bond principal still owed: '+money(outstanding(s,done))+', with '+money(debtService(done+1,s.bonds))+' of debt service due next year.'+(s.services?' Service funding continues at $1M per year.':'')+' Tax rate: '+s.taxRate+' mills (bills '+billText(cityBudget(s,done).billChange)+' vs. year 1)'+(s.serviceCut?', services cut '+Math.round(s.serviceCut*100)+'%':'')+'. Final approval: '+s.approval+'%.</p>'+(s.elections.length?'<p>Elections: '+s.elections.map(e=>'year '+e.y+' · '+e.approval+'% · '+(e.won?'won':'lost')).join(' · ')+'.</p>':'')+'<p>Which neighborhood gained the most? Who still needs help? Who paid for it?</p>'+(s.level===1&&s.unlocked&&!s.lost?'<button class="primary" onclick="graduation()">Enter Grandhaven →</button>':'<button class="primary" onclick="restartDialog()">Replay this city</button>'));
}
by('guide').onclick=()=>{const c=city();openModal('<div class="eyebrow">FIELD GUIDE · CITY '+s.level+'</div><h2>Welcome to '+c.name+'</h2><p>'+by('mission').textContent+'</p><p>Hear two competing proposals each year or bring a different policy from the workshop. One goal earns a win. Net stock counts affordable apartments after losses. Closures avoided compares real losses in your city with what would have closed through the same year if you had taken no action. One vote advances a year. Closing the results returns you to the map. Cranes mark funded homes under construction. When those homes open, check the district’s road capacity. If the new trips exceed it, your council can hear transit proposals.</p><p>The city starts with $'+c.cash+'M. Each later budget receives $'+c.revenue+'M before levies and commitments. One more household per district needs help each year. Every second year, some unrepaired homes close.</p><p>Each district tracks eight additional households renting without assistance. Their monthly cushions after essentials range from $1 to $40. At annual renewal, owners of an example $200,000-per-unit property recover 25%, 50% or 75% of the extra tax through rent, depending on local vacancies. Rent pressure falls at renewal when taxes fall. These are fictional assumptions. City costs, residents and project outcomes are fictional. Each card links to its real policy source.</p><button class="primary" onclick="openArchive()">Explore the program library →</button>')};
function htmlText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function researchList(filed=[]){return filed?.length?'<h3>Program research</h3>'+filed.slice().reverse().map(r=>'<p>Year '+r.year+' · <a target="_blank" rel="noopener" href="'+htmlText(r.url)+'">'+htmlText(r.name)+'</a> · '+htmlText(r.status)+'</p>').join(''):''}
function minutes(){openModal('<h2>Council minutes</h2>'+researchList(s.research)+(s.history.length?s.history.slice().reverse().map(entry).join(''):'<p>Your first vote will appear here.</p>'))}
window.fileResearch=function(record){const verified=(window.CATALOG||[]).find(r=>r.url===record.url);if(!verified)return;if(!s.research.some(r=>r.url===verified.url))s.research.push({year:Math.min(s.year,city().years),url:verified.url,name:verified.name,status:verified.status});save();minutes()};
function restartDialog(){
 openModal('<h2>Replay '+city().name+'?</h2><p>This replaces this city’s saved council term. Earned city access stays unlocked.</p><button class="primary" id="confirmReset">Replay this city</button>');
 by('confirmReset').onclick=()=>{const previous=s;s=initial(s.level);s.unlocked=previous.unlocked;s.bayfield=previous.bayfield;by('dialog').close();render()};
}
by('debt').onclick=ledger;by('advance').onclick=yearEnd;by('history').onclick=minutes;by('reset').onclick=restartDialog;by('reset').textContent='Replay this city';by('close').onclick=()=>by('dialog').close();render();
document.querySelector('.policies details')?.addEventListener('toggle',()=>window.paintScenes?.());

by('dialog').addEventListener('close',()=>by('modal').querySelector('audio')?.pause());
