// Each hearing is a choice between two residents' priorities. Both proposals
// are ordinary game actions and use the same settlement rules as the workshop.
const agendas=[
 {title:'A lease today or a building that lasts?',a:[0,1],b:[3,2],voices:['“I have a voucher. I need help finding a landlord before it expires.”','“We already have homes. If the roof fails inspection, where do we go?”']},
 {title:'Build on this site or repair the apartments already here?',a:[2,2],b:[3,2],voices:['“More families could live here once the new building opens.”','“I live on the site now. Where will I go during construction?”']},
 {title:'Borrow now or pay for construction from savings?',a:[5,0],b:[1,0],voices:['“Borrowing leaves cash for other needs today.”','“Our kids will inherit those payments. Can we use the money we have?”']},
 {title:'Raise housing taxes or help renters this year?',a:[4,0],b:[0,0],voices:['“A levy could fund several projects after this year.”','“I need an apartment this year. A future budget cannot sign my lease.”']},
 {title:'Buy a vacant site or keep current tenants in place?',a:[7,2],b:[9,3],voices:['“Land is available now. If we secure it, we can build more later.”','“The owner is selling our building now. We could lose our homes.”']},
 {title:'Pay the building’s bills or fix it for good?',a:[6,2],b:[3,2],voices:['“More apartments could stay open through the next inspections.”','“What happens to us when the operating contract runs out?”']},
 {title:'Fund support services or build with tax credits?',a:[8,4],b:[1,4],voices:['“A home near my support team would help me stay housed.”','“We need more homes, and we still need room in next year’s budget.”']}
];
function hearingAgenda(){
 if(preservationOpen(s)&&!s.preservationIntroduced)return {preservation:true,title:'How should the city preserve affordable homes?',candidates:[[null,s.d]]};
 const districtAccess=city().names.findIndex((_,d)=>accessChoices(s,d).length);
 if(districtAccess>=0){
  const d=districtAccess,choices=accessChoices(s,d).filter(i=>policies[i].cost<=s.cash);
  if(choices.length<3)choices.push(null);
  const voices={25:'“My sister looks after my daughter across the hall. I want to come back.”',26:'“A downstairs apartment would keep me in the building.”',27:'“I would take a nearby apartment if the rent stays the same.”',null:'“Waiting saves cash, but the stairs are still there.”'};
  return {access:true,district:d,title:'06 · A way back to the third floor',causeText:accessLines(s.access[d]).join(' ')+' Interview the residents before choosing a plan.',candidates:choices.map(i=>[i,d]),voices:choices.map(i=>voices[i])};
 }
 const blockUnderRepair=city().names.findIndex((_,d)=>repairHouseholds(s,d)>0);
 if(blockUnderRepair>=0){
  const d=blockUnderRepair,homes=repairHouseholds(s,d);
  const choices=s.cash>=policies[23].cost?[23,24]:[24,null];
  const voices={23:'“My father cooks for his diabetes. We need a kitchen while the pipes are out.”',24:'“My neighbor walks my son to school. Can we stay here while the crew works?”',null:'“Can we wait? The building still has to pass inspection.”'};
  return {title:'03 · Where do residents live during repairs?',district:d,repair:true,causeText:city().names[d]+' has '+homes+' occupied homes on one plumbing job. '+(choices.includes(23)?'Council has funds for temporary apartments.':'Temporary apartments would cost $500,000, more than the city has available.'),candidates:choices.map(i=>[i,d]),voices:choices.map(i=>voices[i])};
 }
 const district=city().names.findIndex((_,d)=>pilotPending(s,d));
 if(district>=0){
  const choices=[20,21,22].filter(i=>policies[i].cost<=s.cash);
  const voices={20:'“My shift ends at eleven. Keep the last bus on the timetable.”',21:'“Our plant can pay for a shuttle for our workers.”',22:'“The morning buses fill up. Can we afford to keep those runs?”',null:'“We can leave the agreement open and save this year’s cash.”'};
  if(choices.length===1)choices.push(null);
  return {title:'The pilot’s last bus',district,pilot:true,cause:city().names[district]+' lost its extra buses. '+corridor(s,district,s.year).overflow+' peak trips now exceed capacity. Compare who gets a ride home after work.',candidates:choices.map(i=>[i,district]),voices:choices.map(i=>voices[i])};
 }
 const infra=infrastructureChoices(s).filter(i=>policies[i].cost-infrastructureCapitalShare(s,i)<=s.cash);
 const infraBonds=infrastructureBondChoices(s);
 if(infra.length||infraBonds.length){const first=infra[0]??infrastructureBasePolicy(infraBonds[0]);const ids=[...infra.filter(i=>i===first),...infraBonds.filter(i=>infrastructureBasePolicy(i)===first)].concat(null);return {title:'Can city infrastructure keep pace with housing?',district:s.d,infrastructure:true,causeText:infrastructureSurvey(s).filter(r=>r.gap).map(r=>r.name+': '+r.gap+' over capacity').join(' · '),candidates:ids.map(i=>[i,s.d]),voices:ids.map(i=>i===null?'“Keep funds available for housing; capacity pressure remains.”':policies[i].trade)};}
 const contributions=contributionChoices(s);
 if(contributions.length&&infrastructureSurvey(s).some(r=>r.gap)&&!(s.history||[]).some(h=>(h.actions||[h]).some(a=>contributionPolicy(a.i)))){const ids=contributions.slice(0,2).concat(null);return {title:'Can developers help finance growth?',district:s.d,causeText:'Contribution receipts are restricted to infrastructure and collected only at project opening. Higher requirements can prevent private development.',candidates:ids.map(i=>[i,s.d]),voices:ids.map(i=>i===null?'Keep existing terms.':policies[i].summary)};}
 const previous=s.history.at(-1);
 const last=previous?.actions||[previous||{}];
 const financed=last.find(a=>[5,20,22].includes(a.i));
 if(financed && s.rating!=='B' &&
    (financed.i===5 || nextBudget(s,null).deposit<1)){
  const d=financed.d??Math.max(0,city().names.indexOf(previous.place));
  const candidates=[[5,d]],voices=['“Can we start another building now? Show us the tax bill before we vote.”'];
  if(s.cash>=(s.land[d]?2:policies[1].cost)){
   candidates.push([1,d]);voices.push('“Use housing cash to close the tax-credit financing gap. What else would that money have paid for?”');
  }
  candidates.push([null,d]);voices.push('“Wait a year. We can keep our funds, but families will wait too.”');
  return {title:'08 · How should we pay for the next homes?',district:d,finance:true,
   causeText:'Debt payments and transit contracts have first claim on the budget. Compare financing another building with waiting a year.',candidates,voices};
 }
 for(const vote of last.filter(a=>a.i===0)){
  const d=vote.d??city().names.indexOf(previous.place);
  if(d>=0&&sum(s.searchCases[d])){
   const choices=[12,13,14].filter(i=>searchCapacity(i,d)&&policies[i].cost<=s.cash);
   if(choices.length){
    const voices={12:'“The owner has an empty apartment. Can someone walk her through the paperwork?”',13:'“We can pay our share of the rent. We still need the deposit to pick up the keys.”',14:'“I want to keep my school and my dad needs to get to his shift.”'};
    const candidates=choices.map(i=>[i,d]),lines=choices.map(i=>voices[i]);
    if(candidates.length===1){candidates.push([null,d]);lines.push('“We could save this year’s funds and leave these cases open.”')}
    return {title:'They have vouchers. What is keeping them from moving?',causeText:city().names[d]+' case review: '+searchSummary(d)+'. Each count is a different group of families.',candidates,voices:lines,district:d,search:true};
   }
  }
 }
 if(previous?.rentDelta?.some(n=>n>0)){
  const d=s.rentNeed.indexOf(Math.max(...s.rentNeed)), candidates=[],voices=[];
  if(rentQuote(d).cases&&rentQuote(d).creditDollars/1000000<=s.cash){
   candidates.push([16,d]);voices.push('“Our landlord sent the renewal. A credit could cover what we are short this year.”');
  }
  if(s.levy){
   candidates.push([15,d]);voices.push('“End the levy next year. Check whether bond payments will still require extra tax.”');
  }
  candidates.push([null,d]);voices.push('“Keep the current budget available for housing projects.”');
  if(candidates.length>1)return {title:'The city raised money. Who can still afford the rent?',rent:true,district:d,causeText:previous.rentEvent+' Compare the effects now and after another renewal.',candidates,voices};
 }
 const block=city().names.findIndex((_,d)=>curbSurvey(s,d).pending);
 if(block>=0)return {title:'Who gets the curb in '+city().names[block]+'?',district:block,curb:true,
  causeText:'The permanent bus lane took two of four loading bays. '+curbReport(s,block),
  candidates:[17,18,19].map(i=>[i,block]),voices:['“Give delivery vans a timed spot. Where will customers park?”','“I can receive the boxes earlier if someone changes my shift.”','“Keep the parking. Our drivers will have to wait for a bay.”']};
 const congested=city().names.map((name,d)=>({d,name,...corridor(s,d,s.year)})).filter(t=>t.overflow>0&&s.trafficKnown[t.d]).sort((a,b)=>b.overflow-a.overflow);
 for(const t of congested){
  const choices=[];
  if(s.busPlan[t.d]===null&&s.busThrough[t.d]<s.year&&s.cash>=price(10))choices.push([10,t.d]);
  if(!s.priorityLane[t.d]&&s.cash>=price(11))choices.push([11,t.d]);
  if(!choices.length)continue;
  if(choices.length===1)choices.push([null,t.d]);
  const voices={10:'“Run more peak buses so I can get to work. The service will need funding again in three years.”',11:'“Give the bus its own lane. My shop will need a different time for deliveries.”',null:'“We can save the money for housing, but commuters will still face this bottleneck.”'};
  return {title:'How should '+t.name+' handle rush hour?',cause:t.trips+' extra peak trips from opened homes, '+t.shift+' already shifted to buses, and '+t.spare+' spare road slots leave '+t.overflow+' trips over capacity.',candidates:choices,voices:choices.map(([i])=>voices[i]),district:t.d};
 }
 if(s.level===1&&s.year===1)return {title:'Build affordable apartments or help families lease today?',causeText:'Harbor Point has a proposed 24-apartment Low-Income Housing Tax Credit (LIHTC) development. Maple Heights has vacant rentals that voucher holders could use now.',candidates:[[1,0],[0,1]],voices:['“Close our funding gap and we can open the apartments in year three.”','“There are families with vouchers looking for homes this week.”']};
 const pool=s.level===1?[0,1,2,3]:[4,5,6,2,1,0,3];
 const start=(s.year-1)%pool.length;
 for(let j=0;j<pool.length;j++){
  const item=agendas[pool[(start+j)%pool.length]];
  const candidates=[item.a,item.b].map(([i,d])=>[i,s.level===2&&item===agendas[1]?1:d]);
  if(candidates.every(([i,d])=>{const old=s.d;try{s.d=d;return !reason(i)}finally{s.d=old}}))
   return {...item,candidates};
 }
 return {title:'Commit future taxes or keep your budget flexible?',candidates:[[5,s.d],[null,s.d]],voices:['“We could start construction now.”','“Our next council needs room to choose.”']};
}
function forecast(i,d,focus=d){
 const live=s;
 try{
  s=structuredClone(live);delete s.seed;s.proposal=i;s.d=d;
  const startClosures=closures(s),last=city().years;
  let immediate;
  while(s.year<=last){
   if(!advanceSimulation())throw new Error('The proposed hearing action is unavailable.');
   const view={bondTax:debtService(live.year+1,s.bonds.filter(b=>b.dedicatedTax)),need:housingNeed(s),rentCases:sum(s.rentNeed),rentBill:s.rentBills[focus],homes:s.stock,lost:closures(s)-startClosures,debt:remainingDebt(s),cash:s.cash,approval:s.approval,rating:s.rating,coverage:s.fundedBudget?.coverage,elections:s.elections.slice(),votedOut:s.lost,searching:sum(s.searchCases[focus]),curb:curbSurvey(s,focus),travel:corridor(s,focus,s.year-1)};
   immediate??=view;
   if(s.year>last)return {immediate,end:view,election:view.elections.find(e=>e.y>=live.year)||null};
  }
 }finally{s=live}
}
function motionTitle(i,d){return i===null?(s.agenda.length?'Keep current agenda':'Carry funds forward'):policies[i].name+' · '+((infrastructureBondPolicy(i)||contributionPolicy(i)||infrastructurePolicy(i)||citywideGrant(i)||i===4||i===15)?city().name:city().names[d])}
function hearing(){
 if(guidedYear()){firstTownHall();return}
 if(s.year>city().years)return;
 const agenda=hearingAgenda(),choices=agenda.candidates;
 if(agenda.preservation){preservationHearing();return;}
 const forecasts=choices.map(([i,d])=>forecast(i,d,agenda.district??d));
 const normal=s.mode==='city';
 const ranges=normal?choices.map(([i,d])=>agendaRange(s,i===null?[]:[{i,d}])):[];
 const row=(label,values)=>'<tr><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 const buttons=choices.map(([i,d],idx)=>'<button class="primary" onclick="pickMotion('+i+','+d+','+idx+')">'+(i===null?'Keep agenda':'Add '+'ABC'[idx])+' →</button>');
 openModal('<img class="council-still" src="art/council.webp" alt="Neighbors gathered for the council hearing"><div class="eyebrow">YEAR '+s.year+' · TOWN HALL</div><h2>'+agenda.title+'</h2>'+((agenda.cause||agenda.causeText)?'<p>'+(agenda.cause||agenda.causeText)+'</p>':'')+choices.map(([i,d],k)=>'<div class="motion"><b>'+('ABC'[k])+' · '+motionTitle(i,d)+'</b><p>'+agenda.voices[k]+'</p>'+(i===5?bondSummary(d):'')+'<button class="secondary" onclick="familyInterview('+d+',0,false,true)">Family interview · '+city().names[d]+'</button></div>').join('')+'<table class="compare"><caption>Each option on its own at today’s tax and service settings. '+(normal?'Housing ranges cover one year of possible local events before fieldwork. Other figures assume no shocks or later votes.':'Classroom projection assumes no later votes or field adjustments.')+'</caption><thead><tr><th>Citywide outcome</th>'+choices.map((_,k)=>'<th>'+('ABC'[k])+'</th>').join('')+'</tr></thead><tbody>'+(agenda.access?row('City cost now',choices.map(([i])=>money(i===null?0:policies[i].cost)))+row('Permanent step-free route',choices.map(([i])=>i===25?'Next year after temporary housing':i===26?'Accepted transfers in 90 days':i===27?'Accepted transfers in 30 days':'Still waiting'))+row('New annual owner expense',choices.map(([i])=>i===25?'$40,000':'$0')):'')+(agenda.repair?row('Nights away per household',choices.map(([i])=>i===23?7:i===24?0:'Work deferred'))+row('Days using a shared kitchen',choices.map(([i])=>i===24?10:i===23?0:'Work deferred'))+row('Work completed',choices.map(([i])=>i===23?'Year '+s.year:i===24?'Year '+(s.year+1):'Unscheduled')):'')+(agenda.finance?row('Dedicated bond tax next year',forecasts.map(f=>money(f.immediate.bondTax)))+row('Annual bond tax on a $200,000 property',forecasts.map(f=>'$'+Math.round(f.immediate.bondTax*200000/city().taxBaseMillions))):'')+(agenda.pilot?row('Late-shift riders with a ride home',forecasts.map(f=>f.immediate.travel.nightServed+' of '+f.immediate.travel.nightDemand))+row('Yearly city cost for this route',choices.map(([i])=>money(i===null?0:policies[i].cost))):'')+(agenda.curb?row('Peak stops without a slot',forecasts.map(f=>f.immediate.curb.shortfall))+row('Peak delivery slots',forecasts.map(f=>f.immediate.curb.capacity))+row('General parking spaces converted',forecasts.map(f=>f.immediate.curb.parkingLost))+row('Deliveries requiring changed hours',forecasts.map(f=>f.immediate.curb.offPeak))+row('Reserved accessible pickup bays',forecasts.map(f=>f.immediate.curb.pickupBays)):'')+(agenda.rent?row('Renewal increase in '+city().names[agenda.district]+' (monthly, before credit)',forecasts.map(f=>'$'+f.immediate.rentBill))+row('Renter households over budget this year',forecasts.map(f=>f.immediate.rentCases))+row('Renter households over budget at term end',forecasts.map(f=>f.end.rentCases)):'')+(agenda.search?row('Voucher households still searching here',forecasts.map(f=>f.immediate.searching)):'')+(agenda.cause?row('Peak trips over capacity this year',forecasts.map(f=>f.immediate.travel.overflow))+row('Peak trips over capacity at term end',forecasts.map(f=>f.end.travel.overflow))+row('Peak loading bays lost',forecasts.map(f=>f.immediate.travel.loadingLost)):'')+(normal?row('Households waiting this year',ranges.map(r=>r?.need??'Review budget'))+row('Affordable homes this year',ranges.map(r=>r?.homes??'Review budget')):row('Households waiting this year',forecasts.map(f=>f.immediate.need))+row('Households waiting at term end',forecasts.map(f=>f.end.need))+row('Affordable homes at term end',forecasts.map(f=>f.end.homes))+row('Homes lost from now to term end',forecasts.map(f=>f.end.lost))+row('Approval after this year',forecasts.map(f=>f.immediate.approval+'%'))+row('Next election',forecasts.map(f=>f.election?'Year '+f.election.y+' · '+f.election.approval+'% · '+(f.election.won?'re-elected':'<b>voted out</b>'):'—')))+row('Credit rating after this year',forecasts.map(f=>f.immediate.rating))+row('Debt service coverage next year',forecasts.map(f=>Number.isFinite(f.immediate.coverage)?f.immediate.coverage.toFixed(2)+'×':'no debt'))+row('Credit rating at term end',forecasts.map(f=>f.end.rating))+row('Housing fund at term end',forecasts.map(f=>money(f.end.cash)))+row('Bond principal owed at term end',forecasts.map(f=>money(f.end.debt)))+'</tbody></table><div class="choices">'+buttons.join('')+'</div><p>You can also close the hearing and propose any available workshop policy.</p>');
 dictionary.teachPolicies(...choices.map(([i])=>i));
}
function pickMotion(i,d,idx){
 proposeAction(i,d);
}
function goalPanel(){
 const done=completedYears(s);
 return goals(s,done).map((g,i)=>'<div class="goal"><b>'+g.name+'</b><span>'+g.value+' '+g.unit+' · target '+(i?'≥ ':'≤ ')+g.target+(g.met?' ✓':'')+'</span></div>').join('');
}
