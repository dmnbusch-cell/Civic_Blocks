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
  [12.16, 2, 'and 120 households waiting.'],
  [15.03, 3, 'My mom waited four years.'],
  [16.87, 3, 'I’d help Jada pay rent today.'],
  [19.29, 4, 'But she still needs a place to rent.'],
  [21.44, 4, 'Let’s build 24 new homes.'],
  [24.15, 5, 'And the homes we already have?'],
  [25.96, 5, 'My neighbors in Old Town need repairs.'],
  [28.69, 6, 'Don’t forget the bus that gets Jada to work.'],
  [31.44, 6, 'Help with rent, build, or do both?'],
  [33.94, 6, 'It’s your vote.']
 ];
 const duration = 35.5;
 // RMS of the isolated dialogue in 1/24 s frames, quantized to four bits.
 const levels = '0000bfffff8aedadd89662000000aec3f6fee743ddbbca45bbcccc8a3ccc833877453710000000000000000000009ffdeb8dbedcba8100dfb4defeede6054aeb6cc96b939bb553ba97554300000000000cedddb7cefffff7cdbbba516806c7abb1adca865454000000000000000000008fffe18cfe9b9ba69efc86cbbb85000000000000bf89ff3665fffff7afffffeeeabffdedc8c83bcd98bfff7dd8bb994eda9a979ed9ba5bcb7a5cfd81a9a88400000000000009fffffffffffffffffeff6767ffffbddb8768ba3005ff88bff9119fffffee164efeadec776aaca8642100000000000000000000a7da9d74ffbbbbaa96a9148aa9b74887adec5201100000000005cff4b44dffd744949ca887555ccbaabbaaa979effc84322157300000000000004fffe4afffccca3cbdeceeaa75adeca854100000000008fffefffd5debbabccd7599cccbaa9adff57e533aeeea65aba500000000000000ffeb76fdfea30eeb6eddc98952eb6bfc6972affccdbda7cfdeec97322000000004ffc61ffbdefddcc864105ffeedded94bfecdffea6edddcc854200000007fba9effecbeeca8627410000000000000000';
 function jaw(time){
  const pos=time*24, i=Math.floor(pos);
  const level=n=>parseInt(levels[n]||'0',16)/15;
  return level(i)*(1-pos+i)+level(i+1)*(pos-i);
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
    <button id="introStart" autofocus>${icon('play')} Play intro <small>0:36</small></button>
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
  const canvas=film.querySelector('canvas'),ctx=canvas.getContext('2d');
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
    draw(scene,[1.4,2,4.5,1.2,4.25,2.7,2][scene],0);
   }else{
    draw(scene,time,jaw(elapsed),scene<2?coverTime+(scene===1?cues[1][0]:0):0);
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
   if(now-lastFrame>=32){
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
