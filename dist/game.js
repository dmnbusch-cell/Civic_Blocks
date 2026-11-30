const by=id=>document.getElementById(id);
const art=i=>'<canvas data-policy="'+i+'" aria-hidden="true"></canvas>';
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
 by('year').textContent=finished?'TERM COMPLETE':'YEAR '+s.year+' / '+c.years;
 by('mission').textContent=s.level===1?'Earn Grandhaven’s invitation by reaching any one of the three housing goals.':'Meet any one housing goal at the end of your ten-year term.';
 by('routeLabel').innerHTML=goalPanel();
 by('hearing').innerHTML=finished?'':'<div><div class="eyebrow">THIS YEAR’S TOWN HALL</div><h2>'+hearingAgenda().title+'</h2></div><button class="primary" onclick="hearing()">Compare proposals →</button>';
 by('destination').textContent=s.level===2?'★ Bayfield graduate':s.unlocked?'★ Enter Grandhaven →':'Next city · Grandhaven';
 by('destination').onclick=s.level===1&&s.unlocked?graduation:campaign;
 const fundedYear=Math.min(s.year,c.years),taxBudget=s.fundedBudget?.year===fundedYear?s.fundedBudget:bondBudget(fundedYear);
 by('debt').textContent=s.bonds.length?'Bond ledger · $'+taxBudget.due+'M due in year '+fundedYear+' · $'+taxBudget.extraTax+'M extra tax':'Housing bond ledger';
 by('mapTitle').textContent=c.name+' city map';
 by('citymap').setAttribute('aria-label','Illustrated map of '+c.name+'. Use the district buttons to explore.');
 const stats=[['$','TREASURY',money(s.cash),'#f8e2ad'],['⌂','AFFORDABLE HOMES',s.stock,'#d7e3c7'],['♧','HOUSEHOLDS IN NEED',housingNeed(s),'#f3d3bd'],['▥','HOMES IN PIPELINE',sum(s.queue.map(q=>q.n)),'#d3dfeb']];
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
 by('plan').textContent=finished?'Your council term is complete.':i===null?'Compare the town-hall proposals, bring your own, or save this year’s funds.':policies[i].name+' · '+((i===4||i===15)?c.name:c.names[s.d])+(i===5?' · borrow $4M, repay $5M':' · '+money(price(i)));
 by('advance').textContent=finished?'Read term report':i===null?'Save funds & end year →':i===5?'Issue bond & end year →':'Fund proposal & end year →';
 by('cards').innerHTML=availablePolicies().map(i=>{const p=policies[i];return '<button class="card" onclick="card('+i+')">'+art(i)+'<span class="tag">'+p.tag+(i===5?' · $4M issue':' · '+money(price(i)))+'</span><h3>'+p.name+'</h3><p>'+p.summary+'</p></button>'}).join('');
 renderAtlas();window.paintScenes?.();window.drawCity?.(s.d,s.newHomes,{level:s.level,names:c.names,queue:s.queue});save();
}
function bondSchedule(issues,first,last){
 const rows=[];
 for(let year=first;year<=last;year++){
  const b=bondBudget(year,issues);
  rows.push('<tr><th scope="row">'+year+(year>city().years?'*':'')+'</th><td>$'+b.due+'M</td><td>$'+b.extraTax+'M</td><td>$'+b.free+'M</td></tr>');
 }
 return '<div class="bond-scroll"><table class="bond-table"><caption>All issues combined · annual city budget</caption><thead><tr><th>Year</th><th>Bond payments</th><th>Extra tax</th><th>Left for housing¹</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div><p class="bond-note">¹ New money after bonds and committed services. Existing savings carry forward separately.'+(last>city().years?' *After this council’s term. The temporary housing levy ends with the term.':'')+'</p>';
}
function bondSummary(d){
 const first=s.year+1,base=bondBudget(first),withBond=bondBudget(first,[...s.bonds,{year:s.year,d}]);
 const marginalTax=withBond.extraTax-base.extraTax;
 const bill=marginalTax*100000/city().taxBaseMillions;
 return '<div class="bond-panel"><b>What this vote buys</b><p>Borrow $4M for 22 apartments in '+city().names[d]+', opening in year '+(s.year+2)+'. Repay $4M principal plus $1M interest in five $1M annual payments, years '+first+'–'+(s.year+5)+'.</p><p>Existing housing revenue pays first. The city collects extra property tax for any shortfall. Next year this issue uses $'+(base.free-withBond.free)+'M that could fund other housing and adds $'+bill+' per $100,000 of taxable assessed value to the property-tax bill.</p></div>';
}
function bondPreview(){
 const c=city(),year=s.year,issues=[...s.bonds,{year,d:s.d}],first=year+1,last=year+5;
 const before=bondBudget(first),after=bondBudget(first,issues);
 const per100k=100000/c.taxBaseMillions;
 return '<section class="bond-panel"><h3>What are taxpayers buying?</h3><p><b>$4M to build · $1M interest · $5M total repaid</b></p><p>Issue '+issues.length+' would fund 22 apartments in '+c.names[s.d]+' in year '+(year+2)+'. Investors pay for construction now. The first city payment comes due in year '+first+'.</p><h3>What changes next year?</h3><p>Annual payments on all bonds rise from <b>$'+before.due+'M to $'+after.due+'M</b>. New money available for other housing votes goes from $'+before.free+'M to $'+after.free+'M. The extra property tax goes from $'+before.extraTax+'M to $'+after.extraTax+'M.</p>'+bondSchedule(issues,first,last)+'<p>On the game’s fixed $'+c.taxBaseMillions.toLocaleString()+'M taxable property base, each $1M surcharge costs <b>$'+per100k+' per $100,000 of assessed value</b> that year. With this vote, next year’s total surcharge is $'+(per100k*after.extraTax)+' per $100,000. Estimates assume no later votes.</p></section>';
}
function ledger(){
 const issued=s.bonds.length,remaining=remainingDebt(),first=Math.min(s.year,city().years)+1;
 const list=s.bonds.map((b,k)=>'<li>Issue '+(k+1)+' · '+city().names[b.d]+' · Year '+b.year+'<br>22 apartments · Payments in years '+(b.year+1)+'–'+(b.year+5)+'</li>').join('');
 const last=issued?Math.max(...s.bonds.map(b=>b.year+5)):0;
 openModal('<div class="eyebrow">CITY TREASURY</div><h2>Housing bond ledger</h2>'+(issued?'<p>'+issued+' issue'+(issued===1?'':'s')+' financed '+(22*issued)+' apartments. Investors lent $'+(4*issued)+'M. Total interest over the life of these bonds is $'+issued+'M.</p><p><b>$'+(5*issued-remaining)+'M paid · $'+remaining+'M still to pay</b></p><ul>'+list+'</ul>'+(last>=first?bondSchedule(s.bonds,first,last):'<p>All scheduled payments are complete.</p>'):'<p>The city has issued no housing bonds. Open the housing capital bond card to see what the first project would cost.</p>'));
}
function card(i){
 const c=city(),p=policies[i],why=reason(i);
 let trade=p.trade;
 if(i===2&&s.level===2)trade='Each district has one candidate site. In '+c.names[s.d]+', '+(c.zoning[s.d]?'the plan is expected to yield '+c.zoning[s.d]+' affordable homes next year.':'the expected rents cannot cover construction. The council can rezone, but the builder will wait.');
 if(i===4||i===5||i===15){
  const issues=i===5?[...s.bonds,{year:s.year,d:s.d}]:s.bonds;
  const next=s.year+1;
  const levy=next<=c.years&&(i===4||(s.levy&&i!==15));
  const obligations=bondBudget(next,issues);
  const tax=Number(levy)+Math.max(0,obligations.due+obligations.service-c.revenue-Number(levy));
  trade+=' Under this vote, next year’s combined levy and surcharge would be $'+tax+'M. At renewal, that implies an extra $'+rentQuote(s.d,tax).monthly+' per month for the example apartment in '+c.names[s.d]+'.';
 }
 if(i===16)trade+=' The '+money(price(16))+' appropriation covers '+rentQuote(s.d).cases+' modeled households in '+c.names[s.d]+'.';
 if(i===0)trade+=' This year the search team can match up to '+s.listings[s.d]+' households here. After leases are signed, up to '+Math.ceil(c.vacancies[s.d]/3)+' listings return each year.';
 if(i>=12&&i<=14)trade+=" With current cases in "+c.names[s.d]+", this vote can help "+searchCapacity(i,s.d)+" families sign a lease.";
 if(i===2&&zoningMoves(s,s.d)&&c.zoning[s.d])trade+=' The site includes '+zoningMoves(s,s.d)+' occupied affordable homes. Their households would join the urgent list immediately.';
 if(i===1&&s.land[s.d])trade='Your secured site brings the city cost down to $2M. In two years it delivers 42 homes, with 30 available to households on the urgent list.';
 openModal(art(i)+'<div class="eyebrow">'+p.tag+'</div><h2>'+p.name+'</h2><b>'+(i===5?'$4M borrowed':money(price(i))+' upfront')+' · '+p.timing+'</b><p>'+p.desc+'</p><h3>What could happen?</h3><p>'+trade+'</p>'+(i===5&&s.year<=c.years?bondPreview():'')+'<p><a target="_blank" rel="noopener" href="'+p.url+'">Read the real policy ↗</a></p><button class="primary" id="choose" '+(why?'disabled':'')+'>'+(why||'Propose for '+((i===4||i===15)?c.name:c.names[s.d]))+'</button>');
 by('choose').onclick=()=>{s.proposal=i;s.alternative=null;by('dialog').close();render()};
}
function graduation(){
 if(s.level!==1||!s.unlocked)return;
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
 if(s.year>city().years){report();return}
 const other=s.alternative,comparison=other?forecast(other[0],other[1]).immediate:null;
 const alternativeName=other?motionTitle(other[0],other[1]):'';
 const result=advanceSimulation();if(!result)return;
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
 const c=city(),scores=goals(s,c.years),won=scores.some(g=>g.met);
 openModal((won?parade:'')+'<div class="eyebrow">CITY '+s.level+' · TERM REPORT</div><h2>'+(won?(s.level===2?'Grandhaven met its housing goal!':'Bayfield met its goal!'):'The housing challenge continues')+'</h2><p>Housing goals met: '+(scores.filter(g=>g.met).map(g=>g.name).join(', ')||'none')+'.</p><div class="goal-list">'+goalPanel()+'</div><p>You began with '+sum(c.need)+' households needing help. You finished with <b>'+housingNeed(s)+'</b> against a goal of '+c.goal+' or fewer.</p>'+c.names.map((n,d)=>'<p>'+n+' · '+c.need[d]+' → '+(s.need[d]+s.rentNeed[d])+' households in need.</p>').join('')+'<p>'+s.stock+' affordable homes remain. '+sum(s.queue.map(q=>q.n))+' homes are still to open. '+sum(c.names.map((_,d)=>corridor(s,d,c.years).overflow))+' peak trips exceed road capacity citywide. Treasury balance: '+money(s.cash)+'. Remaining bond payments: $'+remainingDebt()+'M.'+(s.services?' Service funding continues at $1M per year.':'')+'</p><p>Which neighborhood gained the most? Who still needs help?</p>'+(s.level===1&&s.unlocked?'<button class="primary" onclick="graduation()">Enter Grandhaven →</button>':'<button class="primary" onclick="restartDialog()">Replay this city</button>'));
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
