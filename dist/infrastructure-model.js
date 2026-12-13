/* Fictional scenario values: millions of dollars, incremental capacity units. */
const infrastructureAssumptions={1:{water:48,school:14,services:42},2:{water:100,school:30,services:90}};
const infrastructurePlans={
 31:{id:'water',capacity:40,cost:3,annual:.20,name:'Expand water and sewer'},
 32:{id:'school',capacity:12,cost:2.5,annual:.35,name:'Expand school capacity'},
 33:{id:'services',capacity:30,cost:1.5,annual:.45,name:'Expand municipal service capacity'}
};
function infrastructurePolicy(i){return Number.isInteger(i)&&Object.hasOwn(infrastructurePlans,i)}
function infrastructureOperating(state,year){return sum((state.infrastructureProjects||[]).filter(p=>p.due<=year).map(p=>infrastructurePlans[p.i].annual))}
function infrastructureSurvey(state,year=state.year){
 const a=infrastructureAssumptions[state.level],homes=sum(state.newHomes),cut=state.fundedBudget?.cut??0;
 const added=id=>sum((state.infrastructureProjects||[]).filter(p=>p.due<year&&infrastructurePlans[p.i].id===id).map(p=>infrastructurePlans[p.i].capacity));
 const rows=[
 {id:'water',name:'Water and sewer',unit:'additional homes',demand:homes,capacity:a.water+added('water')},
 {id:'school',name:'Schools',unit:'additional student places',demand:Math.ceil(homes*.25),capacity:a.school+added('school')},
 {id:'services',name:'Municipal services',unit:'additional household equivalents',demand:homes,capacity:Math.floor(a.services*(1-cut))+added('services')}
 ];
 return rows.map(r=>({...r,gap:Math.max(0,r.demand-r.capacity)}));
}
function infrastructureChoices(state){
 const rows=infrastructureSurvey(state);
 return Object.keys(infrastructurePlans).map(Number).filter(i=>rows.some(r=>r.id===infrastructurePlans[i].id&&r.gap>0)&&!(state.infrastructureProjects||[]).some(p=>p.i===i&&p.due>=state.year));
}
for(const [id,p] of Object.entries(infrastructurePlans)){
 if(policies.length!==Number(id))throw Error('Infrastructure policy ID mismatch');
 policies.push({name:p.name,tag:'CITYWIDE INFRASTRUCTURE',cost:p.cost,timing:'Opens next year',summary:'Add '+p.capacity+' incremental capacity units.',desc:'Use city treasury funds for a capacity expansion. This is a fictional planning scenario.',trade:'Adds '+p.capacity+' capacity units after construction and commits $'+p.annual+'M annually beginning next year. No housing units are created directly.',url:''});
}
