// The sample draws from prospective leases already covered by the program.
// It never creates inventory or adds eligible households.
function matchModel(state,{i,d},picks){
 const count=Math.min(3,state.searchCases[d][i-12],searchLimits[i-12]);
 const needs=[
  {label:'Two siblings · 2 beds, school bus, up to $900',fits:u=>u.beds>=2&&u.bus&&u.rent<=900},
  {label:'Night worker · last bus, up to $800',fits:u=>u.late&&u.rent<=800},
  {label:'Retired couple · step-free, up to $850',fits:u=>u.access&&u.rent<=850}
 ];
 const homes=[
  {name:'Oak',beds:2,bus:true,rent:880},
  {name:'Station',beds:1,late:true,access:true,rent:790},
  {name:'Maple',beds:1,access:true,rent:820}
 ];
 const units=homes.slice(0,count);
 if((state.year+d)%2)units.reverse();
 const options=units.map(u=>u.name+' · $'+u.rent+' · '+u.beds+' BR'+(u.bus?' · school bus':'')+(u.late?' · last bus':'')+(u.access?' · step-free':'')).concat('Keep searching');
 const groups=needs.slice(0,count).map(n=>({label:n.label,options}));
 const used=new Set();
 const messages=groups.map((_,k)=>{
  const u=units[picks[k]];
  if(!u)return 'Waiting';
  if(used.has(u))return u.name+' already offered';
  if(!needs[k].fits(u))return u.name+' doesn’t fit';
  used.add(u);return u.name+' accepted';
 });
 return {title:'Housing Matchmaker',scene:fieldScene('housing-search','Families viewing available apartments'),groups,
  intro:policies[i].name+' covers the '+['owner paperwork','deposit','location search'][i-12]+'. Match these participating rentals to households. Each home can be used once. Unmatched families keep their place on the waiting list.',
  ready:count>0&&choicesMade(groups,picks),outcome:{sampleSize:count,unmatched:count-used.size},
  report:messages.join(' · ')+'. '+used.size+' of '+count+' sample leases ready. The program appropriation stays fixed.'};
}
