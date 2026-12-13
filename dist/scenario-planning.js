/* Scenario sandbox: production simulation on a detached copy. No saving or rendering. */
function scenarioOptions(state){
 const live=s;try{s=structuredClone(state);const out=[{value:'hold',label:'Carry funds forward'}];
 for(let d=0;d<cities[s.level].names.length;d++){s.d=d;for(const i of availablePolicies()){
 const citywide=infrastructurePolicy(i)||infrastructureBondPolicy(i)||contributionPolicy(i)||citywideGrant(i)||i===4||i===15;
 if(citywide&&d!==0)continue;
 if(!reason(i))out.push({value:i+':'+d,label:policies[i].name+(citywide?' · citywide':' · '+city().names[d])});
 }}return out;}finally{s=live}
}
function runPolicyScenario(state,steps,horizon=3,fiscal=[]){
 const live=s;try{s=structuredClone(state);delete s.seed;const rows=[];let blocked='';
 for(let k=0;k<horizon&&s.year<=city().years;k++){
 const f=fiscal[k]||{},limits=taxLimits(s),locked=s.year>=city().years;
 const rate=f.rate??s.taxRate,cut=f.cut??s.serviceCut;
 if(!Number.isFinite(rate)||!SERVICE_CUTS.includes(cut)||(!locked&&(rate<limits.lo||rate>limits.hi||Math.abs(rate/TAX_STEP-Math.round(rate/TAX_STEP))>1e-8))||(locked&&(rate!==s.taxRate||cut!==s.serviceCut))){blocked='Year '+s.year+': fiscal settings outside permitted limits.';break}
 s.taxRate=rate;s.serviceCut=cut;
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
 if(reset||!scenarioDraft)scenarioDraft={a:['hold','hold','hold'],b:['hold','hold','hold'],fiscal:{a:[{},{},{}],b:[{},{},{}]}};
 const a=runPolicyScenario(s,scenarioDraft.a,3,scenarioDraft.fiscal.a),b=runPolicyScenario(s,scenarioDraft.b,3,scenarioDraft.fiscal.b);
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const controls=(key,label)=>'<div class="scenario-side"><h3>'+label+'</h3>'+[0,1,2].map(k=>{
 const prefix=runPolicyScenario(s,scenarioDraft[key].slice(0,k),k,scenarioDraft.fiscal[key]);
 const projected=structuredClone(prefix.state),settings=scenarioDraft.fiscal[key][k];projected.taxRate=settings.rate??projected.taxRate;projected.serviceCut=settings.cut??projected.serviceCut;
 const opts=prefix.blocked||prefix.state.lost||prefix.state.year>cities[s.level].years?[]:scenarioOptions(projected);
 const current=scenarioDraft[key][k],f=scenarioDraft.fiscal[key][k],p=prefix.state,lim=taxLimits(p),locked=!opts.length||p.year>=cities[p.level].years;
 const rates=locked?[p.taxRate]:Array.from({length:Math.max(0,Math.floor((lim.hi-lim.lo)/TAX_STEP)+1)},(_,j)=>round3(lim.lo+j*TAX_STEP));
 const fiscalHtml='<label>Tax rate (mills)<select aria-label="'+label+' tax year '+(s.year+k)+'" onchange="setScenarioFiscal(\''+key+'\','+k+',\'rate\',this.value)" '+(locked?'disabled':'')+'>'+rates.map(v=>'<option value="'+v+'" '+(v===(f.rate??p.taxRate)?'selected':'')+'>'+v.toFixed(2)+'</option>').join('')+'</select></label><label>Service reduction<select aria-label="'+label+' service year '+(s.year+k)+'" onchange="setScenarioFiscal(\''+key+'\','+k+',\'cut\',this.value)" '+(locked?'disabled':'')+'>'+SERVICE_CUTS.map(v=>'<option value="'+v+'" '+(v===(f.cut??p.serviceCut)?'selected':'')+'>'+Math.round(v*100)+'%</option>').join('')+'</select></label>';
 return '<label>Year '+(s.year+k)+'<select aria-label="'+label+' year '+(s.year+k)+'" onchange="setScenarioStep(\''+key+'\','+k+',this.value)" '+(!opts.length?'disabled':'')+'>'+opts.map(o=>'<option value="'+o.value+'" '+(o.value===current?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label>'+fiscalHtml;
 }).join('')+'</div>';
 const fmt=(r,k)=>!r?'—':k==='cash'||k==='restricted'||k==='debt'||k==='deposit'?money(r[k]):k==='coverage'?coverageText(r[k]):k==='cut'?Math.round(r[k]*100)+'%':k==='approval'?r[k]+'%':k==='gaps'?r.gaps.join(' / '):r[k];
 const metrics=[['Affordable stock','homes'],['Households needing help','need'],['Housing fund cash','cash'],['Restricted capital','restricted'],['Debt outstanding','debt'],['Coverage','coverage'],['Annual housing deposit','deposit'],['Credit rating','rating'],['Approval','approval'],['Tax rate (mills)','tax'],['Service reductions','cut'],['Infrastructure gaps (water / school / service)','gaps'],['Excess peak trips','traffic']];
 if(s.mode==='city')metrics.splice(metrics.findIndex(m=>m[1]==='approval'),1);
 const rows=[0,1,2].map(k=>'<tr><th colspan="3">End of year '+(s.year+k)+'</th></tr>'+metrics.map(([label,id])=>'<tr><th scope="row">'+label+'</th><td>'+fmt(a.rows[k],id)+'</td><td>'+fmt(b.rows[k],id)+'</td></tr>').join('')).join('');
 const status=(r,label)=>'<p><b>'+label+':</b> '+esc(r.blocked|| (r.state.lost?(s.mode==='city'?'Scenario ends at an election.':'Council voted out.'):r.state.year>cities[s.level].years?'Council term complete.':'Projection complete.'))+'</p>';
 openModal('<section class="planning-sheet scenario-sheet"><div class="eyebrow">POLICY SANDBOX</div><h2>Compare two three-year plans</h2><p>This sandbox holds the current market spread fixed and assumes no local events or field adjustments. Try one policy per year. Options update as earlier decisions take effect. Choose annual tax and service settings within the same limits as the council desk; plans stop at an unfundable vote, electoral defeat or term end. These hypothetical votes do not change the saved city or bypass real field visits.</p><div class="scenario-grid">'+controls('a','Plan A')+controls('b','Plan B')+'</div>'+status(a,'Plan A')+status(b,'Plan B')+'<div class="planning-scroll"><table class="compare"><caption>Scenario estimates · constant conditions</caption><thead><tr><th>Measure</th><th>Plan A</th><th>Plan B</th></tr></thead><tbody>'+rows+'</tbody></table></div><button class="secondary" onclick="openPlanning()">Return to committed capital plan</button></section>');
}
function setScenarioStep(key,k,value){if(!scenarioDraft||!['a','b'].includes(key)||k<0||k>2)return;scenarioDraft[key][k]=value;for(let j=k+1;j<3;j++){scenarioDraft[key][j]='hold';scenarioDraft.fiscal[key][j]={}};openScenario(false)}

function setScenarioFiscal(key,k,field,value){if(!scenarioDraft||!['a','b'].includes(key)||!['rate','cut'].includes(field)||k<0||k>2)return;scenarioDraft.fiscal[key][k][field]=Number(value);for(let j=k+1;j<3;j++){scenarioDraft[key][j]='hold';scenarioDraft.fiscal[key][j]={}}openScenario(false)}
