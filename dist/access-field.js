function accessModel(state,{i,d},picks){
 const people=state.access[d].people.filter(p=>!p.done);
 const options=['Morning visit','Evening visit','Keep current home'];
 const groups=people.map(p=>({label:p.name==='Mira'?'Mira · mornings, wants to return across from her sister':'Leo · evenings, willing to move at protected rent',options}));
 const used=new Set(),late=[];
 const response=people.map((p,k)=>{
  if(i!==25&&p.name==='Mira')return 'Mira declines a permanent transfer';
  const slot=picks[k];
  if(slot===2||slot===undefined){late.push(p.name);return p.name+' needs follow-up'}
  if(used.has(slot)||slot!==(p.name==='Mira'?0:1)){late.push(p.name);return p.name+' needs another visit'}
  used.add(slot);return p.name+' can attend';
 });
 return {title:'A Route Home',scene:fieldScene('accessibility-interior','Apartment lobby and stairs'),groups,
  intro:policies[i].name+' · '+money(policies[i].cost)+'. Schedule one accessible viewing per time slot. The liaison follows up a week later if a time does not work. Residents decide whether to accept.'+
   (i===25?' The lift includes temporary housing and guaranteed return. Annual owner maintenance is $40,000.':' A transfer requires the resident’s agreement.'),
  ready:choicesMade(groups,picks),outcome:{late,participants:people.filter(p=>i===25||p.name==='Leo').length},report:response.join(' · ')+'. Only consenting households can move.'};
}
