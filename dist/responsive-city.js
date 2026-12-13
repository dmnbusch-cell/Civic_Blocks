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
