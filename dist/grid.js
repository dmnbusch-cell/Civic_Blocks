// All capacities, prices and loads are fictional teaching assumptions.
const gridPlans=[
 ['Expand the tightest feeder',2,'Add 64 kW next year. The city contributes $2M and the utility operates the larger feeder.'],
 ['Fund a peak storage pilot',0.75,'Add 24 kW of evening headroom on the tightest feeder for three years. Connections already made keep service; when the pilot ends, future connections may have to wait.'],
 ['Shift a planned housing site',0.4,'Move an eligible unbuilt project to a district with enough spare capacity. Site redesign adds one year.'],
 ['Electrify preserved homes',0.6,'Fund electric heating for up to twelve homes repaired under citywide grants. Each needs 3 kW; conversion waits until the district feeder can serve the group.']
];
for(const [name,cost,desc] of gridPlans)policies.push({name,cost,desc,summary:desc,trade:'Compare district capacity before approving.',tag:'CITY ENERGY POLICY',timing:'See utility schedule',url:'https://www.coned.com/en/small-medium-size-businesses/building-project-center/property-owner-guide'});
function gridPolicy(i){return Number.isInteger(i)&&i>=31&&i<=34;}
function gridSurvey(state,year=state.year){
 const limits=state.level===1?[44,78,52]:[44,56,68,80,60];
 return limits.map((base,d)=>{
  const g=state.feeders[d];
  const capacity=base+(g.upgrades||[]).filter(y=>y<=year).length*64+(g.storageEnd>=year?24:0);
  const used=2*(state.newHomes[d]-g.legacy)+3*g.converted;
  const homes=sum(state.queue.filter(q=>q.d===d).map(q=>q.n));
  const request=homes*2+3*g.retrofit;
  return {d,capacity,used,homes,request,free:capacity-used,gap:request?Math.max(0,used+request-capacity):0};
 });
}
function gridBottleneck(state){return gridSurvey(state).sort((a,b)=>b.gap-a.gap||a.d-b.d).find(row=>row.gap>0);}
function gridVisitDue(){return s.year<=city().years&&!s.dispatchDone&&!!gridBottleneck(s);}
function preservedBatch(state){
 const available=state.feeders.map((g,d)=>Math.max(0,sum(state.history.map(r=>r.grantReport?.awards[d]||0))-g.converted-g.retrofit));
 const count=Math.min(12,Math.max(...available));return {d:available.indexOf(Math.max(...available)),count};
}
function transferSite(state){
 const rows=gridSurvey(state),tight=gridBottleneck(state);
 if(!tight)return null;
 for(const q of state.queue.filter(q=>q.d===tight.d && q.due>state.year && !q.moved)){
  const dest=rows.filter(r=>r.d!==q.d && r.free-r.request>=2*q.n).sort((a,b)=>(b.free-b.request)-(a.free-a.request))[0];
  if(dest)return {q,d:dest.d};
 }
 return null;
}
function gridReason(i){
 if(i===34)return preservedBatch(s).count?'':'First preserve homes with a citywide grant.';
 const tight=gridBottleneck(s);
 if(!tight)return 'The pipeline fits available capacity.';
 const g=s.feeders[tight.d];
 if(i===31&&g.upgrades.some(y=>y>s.year))return 'A feeder expansion is under construction.';
 if(i===32&&g.storageEnd>=s.year)return 'A storage pilot is already operating here.';
 if(i===33&&!transferSite(s))return 'No future project has an alternate parcel with enough capacity.';
 return '';
}
function applyGridVote(i,year,notes){
 if(i===34){
  const batch=preservedBatch(s);s.feeders[batch.d].retrofit+=batch.count;
  notes.push(batch.count+' occupied homes in '+city().names[batch.d]+' requested electric heating. The existing heating stays on until connection.');return;
 }
 const d=gridBottleneck(s).d,g=s.feeders[d];
 if(i===31){g.upgrades.push(year+1);notes.push('Utility crews will add 64 kW in '+city().names[d]+' in year '+(year+1)+'.');}
 if(i===32){g.storageEnd=year+2;notes.push('The battery adds 24 kW of peak headroom in '+city().names[d]+' through year '+g.storageEnd+'.');}
 if(i===33){const move=transferSite(s);move.q.d=move.d;move.q.due++;move.q.moved=true;notes.push(move.q.n+' planned homes move from '+city().names[d]+' to '+city().names[move.d]+'. Earliest opening: year '+move.q.due+'.');}
}
function gridDispatch(slot,delta){
 if(!Array.isArray(s.dispatch))s.dispatch=[0,0,0];
 if(!s.dispatchDone&&[0,1,2].includes(slot)&&[1,-1].includes(delta)){
  if(delta===1&&sum(s.dispatch)<6)s.dispatch[slot]++;
  if(delta===-1&&s.dispatch[slot]>0)s.dispatch[slot]--;
 }
 const load=[12,18,16],readings=load.map((n,k)=>n-s.dispatch[k]);
 if(readings.every(n=>n<=14))s.dispatchDone=true;
 save();
 openModal('<section class="dispatch"><div class="eyebrow">UTILITY CONTROL ROOM · EVENING SHIFT</div><h2>Keep the lights on</h2><p>Three one-hour shifts share a battery with 6 kWh. Dispatch its energy so the neighborhood draws at most 14 kW from the feeder in every shift.</p><div class="dispatch-board">'+readings.map((n,k)=>'<div><b>'+['5 pm','6 pm','7 pm'][k]+'</b><div class="load-tower" style="--load:'+n*5+'%;--tone:'+(n>14?'#ff947e':'#8ddac1')+'"></div><strong>'+n+' kW</strong><small>Battery: '+s.dispatch[k]+' kW</small><button aria-label="Remove battery power at shift '+(k+1)+'" onclick="gridDispatch('+k+',-1)" '+(!s.dispatch[k]||s.dispatchDone?'disabled':'')+'>−</button><button aria-label="Add battery power at shift '+(k+1)+'" onclick="gridDispatch('+k+',1)" '+(sum(s.dispatch)>=6||s.dispatchDone?'disabled':'')+'>+</button></div>').join('')+'</div><p role="status">'+(6-sum(s.dispatch))+' kWh left · '+(s.dispatchDone?'All three shifts fit the feeder. Take the load report to council.':'Move energy from a quieter shift if a peak is still too high.')+'</p>'+(s.dispatchDone?'<button class="primary" onclick="gridHearing()">Return to City Hall</button>':'')+'</section>');
}
function gridHearing(){
 if(gridVisitDue()){gridDispatch();return;}
 const rows=gridSurvey(s),tight=gridBottleneck(s),move=transferSite(s);
 openModal('<div class="eyebrow">CITYWIDE GRID PLAN</div><h2>Homes ready, power unavailable</h2><table class="compare"><caption>Connection queue · 2 kW per new home, 3 kW per heating conversion</caption><tr><th>District</th><th>New homes queued</th><th>Free kW</th><th>Requested kW</th><th>Shortfall</th></tr>'+rows.map(r=>'<tr><th>'+city().names[r.d]+'</th><td>'+r.homes+'</td><td>'+r.free+'</td><td>'+r.request+'</td><td>'+r.gap+' kW</td></tr>').join('')+'</table><p>Finished homes wait for power before families can move in. Existing customers keep service.</p>'+(tight?'<p>First priority: '+city().names[tight.d]+'.</p>'+[31,32,33].map(i=>'<div class="motion"><b>'+policies[i].name+' · '+money(price(i))+'</b><p>'+policies[i].desc+(i===33&&move?' Proposed site: '+city().names[move.d]+'.':'')+'</p><button class="primary" '+(reason(i)?'disabled':'')+' onclick="pickGrid('+i+')">'+(reason(i)||'Propose')+'</button></div>').join('')+'<button class="secondary" onclick="pickGrid(null)">Wait and carry funds forward</button>':'<p>The current requests fit.</p>'));
}
function pickGrid(i){
 if(s.year>city().years||gridVisitDue() || (i!==null&&reason(i)))return;
 s.proposal=i;s.alternative=null;by('dialog').close();render();
}
