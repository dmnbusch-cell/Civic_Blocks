// Jada's opening story. Use the recording as the clock, including on slow
// devices. When audio is unavailable the same cues run on a silent clock.
(() => {
 const cues = [
  [0, 'bayfield', 'I’m Jada. That’s my ferry coming into Bayfield.'],
  [3.65, 'family', 'Yesterday, I found an apartment we could afford.'],
  [6.75, 'family', 'By the time we docked, it was gone.'],
  [9.23, 'expansion/neighborhood-night', '120 households are on the waiting list.'],
  [12.45, 'expansion/neighborhood-night', 'Mine’s one of them.'],
  [14.25, 'council', 'You’re on the city council.'],
  [16.12, 'council', 'You’ve got $5 million for housing.'],
  [18.95, 'expansion/bayfield-panorama', 'Help us rent now, build for later, or do both?'],
  [22.04, 'expansion/bayfield-panorama', 'It’s your vote.']
 ];
 const duration = 23.64;
 const preference = matchMedia('(prefers-reduced-motion: reduce)');
 const seenKey = key + '-intro';
 const watched = () => {
  try { return localStorage.getItem(seenKey)==='1'; } catch { return false; }
 };
 const paths = [...new Set(cues.map(c => c[1]))];
 const {sin,cos,PI} = Math;

 // The effects use coordinates in each original illustration, so steam,
 // reflections and streetlights stay anchored during camera moves.
 function harbor(ctx,t){
  ctx.save();
  ctx.fillStyle='#fff4c6';
  for(let i=0;i<68;i++){
   const y=333+(i*37%88);
   const x=510+(y-333)*1.8+(i*61%170)+sin(i+t*1.8)*5;
   ctx.globalAlpha=.85*Math.pow(Math.max(0,sin(i*13+t*3)),3);
   ctx.fillRect(x,y,2+5*sin(i)**2,1);
  }
  // Short, broken lines of foam fan out behind the ferry.
  ctx.strokeStyle='#e8fbff';
  for(let i=0;i<12;i++){
   const age=(i/12+t*.25)%1;
   const x=535-81*age,y=322+Math.sin(PI*age)*3+i%3;
   ctx.globalAlpha=.8*(1-age);
   ctx.beginPath();
   ctx.moveTo(x,y);
   ctx.quadraticCurveTo(x-3,y-2,x-8,y);
   ctx.stroke();
  }
  ctx.restore();
  for(let i=0;i<5;i++){
   const x=805-((t*46+i*49+115)%540), y=53+sin(t*.94+i)*9+(i%3)*19;
   const wing=sin(t*6+i*1.3)*5;
   ctx.save();
   ctx.translate(x,y);
   ctx.scale(1-i*.09,1-i*.09);
   ctx.rotate(.12*cos(t+i));
   ctx.fillStyle='#fffbe9';
   ctx.strokeStyle='#334961';
   ctx.lineWidth=.55;
   ctx.beginPath();
   ctx.moveTo(-12,wing);
   ctx.quadraticCurveTo(-6,wing-4,0,-1);
   ctx.quadraticCurveTo(5,wing-5,12,wing-1);
   ctx.quadraticCurveTo(6,wing-2,0,2);
   ctx.quadraticCurveTo(-6,wing-1,-12,wing);
   ctx.fill(); ctx.stroke(); ctx.restore();
  }
 }

 function kitchen(ctx,t){
  ctx.lineCap='round';
  for(let i=0;i<3;i++){
   for(let j=0;j<26;j++){
    const age=((t*.34+i/3+j/100)%1);
    const x=239+i*7+age*9*sin(age*9-t*2+i);
    ctx.fillStyle='rgba(255,250,223,'+(.09*sin(age*PI))+')';
    ctx.beginPath();
    ctx.arc(x,405-90*age,1+age*4,0,2*PI);
    ctx.fill();
   }
  }
 }

 function evening(ctx,t){
  const lights=[[144,171],[216,147],[278,185],[364,185],[423,204],[528,151],
   [618,107],[683,169],[91,286],[231,271],[314,277],[431,336],[544,263],[605,316],[482,240]];
  for(const [i,[x,y]] of lights.entries()){
   const intensity=Math.min(1,Math.max(0,(t-(i*7%15)*.19)*2));
   const glow=ctx.createRadialGradient(x,y,0,x,y,16+sin(t+i));
   glow.addColorStop(0,'rgba(255,242,169,'+intensity+')');
   glow.addColorStop(.18,'rgba(255,186,72,'+intensity*.47+')');
   glow.addColorStop(1,'rgba(255,168,34,0)');
   ctx.fillStyle=glow;
   ctx.fillRect(x-18,y-18,36,36);
  }
 }

 function drawScene(ctx,images,index,time,w,h,still){
  const img=images[index];
  if(!img.naturalWidth)return;
  const height=768*img.naturalHeight/img.naturalWidth;
  const t=still?3:time;
  const zoom=still?1:1.015+.045*(1-cos(Math.min(1,time/6)*PI));
  // Keep both faces in the kitchen frame on narrow phones. Extend the
  // letterbox into the caption area instead of cropping out the speakers.
  const inset=index===1 && w/h<.91;
  const scale=(inset ? w/504 : Math.max(w/768,h/height))*zoom;
  const anchor=[.795,.545,.48,.56,.44][index];
  ctx.save();
  if(inset){
   ctx.fillStyle='#102139';
   ctx.fillRect(0,0,w,h);
  }
  ctx.translate((w-768*scale)*anchor,(h-height*scale)*.36);
  ctx.scale(scale,scale);
  ctx.drawImage(img,0,0,768,height);
  if(index===0)harbor(ctx,t);
  if(index===1){
   kitchen(ctx,t);
   if(inset){
    const shade=ctx.createLinearGradient(0,0,0,height);
    shade.addColorStop(0,'#102139');
    shade.addColorStop(.17,'#10213900');
    shade.addColorStop(.71,'#10213900');
    shade.addColorStop(1,'#102139');
    ctx.fillStyle=shade;ctx.fillRect(0,0,768,height);
   }
  }
  if(index===2)evening(ctx,t);
  ctx.restore();
 }

 // Match the illustrated ballot pieces that appear immediately after the film.
 function proposalPins(ctx,icons,t,w,h){
  const radius=Math.min(w*.105,h*.087);
  icons.forEach((img,i)=>{
   if(!img.naturalWidth)return;
   const amount=Math.min(1,Math.max(0,(t-.55-i*1.05)/.4));
   if(!amount)return;
   ctx.save();
   ctx.globalAlpha=amount;
   ctx.translate(w*(i ? .32 : .67),h*(i ? .52 : .3)-(1-amount)**2*radius);
   ctx.fillStyle='#fff7e5';
   ctx.strokeStyle='#223b58';
   ctx.lineWidth=radius*.055;
   ctx.shadowColor='#12263988';
   ctx.shadowBlur=radius*.22;
   ctx.shadowOffsetY=radius*.13;
   ctx.beginPath();
   ctx.arc(0,0,radius,PI*.59,PI*2.41);
   ctx.lineTo(0,radius*1.32);
   ctx.closePath();
   ctx.fill();ctx.stroke();
   ctx.shadowColor='transparent';
   const edge=radius*.81;
   ctx.drawImage(img,-edge,-edge,2*edge,2*edge);
   ctx.restore();
  });
 }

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
    <button id="introStart" autofocus>${icon('play')} Play intro <small>0:24</small></button>
   </div>
   <div class="intro-controls" hidden>
    <button id="introPause" aria-label="Pause">${icon('pause')}</button>
    <button id="introSound" aria-label="Mute">${icon('sound')}</button>
   </div>
   <button id="introSkip">${replay?'Close':firstVote?'Skip to vote →':'Skip intro →'}</button>
   <div class="intro-captions" hidden>
    <span>Jada · Ferry worker</span>
    <p role="status" aria-atomic="true"></p>
   </div>
   <div class="intro-progress" hidden><i></i></div>
   <audio preload="none" src="audio/bayfield.mp3"></audio>`;
  document.body.append(film);
  const canvas=film.querySelector('canvas'),ctx=canvas.getContext('2d');
  const audio=film.querySelector('audio'),caption=film.querySelector('p');
  const progress=film.querySelector('.intro-progress i');
  const pause=by('introPause'),sound=by('introSound');
  let coverTime=0;
  let frame,started=false,paused=false,silent=false,stall;
  let lastCue=-1,lastFrame=0,elapsed=0,origin=performance.now();
  function loadArt(path){
   const img=new Image();
   img.onload=()=>{if(film.open)paint()};
   img.src='art/'+path+'.webp';
   return img;
  }
  const images=paths.map(loadArt);
  const pins=['pilot/house','expansion/housing-construction-2'].map(loadArt);

  function paint(){
   const cue=cues.findLastIndex(c=>elapsed>=c[0]);
   const scene=paths.indexOf(cues[cue][1]);
   if(!started)coverTime=Math.min(5,(performance.now()-origin)/1000);
   const time=elapsed-cues.find(c=>c[1]===paths[scene])[0]+(scene===0?coverTime:0);
   const w=canvas.width,h=canvas.height;
   const blend=preference.matches||!scene?1:Math.min(1,time/.55);
   ctx.clearRect(0,0,w,h);
   if(blend<1){
    const previous=cues.find(c=>c[1]===paths[scene-1])[0];
    drawScene(ctx,images,scene-1,elapsed-previous+(scene===1?coverTime:0),w,h,false);
   }
   ctx.globalAlpha=blend;
   drawScene(ctx,images,scene,time,w,h,preference.matches);
   ctx.globalAlpha=1;
   if(scene===4)proposalPins(ctx,pins,preference.matches?3:time,w,h);
   if(cue!==lastCue){
    lastCue=cue;
    caption.textContent=cues[cue][2];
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
   if(now-lastFrame>=32){paint();lastFrame=now}
   if(started||(!preference.matches&&now-origin<5000))frame=requestAnimationFrame(tick);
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
