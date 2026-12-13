/* A schematic continuous city, not a geographically exact map or a unit-count model. */
function livingDistrictMetrics(state,d){
 const c=cities[state.level],opened=Math.max(0,state.newHomes[d]||0),risk=Math.max(0,state.risk[d]||0);
 const projects=state.queue.filter(q=>q.d===d),funded=projects.reduce((n,q)=>n+q.n,0);
 const due=projects.length?Math.min(...projects.map(q=>q.due)):null;
 const t=corridor(state,d,Math.min(state.year,c.years));
 return {opened,risk,funded,due,repair:state.repairProjects?.[d]?.stage==='phased',trips:t.trips,shift:t.shift,overflow:t.overflow};
}
function renderLivingCity(state){
 const root=document.getElementById('livingCity');if(!root)return;
 const c=cities[state.level],count=c.names.length,ns='http://www.w3.org/2000/svg';
 const layout=count===3?[[190,200],[450,120],[710,205]]:[[150,205],[330,120],[520,215],[700,115],[850,210]];
 const infrastructure=livingInfrastructureMetrics(state);
 const key=JSON.stringify([state.level,state.year,c.names.map((_,d)=>livingDistrictMetrics(state,d)),infrastructure]);
 if(root.dataset.key!==key){
  const previous=root._livingMetrics||[];const sameCity=root._livingLevel===state.level;root._livingLevel=state.level;root._livingMetrics=c.names.map((_,d)=>livingDistrictMetrics(state,d));
  root.dataset.key=key;root.replaceChildren();
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 1000 520');svg.setAttribute('aria-hidden','true');root.append(svg);
  if(state.year===1&&!infrastructure.some(m=>m.gap||m.pending))svg.setAttribute('viewBox','0 0 1000 400');
  const add=(tag,attrs,parent=svg)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent.append(e);return e};
  add('rect',{width:1000,height:400,fill:'#cbd8b8'});add('path',{d:'M0 340 Q200 290 400 350 T1000 325 V400 H0Z',fill:'#83b4ba'});
  const road='M0 270 H1000';
  [road,...layout.map(([x,y])=>'M'+x+' '+y+' V270')].forEach(d=>{add('path',{d,stroke:'#e9e1cc','stroke-width':36,fill:'none'});add('path',{d,stroke:'#818782','stroke-width':25,fill:'none'});add('path',{d,stroke:'#eee6cf','stroke-width':1.5,'stroke-dasharray':'8 10',fill:'none'})});
  const expanded=(name,x,y,w,h,parent=svg)=>add('image',{href:'art/expansion/'+name+'.webp',x,y,width:w,height:h,preserveAspectRatio:'xMidYMax meet'},parent);
 const sprite=(name,x,y,w,h,parent=svg)=>add('image',{href:'art/pilot/'+name+'.webp',x,y,width:w,height:h,preserveAspectRatio:'xMidYMax meet'},parent);
  layout.forEach(([x,y],d)=>{
   const m=livingDistrictMetrics(state,d),g=add('g',{'data-district':d});
   add('rect',{x:x-70,y:y-70,width:140,height:100,rx:12,fill:'#e6dfc6',stroke:'#b2b79a'},g);
   sprite('house',x-70,y-65,62,60,g);
   const old=sameCity?previous[d]:null;
   const building=sprite(m.repair?'renovation':m.risk?'at-risk':'maintained',x+2,y-82,68,78,g);
   if(old&&old.risk!==m.risk&&root.dataset.paused!=='true'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)add('animate',{attributeName:'opacity',values:'.35;1',dur:'1.2s',fill:'freeze'},building);
   if(m.opened>0){const b=sprite(m.opened>=30?'tower':m.opened>=12?'apartments':'rowhouses',x-30,y-105,65,100,g);if(old&&m.opened>old.opened&&root.dataset.paused!=='true'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)add('animate',{attributeName:'opacity',values:'0;1',dur:'1.5s',fill:'freeze'},b)}
   if(m.funded){
    const site=add('g',{},g);add('rect',{x:x+34,y:y-18,width:42,height:17,fill:'#b69b70',stroke:'#8e7659'},site);
    const stage=m.due>state.year+1?0:m.due>state.year?1:2;
    expanded('housing-construction-'+stage,x+25,y-100,76,86,site);
    const hook=add('line',{x1:x+65,y1:y-60,x2:x+65,y2:y-42,stroke:'#635e50','stroke-width':1.5},site);add('animate',{attributeName:'y2',values:(y-42)+';'+(y-25)+';'+(y-42),dur:'3s',repeatCount:'indefinite'},hook);
    const due=add('text',{x:x+55,y:y+9,'text-anchor':'middle','font-size':9,fill:'#263e35'},site);due.textContent='Due Y'+m.due;
   }
   if(m.repair){const p=add('circle',{cx:x+58,cy:y-70,r:4,fill:'#e5ab43'},g);add('animate',{attributeName:'opacity',values:'1;.3;1',dur:'2s',repeatCount:'indefinite'},p)}
   g.style.cursor='pointer';g.addEventListener('click',()=>selectDistrict(d));
   const label=add('text',{x,y:y+20,'text-anchor':'middle','font-size':13,'font-weight':'bold',fill:'#263e35'},g);label.textContent=c.names[d];
   const stats=add('text',{x,y:y+34,'text-anchor':'middle','font-size':10,fill:'#263e35'},g);stats.textContent=m.opened+' new · '+m.risk+' at risk';
   const title=add('title',{},g);title.textContent=c.names[d]+': '+m.funded+' funded homes'+(m.due!==null?', next opening year '+m.due:'')+'; '+m.overflow+' peak trips over capacity';
   if(m.trips>0){
    const n=Math.min(3,Math.ceil(Math.max(0,m.trips-m.shift)/8));
    for(let j=0;j<n;j++){const a=add('g',{class:'living-moving'});sprite('car',-15,-13,30,22,a);add('animateMotion',{path:'M'+Math.max(0,x-70)+' 276 H'+Math.min(1000,x+95),dur:(m.overflow?13:6)+'s',begin:(-j*2)+'s',repeatCount:'indefinite'},a)}
   }
   if(m.shift){const a=add('g',{class:'living-moving'});sprite('bus',-20,-14,40,25,a);add('animateMotion',{path:'M'+Math.max(0,x-85)+' 264 H'+Math.min(1000,x+100),dur:'8s',repeatCount:'indefinite'},a)}
   if(m.opened>0){const a=add('g',{class:'living-moving'});sprite('walkers',-10,-17,20,20,a);add('animateMotion',{path:'M'+(x-55)+' '+(y+43)+' H'+(x+55),dur:'11s',repeatCount:'indefinite'},a)}
  });
  const infrastructureBand=add('g',{'class':'living-infrastructure-band'});
  add('rect',{x:0,y:400,width:1000,height:120,fill:'#eae4d2'},infrastructureBand);
  infrastructure.forEach((m,i)=>{const x=12+i*330,y=408,g=add('g',{'data-infrastructure':m.id,'data-status':m.pending?'building':m.gap?'strained':'within'},infrastructureBand);
   add('rect',{x,y,width:316,height:104,rx:10,fill:m.gap?'#f2d7ba':'#edf0df',stroke:m.gap?'#a56b37':'#83977e'},g);
   const facilityStage=m.pending?2:m.completed?3:0;
   expanded(m.id+'-expansion-'+facilityStage,x+3,y+5,80,90,g);
   const label=add('text',{x:x+85,y:y+22,'font-size':14,'font-weight':'bold',fill:'#263e35'},g);label.textContent=m.name;
   const status=add('text',{x:x+85,y:y+43,'font-size':12,fill:m.gap?'#853f22':'#263e35'},g);status.textContent=m.gap?m.gap+' above capacity':'Within capacity';
   const detail=add('text',{x:x+85,y:y+61,'font-size':11,fill:'#263e35'},g);detail.textContent=m.demand+' demand / '+m.capacity+' capacity';
   add('rect',{x:x+85,y:y+70,width:190,height:8,rx:4,fill:'#c9c9b9'},g);add('rect',{x:x+85,y:y+70,width:190*Math.min(1,m.demand/Math.max(1,m.capacity)),height:8,rx:4,fill:m.gap?'#b86c39':'#4c856f'},g);
   const progress=add('text',{x:x+85,y:y+93,'font-size':11,fill:'#263e35'},g);progress.textContent=m.pending?'Expansion due Y'+m.due:m.completed?'+'+m.completed+' capacity delivered':'Existing system';
   if(m.pending){sprite('crane',x+265,y+12,43,58,g);const lamp=add('circle',{cx:x+299,cy:y+18,r:4,fill:'#d59a3f'},g);add('animate',{attributeName:'opacity',values:'1;.45;1',dur:'2s',repeatCount:'indefinite'},lamp)}
  });
  const infraControls=document.createElement('div');infraControls.className='living-infrastructure-controls';root.append(infraControls);
  infrastructure.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.dataset.infrastructure=m.id;b.textContent=m.name+' · '+(m.gap?m.gap+' above capacity':'within capacity')+(m.pending?' · due Y'+m.due:'');b.onclick=()=>openLivingInfrastructure(m.id);infraControls.append(b)});
  const panorama=document.createElement('img');panorama.className='living-panorama';panorama.src='art/expansion/'+(state.level===1?'bayfield':'grandhaven')+'-panorama.webp';panorama.alt=c.name+' illustrated city panorama';const map=document.createElement('div');map.className='city-panorama';map.append(panorama);root.prepend(map);
  const controls=document.createElement('div');controls.className='living-select';map.append(controls);
  c.names.forEach((name,d)=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=name;
   const [x,y]=(count===3?[[19,68],[49,27],[79,64]]:[[18,66],[25,22],[50,48],[76,21],[81,76]])[d];
   b.style.left=x+'%';b.style.top=y+'%';
   const m=livingDistrictMetrics(state,d),status=document.createElement('small');
   status.textContent=m.repair?'Repairs':m.funded?m.funded+' due Y'+m.due:m.overflow?m.overflow+' excess trips':m.risk+' at risk';
   b.append(status);b.onclick=()=>{selectDistrict(d);if(window.innerWidth<850)by('plan').focus()};controls.append(b)});
  const motion=document.createElement('button');motion.type='button';motion.className='secondary living-motion';motion.onclick=()=>{root.dataset.paused=root.dataset.paused==='true'?'false':'true';syncLivingMotion(root)};root.append(motion);
 }
 let visit=root.querySelector('.living-visit');if(!visit){visit=document.createElement('button');visit.type='button';visit.className='secondary living-visit';root.append(visit)}visit.textContent='Walk through '+c.names[state.d]+' →';visit.onclick=()=>openLivingNeighborhood(state.d);
 root.querySelectorAll('.living-select button').forEach((b,d)=>b.setAttribute('aria-pressed',String(d===state.d)));
 syncLivingMotion(root);
}
function syncLivingMotion(root){
 const svg=root.querySelector('svg'),button=root.querySelector('.living-motion');if(!svg||!button)return;
 const paused=root.hidden||document.hidden||root.dataset.paused==='true'||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(paused)svg.pauseAnimations?.();else svg.unpauseAnimations?.();
 button.textContent=paused?'Resume map motion':'Pause map motion';button.disabled=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
document.addEventListener('visibilitychange',()=>{const root=document.getElementById('livingCity');if(root)syncLivingMotion(root)});

/* Fictional resident perspectives are deterministic and grounded in district metrics. */
function neighborhoodVoices(state,d){
 const m=livingDistrictMetrics(state,d),waiting=state.need[d]+state.rentNeed[d];
 return [
  {role:'Resident',sprite:'walkers',text:waiting?waiting+' households here still need housing assistance. '+(m.opened?'New homes have opened, but not everyone has found a place.':'We are still waiting for more housing options.'):'The current housing assistance waiting list here is clear.'},
  {role:'Construction worker',sprite:'crane',text:m.funded?m.funded+' homes are funded, with the next opening scheduled for year '+m.due+'. Funding a project is not the same as opening it.':m.opened?m.opened+' new homes have opened. There are no funded homes in the construction queue today.':'No new homes are currently funded here.'},
  {role:'Maintenance worker',sprite:m.repair?'renovation':'at-risk',text:m.repair?'Phased repairs are underway. '+m.risk+' homes remain on the inspection list.':m.risk?m.risk+' homes are on the inspection list. The council must weigh preservation against new development.':'No homes are currently on the inspection list; that does not mean every building is newly repaired.'},
  {role:'Commuter',sprite:m.shift?'bus':'car',text:m.trips?m.trips+' additional peak trips come from opened homes. '+m.shift+' shift to buses; '+m.overflow+' exceed road capacity.':'New housing has not yet added peak trips in this district.'}
 ];
}
function openLivingNeighborhood(d){
 if(!Number.isInteger(d)||d<0||d>=city().names.length)return;
 const m=livingDistrictMetrics(s,d),voices=neighborhoodVoices(s,d);
 openModal('<section class="living-walk"><div class="eyebrow">NEIGHBORHOOD WALK · YEAR '+s.year+'</div><h2>'+city().names[d]+'</h2><div class="traffic-stage"><img class="traffic-backdrop" src="art/expansion/'+(s.level===1?'neighborhood-night':'neighborhood-day')+'.webp" alt="Illustrated street, representing this neighborhood"></div><p>Talk with four fictional local stakeholders. Their observations reflect the current district data, not a separate policy decision.</p><div class="living-voices">'+voices.map((v,i)=>'<button class="secondary" type="button" onclick="showLivingVoice('+d+','+i+')"><img src="art/expansion/resident-portraits-'+i+'.webp" alt=""><span>'+v.role+'</span></button>').join('')+'</div><div id="livingVoice" class="heat-readout" aria-live="polite"><p>Select a stakeholder to hear their perspective.</p></div><p>Citywide context: '+sum(s.newHomes)+' new homes opened; '+sum(s.risk)+' homes remain on inspection lists.</p><button class="primary" onclick="by(\'dialog\').close()">Return to city →</button></section>');
}
function showLivingVoice(d,i){
 const v=neighborhoodVoices(s,d)[i],root=document.getElementById('livingVoice');
 if(!v||!root)return;root.replaceChildren();
 const b=document.createElement('b'),p=document.createElement('p');b.textContent=v.role;p.textContent=v.text;root.append(b,p);
}

/* Citywide systems are schematic; the simulation has no district-specific infrastructure allocation. */
function livingInfrastructureMetrics(state){
 const year=Math.min(state.year,cities[state.level].years);
 return infrastructureSurvey(state,year).map(r=>{
 const projects=(state.infrastructureProjects||[]).filter(p=>infrastructurePlans[p.i].id===r.id);
 const pending=projects.filter(p=>p.due>year),completed=projects.filter(p=>p.due<=year);
 return {...r,pending:pending.length,due:pending.length?Math.min(...pending.map(p=>p.due)):null,completed:sum(completed.map(p=>infrastructurePlans[p.i].capacity))};
 });
}
function drawInfrastructureSymbol(add,g,id,x,y,strained){
 const color=strained?'#a96d41':'#538278';
 if(id==='water'){
  add('rect',{x:x+8,y:y+18,width:44,height:38,rx:5,fill:'#80b0b9',stroke:'#456f77'},g);
  add('ellipse',{cx:x+30,cy:y+18,rx:22,ry:8,fill:'#b3d3d5',stroke:'#456f77'},g);
  add('path',{d:'M'+(x+30)+' '+(y+56)+' v10 h25',stroke:color,'stroke-width':7,fill:'none'},g);
 }else if(id==='school'){
  add('rect',{x:x+5,y:y+21,width:53,height:40,fill:'#d5b98d',stroke:'#8a7758'},g);
  add('path',{d:'M'+x+' '+(y+23)+' l31 -20 32 20 Z',fill:'#9b6554'},g);
  for(let j=0;j<3;j++)add('rect',{x:x+12+j*15,y:y+31,width:9,height:12,fill:'#759ba9'},g);
  add('rect',{x:x+25,y:y+47,width:13,height:14,fill:'#827560'},g);
 }else{
  add('rect',{x:x+5,y:y+15,width:55,height:46,rx:3,fill:'#b8c4b0',stroke:'#738474'},g);
  add('rect',{x:x+12,y:y+28,width:19,height:33,fill:'#718a83'},g);
  add('rect',{x:x+36,y:y+28,width:17,height:33,fill:'#718a83'},g);
  add('path',{d:'M'+(x+12)+' '+(y+21)+' h41',stroke:color,'stroke-width':5},g);
 }
}
function openLivingInfrastructure(id){
 const m=livingInfrastructureMetrics(s).find(r=>r.id===id);if(!m)return;
 const projects=(s.infrastructureProjects||[]).filter(p=>infrastructurePlans[p.i].id===id);
 openModal('<section class="living-infrastructure-detail"><div class="eyebrow">CITYWIDE INFRASTRUCTURE</div><h2>'+m.name+'</h2><p>This system serves the city as a whole. Its location on the schematic map is illustrative.</p><div class="repair-visual"><img src="art/expansion/'+m.id+'-expansion-'+(m.pending?2:m.completed?3:0)+'.webp" alt="Illustrative '+(m.pending?'construction':'municipal facility')+'"></div><p>Demand: '+m.demand+' · available capacity: '+m.capacity+' '+m.unit+'.</p><p><b>'+(m.gap?m.gap+' above capacity':'Within capacity')+'</b> · approval impact '+(m.gap?-Math.min(6,6*m.gap/Math.max(1,m.capacity)).toFixed(1):0)+' points.</p><h3>Capital projects</h3>'+(projects.length?'<ul>'+projects.map(p=>'<li>'+infrastructurePlans[p.i].name+' · +'+infrastructurePlans[p.i].capacity+' capacity · '+(p.due<=Math.min(s.year,city().years)?'Operational since Y':'Scheduled Y')+p.due+'</li>').join('')+'</ul>':'<p>No expansions funded.</p>')+'<button class="secondary" onclick="openPlanning()">Review multi-year capital plan</button><button class="primary" onclick="by(\'dialog\').close()">Return to city →</button></section>');
}
