/* Illustrative incremental capacity assumptions, not engineering estimates.
 * The survey is read-only; no infrastructure policy or fiscal penalty is imposed.
 */
const infrastructureAssumptions={
 1:{water:48,school:14,services:42},
 2:{water:100,school:30,services:90}
};
function infrastructureSurvey(state){
 const a=infrastructureAssumptions[state.level],homes=sum(state.newHomes),cut=state.fundedBudget?.cut??0;
 const rows=[
 {id:'water',name:'Water and sewer',unit:'additional homes',demand:homes,capacity:a.water},
 {id:'school',name:'Schools',unit:'additional student places',demand:Math.ceil(homes*.25),capacity:a.school},
 {id:'services',name:'Municipal services',unit:'additional household equivalents',demand:homes,capacity:Math.floor(a.services*(1-cut))}
 ];
 return rows.map(r=>({...r,gap:Math.max(0,r.demand-r.capacity)}));
}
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
 openModal('<section class="infrastructure-field"><div class="eyebrow">CITYWIDE CAPACITY SURVEY</div><h2>Growth needs infrastructure</h2><div class="repair-visual"><img src="art/pilot/apartments.webp" alt="New housing"><img src="art/pilot/crane.webp" alt="Construction activity"></div><p>'+sum(s.newHomes)+' new homes have opened. Identify which systems exceed their spare capacity. These are illustrative incremental planning assumptions, not engineering forecasts. This survey does not change the budget or impose new penalties.</p>'+v.rows.map(r=>'<div class="motion"><h3>'+r.name+'</h3><p>Demand: '+r.demand+' · spare capacity: '+r.capacity+' '+r.unit+'</p><meter min="0" max="'+Math.max(1,r.demand,r.capacity)+'" value="'+r.demand+'"></meter><label>Capacity status <select onchange="infrastructureAnswer(\''+r.id+'\',this.value)"><option value="">Choose status</option><option value="within" '+(v.answers[r.id]==='within'?'selected':'')+'>Within capacity</option><option value="strained" '+(v.answers[r.id]==='strained'?'selected':'')+'>Capacity exceeded</option></select></label></div>').join('')+'<p role="status">'+v.feedback+'</p><button class="primary" onclick="confirmInfrastructure()">Complete citywide survey →</button></section>');
}
