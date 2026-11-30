function showYearScene(page=0){
 const r=s.history.at(-1);
 if(!r)return;
 const finished=s.year>city().years,graduate=s.level===1&&s.unlocked;
 const headings=['The council voted','What changed on the block',finished?'What the next council inherits':'Looking ahead to year '+s.year];
 const signed=n=>n>0?'+'+n:String(n);
 const cityChange='<div class="changes"><span>'+signed(r.stockChange)+' affordable homes</span><span>'+signed(r.needChange)+' households needing help</span></div>';
 let caption;
 if(page===0)caption='<h3>'+r.title+' · '+r.place+'</h3><p>'+r.notes[0]+'</p>';
 else if(page===1)caption=cityChange+'<p>'+city().name+' now has '+s.stock+' affordable homes. '+housingNeed(s)+' households still need help.</p>'+r.notes.filter(n=>/homes opened|Inspections closed|Redevelopment displaces|Had you chosen/.test(n)).map(n=>'<p>'+n+'</p>').join('');
 else{
  const q=[...s.queue].sort((a,b)=>a.due-b.due)[0];
  caption='<p>'+(q?'Next scheduled opening: '+q.n+' homes in '+city().names[q.d]+' in year '+q.due+'.':'There are no funded homes waiting to open.')+'</p><p>Treasury balance: '+money(s.cash)+'. Remaining bond payments: $'+remainingDebt()+'M.</p>';
 }
 if(page===2&&(r.i===0||(r.i>=12&&r.i<=14))){
  const d=city().names.indexOf(r.place);
  if(d>=0&&sum(s.searchCases[d]))caption+='<div class="bond-panel"><b>Families still looking in '+r.place+'</b><p>'+searchSummary(d)+'.</p><p>These households are already counted on the urgent list.</p></div>';
 }
 if(page===1&&r.rentEvent){
  caption+='<div class="bond-panel"><b>At the kitchen table</b><p>'+r.rentEvent+'</p>'+city().names.map((n,k)=>'<p>'+n+' · +$'+s.rentBills[k]+'/month on the lease · '+s.rentNeed[k]+' families still short</p>').join('')+'</div>';
 }
 if(page>0&&r.trafficNews?.length)caption+='<div class="bond-panel"><b>Getting around</b>'+r.trafficNews.map(note=>'<p>'+note+'</p>').join('')+'</div>';
 const primary=page<2?'<button class="primary" onclick="showYearScene('+(page+1)+')">'+(page===0?'See the neighborhood':'Look ahead')+' →</button>':graduate?'<button class="primary" onclick="graduation()">Meet Grandhaven →</button>':finished?'<button class="primary" onclick="report()">Read term report →</button>':'<button class="primary" onclick="by(\'dialog\').close()">Back to council →</button>';
 openModal('<section class="street-recap">'+window.streetScene(r,page)+'<div class="eyebrow">YEAR '+r.y+' · SCENE '+(page+1)+' OF 3</div><h2>'+headings[page]+'</h2>'+caption+(graduate&&page===2?'<p><b>Grandhaven is unlocked.</b></p>':'')+'<div class="recap-nav">'+(page?'<button class="secondary" onclick="showYearScene('+(page-1)+')">← Back</button>':'')+primary+'</div><details class="year-notes"><summary>Full council minutes</summary>'+entry(r)+'</details></section>');
}
