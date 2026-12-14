const atlasPoints={1:[[19,69],[46,28],[76,62]],2:[[16,72],[27,34],[54,62],[77,23],[85,54]]};
function renderAtlas(){
 const c=city(),layer=by('atlasLayer').value,model=layer==='construction';
 const port=by('atlasPort'),scene=by('atlasScene'),pins=by('atlasPins');
 const living=layer==='living';by('livingCity').hidden=!living;if(living)renderLivingCity(s);else syncLivingMotion(by('livingCity'));const responsive=layer==='responsive';by('responsiveCity').hidden=!responsive;if(responsive)renderResponsiveCity(s);port.hidden=model||responsive||living;by('citymap').hidden=!model;by('atlasZoom').hidden=model||responsive||living;
 const image=by('atlasImage'),src='art/map-'+(s.level===1?'bayfield':'grandhaven')+'.webp';
 if(image.getAttribute('src')!==src){
  scene.classList.remove('zoomed','art-missing');image.hidden=false;
  image.onload=()=>{if(image.naturalWidth)return;image.onerror()};
  image.onerror=()=>{if(image.getAttribute('src')!==src)return;image.hidden=true;scene.classList.add('art-missing');updateAtlasLife(s,port.hidden,true)};
  image.alt='Painted aerial view of '+c.name;image.src=src;
 }
 updateAtlasLife(s,model||responsive||living,scene.classList.contains('art-missing'));
 if(responsive||living)by('atlasMotion').hidden=true;const zoomed=scene.classList.contains('zoomed');
 by('atlasZoom').textContent=zoomed?'Zoom out':'Zoom in';
 by('atlasZoom').setAttribute('aria-pressed',String(zoomed));
 if(pins.children.length!==c.names.length){
  pins.replaceChildren();
  c.names.forEach((name,d)=>{
   const pin=document.createElement('button');pin.type='button';pin.className='atlas-pin';
   const [x,y]=atlasPoints[s.level][d];pin.style.left=x+'%';pin.style.top=y+'%';
   pin.onclick=()=>selectDistrict(d);pins.append(pin);
  });
 }
 const details=c.names.map((name,d)=>{
  const waiting=s.need[d]+s.rentNeed[d];
  const {funded:pipeline,openings}=districtSchedule(s,d);
  const opened=s.newHomes[d];
  const travel=corridor(s,d,Math.min(s.year,c.years)),curb=curbSurvey(s,d);
  const pin=pins.children[d];pin.setAttribute('aria-pressed',String(d===s.d));
  let badge='',facts=c.details[d]+' '+waiting+' households need housing help.';
  if(layer==='places'){
   badge=s.risk[d]+' at risk · '+pipeline+' funded';
   facts+=' '+s.risk[d]+' on the inspection list. '+opened+' homes opened. '+openings.map(openingLabel).join(' · ');
  }else if(layer==='preservation'){
   badge=s.risk[d]+' at risk';facts=lossSurvey(s)[d]+' projected closures at the next inspection. '+s.risk[d]+' homes are on the inspection list.';
  }else if(layer==='housing'){
   badge=pipeline+' funded · '+opened+' open';
   facts=opened+' new homes have opened. '+(openings.length?openings.map(openingLabel).join(' · ')+'.':'No funded homes are awaiting completion.')+' '+s.risk[d]+' existing homes are on the inspection list.';
  }else if(layer==='travel'){
   badge=travel.overflow+' over capacity';
   facts=travel.trips+' additional peak trips, '+travel.shift+' shifted to buses, '+travel.overflow+' over road capacity. '+(s.priorityLane[d]?curbReport(s,d):'No permanent bus lane on this block.');
  }
  pin.textContent=name;
  if(badge){
   const small=document.createElement('small');
   if(layer==='places'){
    const funding=document.createElement('span');
    funding.className='pin-funding';
    funding.textContent=' · '+pipeline+' funded';
    small.append(s.risk[d]+' at risk',funding);
   }else small.textContent=badge;
   pin.append(small);
  }
  const extra=s.busThrough[d]>=Math.min(s.year,c.years),priority=s.priorityLane[d];
  const service=[extra&&'Extra buses',priority&&'Bus priority lane'].filter(Boolean).join(', ');
  if(service){
   const mark=document.createElement('span');
   mark.className='bus-marker';mark.title=service;mark.setAttribute('aria-hidden','true');
   mark.innerHTML='<svg viewBox="0 0 20 20" fill="currentColor"><rect x="4" y="2" width="12" height="14" rx="3"/><path stroke="currentColor" stroke-width="2.6" d="M6 14v4m8-4v4"/><path fill="#224866" d="M6 5h8v5H6z"/><circle fill="#224866" cx="7" cy="13" r="1"/><circle fill="#224866" cx="13" cy="13" r="1"/></svg>';
   pin.append(mark);
   facts+=' '+service+'.';
  }
  pin.setAttribute('aria-label',[name,badge,service].filter(Boolean).join(', '));
  return facts;
 });
 const anchor=living?by('livingCity').querySelector('.city-panorama'):port;
 renderDelivery(anchor,model||responsive);
 by('buildingCase').hidden=s.d!==caseDistrict()||s.year>c.years;
 by('atlasName').textContent=c.names[s.d];by('atlasFacts').textContent=details[s.d];
 if(zoomed&&!model&&!responsive&&!living){
  const [x,y]=atlasPoints[s.level][s.d];port.scrollLeft=scene.offsetWidth*x/100-port.clientWidth/2;
  port.scrollTop=scene.offsetHeight*y/100-port.clientHeight/2;
 }
}
document.getElementById('atlasLayer').onchange=()=>render();
document.getElementById('atlasZoom').onclick=()=>{
 document.getElementById('atlasScene').classList.toggle('zoomed');renderAtlas();
};

// One selected-district summary, placed immediately below either map.
function renderDelivery(anchor,hidden){
 const d=s.d,m=livingDistrictMetrics(s,d);
 const project=s.repairProjects[d];
 const previous=by('districtDelivery');
 if(hidden||(!m.funded&&!m.opened&&!project)){previous?.remove();return}
 const panel=previous||document.createElement('section');
 panel.id='districtDelivery';panel.tabIndex=-1;
 panel.setAttribute('aria-label','District housing progress');
 panel.setAttribute('aria-live','polite');
 if(anchor.nextElementSibling!==panel)anchor.after(panel);
 const stage=!m.funded?3:m.due>s.year+1?0:m.due>s.year?1:2;
 const image=project&&!m.funded?'repair-interior':'housing-construction-'+stage;
 const repair=project?(m.repair?'Repairs due Y'+project.due:'Tenant plan needed'):'';
 const rows=m.openings.map(row=>'<span>'+htmlText(openingLabel(row))+'</span>').join('');
 const summary='<img src="art/expansion/'+image+'.webp" alt=""><div><b>'+city().names[d]+
  '</b><p>'+m.opened+' opened · '+m.funded+' funded</p><div class="opening-dates">'+rows+
  (repair?'<span>'+htmlText(repair)+'</span>':'')+'</div></div>';
 if(panel.innerHTML!==summary)panel.innerHTML=summary;
}
