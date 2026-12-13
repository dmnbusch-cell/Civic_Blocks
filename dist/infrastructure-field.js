let infrastructureSession=null;
function infrastructureVisit(){
 const rows=infrastructureSurvey(s),strained=rows.filter(r=>r.gap>0);
 if(!strained.length)return false;
 const key=JSON.stringify([s.level,...strained.map(r=>[r.id,r.demand,r.capacity])]);
 if(s.infrastructureVisits?.[key])return false;
 if(!infrastructureSession||infrastructureSession.state!==s||infrastructureSession.key!==key)infrastructureSession={state:s,key,rows,answers:{},feedback:''};
 renderInfrastructureVisit();return true;
}
function infrastructureAnswer(id,value){if(infrastructureSession)infrastructureSession.answers[id]=value}
function confirmInfrastructure(){
 const v=infrastructureSession;if(!v||v.state!==s)return;
 if(!v.rows.every(r=>v.answers[r.id]===(r.gap>0?'strained':'within'))){v.feedback='Compare demand with spare capacity for every system. Only demand above capacity creates a shortfall.';renderInfrastructureVisit();return}
 s.infrastructureVisits={...(s.infrastructureVisits||{}),[v.key]:true};save();by('dialog').close();render();
}
function renderInfrastructureVisit(){
 const v=infrastructureSession;
 openModal('<section class="infrastructure-field"><div class="eyebrow">CITYWIDE CAPACITY SURVEY</div><h2>Growth needs infrastructure</h2><div class="expansion-field-scene"><img src="art/expansion/infrastructure-survey.webp" alt="Illustrated municipal utility campus"></div>'+expansionMotion('utility-worker',[0,1,2,3],'Illustrative municipal technician at work')+'<p>'+sum(s.newHomes)+' new homes have opened. Identify which systems exceed their spare capacity. These are illustrative incremental planning assumptions, not engineering forecasts. This survey does not itself spend funds. Capacity investments compete with housing for treasury resources.</p>'+v.rows.map(r=>'<div class="motion"><h3>'+r.name+'</h3><p>Demand: '+r.demand+' · spare capacity: '+r.capacity+' '+r.unit+'</p><meter min="0" max="'+Math.max(1,r.demand,r.capacity)+'" value="'+r.demand+'"></meter><label>Capacity status <select onchange="infrastructureAnswer(\''+r.id+'\',this.value)"><option value="">Choose status</option><option value="within" '+(v.answers[r.id]==='within'?'selected':'')+'>Within capacity</option><option value="strained" '+(v.answers[r.id]==='strained'?'selected':'')+'>Capacity exceeded</option></select></label></div>').join('')+'<p role="status">'+v.feedback+'</p><button class="primary" onclick="confirmInfrastructure()">Complete citywide survey →</button></section>');
}
