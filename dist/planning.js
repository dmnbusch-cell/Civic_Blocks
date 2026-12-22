/* Read-only committed-project planning. Year labels follow game settlement:
 housing due in Y opens at the end of Y; infrastructure due in Y is available in Y.
 No future votes, emergency taxes, or discretionary capital spending are assumed. */
function planningForecast(state,horizon=5){
 const c=cities[state.level],first=Math.min(state.year,c.years),last=first+Math.max(1,Math.min(10,horizon))-1;
 const rows=[];let restricted=state.infrastructureReserve||0;
 for(let y=first;y<=last;y++){
  const homes=state.newHomes.map((n,d)=>n+sum(state.queue.filter(q=>q.d===d&&q.due<=y).map(q=>q.n)));
  const opened=sum(state.queue.filter(q=>q.due===y).map(q=>q.n));
  restricted=round3(restricted+sum(state.queue.filter(q=>q.due===y).map(q=>q.contribution||0)));
  const projected={...state,newHomes:homes,fundedBudget:{...state.fundedBudget,cut:state.serviceCut}};
  const capacity=infrastructureSurvey(projected,y);
  const traffic=c.names.map((name,d)=>({name,...corridor(projected,d,y)}));
  const budget=cityBudget(state,y);
  rows.push({year:y,opened,homes:sum(homes),capacity,traffic,budget,restricted,outside:y>c.years,indicated:indicatedRating(budget,state.cash)});
 }
 return rows;
}
function planningWarnings(rows){
 const result=[];
 for(const key of ['water','school','services']){
  const row=rows.find(r=>r.capacity.some(c=>c.id===key&&c.gap>0));
  if(row){const c=row.capacity.find(c=>c.id===key);result.push('Year '+row.year+': '+c.name+' exceeds capacity by '+c.gap+' '+c.unit+'.')}
 }
 const traffic=rows.find(r=>r.traffic.some(t=>t.overflow>0));
 if(traffic)result.push('Year '+traffic.year+': '+traffic.traffic.filter(t=>t.overflow>0).map(t=>t.name+' ('+t.overflow+' excess peak trips)').join(', ')+'.');
 const deficit=rows.find(r=>r.budget.deposit<0);
 if(deficit)result.push('Year '+deficit.year+': recurring commitments exceed revenue by '+money(-deficit.budget.deposit)+'.');
 return result;
}
function openPlanning(horizon=5){
 const rows=planningForecast(s,horizon),warnings=planningWarnings(rows);
 const table=(heading,heads,body)=>'<div class="planning-scroll"><table class="compare"><caption>'+heading+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
 const tr=(r,values)=>'<tr><th scope="row">Y'+r.year+(r.outside?'*':'')+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 openModal('<section class="planning-sheet"><div class="eyebrow">CITYWIDE CAPITAL PLAN</div><h2>Look ahead before you vote</h2><p>Committed projects only. Current tax and service settings held constant. Pending proposals, future votes, closures, new capital spending and emergency tax adjustments are excluded. Housing opens at year end; infrastructure capacity is available in its scheduled year.</p><div class="traffic-controls">'+[3,5,10].map(n=>'<button class="secondary" aria-pressed="'+(n===horizon)+'" onclick="openPlanning('+n+')">'+n+' years</button>').join('')+'</div><h3>Emerging pressures</h3>'+(warnings.length?'<ul>'+warnings.map(w=>'<li>'+w+'</li>').join('')+'</ul>':'<p>No modeled capacity or recurring-budget shortfall in this horizon.</p>')+table('Housing and capacity · end-of-year demand',['Year','New openings','Water gap','School gap','Service gap'],rows.map(r=>tr(r,[r.opened,...r.capacity.map(c=>c.gap+' / '+c.capacity)])).join(''))+table('Transportation · trips above capacity',['Year',...city().names],rows.map(r=>tr(r,r.traffic.map(t=>t.overflow))).join(''))+table('Recurring fiscal commitments · annual amounts',['Year','Debt service','Other operations¹','Coverage','Housing deposit','Restricted capital²'],rows.map(r=>tr(r,[money(r.budget.ds),money(round3(r.budget.services+r.budget.transit+r.budget.infrastructure)),coverageText(r.budget.coverage),money(r.budget.deposit),money(r.restricted)])).join(''))+'<p>¹ Supportive housing, transit and infrastructure. ² Opening-linked developer receipts, not available for operations. *Beyond current council term. Credit coverage is projected; the earned rating changes only through actual year-end reviews.</p></section>');
 dictionary.teach("Capital plan", "Forecast");
}
