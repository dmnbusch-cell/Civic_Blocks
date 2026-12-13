/* Scenario sandbox: production simulation on a detached copy. No saving or rendering. */
function scenarioOptions(state){
 const live=s;try{s=structuredClone(state);const out=[{value:'hold',label:'Carry funds forward'}];
 for(let d=0;d<cities[s.level].names.length;d++){s.d=d;for(const i of availablePolicies()){
 const citywide=infrastructurePolicy(i)||infrastructureBondPolicy(i)||contributionPolicy(i)||citywideGrant(i)||i===4||i===15;
 if(citywide&&d!==0)continue;
 if(!reason(i))out.push({value:i+':'+d,label:policies[i].name+(citywide?' · citywide':' · '+city().names[d])});
 }}return out;}finally{s=live}
}
function runPolicyScenario(state,steps,horizon=3){
 const live=s;try{s=structuredClone(state);const rows=[];let blocked='';
 for(let k=0;k<horizon&&s.year<=city().years;k++){
 const value=steps[k]||'hold',parts=value.split(':'),i=value==='hold'?null:Number(parts[0]),d=value==='hold'?s.d:Number(parts[1]);
 if(i!==null&&(!Number.isInteger(i)||!Number.isInteger(d)||d<0||d>=city().names.length)){blocked='Invalid policy selection';break}
 s.d=d;s.proposal=i;
 if(i!==null&&(!availablePolicies().includes(i)||reason(i))){blocked='Year '+s.year+': '+(reason(i)||'Policy unavailable');break}
 if(budgetGap()<0){blocked='Year '+s.year+': budget shortfall of '+money(-budgetGap())+'; revise the policy or fiscal settings.';break}
 const y=s.year,result=advanceSimulation();if(!result){blocked='Year '+y+': vote could not be simulated';break}
 const b=s.fundedBudget||cityBudget(s,y);
 rows.push({year:y,policy:result.record.title,homes:s.stock,need:housingNeed(s),cash:s.cash,restricted:s.infrastructureReserve||0,debt:outstanding(s,y),coverage:b.coverage,deposit:b.deposit,rating:s.rating,approval:s.approval,tax:s.taxRate,cut:s.serviceCut,gaps:infrastructureSurvey(s,y).map(r=>r.gap),traffic:sum(city().names.map((_,d)=>corridor(s,d,y).overflow)),lost:!!s.lost});
 if(s.lost)break;
 }
 return {rows,blocked,state:structuredClone(s)};
 }finally{s=live}
}
let scenarioDraft=null;
function openScenario(reset=true){
 if(reset||!scenarioDraft)scenarioDraft={a:['hold','hold','hold'],b:['hold','hold','hold']};
 const a=runPolicyScenario(s,scenarioDraft.a),b=runPolicyScenario(s,scenarioDraft.b);
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const controls=(key,label)=>'<div class="scenario-side"><h3>'+label+'</h3>'+[0,1,2].map(k=>{
 const prefix=runPolicyScenario(s,scenarioDraft[key].slice(0,k),k);
 const opts=prefix.blocked||prefix.state.lost||prefix.state.year>cities[s.level].years?[]:scenarioOptions(prefix.state);
 const current=scenarioDraft[key][k];return '<label>Year '+(s.year+k)+'<select aria-label="'+label+' year '+(s.year+k)+'" onchange="setScenarioStep(\''+key+'\','+k+',this.value)" '+(!opts.length?'disabled':'')+'>'+opts.map(o=>'<option value="'+o.value+'" '+(o.value===current?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label>';
 }).join('')+'</div>';
 const fmt=(r,k)=>!r?'—':k==='cash'||k==='restricted'||k==='debt'||k==='deposit'?money(r[k]):k==='coverage'?coverageText(r[k]):k==='approval'?r[k]+'%':k==='gaps'?r.gaps.join(' / '):r[k];
 const metrics=[['Affordable stock','homes'],['Households needing help','need'],['Housing fund cash','cash'],['Restricted capital','restricted'],['Debt outstanding','debt'],['Coverage','coverage'],['Annual housing deposit','deposit'],['Credit rating','rating'],['Approval','approval'],['Tax rate (mills)','tax'],['Infrastructure gaps (water / school / service)','gaps'],['Excess peak trips','traffic']];
 const rows=[0,1,2].map(k=>'<tr><th colspan="3">End of year '+(s.year+k)+'</th></tr>'+metrics.map(([label,id])=>'<tr><th scope="row">'+label+'</th><td>'+fmt(a.rows[k],id)+'</td><td>'+fmt(b.rows[k],id)+'</td></tr>').join('')).join('');
 const status=(r,label)=>'<p><b>'+label+':</b> '+esc(r.blocked|| (r.state.lost?'Council voted out.':r.state.year>cities[s.level].years?'Council term complete.':'Projection complete.'))+'</p>';
 openModal('<section class="planning-sheet scenario-sheet"><div class="eyebrow">POLICY SANDBOX</div><h2>Compare two three-year plans</h2><p>Choose one policy per year. Options update as earlier decisions take effect. Current tax and service settings are held constant; plans stop at an unfundable vote, electoral defeat or term end. These hypothetical votes do not change the saved city or bypass real field visits.</p><div class="scenario-grid">'+controls('a','Plan A')+controls('b','Plan B')+'</div>'+status(a,'Plan A')+status(b,'Plan B')+'<div class="planning-scroll"><table class="compare"><caption>Simulated outcomes · actual game rules</caption><thead><tr><th>Measure</th><th>Plan A</th><th>Plan B</th></tr></thead><tbody>'+rows+'</tbody></table></div><button class="secondary" onclick="openPlanning()">Return to committed capital plan</button></section>');
}
function setScenarioStep(key,k,value){if(!scenarioDraft||!['a','b'].includes(key)||k<0||k>2)return;scenarioDraft[key][k]=value;for(let j=k+1;j<3;j++)scenarioDraft[key][j]='hold';openScenario(false)}
