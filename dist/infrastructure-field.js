function systemsModel(state,task,picks){
 const rows=infrastructureSurvey(state);
 const options=rows.map(r=>r.name+' · '+r.gap+' short');
 const groups=['Day shift','Evening shift','Weekend shift'].map(label=>({label,options}));
 // Existing standby teams can operate a portable pump, a shared classroom
 // or an extra service desk. No recurring capacity or building is created.
 const relief=rows.map((r,i)=>Math.min(r.gap,[4,1,3][i]*picks.slice(0,3).filter(v=>v===i).length));
 const remaining=rows.map((r,i)=>r.name+' · '+(r.gap-relief[i])+' still unserved');
 return {title:'City Under Pressure',scene:fieldScene('infrastructure-survey','Municipal utility campus')+expansionMotion('utility-worker'),
  intro:'Send three standby teams where the shortages hurt most. Each shift serves four homes with a mobile pump, one student in a shared classroom, or three families at a service desk. Relief lasts this year only.',
  groups,ready:choicesMade(groups,picks),outcome:{relief},report:remaining.join(' · ')+'. Permanent capacity still needs investment.'};
}
