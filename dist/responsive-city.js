/* Read-only art layer: one pictogram per metric, not a literal building count. */
function renderResponsiveCity(state){
 const root=document.getElementById('responsiveCity');
 if(!root)return;
 const c=cities[state.level];
 const img=(name,cls='')=>'<img class="'+cls+'" src="art/pilot/'+name+'.webp" alt="">';
 root.replaceChildren();
 c.names.forEach((name,d)=>{
  const opened=state.newHomes[d]||0, risk=state.risk[d]||0;
  const pipeline=state.queue.filter(q=>q.d===d).reduce((n,q)=>n+q.n,0);
  const travel=corridor(state,d,Math.min(state.year,c.years));
  const card=document.createElement('button');card.type='button';card.className='responsive-district';card.setAttribute('aria-pressed',String(d===state.d));
  const housing=opened>=30?'tower':opened>=12?'apartments':opened>0?'rowhouses':'house';
  const condition=risk>0?'at-risk':'maintained';
  const repair=state.repairProjects?.[d]?.stage==='phased';
  card.innerHTML='<strong></strong><div class="responsive-block">'+img(housing)+img(condition)+(pipeline?img('crane','working'):'')+(repair?img('renovation'):'')+'</div><div class="responsive-road '+(travel.overflow>0?'congested':'')+'">'+(travel.trips?img('car','moving'):'')+(travel.shift?img('bus','moving bus'):'')+'</div><small>'+opened+' new homes · '+pipeline+' funded<br>'+risk+' at risk · '+travel.overflow+' trips over capacity</small>';
  card.querySelector('strong').textContent=name;card.onclick=()=>selectDistrict(d);root.append(card);
 });
}
function pilotBoilerArt(trial,done){
 const state=trial?(trial.hours===24?'heating':'idle'):'fault';
 return '<div class="pilot-boiler"><img src="art/pilot/boiler-scene.webp" alt="Illustrated basement mechanical room"><div class="pilot-boiler-status"><img class="'+(state==='heating'?'working':'')+'" src="art/pilot/'+state+'.webp" alt=""><span>'+(done?'Assessment complete':trial?(trial.hours===24?'Electric heat operating':'Existing heat remains limited'):'Heating fault under investigation')+'</span></div></div>';
}

let busStopStage=0;
/* The stop sequence illustrates the selected alternative; shifted trips are not bus occupancy. */
function busStopPanel(d,isCurb,t){
 if(isCurb||!t.shift)return '';
 const stages=['Approaching the stop','Stopped at the curb','Doors open for boarding','Departing the stop'];
 return '<section class="bus-stop-panel"><h3>Operate the bus stop</h3><div class="bus-stop-scene"><img src="art/expansion/bus-motion-'+busStopStage+'.webp" alt="'+stages[busStopStage]+'"></div><p role="status">'+stages[busStopStage]+' · '+t.shift+' modeled peak trips shifted to buses across this corridor.</p><p>Illustrative stop sequence, not the passenger count of one vehicle.</p><button class="secondary" onclick="advanceBusStop('+d+')">'+['Stop at curb','Open doors','Depart safely','Replay arrival'][busStopStage]+'</button></section>';
}
function advanceBusStop(d){
 const task=fieldCase(s);
 if(task?.kind!=='traffic'||task.d!==d)return;
 busStopStage=(busStopStage+1)%4;showField();
}
function trafficModel(state,{i,d},picks){
 const t=corridor(state,d,state.year),trips=t.trips;
 const seats=Math.min(trips,({10:14,11:8,20:14,21:6,22:10})[i]);
 const peak=Math.ceil(seats*(d%2?.4:.65)),late=seats-peak;
 const groups=[0,1,2].map(k=>({label:'Run '+(k+1)+' · '+(Math.floor(seats/3)+Number(k<seats%3))+' spaces',options:['Early shift','School run']}));
 const assigned=[0,0];
 for(let k=0;k<3;k++)if([0,1].includes(picks[k]))assigned[picks[k]]+=Math.floor(seats/3)+Number(k<seats%3);
 const served=Math.min(peak,assigned[0])+Math.min(late,assigned[1]);
 const missed=Math.min(2,seats-served);
 return {title:'Traffic Control',scene:'<div class="traffic-stage"><img class="traffic-backdrop" src="art/expansion/transit-intersection.webp" alt="Intersection"><div class="traffic-overlay"><img class="traffic-bus" src="art/pilot/bus.webp" alt=""></div></div>'+busStopPanel(d,false,{shift:served}),
  groups,intro:'Route three buses. '+peak+' workers need an early ride and '+late+' riders travel at school time. Dispatchers can cover all but two missed trips with standby service.',
  ready:choicesMade(groups,picks),outcome:{missed},report:served+' of '+seats+' riders served directly. '+missed+' extra car trips this year.'};
}
