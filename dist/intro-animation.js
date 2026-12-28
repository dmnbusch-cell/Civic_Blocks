// Bayfield short. All shapes are drawn in local coordinates. The staging,
// acting and effects are deterministic functions of the narration clock.
function bayfieldTheatre(ctx) {
 const {sin,cos,PI}=Math;
 const ink='#192e40', cream='#fff0c9', gold='#ffbe50', coral='#db5740', sea='#247780';
 const paths=new Map();
 function path(d,color,edge,width=2){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const shape=paths.get(d);
  if(color){ctx.fillStyle=color;ctx.fill(shape)}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(shape)}
 }
 function box(x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
 }
 function oval(x,y,rx,ry,color,edge,width=2){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*PI);
  if(color){ctx.fillStyle=color;ctx.fill()}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
 }
 function line(color,width,...points){
  ctx.beginPath();
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 }
 function at(x,y,scale,angle,fn,sy=scale){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,sy);
  fn();ctx.restore();
 }
 function gradient(y,h,...colors){
  const g=ctx.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 }
 function ease(value){
  const x=Math.max(0,Math.min(1,value));
  return x*x*(3-2*x);
 }
 function flag(t){
  for(let i=0;i<24;i++){
   const y=sin(t*6-i*.24)*i*.14;
   box(-i-1,y,1.5,14-i*.32, i>14?coral:'#ff7751');
  }
 }
 function ferry(t){
  for(let i=0;i<12;i++){
   const p=(i/12+t*.25)%1;
   oval(-72-p*112,-106-p*44+sin(i*3)*5,6+p*16,6+p*9,'rgba(255,248,211,'+(.55*(1-p))+')');
  }
  box(-85,-105,25,45,coral);box(-86,-110,27,12,ink);
  box(-79,-97,5,22,'#ffaf62');
  line(ink,3,24,-90,24,-156,24,-146);
  line(ink,2,12,-132,36,-132);
  at(24,-154,1,0,()=>flag(t));
  path('M-133 -12V-58H-38V-96H63L76 -60H116L121 -17Z',cream,ink,3);
  path('M-43 -96H66L69 -102H-43Z',coral,ink);
  path('M-28 -88H51L58 -69H-28Z',sea,ink);
  for(let i=-17;i<50;i+=18)line(cream,4,i,-90,i+4,-68);
  box(-139,-62,262,6,ink);
  for(let i=-121;i<118;i+=20){
   box(i,-52,13,17,ink);box(i+1,-46,10,10,'#38848a');
  }
  for(let i=-142;i<152;i+=14)line(ink,1.8,i,-18,i,-33);
  line(ink,2,-146,-33,152,-33);
  for(const x of [-84,76]){
   oval(x,-33,10,10,null,coral,6);
   for(const a of [-1,1])line(cream,4,x+8*a,-33,x+12*a,-33);
  }
  path('M-159 -23H113L165 -32L138 3H-143Z',ink);
  path('M-154 -15H122L155 -22L149 -14L116 -8H-151Z',coral);
  for(let i=-116;i<120;i+=28)oval(i,-4,2,2,cream);
  for(let i=0;i<4;i++){
   const p=(i/4+t*.48)%1;
   ctx.beginPath();ctx.moveTo(-132-p*115,3+11*p);
   ctx.quadraticCurveTo(-182-p*114,11+p*7,-223-p*110,6+18*p);
   ctx.lineWidth=1.5;ctx.strokeStyle='rgba(211,245,212,'+(1-p)*.64+')';ctx.stroke();
  }
  for(let i=0;i<58;i++){
   const p=(i/58+t*.55)%1;
   const x=(i%3===0?141:-131)-p*(i%3===0?115:180);
   oval(x,2-11*sin(p*PI)*sin(i*200),2+6*p,1+4*(1-p),'#fff4cec9');
  }
 }
 function town(w,y){
  for(let i=-2;i<=w/44+2;i++){
   const x=i*44,b=48+19*cos(i*7)+22*sin(i*9);
   box(x,y-b,48,b,'#987679');
   box(x+3,y-b-5,23,7,'#987679');
   for(let j=0;j<4;j++)box(x+5+j*9,y-b+6,4,7,'#f9b274');
  }
  for(let i=-2;i<w/58+2;i++){
   const x=i*58,h=37+14*sin(i*11);
   at(x,y-h,1,0,()=>{
    box(0,0,55,h,['#e88458','#ffc07c','#eaab76'][Math.abs(i)%3]);
    box(35,0,20,h,'#ab5d51');
    path('M-4 1L16 -17L38 1Z','#ffdb99');
    path('M16 -17H43L59 1H35Z','#684959');
    line(ink,3,-2,1,16,-17,36,1);
    for(let j=6;j<48;j+=12)box(j,6,6,10,ink);
    box(16,h-16,10,16,ink);
   });
  }
  box(0,y-5,w,8,ink);
  for(let x=5;x<w;x+=23)box(x,y,6,11,ink);
 }
 function harbor(w,h,t,deck,travel){
  const water=h*(w<h&&!deck?.37+.15*ease(travel/1.6):.52);
  const sun=w*.70;
  box(0,0,w,h,gradient(0,water,'#4d959e','#ffc085','#ffdf96'));
  light(sun,water-112,199,'#ffe891bb');
  oval(sun,water-112,68,68,'#fff3b3');
  for(let i=0;i<18;i++){
   const x=(i*197+t*7)%(w+300)-150;
   oval(x,40+(i*87)%(water*.63),45+i%5*17,1.5+i%4,'#ffebc393');
  }
  for(let j=0;j<2;j++){
   ctx.beginPath();ctx.moveTo(0,water);
   for(let x=0;x<w+12;x+=10)ctx.lineTo(x,water-93+28*j+16*cos(x*.013+j)+10*sin(x*.028));
   ctx.lineTo(w+12,water);ctx.fillStyle=j?'#69667a':'#bf7771';ctx.fill();
  }
  box(0,water,w,h-water,gradient(water,h-water,'#48a7a2','#22677a',ink));
  town(w,water);
  light(sun,water-63,215,'#ffc97766');
  for(let i=0;i<62;i++){
   const x=(i+.5)*w/62;
   const ripple=cos(t*2.1+i)*3;
   box(x,water+5,6,9+ripple,'#173d5070');
   box(x+ripple,water+17+ripple,8,3,'#13435966');
  }
  at(w*.86,water+10,1,0,()=>{
   path('M-64 5Q-30 -20 -10 -10Q12 -26 60 5Z',ink);
   path('M-20 -9L-10 -108H10L19 -9Z',cream);
   path('M-15 -56L-13 -78H13L15 -56Z',coral);
   path('M1 -106H11L20 -9H6Z','#9f524d88');
   box(-11,-131,22,24,ink); box(-8,-128,15,16,gold);
   box(-16,-110,32,5,ink);
   path('M-15 -131L0 -146L15 -131Z',coral,ink);
   line(ink,2,0,-144,0,-157);
   oval(0,-121,4+2*sin(t*3),6,cream);
  });
  for(let i=0;i<230;i++){
   const p=i/230, x=(i*89+w+t*(i%3+1)*5)%(w+40)-20;
   const y=water+12+p*(h-water);
   const len=9+7*sin(t*3+i);
   oval(x,y,len*(1+p),1+p, i%2?'#92d3be9c':'#17395566');
   if(i%3===0)oval(sun+sin(i*103)*65,y,len*2,1.5,i%2?'#ffe399':'#ffbe60');
  }
  for(let i=0;i<6;i++){
   at((w*.34+i*29+t*24)%(w+60)-30,water-144+i%3*19+sin(t*3+i)*6,.6+i%2*.4,0,()=>{
    for(const d of [-1,1]){
     const phase=t*4.45+i*1.7;
     const elbow=-5+5*sin(phase);
     const tip=-3+9*sin(phase-.61);
     ctx.beginPath();ctx.moveTo(0,0);
     ctx.quadraticCurveTo(7*d,elbow*1.8,17*d,tip);
     ctx.quadraticCurveTo(8*d,elbow+.8,0,2);
     ctx.fillStyle=ink;ctx.fill();
    }
   });
  }
  if(!deck){
   const scale=Math.min(w/450,1.18);
   const start=w<h?.42:.59;
   const x=w*start+8*sin(t)+travel*Math.min(53,w*.055);
   const y=water+scale*85+sin(t*2.1)*2;
   at(x,y,scale,0,()=>{
    oval(-6,3,166,8,'#16355178');
    for(let i=0;i<55;i++){
     const offset=sin(i*87)*126+7*sin(t*3+i);
     const depth=i*1.15+7;
     oval(offset,depth,18+10*sin(i+t*3),1.65,i%3?'#18394b66':'#eb8c5c55');
    }
   });
   at(x,y,scale,.013*sin(t*2),()=>ferry(t));
  }
 }

 // Palette per character, with separate light and shadow colors for the face,
 // hair and jacket. Index 1 is Jada, then the five speakers in meeting order.
 const cast=[
  null,
  ['#b9613b','#804132','#3e2330','#241e2d','#49303a','#ffbb40','#c16b32'],
  ['#f0ad7e','#c77b5e','#714338','#b4a698','#f9e7ce','#476887','#293d59'],
  ['#91452d','#683329','#321e25','#211c25','#442936','#d85b43','#833841'],
  ['#8e4d32','#66352e','#34212a','#201f29','#392632','#d46735','#924132'],
  ['#d68b5b','#a85440','#582e29','#3a2b36','#6d504a','#639174','#315856'],
  ['#efa97d','#c67b64','#68433c','#a0958f','#f6dec2','#bcb0d0','#696789']
 ];
 function curls(hair,glint,t){
  for(let i=0;i<16;i++){
   const a=i*.26-3.54;
   const x=62*cos(a),y=73*sin(a)-3+sin(t*2+i)*1.4;
   oval(x,y,23+sin(i)*4,24+cos(i*5)*5,hair);
   oval(x-4,y-7,13,12,glint);
   oval(x-1,y-4,13,12,hair);
  }
 }
 function hairBack(id,t,hair,glint){
  if(id===5){
   oval(-25,-79,43,37,hair);
   for(let i=0;i<4;i++)at(-28+i*9,-82,1,-.45+i*.2,()=>{
    path('M-20 12Q-36 -31 2 -31Q-26 -19 -20 12',glint);
   });
  }
  if(id===2){
   path('M-53 58Q-92 48 -77 5Q-76 -90 -18 -90Q0 -97 10 -89Q68 -85 72 -15Q74 19 82 31Q68 66 32 57Z',hair);
   path('M-43 -75Q-77 -40 -70 17Q-66 48 -44 50Q-82 50 -72 -4Q-77 -44 -43 -75',glint);
  }
  oval(0,-19,66,id===4?65:71,hair);
  if(id===1||id===3)curls(hair,glint,t);
 }
 function hairFront(id,t,hair,glint){
  if(id===1||id===3){
   for(let i=0;i<10;i++){
    const a=i*.31-2.98;
    const y=-20+44*sin(a)+6*cos(5*a)+sin(2*t+i);
    oval(59*cos(a),y,13+sin(i)*5,13,hair);
    oval(58*cos(a)-4,y-8,5,3,glint);
   }
   if(id===1){
    path('M-78 -26Q-87 -91 -27 -107Q42 -128 68 -65L64 -43Q-12 -63 -78 -26Z',ink);
    path('M-71 -50Q-66 -88 -14 -103Q-43 -77 -46 -57Z','#385368');
    path('M-76 -33Q-18 -75 67 -56L67 -43Q-8 -63 -76 -23Z',gold);
    path('M-53 -38Q5 -68 71 -50Q111 -28 57 -32Q9 -45 -53 -33',ink);
    at(7,-80,.74,-.16,()=>{
     oval(0,0,18,18,sea,gold);
     oval(0,-8,4,4,null,cream);
     line(cream,3,0,-4,0,12);line(cream,2,-6,-1,6,-1);
     path('M-11 3Q0 22 11 3',null,cream,3);
    });
   }
  }else if(id===4){
   path('M-58 6L-64 -40Q-60 -91 -4 -87Q52 -89 61 -48L56 1L49 -28L38 -46Q-9 -52 -42 -45L-51 -27L-51 1Z',hair);
   for(let i=0;i<21;i++)oval(i*4.8-48,-71+sin(i*32)*3+Math.pow(i-10,2)*.12,6,5,glint);
  }else{
   if(id===6){
    path('M-58 -5Q-83 -60 -38 -72Q-12 -111 43 -80Q34 -79 32 -71Q66 -57 58 -6L43 -32L29 -54Q-6 -38 -39 -39Z',hair);
    path('M-55 -41Q-38 -88 26 -81Q-10 -77 -27 -63Q-6 -75 29 -72Q-6 -53 -55 -41M36 -64Q58 -56 55 -24Z',glint);
    path('M-49 -51Q-27 -70 -9 -73M-37 -46Q-13 -46 20 -63',null,glint,2.2);
    return;
   }
   const part=id===5?4:18;
   if(id===5)path('M-56 -7Q-62 -66 3 -75Q60 -80 60 3L31 -32L11 -54Q-29 -30 -56 -7',hair);
   at(part,0,1,0,()=>{
    path('M0 -57Q-12 -24 -51 -16L-74 5Q-96 -51 -47 -76Q-17 -98 0 -82Q41 -85 43 -20Q11 -30 0 -57Z',hair);
    path('M-5 -79Q-40 -82 -58 -47Q-63 -33 -76 -25Q-55 -28 -40 -48Q-29 -69 -5 -79M0 -73Q29 -71 37 -32Q9 -45 0 -73',glint);
    path('M-7 -67Q-24 -30 -62 -25M-15 -83Q-48 -82 -65 -48',null,glint,2.6);
    if(id===5)path('M-15 -73Q-28 -35 -64 -32Q-38 -45 -15 -73','#c5ac94');
   });
  }
 }
 // Motion beats are relative to each speaker's cut. Eyes lead turns,
 // shoulders follow. Pauses stay still until the next thought.
 function beat(t,start,end){
  return ease((t-start)/(end-start));
 }
 function hold(t,start,inTime,pause,outTime){
  return beat(t,start,start+inTime)-beat(t,start+inTime+pause,start+inTime+pause+outTime);
 }
 const blinks=[[],[.71,2.98,4.92],[1.29,3.31,5.42],[.36,1.78,3.93],[.19,2.06,4.64],[1.69,3.91],[.7,2.63,4.7,6.23,8.47]];
 function pose(id,t){
  let turn=.38,look=1,down=0,tilt=0,pitch=0,brow=0,feeling=.15;
  const blink=1-blinks[id].reduce((sum,at)=>sum+hold(t,at,.068,.021,.117),0);
  if(id===1){
   const news=beat(t,2.8,3.36), drop=beat(t,3.34,4.32);
   turn=.58-.5*beat(t,.76,1.2)+.44*drop;
   look=4-4*beat(t,.65,.84)+4*beat(t,3.24,3.41);
   down=3*(1-beat(t,.67,.92))+3.9*beat(t,3.26,3.61);
   tilt=.065-.144*beat(t,.62,1.45)+.19*drop;
   pitch=6-8*beat(t,.69,1.31)+12*drop+3*beat(t,4.72,5.4);
   brow=2.4*hold(t,.98,.38,1.1,.4)+3.8*news;
   feeling=.35+.7*hold(t,.59,.6,1.17,.58)-1.05*news;
  }else if(id===2){
   const list=hold(t,2.94,.43,.77,.56);
   down=3.6*hold(t,2.77,.18,1.18,.22);
   pitch=5*hold(t,.58,.26,.05,.38)+9*list;
   turn=.19+.37*list;
   tilt=.047-.097*beat(t,1.28,1.94)+.06*list;
   look=2.7*hold(t,2.65,.18,1.47,.2);
   brow=3*hold(t,1.7,.33,.54,.49);
   feeling=.87-.98*beat(t,1.21,1.94);
  }else if(id===3){
   const resolve=beat(t,1.73,2.28);
   pitch=6*hold(t,.29,.53,.69,.49)-2*resolve+5*hold(t,2.81,.32,.02,.45);
   down=2.8*hold(t,.12,.21,1.1,.32);
   turn=.61-.5*resolve;
   look=3.5*(1-beat(t,1.53,1.74));
   tilt=-.093+.145*resolve;
   brow=3.7-2*resolve;
   feeling=-.37+.98*resolve;
  }else if(id===4){
   const offer=beat(t,1.89,2.53);
   turn=.74-.63*offer;
   look=3.4*(1-beat(t,1.85,2.04));
   pitch=-3+5*hold(t,.81,.34,.29,.49)+6*hold(t,2.65,.3,.04,.38);
   tilt=.065-.13*offer;
   brow=3*hold(t,.14,.34,.57,.52)+2*offer;
   feeling=-.15+.75*offer;
  }else if(id===5){
   const block=beat(t,1.73,2.27);
   turn=.53-.46*block;
   look=2.7*(1-beat(t,1.51,1.72));
   pitch=-4*hold(t,.5,.52,.37,.43)+4*hold(t,2.9,.31,.09,.46);
   tilt=-.097+.158*block;
   brow=4.1-2.8*block;
   feeling=-.36;
  }else{
   const vote=beat(t,2.51,3.13);
   turn=.55-.53*vote;
   look=3.1*(1-beat(t,2.33,2.54));
   tilt=.024+.075*hold(t,2.56,.41,.49,.34)-.093*hold(t,3.78,.35,.5,.48);
   pitch=4*hold(t,1,.37,.05,.38)+5*hold(t,5.52,.35,.05,.47);
   brow=2.8*hold(t,3.77,.48,.58,.34);
   const choice=beat(t,8.53,9.1);
   pitch+=4*hold(t,6.26,.41,.56,.68)+5*hold(t,9.3,.42,.1,.53);
   brow+=2.2*hold(t,6.1,.51,1.14,.66)+1.2*choice;
   tilt-=.056*hold(t,6.18,.66,.69,.78);
   look=look+2.5*hold(t,6.14,.16,1.81,.26);
   turn+=.27*hold(t,6.2,.43,1.57,.48);
   feeling=.22+.62*hold(t,4.94,.48,.48,.52)-.4*beat(t,6,6.8)+.63*choice;
  }
  return {turn,look,down,tilt,pitch,brow,feeling,blink};
 }
 function eye(id,side,p,shade){
  const high=p.brow*(side===1?.73:1);
  const old=id===2||id===5||id===6;
  const lashes=id===4||id===6?1.6:2.2;
  at(0,-12.7-high,1,.11*p.feeling-.055,()=>{
   path('M-17 2Q-8 -8 14 -4Q17 -2 14 1Q-6 -2 -17 3Z',shade);
  });
  if(old)path('M-15 -6Q-5 -13 10 -7M-16 -2L-21 -4M-13 6Q-2 13 8 7',null,'#61283468',1.25);
  const height=(id===1||id===3?1:.82)*(1-p.down*.058)*p.blink;
  const base=3.5*(1-height);
  // The lids mask each iris during a blink. Pupils never squash or leave the eye.
  ctx.save();
  ctx.beginPath();ctx.moveTo(-14,base);
  ctx.bezierCurveTo(-6,base-9.8*height,6,base-8.2*height,13,base+.6);
  ctx.quadraticCurveTo(0,base+11.7*height,-14,base);
  ctx.fillStyle='#fff0d9';ctx.fill();ctx.clip();
  const x=-side*p.look;
  oval(x,p.down,6.9,7,'#34212b');
  oval(x,p.down+1,5.7,5.6,'#84432c');
  oval(x,p.down,4.45,5,'#201e2a');
  oval(x+side*2,p.down-2.7,1.65,1.65,'#fffceb');
  oval(x-side*3,p.down+2,.72,.72,'#ffe69c');
  ctx.restore();
  ctx.beginPath();ctx.moveTo(-16,base-1.65);
  ctx.bezierCurveTo(-7,base-9.7*height,6,base-8.3*height,13,base+.4);
  ctx.lineWidth=lashes;ctx.strokeStyle='#30212b';ctx.stroke();
 }
 function mouth(id,[open,width,teeth],smile){
  const y=-smile*4.4,w=width*(15.8+smile*1.3),low=12.4*open;
  const lip=id===3?'#733038':'#803732';
  // Keep both corners attached while the lower jaw travels down.
  ctx.beginPath();ctx.moveTo(-w,y);
  ctx.bezierCurveTo(-w*.52,-3.9*open,w*.55,-3.9*open,w,y);
  ctx.bezierCurveTo(w*.6,low,-w*.55,low,-w,y);
  ctx.fillStyle='#361c2b';ctx.fill();ctx.strokeStyle=lip;ctx.lineWidth=2;ctx.stroke();
  ctx.save();ctx.clip();
  oval(0,-4.7,w+2,4+teeth*4,'#fff1d2');
  oval(0,low*.93+2,w*.86,open*6,'#cc6460');
  ctx.restore();
  if(id!==4&&id!==6){
   ctx.beginPath();ctx.moveTo(-w*.65,low*.58+2);
   ctx.quadraticCurveTo(0,low+4,w*.65,low*.58+2);
   ctx.strokeStyle='#dd796890';ctx.lineWidth=2.6;ctx.stroke();
  }
 }
 function face(id,t,speech,p){
  const [skin,shadow,shade,hair,glint]=cast[id];
  const male=id===4||id===6,old=id===2||id===5||id===6;
  const open=speech[0],turn=p.turn*10;
  hairBack(id,t,hair,glint);
  for(const sign of [-1,1]){
   at(sign*56-turn*.33,9,sign,0,()=>{
    oval(0,0,12,19,skin,shade,1);
    path('M-2 7Q-2 -12 7 -7M0 1Q9 1 1 10',null,shadow,3);
   },1);
  }
  const jaw=male?'M-58 -18Q-58 -78 0 -72Q58 -77 58 -17L52 37Q50 59 17 75Q0 81 -19 74Q-52 56 -53 32Z':
    'M-57 -13Q-60 -73 0 -71Q54 -74 57 -14L53 25Q47 58 10 73Q0 77 -10 73Q-51 57 -55 20Z';
  at(turn*.16,0,1,0,()=>{
   const light=ctx.createLinearGradient(-58,-30,52,32);
   light.addColorStop(0,shadow);light.addColorStop(.42,skin);
   light.addColorStop(.87,skin);light.addColorStop(1,['','#f19159','#ffd4a0','#c9784b','#c67b50','#ffbf80','#ffd5a6'][id]);
   path(jaw,light,shade,1.35);
   ctx.save();ctx.clip(paths.get(jaw));
   path('M-41 -50Q-40 -31 -28 -24Q-52 2 -33 19Q-26 51 1 77H-68V-41Z','#51233840');
   path('M-61 -23Q18 -49 58 -20V-85H-67Z','#56334240');
   path('M39 -46Q73 -1 28 62L69 31V-48Z','#ffdf9255');
   ctx.restore();
   if(id===4){
    path('M-55 4Q-45 40 -25 42Q-15 30 0 32Q16 30 26 41Q46 36 54 3L52 40Q46 69 12 79Q-31 85 -52 41Z',hair);
    oval(turn,44,23,13,skin);
   }
  },1+open*.043);
  hairFront(id,t,hair,glint);
  if(id===6||id===2)path('M-19 -26Q-6 -29 9 -26M-11 -31Q2 -34 11 -30',null,'#85424166',1.25);
  for(const sign of [-1,1]){
   at(sign*24+turn,1+p.pitch*.24,-sign*(1-sign*p.turn*.15),0,()=>{
    const blush=ctx.createRadialGradient(-5,17,2,-5,17,18);
    blush.addColorStop(0,'#d43e3852');blush.addColorStop(1,'#c6433000');
    oval(-5,17,18,13,blush);
    eye(id,sign,p,id===6?'#72524a':shade);
    if(old)path('M8 29Q17 37 14 45',null,'#74343a70',1.4);
    if(id===1||id===5)for(const [x,y] of [[-9,14],[-6,17],[2,14],[-3,12],[4,18]])oval(x,y,.75,.68,'#6f332a85');
    if(id===2||id===4){
     line(ink,3.5,-34+sign*turn,-6,-21,-5);
     if(id===2)oval(0,2,20,19,'#b7e1cf12',ink,2.75);
     else path('M-21 -11H20Q22 17 3 16Q-23 19 -21 -11Z','#b7e1cf16',ink,3.05);
     line('#fff9ea8c',2,-16,0,-11,-7);
    }
   },1);
   if(!male)at(sign*60-turn*.33,23,1,-p.tilt+.046*sin(t*3),()=>{
    oval(0,9,id===2?4:7,id===2?4:12,id===2?cream:null,gold,2.3);
    oval(0,0,3,3,cream);
   });
  }
  at(turn,p.pitch*.26,1,0,()=>{
   if(id===2||id===4)path('M-6 -4Q0 -8 6 -4',null,ink,3);
   at(turn*.26,0,1,0,()=>{
    path('M1 4L-6 20Q-6 24 4 25L8 21Q2 21 1 4',shadow);
    path('M-8 22Q-6 25 0 25M4 25L7 24',null,shade,1.3);
    oval(2,19,3,1.7,'#ffdeab88');
   });
   at(0,id===6?43:41,1,0,()=>mouth(id,speech,p.feeling));
   if(id===6){
    path('M-25 44Q-19 26 -3 30L0 32Q18 24 26 44Q16 40 1 40Q-18 42 -25 44Z',hair,shade,1.2);
    path('M-22 41Q-13 29 0 34Q14 28 22 41Q10 35 1 38Q-12 35 -22 41Z',glint);
   }
  });
 }
 function jacket(id){
  const [skin,shadow,shade,,,coat,dark]=cast[id];
  path('M-167 290L-141 156Q-139 130 -106 119L-36 90H36L106 119Q139 130 141 156L167 290Z',coat,ink,3);
  path('M-158 290L-135 152Q-103 177 -88 245L-78 290M58 104L122 129L98 185L103 290H-12Z',dark);
  path('M-65 101L0 229L64 101L35 85H-35Z',cream);
  path('M-30 42L-33 99Q-1 149 34 99L30 43Z',skin,shade);
  path('M-30 46L31 42L32 101L-30 80Z',shadow);
  if(id===4||id===6){
   path('M-27 105L-9 146H9L27 105L0 117Z',ink);
   path('M-32 79L0 117L-34 143L-55 100ZM32 79L0 117L34 143L55 100Z',id===4?cream:'#e3d3e1',dark);
   path('M-8 145H8L21 276H-21Z',ink);
   if(id===4){
    path('M-64 114L0 169L64 114L85 248H-85Z',coat);
    line(dark,7,-61,113,0,168,61,113);
   }
  }else for(const side of [-1,1])at(0,0,side,0,()=>{
   path('M35 85L76 109L56 138L78 146L0 233L50 128Z',dark,ink,1.7);
   path('M35 85L75 108L49 125Z',coat);
   if(id===1){
    line(cream,19,94,121,81,233);
    line('#91a7a9',7,94,121,81,233);
   }
  },1);
  if(id===3){
   path('M-40 96Q-1 149 40 96Q5 176 -40 96Z',gradient(99,45,'#763341','#f19054'));
   path('M-36 126Q-1 145 38 111Q11 154 -36 126Z','#ffbf71');
  }
  if(id===2||id===5)oval(-63,147,7,7,gold,ink);
 }
 function phone(t,p){
  const [skin,shadow,shade,,,coat,dark]=cast[1];
  const up=beat(t,.48,1.32)-beat(t,3.35,4.65);
  const away=beat(t,4.86,5.82);
  const x=95-23*up+19*sin(PI*up)+p.turn*4;
  const y=126-111*up+away*62+p.pitch;
  // The forearm sweeps in an arc. The thumb stays behind the phone.
  const elbow=x+25+14*up;
  line(ink,61,116,156,elbow,218);
  line(coat,56,116,156,elbow,218);
  line(dark,48,elbow,218,x+9,y+47);
  line(coat,38,elbow+4,218,x+14,y+47);
  at(x,y,1,.24-.42*up,()=>{
   path('M-19 70L-26 39H27L34 72Z',ink);
   path('M-15 42Q-41 15 -21 -16Q-5 -33 20 -12Q31 11 21 46Z',skin,shade);
   path('M-20 -40Q-20 -46 -13 -46H13Q20 -46 20 -40V26Q20 33 13 33H-13Q-20 33 -20 26Z',gradient(-45,76,'#3a5964',ink),'#102533',2);
   path('M-19 1L20 -22V-13L-19 10ZM-19 14L20 -8V-5L-19 17Z','#ffffff12');
   oval(-10,-35,5,5,ink);oval(-9,-36,2,2,sea);
   for(let i=0;i<4;i++){
    at(i*1.4,i*10-15,1-.052*i,-.22+i*.04,()=>{
     path('M22 7H-1C-9 7 -9 -3 0 -4H20Q28 -4 26 7Z',skin,shade,1.25);
     oval(-1,1,3.3,2.45,'#eda370');
    });
   }
  });
 }
 function actor(id,t,speech){
  const p=pose(id,t),follow=pose(id,Math.max(0,t-.14));
  const breath=1.35*sin(t*2.1+id);
  const lean=follow.turn*7+follow.tilt*16;
  at(lean,breath+follow.pitch*.12,1,follow.tilt*.32,()=>jacket(id));
  at(lean+p.turn*3,breath+p.pitch*.71,1,p.tilt,()=>face(id,t,speech,p),id===3?.97:id===2?1.04:1);
  if(id===1)phone(t,p);
 }

 function light(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'#ffcd7700');
  oval(x,y,r,r,g);
 }
 // Distant roofs, moving figures and traffic occupy the same street
 // throughout the meeting. Each speaker looks out on a different block.
 function rowHouse(x,y,width,floors,color,i){
  const roof=y-32*floors-15;
  box(x,roof,width,y-roof,color);
  box(x+width*.72,roof,width*.28,y-roof,'#633c5059');
  box(x-2,roof-5,width+4,7,'#524156');
  box(x,roof+2,width,3,'#ffd494');
  box(x+width*.66,roof-17,9,12,'#754651');
  for(let k=0;k<floors;k++)for(let j=9;j<width-14;j+=19){
   const wy=roof+12+k*32;
   box(x+j-1,wy-1,13,19,'#ffd391');
   box(x+j,wy,11,17,'#3e455a');
   const lit=sin(i*44+k*13+j)>0;
   box(x+j+1,wy+1,8,12,lit?'#ffbf64':'#847582');
   if(lit)light(x+j+5,wy+7,16,'#ffac4244');
   box(x+j,wy+5,11,2,'#68495a');
   box(x+j-2,wy+17,15,2,'#fcbe79');
  }
  box(x+width*.4,y-23,15,23,'#493349');
  box(x+width*.4-3,y-26,21,4,'#f7be81');
  box(x,y-6,width,6,'#3b35476b');
 }
 function tree(x,y,size,t){
  at(x,y,size,.026*sin(t*1.74+x),()=>{
   path('M-5 0L-2 -53L-22 -82L0 -62L19 -92L3 -51L5 0Z','#393844');
   for(let k=0;k<11;k++){
    const a=k*2.4;
    oval(19*cos(a),-78+25*sin(a),16,22,['#405956','#487262','#637c54','#bb8949'][k%4]);
   }
   path('M-25 -81Q-18 -114 8 -107L-4 -89L-1 -97Z','#faaf595e');
  });
 }
 function pedestrian(x,y,scale,phase,color,still=false){
  const stride=still?0:sin(phase);
  at(x,y+stride*stride,scale,0,()=>{
   for(const sign of [-1,1]){
    const step=sign*stride;
    line(ink,4,0,-14,step*5+1,-8,step*8,-1-Math.max(0,cos(phase)*sign)*Math.abs(stride)*4);
   }
   oval(1,-31,4.25,5,ink);
   path('M-5 -24Q1 -31 5 -24L7 -12H-6Z',color);
   line(ink,2.7,-1,-23,-4*stride,-16,-6*stride,-13);
  });
 }
 function crane(t){
  const beam=beat(t,.37,3.48);
  const lift=beat(t,3.58,4.92);
  const x=25-51*beat(t,0,1.83);
  const y=-208+83*beam-50*lift;
  box(-111,-242,15,242,'#db8454');
  for(let i=-240;i<-1;i+=21)line('#88404a',2,-110,i,-97,i+11,-110,i+21);
  line('#713c4e',2,-142,-237,-103,-263,82,-237);
  box(-147,-242,243,11,'#bf5e46');
  box(-131,-232,30,19,'#644458');box(-95,-231,17,14,'#db8454');
  box(-91,-229,12,9,'#3a4354');
  line(ink,1.65,x,-231,x,y);
  line(ink,1.6,x-44,y+25,x,y,x+44,y+25);
  at(x,-183+83*beam,1,.045*sin(3*t)*(1-beam),()=>{
   box(-59,-2,118,10,'#98464a');box(-61,-2,122,3,'#ffcb81');
  });
  for(let n=0;n<3;n++){
   for(let i=-84;i<48;i+=28)box(i,-92+n*31,6,31,'#794653');
   box(-89,-67+n*31,136,8,'#a95d55');
   box(-89,-67+n*31,136,2,'#ffc575');
  }
 }
 function streetBus(t){
  const travel=beat(t,-.77,3.35)+beat(t,5.9,10.7);
  const x=-273+travel*266;
  at(x,9,1,0,()=>{
   oval(0,4,111,7,'#1d223c80');
   path('M-98 -7V-59Q-98 -65 -91 -65H71Q85 -65 87 -52L97 -22V-7Z','#f6ad51',ink,1.7);
   box(-97,-25,193,11,'#ba4340');
   box(-88,-72,94,7,'#2c4855');
   path('M63 -58H83L91 -32H63Z',ink);
   for(let i=0;i<6;i++){
    const wx=-90+i*21;
    box(wx,-56,18,24,'#354353');
    pathGlass(wx,t,i);
   }
   box(39,-56,19,48,ink);
   box(42,-52,5,30,sea);box(50,-52,5,30,sea);
   box(90,-19,6,6,cream);
   light(98,-17,24,'#fff0a873');
   for(const wheel of [-65,64])at(wheel,-7,1,x/12,()=>{
    oval(0,0,12,12,ink);oval(0,0,6,6,'#ad9381');line(ink,2,-4,0,4,0);
   });
  });
 }
 function pathGlass(x,t,i){
  box(x+1,-54,15,20,'#629098');
  oval(x+9,-43+sin(i*7),3,4,ink);
  oval(x+9,-35,6,4,ink);
  box(x+2+(sin(t*2+i)*4+5),-54,4,20,'#ffe7af55');
 }
 const skyline=document.createElement('canvas');
 skyline.width=1080;
 skyline.height=420;
 let cachedBlock=0;
 function buildings(id){
  for(let i=-7;i<=6;i++){
   const h=136+38*sin(i*23)+26*cos(i*17);
   box(i*41,-h,44,h,'#b47778');
   box(i*41+7,-h-6,28,6,'#b47778');
   for(let j=0;j<4;j++)box(i*41+5+j*8,-h+8,4,11,'#ffd4888c');
  }
  for(let i=-3;i<=3;i++){
   if(id===4&&(i===-1||i===0))continue;
   rowHouse(i*97-45,0,93,2+Math.abs((i+id)%3),['#e6965a','#cc694e','#e6a972','#bd7261'][Math.abs(i+id)%4],i);
  }
 }
 function district(id,t){
  // Local origin is street level at the center of the bay window.
  box(-900,-660,1800,1050,gradient(-353,408,'#4f8c98','#f9bb85','#ffe8a0','#946179'));
  oval(69,-199,58,58,'#fff1ae');
  light(69,-199,160,'#ffed9999');
  for(let i=0;i<10;i++)oval(-321+i*66+t*4,-230+62*sin(i*9),61,3+i%4,'#fff5c977');
  // Only the skyline is stationary. Keep it in street coordinates so
  // the final camera movement can use the same layer at any viewport size.
  if(id!==cachedBlock){
   const screen=ctx;
   ctx=skyline.getContext('2d');
   ctx.setTransform(2,0,0,2,540,420);
   ctx.clearRect(-270,-210,540,210);
   buildings(id);
   ctx=screen;
   cachedBlock=id;
  }
  ctx.drawImage(skyline,-270,-210,540,210);
  if(id===4)crane(t);
  if(id===5){
   for(const x of [-33,-14])line(ink,3,x,-153,x+31,1);
   for(let i=0;i<15;i++)line('#ebb772',3,-31+i*2,i*10-142,-12+i*2,i*10-142);
   at(29,-148,.96,.1*sin(t*4),()=>{
    path('M-10 0L-6 -16H7L12 0Z',ink);
    oval(1,-22,5,6,ink);oval(2,-26,7,3,gold);
    line(ink,4,4,-15,12,-12,18,-17+6*sin(t*4));
    line(ink,2,18,-17+6*sin(t*4),26,-26+12*sin(t*4));
   });
  }
  box(-800,0,1600,13,'#db9c71');box(-800,13,1600,300,'#655368');
  for(let i=-11;i<12;i++)box(i*72,35,46,3,'#f8c48d');
  for(const x of [-162,128,244])tree(x,3,1.05,t);
  for(let j=0;j<5;j++)pedestrian(-204+j*97+t*14,7,.91,j+t*2.7,j%2?ink:coral);
  if(id===2){
   for(let j=0;j<7;j++)pedestrian(-22+j*15,10,1+.07*sin(j),j,[ink,sea,coral][j%3],true);
  }
  if(id===3){
   box(-100,-41,96,57,'#f8db9c');box(-105,-41,21,56,'#553c43');
   path('M0 -27H31L44 1V16H0Z',sea);
   path('M7 -22H26L35 -5H7Z',ink);
   box(-100,4,144,5,coral);
   for(const x of [-74,18])oval(x,14,10,10,ink);
   pedestrian(-152+t*13,20,1.24,t*2.53,coral);
   box(-149+t*13,-11,16,16,'#dea657');
   box(-144+t*13,-11,4,16,'#ffce88');
  }
  if(id===6)streetBus(t);
  box(-800,-600,1600,900,'#ffce8138');
 }

 function council(w,h,t,id,cy,speech){
  const portrait=w<h;
  const focus=id===6?beat(t,5.01,9.88):0;
  const x=w*(portrait?.324:.37)+focus*w*.073;
  const size=(portrait?1.41:[0,0,1.58,1.72,1.54,1.58,1.6][id])*(1+.13*focus);
  const center=w*(portrait?.845:.747)+focus*w*.125;
  const scale=Math.min(1.38,w/683)*(1+.16*focus);
  const sill=cy+163*scale;
  const half=Math.min(w*.28,270*scale);
  box(0,0,w,h,gradient(0,h,'#392e40','#a25946','#503040'));
  for(let i=0;i<w;i+=77){
   box(i,0,3,h,'#471e3980');box(i+3,0,1.5,h,'#fff0ac44');
  }
  // Daylight falls across the woodwork from the window beside the speaker.
  const jamb=center-half;
  box(jamb-27,0,half*2+54,sill+14,'#372839');
  box(jamb-16,0,half*2+32,sill+9,'#b17049');
  ctx.save();
  ctx.beginPath();ctx.rect(jamb,0,half*2,sill);ctx.clip();
  at(center,cy+99*scale,scale,0,()=>district(id,t));
  ctx.restore();
  for(const offset of [-half,-half*.68,half*.68,half]){
   box(center+offset-5,0,11,sill,'#423644');box(center+offset+5,0,2,sill,'#fdc175');
  }
  box(jamb,cy-139*scale,half*2,8,'#60434b');
  box(jamb-36,sill,half*2+72,13,'#553246');
  box(jamb-36,sill,half*2+72,3,'#ffcc7e');
  const beam=ctx.createLinearGradient(jamb,0,jamb-250,0);
  beam.addColorStop(0,'#ffa84b63');beam.addColorStop(1,'#ffa94a00');
  box(jamb-250,0,250,sill,beam);
  // Side drape and the edge of the neighboring chair frame the speaking seat.
  at(0,0,w/950,0,()=>{
   path('M0 0H235Q221 203 98 327L123 540H0Z','#1d3742');
   path('M212 0Q198 157 82 317Q172 153 159 0M76 0Q88 227 46 321Q62 126 19 0','#31555a');
   path('M229 0Q206 214 95 314',null,'#e49d57',5);
  },h/540);
  at(x,cy,size,0,()=>{
   oval(-4,173,139,138,'#293541','#7c503d',6);
   actor(id,t,speech);
   path('M-157 216Q-157 163 -135 146L-104 121',null,ink,6);
   path('M-157 216Q-157 163 -135 146L-104 121',null,'#617682',2);
   at(-105,122,1,-.65,()=>{
    line(ink,15,-11,0,13,0);
    line('#c55440',3,5,-6,5,6);
   });
  });
  const desk=cy+195*size;
  box(0,desk,w,h,'#563044');box(0,desk,w,5,'#f5b969');
  light(center-68,cy-119,310,'#ffbd582f');
  for(let i=0;i<25;i++){
   const px=center+sin(i*12.34)*half*1.65+sin(i+t*.52)*10;
   const py=((i*79+t*5)%(h+25))-12;
   oval(px,py,1.8,1.8,'#fff9df55');
  }
 }

 // A repeating grain layer is generated once. Its fixed seed prevents flicker.
 const paper=document.createElement('canvas');
 paper.width=paper.height=192;
 const grain=paper.getContext('2d');
 const pixels=grain.createImageData(192,192);
 let seed=734;
 for(let i=0;i<pixels.data.length;i+=4){
  seed=seed*16807%2147483647;
  pixels.data.fill(seed%2?255:0,i,i+3);
  pixels.data[i+3]=seed%12;
 }
 grain.putImageData(pixels,0,0);
 // Composite the static grain independently of the animated canvas.
 ctx.canvas.parentElement.style.setProperty('--paper','url('+paper.toDataURL()+')');
 return function draw(id,t,speech,preRoll=0){
  const zoom=Math.min(ctx.canvas.height/540,ctx.canvas.width/446);
  const w=ctx.canvas.width/zoom,h=ctx.canvas.height/zoom;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  ctx.lineJoin=ctx.lineCap='round';
  const cy=h*.406;
  if(id<2){
   harbor(w,h,t+preRoll,id===1,t);
   if(id===1){
    const y=cy+sin(t*1.65)*2;
    box(0,y+107,w,h,sea);
    box(0,y+112,w,12,cream);
    for(let i=0;i<w;i+=100)box(i,y+68,9,47,ink);
    box(0,y+64,w,10,ink);
    at(w*.42,y,Math.min(1.61,w/361),0,()=>actor(1,t,speech));
    light(w*.68,h*.29,228,'#ffcf6f35');
   }
  }else{
   if(id%2){ctx.translate(w,0);ctx.scale(-1,1)}
   council(w,h,t,id,cy,speech);
  }
  ctx.resetTransform();
 };
}
