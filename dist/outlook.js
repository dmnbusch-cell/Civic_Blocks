// Realized draws are event-keyed. No mutable cursor, no draws on render.
// A numerical seed is stored with each new term. Legacy saves stay deterministic.
function newTerm(level=1,classroom=false){
 const state=initial(level);
 state.mode=classroom?'classroom':'city';
 if(!classroom)state.seed=crypto.getRandomValues(new Uint32Array(1))[0];
 return state;
}
function cityDraw(state,stream){
 const key=[1,state.seed,state.level,state.year,stream].join(':');
 let h=2166136261;
 for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);
 h=Math.imul(h^(h>>>16),0x7feb352d);
 h=Math.imul(h^(h>>>15),0x846ca68b);
 return ((h^(h>>>16))>>>0)/4294967296;
}
function cityEvent(state){
 const d=Math.floor(cityDraw(state,'district')*cities[state.level].names.length);
 const roll=cityDraw(state,'economy');
 const kind=roll<.13?'jobs':roll<.24?'grant':roll<.36?'weather':roll<.48?'vacancy':roll<.56?'inspection':'steady';
 const market=cityDraw(state,'rates');
 return {kind,d,spread:market<.2?-.0025:market>.8?.0025:0};
}
function applyOutlook(state,turn,event){
 const {kind,d,spread}=event,y=state.year,c=cities[state.level],name=c.names[d];
 let message='';
 if(kind==='jobs'){
  state.need[d]+=3;
  state.cash=round3(state.cash+.25);
  state.commute={year:y,d,trips:2};
  message='A new employer in '+name+' brings three households, two extra peak trips this year and $250,000 in one-time city receipts.';
 }else if(kind==='grant'){
  state.cash=round3(state.cash+.5);
  message='A regional housing grant adds $500,000 to uncommitted funds.';
 }else if(kind==='weather'){
  const q=state.queue.find(q=>q.due===y&&!q.weatherDelay&&!q.inspected);
  if(q){
   q.due++;q.weatherDelay=true;
   message='Heavy rain delays '+q.n+' homes in '+c.names[q.d]+' by one year. The fixed-price contract covers the extra site work.';
  }else message='Heavy rain passes without disrupting scheduled openings.';
 }else if(kind==='vacancy'){
  state.listings[d]=Math.max(0,state.listings[d]-2);
  state.need[d]+=2;
  message='A tight rental market in '+name+' leaves two more households searching and up to two fewer listings before turnover.';
 }else if(kind==='inspection'&&state.risk[d]>0){
  state.risk[d]--;state.stock--;displace(state,d,1);
  addEvent(state,'Emergency closure',-.4*cityScale(state));
  message='An emergency inspection closes an at-risk apartment in '+name+'. One household joins the waiting list.';
 }
 state.marketSpread=spread;
 if(spread)message+=(message?' ':'')+'Next year’s new bond rates are '+(spread>0?'0.25 points above':'0.25 points below')+' the rating table. Issued debt stays fixed.';
 turn.event={year:y,kind,d,spread,message};
 if(message)turn.notes.push(message);
}
// Public stress cases enumerate model branches. Never read the realized seed.
function agendaRange(state,agenda=state.agenda){
 const plan=validateAgenda(state,agenda);
 if(!plan.ok)return null;
 const rows=[];
 const kinds=state.mode==='city'?['steady','jobs','grant','weather','vacancy','inspection']:['steady'];
 for(const kind of kinds){
  const districts=['jobs','vacancy','inspection'].includes(kind)?cities[state.level].names.keys():[0];
  for(const d of districts){
   const {working,turn}=structuredClone({working:plan.working,turn:plan.turn});
   delete working.seed;
   inWorkingCity(working,()=>{
    if(kind!=='steady')applyOutlook(working,turn,{kind,d,spread:0});
    const {record}=finishYear(turn);
    rows.push({need:housingNeed(s),homeless:record.housing.homeless,homes:s.stock,approval:s.approval});
   });
  }
 }
 const range=k=>{
  const values=rows.map(r=>r[k]),lo=Math.min(...values),hi=Math.max(...values);
  return lo===hi?String(lo):lo+'–'+hi;
 };
 return {need:range('need'),homeless:range('homeless'),homes:range('homes'),approval:range('approval')};
}
