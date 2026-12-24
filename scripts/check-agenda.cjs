const ctx=require('./check-gameplay.cjs');
require('node:vm').runInContext(`
const act=(i,d=0)=>({i,d});
function reject(agenda){
 const before=JSON.stringify(s),storage=localStorage.getItem(key);
 const p=previewAgenda(s,agenda);
 assert.equal(p.ok,false,JSON.stringify(agenda));
 assert.equal(JSON.stringify(s),before);
 assert.equal(localStorage.getItem(key),storage);
}
assert.equal(policies.length,Object.keys(actionPoints).length);
s=initial(1);
assert.ok(previewAgenda(s,[]).ok);
assert.ok(previewAgenda(s,[act(0),act(0,1),act(0,2)]).ok);
for(const a of [[act(1),act(5)],[act(5),act(5,1)],[act(-1)],[act(0,3)],[act(0),act(0)],[act(4),act(15)],[act(7)],[null]])reject(a);
s.cash=3;
reject([act(1),act(0)]);
s.infrastructureReserve=3;
reject([act(1),act(0)]);
s.agenda=[act(1),act(0)];
const bad=JSON.stringify(s);
assert.equal(commitAgenda(1),null);
assert.equal(JSON.stringify(s),bad);
s=initial(1);
assert.ok(previewAgenda(s,[act(1),act(11)]).ok);
reject([act(11),act(1)]);
assert.equal(previewAgenda(s,[],{taxRate:12,serviceCut:0}).ok,false);
assert.equal(previewAgenda(s,[],{taxRate:11,serviceCut:.05}).working.adoptedRate,11);
assert.equal(s.adoptedRate,10);
s.agenda=[act(1),act(0,1)];
const snapshot=JSON.stringify(s);
const expected=previewAgenda(s);
assert.equal(JSON.stringify(s),snapshot);
const adopted=commitAgenda(1);
assert.equal(JSON.stringify(s),JSON.stringify(expected.working));
assert.equal(adopted.record.actions.length,2);
assert.equal(s.cash,3);
assert.equal(s.queue.length,1);
assert.equal(s.history.length,1);
assert.equal(s.approvalHistory.length,1);
assert.equal(commitAgenda(1),null);
assert.equal(s.year,2);
s=initial(2);
const parcel=previewAgenda(s,[act(7),act(1)]);
assert.equal(parcel.working.queue[0].n,42);
assert.equal(parcel.working.cash,9);
assert.equal(previewAgenda(s,[act(1),act(7)]).working.queue[0].n,24);
s=initial(1);
const repair=previewAgenda(s,[act(3,2),act(23,2),act(1)]);
assert.equal(repair.ok,false); // $5.5M combined
s.cash=6;
assert.equal(validateAgenda(s,[act(3,2),act(23,2),act(1)]).points,3);
assert.ok(previewAgenda(s,[act(3,2),act(23,2),act(1)]).ok);
reject([act(3,2),act(24,2),act(24,2)]);
s=initial(1);s.queue=[{d:0,due:3,n:60,help:30}];s.infrastructureReserve=.5;
const capital=previewAgenda(s,[act(37),act(0)]);
assert.equal(capital.working.bonds[0].principal,2.5);
assert.equal(capital.working.infrastructureReserve,0);
assert.equal(capital.working.cash,round3(4+capital.budget.deposit));
assert.equal(capital.budget.infrastructure,.2);
s.rating='B';reject([act(37)]);
const legacy=initial(1);
delete legacy.schema;delete legacy.agenda;legacy.proposal=1;
localStorage.setItem(key,JSON.stringify(legacy));
s=loadCity();
assert.equal(s.agenda[0].i,1);
localStorage.setItem(key,JSON.stringify(s));
assert.equal(JSON.stringify(loadCity()),JSON.stringify(s));
s.agenda=[act(999)];
localStorage.setItem(key,JSON.stringify(s));
assert.equal(loadCity().agenda.length,0);
s=initial(1);s.year=4;s.agenda=[act(5),act(0)];
commitAgenda(4);commitAgenda(4);
assert.equal(s.elections.length,1);
assert.equal(s.bonds.length,1);
`,ctx);
console.log('Ordered agenda, preventive policies, savings, case costs, financing, migration and replay checks passed');
require('node:vm').runInContext(`
const schedules=[
 [[0,2],[1,4],[3],[5,6],[7]],
 [[0,1],[2,3],[4,5],[6],[7]],
 [[1,2],[0],[3,4],[5,6],[7]]
];
for(const [seed,shifts] of schedules.entries()){
 const status=siteStatus({seed},shifts);
 assert.ok(status.finished&&!status.delay);
 assert.equal(status.done.size,8);
 assert.equal(siteStatus({seed},[[7]]),null);
 assert.equal(siteStatus({seed},[[8,8]]),null);
 assert.equal(siteStatus({seed},[[0,1,2]]),null);
 assert.equal(siteStatus({seed},[[],[],[],[],[]]).delay,1);
}
for(const success of [false,true]){
 s=initial(1);
 s.queue=[{d:1,n:24,help:16,due:1},{d:0,n:22,help:20,due:3}];
 const site=constructionCase(s);
 s.siteDraft={id:site.id,shifts:success?schedules[site.seed]:[[],[],[],[],[]],submitted:true,picks:[]};
 localStorage.setItem(key,JSON.stringify(s));
 s=loadCity();
 const before=JSON.stringify(s);
 previewAgenda(s);
 assert.equal(JSON.stringify(s),before);
 const result=commitAgenda(1);
 assert.equal(result.record.site.delay,success?0:1);
 assert.equal(s.newHomes[1],success?24:0);
 assert.equal(s.queue.at(-1).due,3);
 assert.equal(s.siteLedger.length,1);
 assert.equal(commitAgenda(1),null);
 assert.equal(constructionCase(s),null);
 localStorage.setItem(key,JSON.stringify(s));s=loadCity();
 commitAgenda(2);
 assert.equal(s.newHomes[1],24);
 assert.equal(s.queue.length,1);
 assert.equal(s.cash,9);
}
`,ctx);
console.log('Site scenarios, imperfect completion, delayed delivery, save and replay passed');
require('node:vm').runInContext(`
function submit(kind,picks){
 const visit=fieldCase(s);
 assert.equal(visit.kind,kind);
 s.fieldDraft={id:visit.id,picks,submitted:true};
 localStorage.setItem(key,JSON.stringify(s));s=loadCity();
 const before=JSON.stringify(s);
 assert.ok(fieldOutcome(s));
 previewAgenda(s);
 assert.equal(JSON.stringify(s),before);
 const result=commitAgenda(1);
 assert.equal(result.record.field.kind,kind);
 assert.equal(s.fieldLedger.length,1);
 assert.equal(commitAgenda(1),null);
 return result.record.field;
}
s=initial();s.searchCases[0]=[8,5,4];s.agenda=[act(12)];
assert.equal(matchModel(s,fieldCase(s),[2,1,0]).outcome.unmatched,0);
assert.equal(submit('search',[2,2,2]).unmatched,2);
assert.equal(s.searchCases[0][0],4);
assert.equal(s.cash,5);
s=initial();s.repairProjects[2]={stage:'hearing',homes:8};s.agenda=[act(23,2)];
assert.equal(submit('repair',[2,2,2,2]).extra,2);
assert.ok(s.events.some(e=>e.label==='Weekend repair disruption'));
s=initial();s.newHomes[0]=50;
submit('systems',[0,0,0]);
assert.equal(infrastructureSurvey(s,1)[0].gap,0);
assert.equal(infrastructureSurvey(s,2)[0].gap,2);
assert.equal(s.infrastructureProjects.length,0);
s=initial();s.newHomes[0]=40;s.trafficKnown[0]=true;s.agenda=[act(10)];
assert.equal(submit('traffic',[0,0,0]).missed,2);
assert.equal(corridor(s,0,1).shift,12);
assert.equal(corridor(s,0,2).shift,14);
s=initial();s.access[2]={year:1,homes:8,votes:[],reserve:8000,due:0,open:false,people:['Mira','Leo'].map(name=>({name,home:'Third floor',choice:'Waiting',days:0,done:false}))};s.agenda=[act(26,2)];
submit('access',[0,0]);
assert.equal(s.access[2].people[0].done,false);
assert.equal(s.access[2].people[1].days,97);
assert.ok(s.access[2].people[1].done);
`,ctx);
console.log('Field outcomes, partial matching, consent, temporary relief and one-time effects passed');

require('node:vm').runInContext(`
function playSeed(seed,interrupt){
 s=initial(1);s.mode='city';s.seed=seed;
 for(let k=0;k<4;k++){
  s.agenda=k===0?[act(5)]:[];
  const before=JSON.stringify(s);
  if(interrupt){
   agendaRange(s);forecast(null,0);previewAgenda(s);
   assert.equal(JSON.stringify(s),before);
   localStorage.setItem(key,before);s=loadCity();
  }
  const expected=s.bonds[0]?.payment;
  const result=commitAgenda(k+1);
  assert.ok(result.record.event);
  if(expected)assert.equal(s.bonds[0].payment,expected);
 }
 return JSON.stringify(s.history);
}
for(const seed of [1,2,3,4,5,6,7,8,9,10])assert.equal(playSeed(seed,true),playSeed(seed,false));
assert.notEqual(playSeed(11,false),playSeed(29,false));
s=initial(1);s.mode='city';s.seed=11;
const outlookBefore=JSON.stringify(agendaRange(s));
s.seed=29;
assert.equal(JSON.stringify(agendaRange(s)),outlookBefore);
s=initial();s.agenda=[act(1)];
const fixed=previewAgenda(s).working;
commitAgenda(1);
assert.equal(JSON.stringify(fixed),JSON.stringify(s));
`,ctx);
console.log('Seed variation, forecast isolation, classroom parity and interrupted replay passed');

require('node:vm').runInContext(`{
 // Two real funding decisions. Do not summarize the entire queue as due in Y3.
 s=initial(1);
 for(let year=1;year<=2;year++){
  s.agenda=[{i:1,d:0}];
  assert.ok(commitAgenda(year));
 }
 const split=districtSchedule(s,0);
 assert.equal(split.funded,48);
 assert.deepEqual(split.openings.map(openingLabel),['24 due Y3','24 due Y4']);
 const site=constructionCase(s);
 s.siteDraft={id:site.id,shifts:[[],[],[],[],[]],submitted:true,picks:[]};
 commitAgenda(3);
 localStorage.setItem(key,JSON.stringify(s));s=loadCity();
 assert.equal(s.newHomes[0],0);
 assert.deepEqual(districtSchedule(s,0).openings.map(openingLabel),['48 due Y4 (24 delayed by inspection)']);
 commitAgenda(4);
 assert.equal(s.newHomes[0],48);
 assert.equal(districtSchedule(s,0).funded,0);
 assert.equal(districtSchedule(s,0).due,null);
 s=initial(2);
 s.queue=[{n:18,due:2,d:1,help:6},{n:12,due:1,d:1,help:4}];
 applyOutlook(s,{notes:[]},{kind:'weather',d:1});
 const order=JSON.stringify(s);
 assert.equal(districtSchedule(s,1).openings.map(openingLabel).join(),'30 due Y2 (12 delayed by rain)');
 assert.equal(JSON.stringify(s),order);

 const results=[];
 for(const level of [1,2])for(const i of [23,24]){
  s=initial(level);s.repairProjects[2]={stage:'hearing',homes:8};s.agenda=[{i,d:2}];
  const task=fieldCase(s),empty=fieldModel(s,task,[]);
  const before=JSON.stringify(s);
  let valid=0,passed=0,best=-1,winners=[];
  const shifts=empty.visit+1;
  for(let n=0;n<3**shifts;n++){
   const picks=Array.from({length:shifts},(_,k)=>Math.floor(n/3**k)%3);
   const model=fieldModel(s,task,picks);
   if(!model.ready)continue;
   valid++;
   assert.equal(model.outcome.waiting+model.served,8);
   if(model.outcome.extra)continue;
   assert.ok(picks.includes(0)&&picks.includes(1));
   passed++;
   if(model.served>best){best=model.served;winners=[]}
   if(model.served===best)winners.push(picks.join(''));
  }
  assert.ok(passed>1&&valid>passed);
  assert.equal(JSON.stringify(s),before);
  results.push({level,i,valid,passed,best,winners});
 }
 assert.ok(!results[0].winners.some(p=>results[1].winners.includes(p)));
 console.log('Repair schedules',JSON.stringify(results));
 s=initial(1);s.agenda=[{i:3,d:2},{i:24,d:2}];
 let task=fieldCase(s);
 assert.equal(task.homes,12);
 assert.equal(repairAlternative(s,task).ok,true);
 s.cash=2;
 assert.equal(repairAlternative(s,task).ok,false);
 s.fieldDraft={id:task.id,picks:[1,0,2],submitted:true};
 assert.equal(fieldOutcome(s),null);
 s.fieldDraft.picks=[0,2,1];
 const planned=fieldOutcome(s);
 assert.equal(planned.duration,10);
 assert.equal(planned.extra,0);
 assert.equal(previewAgenda(s).working.events.some(e=>e.label==='Delayed tenant support'),false);
 const adopted=commitAgenda(1);
 assert.equal(adopted.record.field.waiting,planned.waiting);
 assert.equal(s.cash,2);
 assert.equal(s.repairProjects[2].stage,'phased');
 assert.equal(s.events.filter(e=>e.label==='Delayed tenant support').length,1);
 assert.equal(commitAgenda(1),null);
 s=initial(1);s.repairProjects[2]={stage:'hearing',homes:8};s.agenda=[{i:23,d:2}];
 s.fieldDraft={id:'repair-1-1-1-23-2',picks:[0,1,1,2],submitted:true};
 assert.equal(fieldOutcome(s).extra,0);
 assert.equal(commitAgenda(1).record.field.waiting,undefined);
}`,ctx);

require('node:vm').runInContext(`{
 // Keep taxes unchanged. A housing placement in time averts homelessness.
 s=initial(1);
 commitAgenda(1);
 const second=commitAgenda(2).record;
 assert.deepEqual(second.housing,{temporary:11,homeless:0});
 assert.equal(housingNeed(s),137);
 localStorage.setItem(key,JSON.stringify(s));
 s=loadCity();
 const before=JSON.stringify(s);
 assert.equal(agendaRange(s).homeless,'11');
 assert.equal(previewAgenda(s,[act(0,2)]).outcome.record.housing.homeless,5);
 assert.equal(JSON.stringify(s),before);
 assert.deepEqual(commitAgenda(3).record.housing,{temporary:0,homeless:11});
 assert.equal(housingNeed(s),140);
 assert.ok(approvalParts(s,3).some(([label,v])=>label.includes('homelessness')&&v<0));
 const third=structuredClone(s);
 commitAgenda(4);
 assert.equal(s.taxRate,10);
 assert.equal(s.lost.y,4);
 assert.deepEqual(housingStatus(s),{temporary:11,homeless:11});
 // Move-ins prioritize the oldest cohort. Purchases don't vacate apartments.
 s=third;
 placeHouseholds(2,5,true);
 assert.equal(housingStatus(s).homeless,11);
 placeHouseholds(2,5);
 assert.equal(housingStatus(s).homeless,6);
 s=loadCity();
 s.agenda=[act(0),act(0,1),act(0,2)];
 commitAgenda(3);
 assert.equal(s.displaced.length,0);
 commitAgenda(4);
 assert.equal(s.taxRate,10);
 assert.equal(s.lost,null);
 assert.equal(housingStatus(s).homeless,0);

 // An old save has no recorded displacement. Rent stress alone isn't homelessness.
 const old=initial(1);
 delete old.displaced;
 old.rentNeed[0]=4;
 localStorage.setItem(key,JSON.stringify(old));
 s=loadCity();
 assert.equal(housingNeed(s),124);
 assert.deepEqual(housingStatus(s),{temporary:0,homeless:0});
 applyOutlook(s,{notes:[]},{kind:'inspection',d:0,spread:0});
 assert.equal(housingStatus(s,1).temporary,1);
 assert.equal(visitEffect({...s,visitYear:1,boilerChoice:0,winterHelp:'stay'}).value,1);
 assert.equal(visitEffect({...s,visitYear:1,boilerChoice:1,winterHelp:'stay'}).value,-1);
 assert.equal(visitEffect({...s,visitYear:1,boilerChoice:1,winterHelp:'credit'}).value,1);

 // One score per visit, persistent through the next election and capped.
 const points=y=>approvalParts(s,y).find(([name])=>name.startsWith('Field visits'))?.[1]||0;
 s=initial(1);
 s.agenda=[act(12)];
 s.searchCases[0]=[8,0,0];
 s.fieldDraft={id:fieldCase(s).id,picks:[2,1,0],submitted:true};
 const visit=commitAgenda(1).record.visit;
 assert.equal(visit.value,3);
 assert.equal(approvalScore(s,1),s.approval);
 assert.equal(points(4),3);
 assert.equal(points(5),0);
 s.history.push({y:2,visit},{y:3,visit});
 assert.equal(points(4),6);
 for(const row of s.history)row.visit={value:-3};
 assert.equal(points(4),-6);
}`,ctx);
console.log('Temporary housing, placements, steady-rate elections and four-year field scores passed');
