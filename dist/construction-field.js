/* Mandatory project delivery exercise for an approved construction pipeline.
 * All numbers come from queue; exercise never changes opening dates or funds.
 */
let constructionSession=null;
function constructionVisit(){
 const pending=s.queue.filter(q=>q.due>=s.year);
 if(!pending.length)return false;
 const signature=JSON.stringify(pending.map(q=>[q.d,q.n,q.help,q.due]).sort());
 const key=s.level+':'+signature;
 if(s.constructionFieldVisits?.[key])return false;
 if(!constructionSession||constructionSession.state!==s||constructionSession.key!==key){
  constructionSession={state:s,key,projects:pending.map(q=>({...q})),answers:{},feedback:''};
 }
 renderConstructionVisit();return true;
}
function constructionAnswer(index,value){
 const v=constructionSession;if(!v||!v.projects[index])return;
 v.answers[index]=value;v.feedback='';
}
function checkConstructionVisit(){
 const v=constructionSession;if(!v||v.state!==s)return;
 if(!v.projects.every((q,i)=>v.answers[i]===q.due)){
  v.feedback='A funded project is not yet available. Assign each group of homes to its scheduled opening year.';renderConstructionVisit();return;
 }
 s.constructionFieldVisits={...(s.constructionFieldVisits||{}),[v.key]:true};save();by('dialog').close();render();
}
function renderConstructionVisit(){
 const v=constructionSession,years=[...new Set([s.year,...v.projects.map(q=>q.due),Math.max(...v.projects.map(q=>q.due))+1])].sort((a,b)=>a-b);
 const homes=sum(v.projects.map(q=>q.n)),slots=sum(v.projects.map(q=>q.help));
 openModal('<section class="construction-field"><div class="eyebrow">FIELD VISIT · PROJECT DELIVERY</div><h2>From funding to front doors</h2><div class="expansion-field-scene"><img src="art/expansion/construction-site.webp" alt="Illustrated construction worksite"></div><div class="field-stage-strip">'+['Excavation','Foundation','Framing','Completed'].map((name,i)=>'<figure><img src="art/expansion/housing-construction-'+i+'.webp" alt=""><figcaption>'+name+'</figcaption></figure>').join('')+'</div>'+expansionMotion('worker-motion',[0,1,2,3],'Illustrative construction worker walking')+'<p>Illustrative construction sequence; the approved opening dates below govern actual delivery.</p><p>'+homes+' homes are funded across '+v.projects.length+' project groups. Up to '+slots+' are intended for households on the urgent list; actual placements depend on remaining need when the homes open.</p><p>Inspect the approved project schedule and place each group into the correct opening year. This exercise does not accelerate construction or spend funds.</p><table class="compare"><thead><tr><th>District</th><th>Funded homes</th><th>Approved opening</th></tr></thead><tbody>'+v.projects.map(q=>'<tr><td>'+city().names[q.d]+'</td><td>'+q.n+'</td><td>Year '+q.due+'</td></tr>').join('')+'</tbody></table><h3>Prepare the occupancy calendar</h3>'+v.projects.map((q,i)=>'<div class="motion"><b>'+city().names[q.d]+' · '+q.n+' homes</b><label> Occupancy year <select onchange="constructionAnswer('+i+',Number(this.value))"><option value="-1">Choose year</option>'+years.map(y=>'<option value="'+y+'" '+(v.answers[i]===y?'selected':'')+'>Year '+y+'</option>').join('')+'</select></label></div>').join('')+'<p role="status">'+v.feedback+'</p><button class="primary" onclick="checkConstructionVisit()">Confirm occupancy calendar →</button><p>After completing the field visit, return to your council desk to end the year. No vote has been cast.</p></section>');
}
