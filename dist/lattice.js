const nodeIndex=new Map(campaignPlan.map(n=>[n.id,n]));
const picker=document.getElementById('node');
function levelName(id){return challengeNumber(id)+' · '+nodeIndex.get(id).title}
function status(id){return playableChallenges.has(id)?'Playable':'Planned'}
function routeCard(route,incoming){
 const id=incoming?route.from:route.to;
 const loop=route.from===route.to;
 const active=playableChallenges.has(route.from)&&playableChallenges.has(route.to);
 return '<article class="path"><div class="eyebrow">'+(loop?'Return visit':incoming?'From':'Leads to')+' · '+(active?'Playable route':'Planned route')+'</div><h3><a href="#challenge-'+id+'">'+levelName(id)+'</a></h3><p><b>Vote</b> · '+route.action+'</p><p><b>Check</b> · '+route.when+' · '+route.scope+'</p><p><b>Opens if</b> · '+route.condition+'</p><p><b>Bypassed if</b> · '+route.bypass+'</p></article>';
}
function draw(){
 const id=Number(location.hash.match(/^#challenge-(\d+)$/)?.[1]);
 const n=nodeIndex.get(id)||campaignPlan[0];picker.value=String(n.id);
 const incoming=decisionRoutes.filter(e=>e.to===n.id&&e.from!==n.id);
 const outgoing=decisionRoutes.filter(e=>e.from===n.id);
 document.getElementById('detail').innerHTML='<div class="eyebrow">'+status(n.id)+'</div><h2>'+n.title+'</h2><p>'+n.choices+'</p><p><b>Measure the outcome</b> · '+n.measure+'</p><p><b>Trade-off</b> · '+n.conflict+'</p><h3>How this reaches council</h3>'+(incoming.length?'<div class="paths">'+incoming.map(r=>routeCard(r,true)).join('')+'</div>':'<p>The campaign opens when households on the waiting list outnumber the suitable homes available.</p>')+'<h3>What can happen next</h3>'+(outgoing.length?'<div class="paths">'+outgoing.map(r=>routeCard(r,false)).join('')+'</div>':'<p>This branch currently ends here. Use the outcome above to design a follow-up if a new problem remains.</p>');
}
picker.innerHTML=campaignPlan.map(n=>'<option value="'+n.id+'">'+levelName(n.id)+' ('+status(n.id)+')</option>').join('');
picker.onchange=()=>location.hash='challenge-'+picker.value;
window.addEventListener('hashchange',()=>{draw();document.getElementById('explorer').scrollIntoView()});
draw();
function download(name,data){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.getElementById('export').onclick=()=>download('civic-blocks-lattice.json',{
 schemaVersion:1,entry:1,challenges:campaignPlan.map(n=>({...n,status:status(n.id),sources:campaignSources[n.id]||[]})),
 routes:decisionRoutes.map(r=>({...r,status:playableChallenges.has(r.from)&&playableChallenges.has(r.to)?'Playable':'Planned'}))
});
document.getElementById('template').onclick=()=>download('new-challenge.json',{
 schemaVersion:1,id:Math.max(...nodeIndex.keys())+1,title:'',status:'Draft',concept:'',scope:'',incoming:[{from:null,action:'',when:'',scope:'',condition:'',bypass:''}],
 decisions:[{action:'',costAndFunding:'',delay:'',stateChanges:[],beneficiaries:'',tradeoff:''},{action:'',costAndFunding:'',delay:'',stateChanges:[],beneficiaries:'',tradeoff:''}],
 outcomeMeasures:[],interviewQuestion:'',sources:[],outgoing:[],resolution:'',recurrence:'',tests:{opens:'',bypasses:'',convergesOrCoexists:'',repeatsOrCloses:''}
});
