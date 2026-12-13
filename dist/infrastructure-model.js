/* Fictional scenario values: millions of dollars, incremental capacity units. */
const infrastructureAssumptions={1:{water:48,school:14,services:42},2:{water:100,school:30,services:90}};
const infrastructurePlans={
 31:{id:'water',capacity:40,cost:3,annual:.20,name:'Expand water and sewer'},
 32:{id:'school',capacity:12,cost:2.5,annual:.35,name:'Expand school capacity'},
 33:{id:'services',capacity:30,cost:1.5,annual:.45,name:'Expand municipal service capacity'}
};
function infrastructurePolicy(i){return Number.isInteger(i)&&Object.hasOwn(infrastructurePlans,i)}
function infrastructureOperating(state,year){return sum((state.infrastructureProjects||[]).filter(p=>p.due<=year).map(p=>infrastructurePlans[p.i].annual))}
function infrastructureSurvey(state,year=state.year,projected=false){
 const a=infrastructureAssumptions[state.level],homes=sum(state.newHomes)+(projected?sum(state.queue.filter(q=>q.due<=year).map(q=>q.n)):0),cut=state.fundedBudget?.cut??0;
 const added=id=>sum((state.infrastructureProjects||[]).filter(p=>p.due<=year&&infrastructurePlans[p.i].id===id).map(p=>infrastructurePlans[p.i].capacity));
 const rows=[
 {id:'water',name:'Water and sewer',unit:'additional homes',demand:homes,capacity:a.water+added('water')},
 {id:'school',name:'Schools',unit:'additional student places',demand:Math.ceil(homes*.25),capacity:a.school+added('school')},
 {id:'services',name:'Municipal services',unit:'additional household equivalents',demand:homes,capacity:Math.floor(a.services*(1-cut))+added('services')}
 ];
 return rows.map(r=>({...r,gap:Math.max(0,r.demand-r.capacity)}));
}
function infrastructureApproval(state,year){return infrastructureSurvey(state,year).map(r=>[r.name+' capacity ('+r.gap+' unserved)',r.gap===0?0:-Math.min(6,6*r.gap/Math.max(1,r.capacity))]);}
function infrastructureChoices(state,preventive=false){
 const rows=preventive?infrastructureSurvey(state,state.year+2,true):infrastructureSurvey(state);
 return Object.keys(infrastructurePlans).map(Number).filter(i=>rows.some(r=>r.id===infrastructurePlans[i].id&&r.gap>0)&&!(state.infrastructureProjects||[]).some(p=>p.i===i&&p.due>state.year));
}
for(const [id,p] of Object.entries(infrastructurePlans)){
 if(policies.length!==Number(id))throw Error('Infrastructure policy ID mismatch');
 policies.push({name:p.name,tag:'CITYWIDE INFRASTRUCTURE',cost:p.cost,timing:'Opens next year',summary:'Add '+p.capacity+' incremental capacity units.',desc:'Use city treasury funds for a capacity expansion. This is a fictional planning scenario.',trade:'Adds '+p.capacity+' capacity units after construction and commits $'+p.annual+'M annually beginning next year. No housing units are created directly.',url:''});
}

/* Negotiated contributions on future privately financed zoning projects only.
 * Dollar amounts per modeled affordable home are a proxy, not total project units.
 * Publicly funded affordable projects are exempt. Receipts are capital-restricted.
 */
const contributionRates={34:.02,35:.05,36:0};
const zoningMargin={1:[.065,0,.03],2:[.07,.08,0,.025,.055]};
function contributionPolicy(i){return Number.isInteger(i)&&Object.hasOwn(contributionRates,i)}
function contributionChoices(state){return (state.contributionRate||0)>0||infrastructureSurvey(state,state.year+2,true).some(r=>r.gap>0)?Object.keys(contributionRates).map(Number).filter(i=>contributionRates[i]!== (state.contributionRate||0)):[]}
function zoningFeasibility(state,d,rate=state.contributionRate||0){
 const homes=cities[state.level].zoning[d],margin=zoningMargin[state.level][d];
 const feasible=homes>0&&rate<=margin;
 return {homes:feasible?homes:0,margin,rate,feasible,contribution:feasible?round3(homes*rate):0};
}
function infrastructureCapitalShare(state,i){return infrastructurePolicy(i)?Math.min(infrastructurePlans[i].cost,state.infrastructureReserve||0):0}
for(const [id,rate] of Object.entries(contributionRates)){
 if(policies.length!==Number(id))throw Error('Contribution policy ID mismatch');
 policies.push({name:rate===0?'Remove developer contributions':rate===.02?'Moderate developer contribution':'Higher developer contribution',tag:'CITYWIDE DEVELOPMENT POLICY',cost:0,timing:'Future zoning projects',summary:rate?'Collect $'+(rate*1000000).toLocaleString()+' per modeled affordable home when private zoning projects open.':'Remove the contribution requirement for future projects.',desc:'Fictional negotiated infrastructure contribution. Tax-credit, bond-financed and supportive projects are exempt. Revenue is restricted to infrastructure capital.',trade:'A project proceeds only if its modeled financial headroom covers the contribution. Approved projects retain their original terms; no receipts before opening.',url:''});
}

/* Infrastructure bonds fund only the unfunded capital cost, never operating expenses. */
function infrastructureBondPolicy(i){return Number.isInteger(i)&&i>=37&&i<=39}
function infrastructureBasePolicy(i){return infrastructureBondPolicy(i)?i-6:i}
function infrastructureBondChoices(state,preventive=false){return state.rating==='B'?[]:infrastructureChoices(state,preventive).filter(i=>infrastructurePlans[i].cost-infrastructureCapitalShare(state,i)>0).map(i=>i+6)}
function infrastructureBond(state,i){
 const base=infrastructureBasePolicy(i),p=infrastructurePlans[base],principal=round3(p.cost-infrastructureCapitalShare(state,base));
 return newBond(state.year,state.d,state.rating,state.bonds,principal,'infrastructure',base);
}
for(let i=37;i<=39;i++){
 const p=infrastructurePlans[i-6];
 if(policies.length!==i)throw Error('Infrastructure bond policy ID mismatch');
 policies.push({name:'Bond-finance: '+p.name.toLowerCase(),tag:'CITYWIDE INFRASTRUCTURE BOND',cost:0,timing:'Opens next year; 20-year debt',summary:'Borrow the net capital cost after restricted contributions.',desc:'Issue fixed-rate debt at the city’s earned credit rating. Proceeds pay the infrastructure contractor directly.',trade:'Adds '+p.capacity+' capacity units and commits '+p.annual+'M annually for operations plus debt service. No affordable housing is created directly.',url:''});
}
