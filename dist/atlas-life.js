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
 // Work in the painting's native pixels. Nothing moves the underlying artwork.
 function ripples(metro){
  const patches=metro?
   [[19,310],[34,333],[12,365],[49,529],[92,548],[147,537],[197,566],[225,544],[70,595],[125,612],[303,609]]:
   [[30,327],[60,370],[19,429],[1203,122],[1163,163],[82,571],[150,603],[252,580],[288,551],[400,586],[520,567],[557,602]];
  return patches.map(([x,y],i)=>`
   <g transform="translate(${x} ${y}) scale(${.6+i%4*.15} 1)" fill="none" stroke="#fff5cd" stroke-linecap="round">
    <animate attributeName="opacity" values="0;.8;0;0" keyTimes="0;.28;.62;1" dur="${3+i%3*.7}s" begin="-${i*.83}s" repeatCount="indefinite"/>
    <path d="M-12 0l7 .4 5 -.8 7 .3 M4 3l7 -.3 M-3 -3l5 -.3" stroke-width="1.6">
     <animateTransform attributeName="transform" type="scale" values=".4 1;1 1;.4 1" dur="${2+i%3*.6}s" begin="-${i*.49}s" repeatCount="indefinite"/>
    </path>
   </g>`).join('');
 }

 function ferry(metro){
  // The hull slopes down to the right. Enter and leave off-canvas with the
  // stern clear of the moored ferry and the bow below the painted gulls.
  const route=metro?'M-80 531 L420 707':'M-80 550 L420 710';
  return `<g class="harbor-crossing">
   <animateMotion path="${route}" dur="32s" begin="-10s" repeatCount="indefinite"/>
   <defs>
    <linearGradient id="wake-foam">
     <stop stop-color="#e2f6e5" stop-opacity="0"/>
     <stop offset="1" stop-color="#fff9dc" stop-opacity=".88"/>
    </linearGradient>
   </defs>
   <g transform="rotate(18)">
    <ellipse rx="39" ry="5" cy="2" fill="#182c49" opacity=".38"/>
    <path d="M-27 -2 Q-54 -5 -91 -16 M-26 1 Q-54 5 -85 15 M-17 3 Q-39 4 -65 9 M-28 0 Q-51 0 -76 3" stroke="url(#wake-foam)" stroke-width="2" stroke-dasharray="4 2 1 3 2 5" stroke-linecap="round" fill="none">
     <animate attributeName="stroke-dashoffset" from="0" to="-17" dur="1.25s" repeatCount="indefinite"/>
    </path>
   </g>
   <image href="art/harbor-ferry.webp" x="-38" y="-36" width="76" height="47.45"/>
   <path d="M18 8 q12 4 21 -2 M-39 -10 l7 3" fill="none" stroke="#fff9dc" stroke-width="1.7">
    <animate attributeName="opacity" values=".4;1;.4" dur="1.7s" repeatCount="indefinite"/>
   </path>
  </g>`;
 }

 function gulls(metro){
  // The pair banks out over the bay. Keep the wing beats independent and
  // leave long glides between them, like the birds in the painting.
  const paths=metro?
   ['M-22 355 C130 311 141 546 -25 554','M-72 415 C100 327 135 494 -43 531']:
   ['M-22 355 C137 304 125 448 -26 466','M-73 347 C114 294 108 452 -52 434'];
  return paths.map((path,i)=>`<g>
   <animateMotion path="${path}" dur="23s" begin="-5s" repeatCount="indefinite"/>
   <path fill="#fff9e6" stroke="#594752" stroke-width=".5" d="M-13 -4Q-5 -6 0 -1Q6 -6 13 -4Q5 -4 0 2Q-4 -3 -13 -4Z">
    <animateTransform attributeName="transform" type="scale" values="1 1;1 1;.9 -.45;1 1;1 1" keyTimes="0;.57;.68;.8;1" dur="${3.2+i*.56}s" repeatCount="indefinite"/>
   </path>
  </g>`).join('');
 }

 function station(){
  // Project the cars onto the near rail. The train eases into the terminal,
  // waits at the platform, then reverses out along the same track.
  const cars=[0,74,148].map(x=>`<g transform="translate(${x} 0)">
   <path fill="#302c3a" d="M0 -6H75V0H0Z"/>
   <path stroke="#896552" stroke-width="1.4" d="M6 -1h12M54 -1h12"/>
   <path fill="#9a422f" stroke="#472e38" d="M1 -19H71V-3H1Z"/>
   <path fill="url(#rail-side)" d="M1 -18H71V-9H1Z"/>
   <path fill="url(#rail-roof)" stroke="#573945" stroke-width=".65" d="M1 -19Q-1 -25 -8 -26H61Q69 -25 71 -19Z"/>
   <path fill="#6a5253" stroke="#e4ac73" stroke-width=".5" d="M7 -21L4 -24H54L58 -21Z"/>
   <path fill="#713439" stroke="#432f3c" d="M1 -19Q-2 -25 -8 -26V-10L1 -3Z"/>
   <path fill="#ffe7a5" d="M-6 -22L-1 -18V-12L-6 -16Z"/>
   <path stroke="#ffda8c" d="M1 -6H71M1 -9H71"/>
   <path stroke="#422f3b" stroke-width="4" d="M8 -17v12M64 -17v12"/>
   ${Array.from({length:7},(_,i)=>`<rect x="${13+i*7}" y="-16" width="5" height="6" rx="1" fill="${i%3?'#433649':'#ffdf90'}"/>`).join('')}
   <path stroke="#ffdfa7" stroke-width=".65" d="M1 -14H71"/>
   <circle cx="-3.5" cy="-11" r="1.25" fill="#ffdc78"/>
  </g>`).join('');
  return `<defs>
   <linearGradient id="rail-roof" x2="0" y2="1">
    <stop stop-color="#94604c"/><stop offset=".46" stop-color="#f4c184"/><stop offset="1" stop-color="#ad684d"/>
   </linearGradient>
   <linearGradient id="rail-side" x2="0" y2="1">
    <stop stop-color="#7a4646"/><stop offset="1" stop-color="#eca658"/>
   </linearGradient>
  </defs>
  <g transform="matrix(1 -.43 0 .93 1065 382)" opacity=".94"><g>
   <animateTransform attributeName="transform" type="translate" values="220 0;0 0;0 0;220 0;220 0" keyTimes="0;.29;.52;.81;1" calcMode="spline" keySplines=".28 .58 .58 1;0 0 1 1;.42 0 .72 .42;0 0 1 1" dur="28s" begin="-4s" repeatCount="indefinite"/>
   ${cars}
  </g></g>`;
 }

 function steam(){
  // Translucent wisps follow the existing plume from the mill chimney.
  return [0,1,2,3,4].map(i=>{
   const timing=`dur="7s" begin="-${i*1.4}s" repeatCount="indefinite"`;
   return `<circle fill="#fff0db">
    <animateMotion path="M703 150 Q718 121 741 117 T811 106" ${timing}/>
    <animate attributeName="r" values="2;10;17" ${timing}/>
    <animate attributeName="opacity" values="0;.36;.12;0" ${timing}/>
   </circle>`;
  }).join('');
 }

 function bayfield(){
  return `<g transform="translate(1169 20)" fill="#fff8cd">
   <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.55;.62;.72;1" dur="7s" repeatCount="indefinite"/>
   <circle r="11" opacity=".22"/><circle r="6" opacity=".44"/><circle r="3"/>
  </g>
  <g transform="translate(937 407)" fill="none" stroke="#fffce5" stroke-width="1.6" stroke-linecap="round">
   ${[-1,1].map(x=>`<g transform="scale(${x} 1)">
    <path d="M2 -7Q13 -14 14 13 M5 3Q19 -6 21 15" opacity=".72" stroke-dasharray="2 3 9 3">
     <animate attributeName="stroke-dashoffset" from="0" to="-17" dur="1.25s" repeatCount="indefinite"/>
    </path>
   </g>`).join('')}
  </g>`;
 }


 // The simplified fallback uses its own 900 × 450 coordinate system.
 const roads={
  harbor:'M228 244 Q266 259 322 280 L394 303 464 328 528 345 601 363 661 383 725 414 787 455',
  mill:'M304 344 L365 363 424 382 480 401 532 423 591 450',
  market:'M44 185 L115 208 191 233 Q215 240 237 228 L291 205'
 };
 const water=[
  'M0 392 Q48 403 94 384 L97 402 151 407 223 381 272 370 298 398 393 390 Q464 400 542 450 H0Z',
  'M0 368 Q60 377 104 352 L103 367 189 377 226 357 231 377 Q320 411 409 450 H0Z'
 ];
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
 return (state,isModel,missing=false)=>{
  model=isModel;
  const metro=state.level===2,key=state.level+'-'+missing;
  if(key!==last){
   last=key;
   svg.setAttribute('viewBox',missing?'0 0 900 450':'0 0 1254 627');
   svg.innerHTML=missing?drawnBackdrop(metro):
    ripples(metro)+ferry(metro)+gulls(metro)+(metro?steam()+station():bayfield());
   svg.setCurrentTime(0);
  }
  sync();
 };
})();
function updateAtlasLife(state,model,missing){cityMotion(state,model,missing)}
