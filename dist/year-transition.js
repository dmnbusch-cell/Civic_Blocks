/* Snapshot actual changes at council settlement; no economic effects. */
function yearVisualSnapshot(state,year){
 const c=cities[state.level];
 return {year,stock:state.stock,need:housingNeed(state),cash:state.cash,rating:state.rating,approval:state.approval,
 districts:c.names.map((name,d)=>({name,...districtSchedule(state,d),opened:state.newHomes[d],risk:state.risk[d],overflow:corridor(state,d,year).overflow})),
 systems:infrastructureSurvey(state,year).map(r=>({id:r.id,name:r.name,gap:r.gap,capacity:r.capacity})),debt:outstanding(state,year)};
}
function yearVisualChanges(before,after){
 const out=[];
 after.districts.forEach((d,k)=>{
  const b=before.districts[k];
  if(d.openings?.length&&JSON.stringify(b.openings)!==JSON.stringify(d.openings)){
   out.push({title:d.name+' · funded homes',sprite:'crane',detail:d.openings.map(openingLabel).join(' · '),from:b.funded,to:d.funded});
  }
  if(d.opened>b.opened)out.push({title:d.name+' · housing opens',sprite:'apartments',detail:(d.opened-b.opened)+' new homes opened',from:b.opened,to:d.opened});
  if(d.risk!==b.risk)out.push({title:d.name+' · inspection list',sprite:'at-risk',detail:'Homes on inspection list (not a count of repairs)',from:b.risk,to:d.risk});
  if(d.overflow!==b.overflow)out.push({title:d.name+' · peak traffic',sprite:'car',detail:'Trips above road capacity',from:b.overflow,to:d.overflow});
 });
 after.systems.forEach((r,k)=>{const b=before.systems[k];if(r.capacity!==b.capacity)out.push({title:r.name+' · available capacity',sprite:'crane',detail:'Capacity after scheduled projects and service settings',from:b.capacity,to:r.capacity});if(r.gap!==b.gap)out.push({title:r.name+' · capacity pressure',sprite:'maintained',detail:'Demand above capacity',from:b.gap,to:r.gap});});
 return out;
}
function yearVisualHtml(record,page){
 const v=record.visual;if(!v)return '';
 const {before:b,after:a}=v,changes=yearVisualChanges(b,a);
 const tile=(title,from,to,sprite,detail='')=>'<article class="year-change"><img src="art/pilot/'+sprite+'.webp" alt=""><div><b>'+htmlText(title)+'</b><p class="year-values"><span>'+htmlText(from)+'</span> → <strong>'+htmlText(to)+'</strong></p><small>'+htmlText(detail)+'</small></div></article>';
 if(page===1)return '<section class="year-transition"><h3>How the city changed</h3><div class="year-change-grid">'+(changes.length?changes.map(c=>tile(c.title,c.from,c.to,c.sprite,c.detail)).join(''):'<p>No change in the tracked district or infrastructure measures.</p>')+'</div></section>';
 if(page===2)return '<section class="year-transition"><h3>Financial consequences</h3><div class="year-change-grid">'+tile('Housing fund',money(b.cash),money(a.cash),'house')+tile('Debt outstanding',money(b.debt),money(a.debt),'crane')+tile('Earned credit rating',b.rating,a.rating,'maintained')+tile('Voter approval',b.approval+'%',a.approval+'%','walkers')+'</div></section>';
 return '';
}
