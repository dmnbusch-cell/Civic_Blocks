// Routes are in the paintings’ native 1254 × 627 coordinate system.
const cityMotion = (() => {
 const svg=document.getElementById('atlasLife'),button=document.getElementById('atlasMotion');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let manual=null,visible=true,model=false,last='';
 try{const value=localStorage.getItem('civic-atlas-motion');if(value!==null)manual=value==='on'}catch{}
 function sync(){
  const enabled=manual??!reduced.matches;
  button.hidden=model;
  button.textContent=enabled?'Pause map motion':'Play map motion';
  if(!enabled||model||document.hidden||!visible)svg.pauseAnimations();else svg.unpauseAnimations();
 }
 button.onclick=()=>{manual=!(manual??!reduced.matches);try{localStorage.setItem('civic-atlas-motion',manual?'on':'off')}catch{}sync()};
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(svg);
 const shapes={
  train:'<path d="M-36 -8 L-5 -9 -2 -6 -2 2 -36 3Z M0 -9 L31 -10 38 -6 38 0 0 2Z" fill="#cb674d"/><path d="M-33 -7 L-6 -8 -4 -5 -33 -3Z M3 -7 L30 -8 34 -5 3 -3Z" fill="#ffe7a9"/><path d="M-35 2 L35 -1" stroke="#344058" stroke-width="2"/>',
  walker:'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -0.9;0 0" dur=".65s" repeatCount="indefinite"/><ellipse cx="1" cy="1" rx="3.6" ry="1.4" fill="#32344655"/><path d="M-1 -4 L-2 0 M1 -4 L2 0" stroke="#35435b" stroke-width="1.6"/><path d="M-2 -8 L1 -8 2 -4 -2 -4Z" fill="currentColor"/><circle cy="-10" r="2" fill="#ce916b"/><path d="M-2 -10 Q-2 -14 1 -12 L2 -10Z" fill="#343248"/></g>',
  gull:'<path fill="none" stroke="#fff8de" stroke-width="2.2" d="M-7 -2 Q-3 -5 0 0 Q3 -4 7 -3"><animate attributeName="d" values="M-7 -2 Q-3 -5 0 0 Q3 -4 7 -3;M-7 1 Q-3 -1 0 0 Q3 -1 7 1;M-7 -2 Q-3 -5 0 0 Q3 -4 7 -3" dur="1.6s" repeatCount="indefinite"/></path>'
 };
 // Motion follows surveyed piers, sidewalks and intersections on the 900 × 450 artwork.
 const roads={
  harbor:'M228 244 Q266 259 322 280 L394 303 464 328 528 345 601 363 661 383 725 414 787 455',
  mill:'M304 344 L365 363 424 382 480 401 532 423 591 450',
  market:'M44 185 L115 208 191 233 Q215 240 237 228 L291 205'
 };
 const water=[
  'M0 392 Q48 403 94 384 L97 402 151 407 223 381 272 370 298 398 393 390 Q464 400 542 450 H0Z',
  'M0 368 Q60 377 104 352 L103 367 189 377 226 357 231 377 Q320 411 409 450 H0Z'
 ];
 function paintedWater(metro){
  const id=metro?'grandhaven':'bayfield';
  // Offset narrow strips of the actual painted reflections. Clip once to keep docks still.
  let strips='';
  for(let y=350;y<450;y+=3){
   const delay=((y-350)*.13).toFixed(2);
   strips+='<svg x="-4" y="'+y+'" width="555" height="3.2" viewBox="-4 '+y+' 555 3.2" overflow="hidden"><use href="#water-art"><animateTransform attributeName="transform" type="translate" values="-2.4 0;2.4 0;-2.4 0" dur="3.1s" begin="-'+delay+'s" repeatCount="indefinite"/></use></svg>';
  }
  return '<defs><image id="water-art" href="art/map-'+id+'.webp" width="900" height="450"/><clipPath id="harbor-water"><path d="'+water[Number(metro)]+'"/></clipPath></defs><g clip-path="url(#harbor-water)">'+strips+'</g>';
 }
 // Drawn stand-in for a painting that fails to load. It reuses the surveyed
 // shoreline and road geometry so pins, vehicles and walkers still line up.
 function drawnBackdrop(metro){
  const shore=water[Number(metro)],blocks=(metro?[[16,72],[27,34],[54,62],[77,23],[85,54]]:[[19,69],[46,28],[76,62]]);
  const hue=metro?['#e9d9c4','#d8b9a0','#b9877a','#8f7a9a']:['#efe0bd','#e3a35c','#c8653f','#7f9a63'];
  let art='<rect width="900" height="450" fill="'+hue[0]+'"/>';
  art+='<path d="M0 0 H900 V'+(metro?120:150)+' Q640 '+(metro?95:120)+' 420 '+(metro?130:170)+' T0 '+(metro?110:140)+'Z" fill="'+(metro?'#cdb7c9':'#a9c27f')+'" opacity=".55"/>';
  blocks.forEach(([x,y],k)=>{
   const cx=x*9,cy=y*4.5;
   for(let j=0;j<7;j++){
    const bx=cx-60+((j*37+k*13)%110),by=cy-34+((j*23+k*7)%52),w=18+(j*7%14),h=14+(j*11%22);
    art+='<rect x="'+bx+'" y="'+(by-h)+'" width="'+w+'" height="'+h+'" rx="1.5" fill="'+hue[1+j%3]+'" opacity=".9"/><rect x="'+bx+'" y="'+(by-h)+'" width="'+w+'" height="3" fill="#00000022"/>';
   }
   for(let j=0;j<5;j++)art+='<circle cx="'+(cx-70+j*34)+'" cy="'+(cy+22+(j%2)*6)+'" r="'+(7+j%3*2)+'" fill="'+(metro?'#7f9a6a':'#d9772f')+'" opacity=".85"/>';
  });
  Object.values(roads).forEach(d=>{art+='<path d="'+d+'" fill="none" stroke="#f8f1df" stroke-width="9" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#9c9486" stroke-width="1.2" stroke-dasharray="6 7"/>'});
  art+='<path d="'+shore+'" fill="#5f9fb0"/>';
  for(let y=360;y<450;y+=11)art+='<path d="M-20 '+y+' q30 -4 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#e6f3ef" stroke-width="1.3" opacity=".5" clip-path="url(#drawn-water)"><animateTransform attributeName="transform" type="translate" values="0 0;30 0;0 0" dur="6s" repeatCount="indefinite"/></path>';
  return '<defs><clipPath id="drawn-water"><path d="'+shore+'"/></clipPath></defs>'+art;
 }
 function paintedSprite(name,w,h){
  return '<image href="art/'+name+'.webp" x="'+(-w/2)+'" y="'+(-h+3)+'" width="'+w+'" height="'+h+'"/>';
 }
 function travel(content,path,seconds,phase,rotate=false){
  return '<g><animateMotion path="'+path+'" dur="'+seconds+'s" begin="-'+phase+'s" repeatCount="indefinite" rotate="'+(rotate?'auto':'0')+'"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.035;.965;1" dur="'+seconds+'s" begin="-'+phase+'s" repeatCount="indefinite"/>'+content+'</g>';
 }
 function steam(){
  let plume='';
  for(let i=0;i<9;i++){
   const timing=' dur="4.8s" begin="-'+(i*.53)+'s" repeatCount="indefinite"';
   plume+='<ellipse fill="#ede1d6" rx="3" ry="3"><animateMotion path="M508 103 Q516 88 534 86 T566 74"'+timing+'/><animate attributeName="rx" values="2;8;12"'+timing+'/><animate attributeName="ry" values="2;5;7"'+timing+'/><animate attributeName="opacity" values="0;.62;.4;0"'+timing+'/></ellipse>';
  }
  return plume;
 }
 return (state,isModel,missing=false)=>{
  model=isModel;const metro=state.level===2,yr=Math.min(state.year,metro?10:8);
  const service=state.priorityLane.some(Boolean)||state.busThrough.some(end=>end>=yr);
  const key=state.level+'-'+service+'-'+missing;
  if(key!==last){
   last=key;svg.setAttribute('viewBox','0 0 900 450');
   const ferry=paintedSprite('harbor-ferry',72,43);
   const wake='<g stroke="#fff7e7" stroke-width="1.7" fill="none"><path d="M-28 0 Q-44 3 -58 8 M-24 4 Q-43 10 -56 12"><animate attributeName="opacity" values=".4;.95;.4" dur="1.4s" repeatCount="indefinite"/></path></g>';
   let art=(missing?drawnBackdrop(metro):paintedWater(metro))+travel(wake+ferry,metro?'M-45 422 Q80 411 174 428 L283 459':'M-44 425 Q98 408 199 418 T417 449',26,8);
   const route=metro?roads.mill:roads.harbor;
   art+=travel(paintedSprite('delivery-truck',30,20),route,21,5);
   art+=travel(paintedSprite('market-bus',34,21),metro?roads.market:route,24,15);
   if(service)art+=travel(paintedSprite('market-bus',34,21),metro?roads.market:route,24,3);
   if(metro)art+=steam()+travel('<g transform="scale(.75)">'+shapes.train+'</g>','M795 257 L841 237 909 209',7,4,true);
   const paths=metro?['M127 321 L168 309 207 306','M145 163 L186 174 208 174','M594 424 L651 398']:['M114 369 L153 354 178 344','M552 319 L612 337 661 344','M675 361 L722 378'];
   paths.forEach((p,i)=>{art+=travel('<g color="#e8bc70" transform="scale(.64)">'+shapes.walker+'</g>',p,18+i,4+i*3)});
   for(let i=0;i<3;i++)art+=travel('<g transform="scale(.78)">'+shapes.gull+'</g>','M-20 '+(263+i*8)+' Q60 242 140 266 T310 237',15,4+i*.47);
   svg.innerHTML=art;svg.setCurrentTime(0);
  }
  sync();
 };
})();
function updateAtlasLife(state,model,missing){cityMotion(state,model,missing)}
