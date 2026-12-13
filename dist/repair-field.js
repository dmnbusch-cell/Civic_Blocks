function repairModel(state,{d,i},picks){
 const n=repairHouseholds(state,d)||Math.min(12,state.risk[d]);
 const options=['Move support','Pipe crew','Inspection'];
 const groups=['Monday','Tuesday','Wednesday','Thursday'].map(label=>({label,options}));
 let ready=false,pipes=0,passed=false;
 const events=[];
 for(const choice of picks.slice(0,4)){
  if(choice===0&&!ready){ready=true;events.push('Residents settled')}
  else if(choice===1&&ready&&pipes<2){pipes++;events.push('Pipe section '+pipes+' done')}
  else if(choice===2&&pipes===2&&!passed){passed=true;events.push('Inspected')}
  else events.push('Crew waiting');
 }
 const extra=passed?0:2;
 const nights=i===23?7+extra:0;
 return {title:'Save the Building',scene:fieldScene('repair-interior','Occupied apartment under repair'),groups,
  intro:'One crew per day for '+n+' homes. Set up '+(i===23?'nearby apartments':'a shared kitchen')+' before opening two sections of pipe. The inspector needs both sections finished. Missing Thursday’s sign-off adds a weekend to the repair.',
  ready:choicesMade(groups,picks),outcome:{extra},report:events.join(' → ')+
   (choicesMade(groups,picks)?'. '+(nights?nights+' nights away for each household.':(10+extra)+' days with a shared kitchen.'):'')};
}
