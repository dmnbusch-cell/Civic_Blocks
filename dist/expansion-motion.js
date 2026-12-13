/* Four approved frames, kept on a stable canvas. CSS controls playback and reduced motion. */
function expansionMotion(name,frames=[0,1,2,3],label='Illustrative animation'){
 if(!['worker-motion','utility-worker','ballot-motion','bus-motion','election-reactions'].includes(name))return '';
 return '<div class="expansion-motion" role="img" aria-label="'+htmlText(label)+'" style="--frame-count:'+frames.length+'">'+frames.map((frame,i)=>'<img class="motion-frame" src="art/expansion/'+name+'-'+frame+'.webp" alt="" style="--frame-index:'+i+'">').join('')+'</div>';
}
function electionArtwork(record){
 if(!record.election)return '';
 const won=record.election.won;
 return '<section class="election-art"><img class="election-hall" src="art/expansion/election-hall.webp" alt="Illustrated election hall"><div class="election-result"><div><b>Election night</b><strong>'+record.election.approval+'%</strong><p>'+(won?'Council retained':'Council replaced')+' · '+WIN_APPROVAL+'% required</p></div><img src="art/expansion/election-reactions-'+(won?1:2)+'.webp" alt="'+(won?'Illustrative pleased residents':'Illustrative concerned residents')+'"></div>'+expansionMotion('ballot-motion',[0,1,2,3],'Illustrative ballot being cast')+'<p>Illustrated reactions to the simulated election, not individual polling results.</p></section>';
}
