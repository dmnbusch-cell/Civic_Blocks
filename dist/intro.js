// Jada's opening story. Use the recording as the clock, including on slow
// devices. When audio is unavailable the same cues run on a silent clock.
(() => {
 const roles = [
  'Jada · Ferry worker','Jada · Ferry worker','Mara · Retired budget director',
  'Dana · Tenant organizer','Theo · Housing economist',
  'Rosa · Community board chair','Sam · Former city manager'
 ];
 const cues = [
  [0, 0, 'I’m Jada. That’s my ferry coming into Bayfield.'],
  [3.48, 1, 'Yesterday, I found an apartment we could afford.'],
  [6.60, 1, 'By the time we docked, it was gone.'],
  [9.23, 2, 'Welcome to the council.'],
  [10.73, 2, 'You’ve got $5 million,'],
  [12.58, 2, 'and 120 households waiting.'],
  [15.03, 3, 'My mom waited four years.'],
  [16.87, 3, 'I’d help Jada pay rent today.'],
  [19.29, 4, 'But she still needs a place to rent.'],
  [21.44, 4, 'Let’s build 24 new homes.'],
  [24.15, 5, 'And the homes we already have?'],
  [25.96, 5, 'My neighbors in Old Town need repairs.'],
  [28.69, 6, 'Don’t forget the bus that gets Jada to work.'],
  [31.44, 6, 'Help with rent, build, or do both?'],
  [33.94, 6, 'It’s your vote,'],
  [34.95, 6, 'but we can’t do everything for everyone.'],
  [37.25, 6, 'We have to make choices.']
 ];
 const duration = 39.53;
 // Centiseconds and lip shapes from the original Kokoro phoneme durations.
 // Each track leads the voice by about one frame, as lips anticipate the sound.
 const tracks=[
  [[22,30,36,46,51,64,85,99,108,120,126,131,136,144,149,154,166,176,182,189,199,205,209,212,215,222,225,230,237,246,260,267,292,297],
  'AEMDTADDXTADTMAEFEOEDAMEDEDUMEFEDX'],
  [[389,405,412,417,422,433,456,462,467,475,483,485,488,495,498,508,515,525,532,537,542,545,555,558,568,570,573,582,589,602,625,630,632,672,677,680,685,688,709,714,718,723,725,737,753,764,781,785,788,793,797,802,812,835,848,857,858],
  'ETDODEXAEFAUDADAMAODMDUEDUDAFODXXMAETDAEMUEDADXEDUATDODXX'],
  [[938,948,955,968,973,982,990,992,1011,1016,1023,1032,1049,1056,1059,1095,1102,1105,1110,1118,1123,1128,1141,1155,1161,1166,1175,1181,1187,1193,1198,1221,1227,1245,1255,1257,1260,1267,1275,1283,1288,1298,1303,1307,1312,1315,1330,1335,1338,1351,1360,1368,1373,1380,1386,1396,1401,1407,1415,1423,1438,1447,1457,1463],
  'UEDAMDTDAUDTDXXXEUFDADFAEFMEDEDADTXADADADOEDADUEDEDAUTDUDTUEDEDX'],
  [[1518,1525,1530,1540,1552,1565,1573,1582,1592,1597,1602,1613,1621,1638,1658,1672,1684,1687,1695,1698,1701,1717,1722,1727,1736,1740,1752,1760,1775,1785,1798,1806,1808,1853,1861],
  'MAEMAMUEDEDFOEOTXXAEDEDMDTADMEOEDEX'],
  [[1940,1945,1947,1955,1957,1969,1972,1981,1986,2004,2014,2017,2022,2031,2035,2044,2054,2062,2079,2092,2114,2160,2169,2174,2179,2187,2197,2204,2227,2232,2236,2250,2259,2271,2290,2299,2314,2330,2342,2354,2365,2376],
  'MADTETDEDEDTAMDETDOEXDEDTMEDUEDEFODUDOUMTX'],
  [[2415,2430,2433,2440,2443,2460,2468,2475,2481,2488,2490,2500,2506,2510,2515,2519,2524,2534,2556,2567,2574,2616,2621,2626,2635,2644,2655,2663,2669,2678,2680,2688,2690,2693,2720,2726,2731,2750,2755,2764,2770,2778,2794,2805,2817,2829],
  'XADTDOUMTUEODOEDEDAFXMAEDEMOTEDOUDAUDEDOEMEOTX'],
  [[2883,2893,2896,2907,2912,2927,2931,2938,2942,2955,2968,2978,2996,2998,3015,3020,3025,3035,3040,3052,3062,3088,3101,3118,3124,3165,3170,3175,3181,3185,3190,3202,3215,3221,3239,3247,3263,3273,3289,3292,3306,3313,3330,3345,3355,3366,3376,3406,3410,3414,3423,3429,3445,3460,3467,3477,3491,3499,3504,3507,3512,3514,3525,3534,3539,3554,3575,3581,3585,3592,3598,3608,3613,3622,3624,3648,3654,3658,3665,3670,3682,3692,3700,3732,3734,3745,3750,3756,3764,3777,3785,3795,3809,3819,3825,3833,3844,3859,3868],
  'DUDFDEDTDMATADEDTDTADUODXEDMUETOEDXMEDXODUMDUTXEDTEOFDUDXMADUEDADUEFOETEDFOEFOEUADXUEDAFDMEDTOETETX']
 ];
 // Jaw opening, width, visible teeth. X is rest and M a deliberate closure.
 const shapes={
  X:[0,1,0], M:[0,.91,0], A:[.94,.99,.67], E:[.49,1.16,.92],
  U:[.37,.47,0], O:[.70,.68,.15], F:[.14,.94,.9],
  T:[.21,1.06,1], D:[.34,.94,.47]
 };
 function articulation(scene,time){
  const [keys,letters]=tracks[scene];
  const t=time*100;
  const i=keys.findIndex(key=>key>=t);
  if(i<0)return shapes.X;
  const next=shapes[letters[i]];
  const prev=i===0?shapes.X:shapes[letters[i-1]];
  const f=Math.min(1,(keys[i]-t)/Math.min(12,keys[i]-(keys[i-1]??0)));
  return next.map((value,j)=>value+(prev[j]-value)*f*f*(3-2*f));
 }
 // Ease fast consonant clusters without adding a frame-rate-dependent lag.
 function lips(scene,time){
  const before=articulation(scene,time-.028);
  const after=articulation(scene,time+.028);
  return articulation(scene,time).map((v,i)=>.52*v+.24*(before[i]+after[i]));
 }
 const preference = matchMedia('(prefers-reduced-motion: reduce)');
 const seenKey = key + '-intro';
 const watched = () => {
  try { return localStorage.getItem(seenKey)==='1'; } catch { return false; }
 };
 const icons={
  play:'<path d="M6 3L21 12 6 21Z"/>',
  pause:'<path d="M5 4h5v16H5zM14 4h5v16h-5z"/>',
  sound:'<path d="M3 9H7L13 4V20L7 15H3Z"/><path stroke="currentColor" fill="none" stroke-width="2" d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/>',
  silent:'<path d="M3 9H7L13 4V20L7 15H3Z"/><path stroke="currentColor" fill="none" stroke-width="2" d="M16 9L22 15M22 9L16 15"/>'
 };
 const icon=id=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor">'+icons[id]+'</svg>';

 function showIntro(replay=false){
  if(by('bayfieldIntro'))return;
  const film=document.createElement('dialog');
  film.id='bayfieldIntro';
  film.setAttribute('aria-label','Civic Blocks · Jada’s story');
  film.innerHTML=`
   <canvas aria-hidden="true"></canvas>
   <div class="intro-cover">
    <h1>Civic <em>Blocks</em></h1>
    <button id="introStart" autofocus>${icon('play')} Play intro <small>0:40</small></button>
   </div>
   <div class="intro-controls" hidden>
    <button id="introPause" aria-label="Pause">${icon('pause')}</button>
    <button id="introSound" aria-label="Mute">${icon('sound')}</button>
   </div>
   <button id="introSkip">${replay?'Close':firstVote?'Skip to vote →':'Skip intro →'}</button>
   <div class="intro-captions" role="status" aria-atomic="true" hidden>
    <span>Jada · Ferry worker</span>
    <p></p>
   </div>
   <div class="intro-progress" hidden><i></i></div>
   <audio preload="none" src="audio/bayfield.mp3"></audio>`;
  document.body.append(film);
  const canvas=film.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const audio=film.querySelector('audio'),caption=film.querySelector('p');
  const progress=film.querySelector('.intro-progress i');
  const pause=by('introPause'),sound=by('introSound');
  let coverTime=0;
  let frame,started=false,paused=false,silent=false,stall;
  let lastCue=-1,lastFrame=0,elapsed=0,origin=performance.now();
  const draw=bayfieldTheatre(ctx);
  const speaker=film.querySelector('.intro-captions span');
  function paint(){
   const cue=cues.findLastIndex(c=>elapsed>=c[0]);
   const [,scene,words]=cues[cue];
   if(!started)coverTime=(performance.now()-origin)/1000;
   const time=elapsed-cues.find(c=>c[1]===scene)[0];
   if(preference.matches){
    draw(scene,[1.4,2,4.5,1.2,4.25,2.7,2][scene],shapes.X);
   }else{
    draw(scene,time,lips(scene,elapsed),scene<2?coverTime+(scene===1?cues[1][0]:0):0);
   }
   if(cue!==lastCue){
    lastCue=cue;
    speaker.textContent=roles[scene];
    caption.textContent=words;
    film.dataset.scene=scene;
   }
   progress.style.transform='scaleX('+(preference.matches?(cue+1)/cues.length:Math.min(elapsed/duration,1))+')';
  }
  function resize(){
   const scale=Math.min(2,devicePixelRatio,2000/film.clientWidth);
   canvas.width=Math.round(film.clientWidth*scale);
   canvas.height=Math.round(film.clientHeight*scale);
   paint();
  }

  function finish(){
   if(!film.open)return;
   cancelAnimationFrame(frame);
   clearTimeout(stall);
   audio.pause();
   window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',visibility);
   try{localStorage.setItem(seenKey,'1')}catch{}
   film.close();
   film.remove();
   if(!replay&&by('openingTitle'))focusOpening();
  }
  function tick(now){
   if(!film.open||paused)return;
   if(started){
    elapsed=silent?(now-origin)/1000:audio.currentTime;
    if(elapsed>=duration){finish();return}
   }
   if(now-lastFrame>=15){
    if(!preference.matches||cues[lastCue+1]?.[0]<=elapsed)paint();
    lastFrame=now;
   }
   if(started||!preference.matches)frame=requestAnimationFrame(tick);
  }
  function useCaptions(){
   if(silent||!started||!film.open)return;
   silent=true;
   audio.pause();
   origin=performance.now()-elapsed*1000;
   sound.hidden=true;
  }
  function play(){
   paused=false;
   pause.innerHTML=icon('pause');
   pause.setAttribute('aria-label','Pause');
   origin=performance.now()-elapsed*1000;
   if(!silent){
    stall=setTimeout(useCaptions,3500);
    audio.play().catch(()=>{if(!paused)useCaptions()});
   }
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(tick);
  }
  function stop(){
   paused=true;
   clearTimeout(stall);
   cancelAnimationFrame(frame);
   audio.pause();
   pause.innerHTML=icon('play');
   pause.setAttribute('aria-label','Resume');
  }
  function visibility(){
   if(document.hidden&&started&&!paused)stop();
  }
  audio.onplaying=()=>clearTimeout(stall);
  audio.onwaiting=()=>{clearTimeout(stall);stall=setTimeout(useCaptions,3500)};
  audio.onerror=useCaptions;
  audio.onended=finish;
  pause.onclick=()=>paused?play():stop();
  sound.onclick=()=>{
   audio.muted=!audio.muted;
   sound.innerHTML=icon(audio.muted?'silent':'sound');
   sound.setAttribute('aria-label',audio.muted?'Unmute':'Mute');
  };
  by('introStart').onclick=()=>{
   started=true;
   film.classList.add('playing');
   film.querySelector('.intro-cover').hidden=true;
   for(const el of film.querySelectorAll('.intro-controls,.intro-captions,.intro-progress'))el.hidden=false;
   paint();
   pause.focus({preventScroll:true});
   play();
  };
  by('introSkip').onclick=finish;
  film.oncancel=e=>{e.preventDefault();finish()};
  film.showModal();
  resize();
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',visibility);
  frame=requestAnimationFrame(tick);
  if(replay)by('introStart').click();
 }
 window.playBayfieldIntro=()=>showIntro(true);
 // A direct story link can be previewed without resetting the current term.
 const link=new URL(location.href);
 const requested=link.searchParams.get('intro')==='1';
 if(requested){
  link.searchParams.delete('intro');
  history.replaceState(history.state,'',link);
 }
 const firstVote=s.opening==='choose'&&!s.agenda.length;
 if(requested||(firstVote&&!watched()))showIntro(false);
})();
