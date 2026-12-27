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
   const p=(i/12+t*.5)%1;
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
  for(let i=0;i<58;i++){
   const p=(i/58+t*.75)%1;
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
  const water=h*(w<h&&!deck?.37+.15*(ease(travel/1.6)):.52),sun=w*.70;
  box(0,0,w,h,gradient(0,water,'#4d959e','#ffc085','#ffdf96'));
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
     const lift=sin(t*5+i)*9;
     line(ink,2.6,0,0,7*d,-4+lift*.5,15*d,lift-3);
    }
   });
  }
  if(!deck){
   const scale=Math.min(w/445,1.18);
   const start=w<h?.42:.59;
   const x=w*start+8*sin(t)+travel*Math.min(53,w*.055);
   at(x,water+scale*85+sin(t*3)*3,scale,.016*sin(t*2),()=>ferry(t));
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
 function eye(id,blink,gaze,down,concern,brow,shade){
  const lift=concern*4+brow;
  if(id===6||id===2||id===5)path('M-15 -6Q-5 -13 10 -7M-16 -2L-21 -4',null,'#70303988',1.5);
  at(0,-12-lift,1,-.22*concern,()=>{
   path('M-16 1Q-3 -10 15 -4L15 1Q-4 -4 -16 4Z',shade);
  });
  if(id===2||id===6)path('M-13 6Q2 13 11 6M-16 2L-21 4',null,'#61283480',1.6);
  at(0,0,1,0,()=>{
   path('M-14 0Q-1 -13 13 0Q3 11 -14 0Z','#fff8e2');
   oval(gaze,down,6,5.8,'#5b3227');
   oval(gaze,down,4,5,'#231b27');
   oval(gaze-1.7,down-2.5,1.8,1.8,'#fff');
   path('M-15 -1Q-2 -14 13 0Q0 -8 -15 2Z','#2e1f28');
  },blink*(id===6||id===4?.8:1));
  if(blink<.5)path('M-14 0Q-3 4 12 0',null,shade,2.4);
 }
 function mouth(id,open,smile){
  // Deform both lip lines around the jaw. The corners drop when the listing goes.
  const y=-smile*4,d=2+open*13,w=16+smile*2-open*3;
  ctx.beginPath();ctx.moveTo(-w,y);
  ctx.quadraticCurveTo(1,-open*7,w,y);
  ctx.quadraticCurveTo(0,d*1.7,-w,y);
  ctx.fillStyle='#391b28';ctx.fill();
  ctx.strokeStyle=id===3?'#66212d':'#722e2b';ctx.lineWidth=2;ctx.stroke();
  ctx.save();ctx.clip();
  if(open>.11){
   oval(0,-4,w,4+open*3,'#fff2d6');
   oval(1,d*.95,10,open*6,'#d26964');
  }
  ctx.restore();
  oval(0,d*.82+3,8,1.8,id===3?'#dc7666':'#ad4c40');
 }
 function face(id,t,open,concern,gaze){
  const [skin,shadow,shade,hair,glint]=cast[id];
  const male=id===4||id===6,older=id===2||id===5||id===6;
  hairBack(id,t,hair,glint);
  for(const sign of [-1,1]){
   at(sign*57,9,sign,0,()=>{
    oval(0,0,12,19,skin,shade);
    path('M-2 7Q-2 -12 7 -7M0 1Q9 1 1 10',null,shadow,3);
   },1);
  }
  const jaw=male?'M-58 -18Q-58 -78 0 -72Q58 -77 58 -17L52 37Q50 59 17 75Q0 81 -19 74Q-52 56 -53 32Z':
    'M-57 -13Q-60 -73 0 -71Q54 -74 57 -14L53 25Q47 58 10 73Q0 77 -10 73Q-51 57 -55 20Z';
  at(0,0,1,0,()=>{
   path(jaw,skin,shade);
   path('M18 -63Q70 -50 53 25Q46 56 10 72Q-4 79 -21 66Q30 64 34 32Q21 4 39 -5Q45 -38 18 -63Z',shadow);
   if(id===4){
    path('M-55 4Q-45 40 -25 42Q-15 30 0 32Q16 30 26 41Q46 36 54 3L52 40Q46 69 12 79Q-31 85 -52 41Z',hair);
    oval(0,44,23,13,skin);
   }
  },1+open*.035);
  hairFront(id,t,hair,glint);
  if(id===6||id===2)path('M-19 -26Q-6 -29 9 -26M-11 -31Q2 -34 11 -30',null,'#85424166',1.25);
  const blink=1-.985*Math.max(0,1-Math.abs(((t+id*.34)%2.73)-1.09)/.105);
  for(const sign of [-1,1]){
   at(sign*25,1,-sign,0,()=>{
    oval(-6,20,13,6,'#df543a36');
    eye(id,blink,-gaze*sign,concern*1.9,concern,2*sin(t*3.2)+open*2,id===6?'#75605a':shade);
    if(older)path('M8 29Q17 38 14 46',null,shadow,1.6);
    if(id===2||id===4){
     line(ink,4,-33,-6,-21,-5);
     if(id===2)oval(0,2,20,19,'#b7e1cf18',ink,3.2);
     else path('M-21 -11H20Q22 17 3 16Q-23 19 -21 -11Z','#b7e1cf18',ink,3.6);
     line('#fff9ea8c',2,-15,1,-10,-6);
    }
   },1);
   if(!male)at(sign*60,24,1,.1*sin(t*3),()=>{
    oval(0,9,id===2?4:8,id===2?4:12,id===2?cream:null,gold,2.8);
    oval(0,0,3,3,gold);
   });
  }
  if(id===2||id===4)path('M-6 -4Q0 -8 6 -4',null,ink,3);
  path('M1 3L-6 21Q-5 26 7 24L10 22',shadow,shade,1.6);
  oval(-3,19,3,1.8,'#ffdeab77');
  at(0,id===6?45:42,1,0,()=>mouth(id,open,id===1?1-concern*1.9:id===2||id===6?.65:.25));
  if(id===6){
   path('M-25 45Q-19 26 -3 30L0 32Q18 24 26 46Q16 40 1 40Q-18 43 -25 45Z',hair,shade,1.4);
   path('M-22 41Q-13 29 0 34Q14 28 22 41Q10 35 1 38Q-12 35 -22 41Z',glint);
  }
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
  if(id!==1&&id!==4&&id!==6)oval(-63,147,7,7,gold,ink);
 }
 function phone(t){
  const [skin,shadow,shade,,,coat,dark]=cast[1];
  const up=ease((t-.25)/1.05)-ease((t-3.18)/1.28);
  const x=128-56*up,y=154-139*up;
  // A bent elbow follows the wrist as she raises and lowers the phone.
  line(ink,68,115,155,158,220,x,y+54);
  line(coat,62,115,155,158,220,x,y+54);
  line(dark,9,133,222,x-25,y+58);
  line(ink,12,x-24,y+59,x+26,y+49);
  at(x,y,1,.24-.4*up,()=>{
   oval(3,18,25,37,skin,shade);
   path('M-19 -39Q-19 -46 -12 -46H14Q20 -46 20 -40V26Q20 33 13 33H-13Q-19 33 -19 26Z',ink,'#81a09d',3);
   oval(-10,-35,4,4,sea);
   for(let i=0;i<4;i++){
    line(shade,13,19,i*11-16,1+i*3,i*11-12);
    line(skin,10,19,i*11-16,1+i*3,i*11-12);
   }
  });
 }
 function gesture(id,t){
  const [skin,shadow,shade,,,coat]=cast[id];
  const beat=[0,0,1.45,.55,1.8,.08,2][id];
  const rise=ease((t-beat)/.67)-ease((t-beat-1.6)/.8);
  const heart=id===3?ease(t/.5)-ease((t-1.42)/.62):0;
  const offer=id===3?ease((t-1.92)/.6)-ease((t-3.38)/.8):rise;
  const point=id===5||id===4;
  const emphasis=id===6?ease((t-4.7)/.4)-ease((t-5.9)/.6):0;
  const y=225-(point?148:118)*offer-78*heart-96*emphasis+4*sin(t*6);
  const x=131+offer*20-heart*88-emphasis*37;
  line(ink,59,112,159,124,238,x,y+30);
  line(coat,53,112,159,124,238,x,y+30);
  const wristAngle=-.77+.77*offer+.09*sin(t*5)-heart*.5-emphasis*.92;
  at(x,y,.95,wristAngle,()=>{
   line(cream,41,-3,31,0,23);
   line(shade,34,0,20,2,1);
   line(skin,30,0,20,2,1);
   for(let j=0;j<4;j++){
    const flex=point&&j>0?offer:0;
    const end=46+6*sin(j)-flex*20,lift=(j-2)*5-9*offer+flex*20;
    line(shade,11,6,3,26,lift+6,end,lift);
    line(j<3?shadow:skin,8,6,3,26,lift+6,end,lift);
   }
   oval(5,2,21,13,skin);
   line(shade,13,-9,1,-16,-10,-17,-21);
   line(skin,10,-9,1,-16,-10,-17,-21);
  });
 }
 function actor(id,t,open){
  const concern=id===1?ease((t-2.85)/.7):id===5?.55:0;
  const nod=sin(4.5*t)*1.8+open*1.6+concern*7+3*sin(t*6)*ease((t-1.5)*2);
  const tilt=[0,.045,-.05,-.08,.035,.09,-.03][id]*sin(t*1.64);
  const look=id===1?4*(1-ease((t-1)/.45)+ease((t-3.2)/.5)):3*(1-ease((t-.25)/.3)+ease((t-1.5)/.27)-ease((t-2.45)/.22));
  at(0,2*sin(t*3),1,.013*sin(2*t),()=>jacket(id));
  at(look,nod,1,tilt+.025*sin(t*2+id)+concern*.12,()=>face(id,t,open,concern,look));
  if(id===1)phone(t);
  else gesture(id,t);
 }

 // Cutaway illustrations in the council chamber's round window.
 function house(){
  box(-64,-23,128,98,'#ffd087');
  box(37,-59,19,48,coral);
  path('M-66 -27L0 -79L66 -27Z',cream);
  line(ink,13,-74,-18,0,-78,74,-18);
  line(coral,9,-74,-23,0,-83,74,-23);
  for(const x of [-55,27]){
   box(x,-7,29,45,cream);
   box(x+3,-4,23,39,sea);
   line(cream,3,x+3,11,x+26,11);
  }
  box(-17,9,34,64,cream);
  box(-14,12,28,61,ink);
 }
 function budget(t){
  for(let i=0;i<5;i++){
   const p=ease((t-.9-i*.32)/.52);
   const y=66-i*25-230*(1-p);
   at(0,y,1,0,()=>{
    box(-56,-15,112,16,'#d76e32');
    oval(0,0,56,13,'#d76e32');
    for(let j=-48;j<=48;j+=8)box(j,2-.003*j*j,3,9,gold);
    oval(0,-15,56,13,gold,cream,3);
   });
  }
  const angle=Math.min(1,t/3.5)*2*PI;
  at(0,13,.14+.86*Math.abs(cos(angle)),0,()=>{
   oval(0,0,46,46,gold,ink,3);
   oval(0,0,38,38,null,'#cc6939',3);
   path('M16 -16C-4 -33 -32 -7 0 0C32 7 4 33 -16 16',null,'#9d492b',7);
   line('#9d492b',5,0,-29,0,29);
  },1);
 }
 function rent(t){
  house();
  const p=ease((t-1.9)/.64);
  box(-14,12,28,60,gold);
  box(-14,12,28-24*p,60,ink);
  oval(9-23*p,42,3,3,cream);
  at(90*(1-ease(t/1.5))-8,36-24*sin(2*t)*(1-p),1-p*.65,-.95+1.6*p,()=>{
   line(ink,19,-34,0,28,0);line(gold,14,-34,0,28,0);
   for(const x of [15,28])line(gold,8,x,1,x,14);
   oval(-34,0,20,20,gold,ink);
   oval(-34,0,9,9,ink);
  });
 }
 function construction(t){
  box(-81,-95,11,166,gold);
  for(let y=-94;y<72;y+=19)line('#c35c35',2,-81,y,-70,y+10,-81,y+19);
  box(-108,-96,188,10,gold);
  line('#b34d36',2,-91,-96,-75,-119,63,-96);
  for(let i=0;i<3;i++){
   const y=31-i*42-210*(1-ease((t-i*.97)/1.05));
   if(i===2){
    const hook=y-17-160*ease((t-3.1)/.75);
    line(ink,2,12,-90,12,hook);
    line(ink,2,-32,hook+17,12,hook,56,hook+17);
   }
   box(-48,y,120,44,i===0?coral:'#dc7653');
   box(-52,y,128,6,cream);
   for(let j=0;j<4;j++){
    box(-37+j*27,y+12,19,25,ink);
    box(-35+j*27,y+14,15,19,t>3.3+j*.18?gold:sea);
   }
  }
 }
 function repair(t){
  house();
  line(ink,5,-23,-28,-4,-13,-18,2,0,22);
  path('M-32 37H33L24 82H-22Z',sea,ink,3);
  oval(0,38,33,8,ink,cream,3);
  oval(0,38,29,6,'#58c0c6');
  for(let i=0;i<12;i++){
   const y=(t*125+i*41)%175-144;
   line('#f3ffdb',3,i*17-89,y,i*17-94,y+13);
  }
  const p=(t*1.5)%1;
  oval(0,1+36*p*p,5,8,'#54d5e1',ink,1.5);
  for(const d of [-1,1])oval(d*23*p,38-14*sin(p*PI),3,4,cream);
 }
 function bus(t){
  const drive=Math.min(1.48,t)+Math.max(0,t-3.7);
  at(-110*drive%60,0,1,0,()=>{
   for(let i=-2;i<4;i++)at(i*60,19,.42,0,house);
  });
  box(-145,54,290,80,ink);
  for(let i=-2;i<4;i++)box(i*64-110*drive%64,73,31,4,cream);
  at(-213+213*ease(t/1.48)+225*ease((t-3.7)/1.65),sin(drive*9)*1.3,1,0,()=>{
   path('M-87 49V-9Q-87 -24 -72 -24H62Q76 -24 77 -11L88 27V49Z',gold,ink,3);
   box(-86,22,173,12,coral);
   path('M52 -15H73L81 12H52Z',ink);
   for(let i=0;i<5;i++)box(-79+i*26,-14,22,26,sea);
   box(27,-15,22,62,ink);
   box(82,29,5,10,cream);
   for(const x of [-55,57])at(x,48,1,drive*6,()=>{
    oval(0,0,15,15,ink);oval(0,0,8,8,cream);line(sea,3,-5,0,5,0);
   });
  });
 }
 function windowScene(id,t){
  oval(0,0,132,132,'#422e37',gold,4);
  oval(0,0,120,120,gradient(-115,230,id===5?'#507583':'#50aaa7','#ffdf9b','#f1a76b'),cream,5);
  ctx.clip();
  oval(59,-52,42,42,'#fff0a9');
  for(let i=0;i<5;i++)oval((i*81+t*7)%330-165,i*24-85,45,4,'#fff7dcaa');
  path('M-120 66Q-32 -2 124 46L130 126H-130Z','#3c8074');
  box(-125,72,250,62,'#276069');
  [null,null,budget,rent,construction,repair,bus][id](t);
 }
 function council(w,h,t,id,x,cy,size,speech){
  box(0,0,w,h,gradient(0,h,'#75453d','#d9925a','#6b3840'));
  for(let i=0;i<w;i+=62){
   box(i,0,4,h,'#492d3666');box(i+5,0,2,h,'#ffd98a55');
  }
  for(const y of [h*.1,h*.68]){
   box(0,y,w,14,'#683337');box(0,y,w,3,'#f2b671');
  }
  const r=Math.min(w*.175,h*.292);
  at(w*.733,cy,r/132,0,()=>windowScene(id,t));
  at(x,cy,size,0,()=>{
   oval(0,164,114,115,'#254353',ink,9);
   actor(id,t,speech);
   line(ink,6,-141,222,-137,141,-92,97);
   line('#426172',3,-143,222,-139,141,-94,97);
   line(ink,18,-103,109,-82,88);
   line(coral,3,-94,92,-87,99);
  });
  box(0,cy+198*size,w,h,'#63333a');
  box(0,cy+198*size,w,8,'#fab969');
 }


 return function draw(id,t,mouthOpen,preRoll=0){
  const zoom=Math.min(ctx.canvas.height/540,ctx.canvas.width/446);
  const w=ctx.canvas.width/zoom,h=ctx.canvas.height/zoom;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  ctx.lineJoin=ctx.lineCap='round';
  const size=Math.min(1.34,w/472);
  const cy=h*.395;

  if(id<2){
   harbor(w,h,t+preRoll,id===1,t);
   if(id===1){
    const y=cy+sin(t*2)*4;
    box(0,y+107,w,h,sea);
    box(0,y+112,w,12,cream);
    for(let i=0;i<w;i+=100)box(i,y+68,9,47,ink);
    box(0,y+64,w,10,ink);
    at(w*.46,y,Math.min(1.48,w/365),0,()=>actor(1,t,mouthOpen));
   }
  }else{
   // Reverse the shot on alternate speakers. Keep the model and
   // the presenting hand on the same side of each face.
   if(id%2){ctx.translate(w,0);ctx.scale(-1,1)}
   council(w,h,t,id,w*.316,cy,size,mouthOpen);
  }
 };
}
