(() => {
  'use strict';
  let selected = 0, additions = [0, 0, 0], options = {}, frame, animation, bound;
  let visible = true, lastKey = '';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const staticCity = document.createElement('canvas');
  const firstNames = ['Harbor Point', 'Maple Heights', 'Old Town'];
  const metroAnchors = [[.15,.66],[.32,.36],[.52,.56],[.71,.32],[.85,.71]];
  let currentAnchors, currentNames;
  const anchors = [[.20, .69], [.48, .34], [.78, .62]];
  let hitLabels = [];
  const rand = (i,j,k=0) => {const n=Math.sin(i*61.23+j*141.5+k*28.77)*45174.675;return n-Math.floor(n)};
  const banks = i => 3 + Math.floor((i+2)/5);
  function render() {
    const el = document.getElementById('citymap');
    if (!el) return;
    const w=el.clientWidth, h=el.clientHeight;
    if (!w || !h) return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    el.width=Math.round(w*dpr); el.height=Math.round(h*dpr);
    staticCity.width=el.width;staticCity.height=el.height;
    let c=staticCity.getContext('2d'); c.scale(dpr,dpr);
    const metro=options.level===2;
    const labels=options.names || (metro?['Harbor','Heights','Midtown','Uptown','East End']:firstNames);
    const points=metro?metroAnchors:anchors;
    currentAnchors=points;currentNames=labels;
    const districtOf=(x,y)=>points.reduce((best,p,k)=>
      Math.hypot((x-p[0])*1.5,(y-p[1])*.53)<Math.hypot((x-points[best][0])*1.5,(y-points[best][1])*.53)?k:best,0);
    const zoom=Math.max(.72,Math.min(1.36,w/820))*(metro?.74:1), dx=59*zoom, dy=29*zoom;
    const ox=w*.47, oy=h*.48;
    const P=(a,b,z=0)=>[ox+(a-b)*dx,oy+(a+b)*dy-z*zoom];
    const poly=(pts,fill,edge,thick=.72)=>{
      c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.closePath();
      if(fill){c.fillStyle=fill;c.fill()} if(edge){c.strokeStyle=edge;c.lineWidth=thick*zoom;c.stroke()}
    };
    const line=(p,q,color,width=1)=>{c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=color;c.lineWidth=width*zoom;c.stroke()};
    const quad=(a,b,A,B,z,col,stroke)=>poly([P(a,b,z),P(A,b,z),P(A,B,z),P(a,B,z)],col,stroke);
    const box=(a,b,s,t,z0,z1,top,left,right,edge)=>{
      const A=a+s,B=b+t;
      poly([P(a,B,z0),P(A,B,z0),P(A,B,z1),P(a,B,z1)],left,edge);
      poly([P(A,b,z0),P(A,B,z0),P(A,B,z1),P(A,b,z1)],right,edge);
      quad(a,b,A,B,z1,top,edge);
    };
    const dot=(p,rx,ry,color)=>{c.beginPath();c.ellipse(...p,rx*zoom,ry*zoom,0,0,Math.PI*2);c.fillStyle=color;c.fill()};
    const shadow=(a,b,s,t,ht)=>poly([P(a,b+t),P(a+s,b),P(a+s+.11,b+.01),P(a+s+.11,b+t+.05+ht*.0008),P(a+.09,b+t+.05+ht*.0008)],'#50664c36');
    const tree=(a,b,sz,k=0)=>{
      const p=P(a,b);dot([p[0]+2*zoom,p[1]+zoom],sz*.62,sz*.25,'#42634539');
      line(p,P(a,b,sz*.83),'#775a41',Math.max(1.6,sz*.2));
      const pal=k>.66?['#6c8d52','#99ab65','#b6c982']:k>.31?['#527d5c','#74a073','#97b880']:['#41796b','#5d957c','#7eae8b'];
      const [x,y]=P(a,b,sz*.9);
      const shape=[[-.56,.02],[-.53,-.49],[-.22,-.88],[.13,-.96],[.45,-.63],[.60,-.12],[.46,.18],[.08,.36],[-.29,.25]];
      poly(shape.map(([u,v])=>[x+u*sz*zoom,y+v*sz*zoom]),pal[0]);
      poly(shape.slice(0,6).concat([[.19,.04],[-.11,.13]]).map(([u,v])=>[x+u*sz*zoom,y+v*sz*zoom]),pal[1]);
      poly([[-.52,-.39],[-.22,-.86],[.11,-.92],[-.04,-.51],[-.30,-.29]].map(([u,v])=>[x+u*sz*zoom,y+v*sz*zoom]),pal[2]);
    };
    const palettes=[
      ['#f2cf9a','#d49a69','#a97150','#b96148','#e58a62'],
      ['#e9ddbe','#dec8a4','#ac987d','#657d7d','#8c9e95'],
      ['#ebdbb8','#d8bb8b','#a88e6b','#697f78','#90a093'],
      ['#f4dac0','#daa78f','#b17e68','#976655','#bf8062'],
      ['#f5dea5','#e4c381','#b39b6b','#748285','#92a09a'],
      ['#e0e7d1','#a9c4b3','#829e91','#4c726d','#79a197']
    ];
    function building(a,b,s,t,floors,pal,pitched){
      const ht=floors*7+3,A=a+s,B=b+t;
      const [roof,front,side,roofDark,roofLight]=pal;
      shadow(a,b,s,t,ht);
      box(a,b,s,t,0,ht,roof,front,side,'#6a69565c');
      for(let f=0;f<floors;f++){
        const z=f*7+2.6;
        for(let u=.065;u<s-.035;u+=.104){
          poly([P(a+u,B,z),P(a+u+.043,B,z),P(a+u+.043,B,z+3.3),P(a+u,B,z+3.3)],'#59726e');
          line(P(a+u-.005,B,z-.4),P(a+u+.048,B,z-.4),'#f7dcad',.72);
        }
        for(let v=.055;v<t-.04;v+=.106)
          poly([P(A,b+v,z),P(A,b+v+.042,z),P(A,b+v+.042,z+3.1),P(A,b+v,z+3.1)],'#4f6765');
        if(f && !pitched)line(P(a,B,z-1.5),P(A,B,z-1.5),'#f1d6a965',1);
      }
      if(pitched){
        const mid=(a+A)/2,H=ht+6+s*4;
        poly([P(a-.018,B+.017,ht),P(mid,B+.017,H),P(A+.018,B+.017,ht)],roof);
        poly([P(mid,b-.017,H),P(A+.018,b-.017,ht),P(A+.018,B+.017,ht),P(mid,B+.017,H)],roofDark,'#6d615833');
        poly([P(a-.018,b-.017,ht),P(mid,b-.017,H),P(mid,B+.017,H),P(a-.018,B+.017,ht)],roofLight);
        line(P(mid,b-.017,H),P(mid,B+.017,H),roof,.8);
        box(a+s*.72,b+t*.25,.035,.036,H-3,H+1.5,'#cebba0','#aa8065','#8d6d5a');
      }else{
        box(a-.007,b-.007,s+.014,t+.014,ht,ht+1.8,roof,front,side);
        quad(a+.025,b+.025,A-.025,B-.025,ht+1.9,roofLight);
        box(a+.04,b+.04,s*.24,t*.20,ht+2,ht+4.6,'#c1c8ad','#a0a896','#878e81');
      }
    }
    const cells=[];
    for(let i=-18;i<=18;i++)for(let j=-18;j<=18;j++){
      const [x,y]=P(i+.5,j+.5);if(x < -dx*2 || x>w+dx*2 || y< -dy*3 || y>h+130*zoom)continue;
      cells.push({i,j,r:rand(i,j),water:j>=banks(i)});
    }
    cells.sort((a,b)=>a.i+a.j-b.i-b.j||a.i-b.i);
    c.fillStyle='#8ec7c1';c.fillRect(0,0,w,h);
    cells.forEach(({i,j,water,r})=>{
      if(water){
        quad(i,j,i+1,j+1,-3,['#8bc6c1','#8bc5bf','#8fc9c2'][Math.floor(3*r)]);
        for(let k=0;k<7;k++){
          const p=P(i+rand(i,j,k+1),j+rand(i,j,k+31),-3);
          line(p,[p[0]+(3+rand(i,j,k+72)*9)*zoom,p[1]],k%3?'#b2dbcf':'#77b8b1',.85);
        }
        return;
      }
      quad(i,j,i+1.002,j+1.002,0,'#98a29b');
      for(const [a,b] of [[i+.38,j],[i,j+.44]])line(P(a,b),P(a+(a!==i?.17:0),b+(a===i?.17:0)),'#e6dfbc',1);
      quad(i+.068,j+.068,i+.932,j+.932,0,'#e1d8b9','#b4b7a0');
      quad(i+.105,j+.105,i+.895,j+.895,0,r<.19?'#aac58b':'#bfd09d');
      if(j===banks(i)-1){
        poly([P(i,j+1),P(i+1,j+1),P(i+1,j+1,-5),P(i,j+1,-5)],'#8b9884');
        line(P(i,j+.955),P(i+1,j+.955),'#d6d1b2',2.3);
      }
      if(r>.6){
        const a=i+.23+r*.39,b=j+.015;
        box(a,b,.065,.032,.1,2,['#d97e51','#5e7a82','#eed88b'][Math.floor(rand(i,j,8)*3)],'#738b88','#6d8680');
      }
    });
    // Put a recognizable civic landmark on a visible land parcel in each ward.
    const landmarkSites=new Map(), cranes=[];
    points.forEach(([u,v],d)=>{
      const candidates=cells.filter(({i,j,water})=>{
        const [x,y]=P(i+.5,j+.5);return !water && x>20 && x<w-20 && y>42 && y<h-15 && districtOf(x/w,y/h)===d;
      }).sort((a,b)=>distance(a)-distance(b));
      function distance({i,j}){const [x,y]=P(i+.5,j+.5);return Math.hypot(x-u*w,y-(v*h-14))}
      if(candidates[0])landmarkSites.set(candidates[0],d);
      if((options.queue||[]).some(item=>Number(item.d)===d)&&candidates[2]){
        const {i,j}=candidates[2];cranes.push(P(i+.58,j+.32));
      }
    });
    function landmark(i,j,d){
      if(d===0){ // Harbor beacon
        box(i+.21,j+.22,.45,.43,0,6,'#ebe1bd','#caa47e','#aa8b69');
        for(let k=0;k<4;k++)box(i+.34+k*.012,j+.34+k*.012,.18-k*.018,.18-k*.018,6+k*7,13+k*7,k%2?'#dc8b69':'#f9e9c2',k%2?'#bc6653':'#f0dbaf',k%2?'#984c49':'#ccb990');
        box(i+.335,j+.335,.21,.21,34,40,'#ffe1a4','#64898b','#4f727a');
        box(i+.307,j+.307,.27,.27,40,42,'#e67a55','#bc6148','#995044');
      }else if(d===1){ // Conservatory
        building(i+.16,j+.17,.58,.55,1,palettes[5],false);
        for(let x=0;x<5;x++)box(i+.18+x*.1,j+.2,.09,.47,11,15+Math.sin((x+1)*Math.PI/6)*6,'#a4d4c1','#83b7a9','#6f9f96');
        tree(i+.77,j+.7,14,.32);
      }else if(d===2){ // Clock tower
        building(i+.22,j+.14,.43,.54,2,palettes[0],false);
        building(i+.41,j+.48,.21,.22,5,palettes[0],true);
        dot(P(i+.52,j+.70,32),3,3.4,'#fff0c0');line(P(i+.52,j+.70,32),P(i+.52,j+.70,34),'#575c53',.8);
      }else if(d===3){ // Water tank and ironwork
        for(let a of [.28,.63])for(let b of [.28,.6])line(P(i+a,j+b),P(i+a,j+b,23),'#6a7366',2.5);
        line(P(i+.28,j+.60),P(i+.63,j+.60,22),'#6a7366',1.7);
        const [x,y]=P(i+.455,j+.44,22);
        c.fillStyle='#a77959';c.fillRect(x-14*zoom,y-15*zoom,28*zoom,15*zoom);
        dot([x,y],14,5,'#a77959');dot([x,y-15*zoom],14,5,'#d6ad7e');
        poly([[x-15*zoom,y-15*zoom],[x,y-26*zoom],[x+15*zoom,y-15*zoom],[x,y-11*zoom]],'#71938b');
      }else{ // Library portico
        building(i+.18,j+.19,.60,.42,3,palettes[2],true);
        box(i+.23,j+.63,.50,.15,0,2,'#ecdfb8','#c3ac88','#ae9a7d');
        for(let k=0;k<4;k++)box(i+.26+k*.13,j+.71,.027,.03,2,10,'#eddeb7','#ede0b9','#beae8f');
        box(i+.22,j+.61,.53,.18,10,12,'#9ea995','#bdba9b','#8f9888');
      }
    }
    cells.forEach(cell=>{
      const {i,j,r,water}=cell;
      if(water){
        if(j===banks(i)&&i%4===0){
          box(i+.33,j+.01,.155,.38,-3,1.5,'#c99d70','#a37c59','#907858');
          for(let k=0;k<6;k++)line(P(i+.33,j+.04+k*.056,2),P(i+.485,j+.04+k*.056,2),'#b28962',.8);
          const a=i+.52,b=j+.24;
          poly([P(a,b),P(a+.046,b-.045),P(a+.098,b+.14),P(a+.054,b+.20),P(a+.018,b+.14)],'#f5e9cb','#799e98');
          line(P(a+.05,b+.07),P(a+.05,b+.07,12),'#776e59',1);
          poly([P(a+.05,b+.07,12),P(a+.05,b+.07,2),P(a+.05,b+.17,3)],'#ed9d71');
        }
        return;
      }
      if(landmarkSites.has(cell)){landmark(i,j,landmarkSites.get(cell));return}
      const [cx,cy]=P(i+.5,j+.5);
      const ward=districtOf(cx/w,cy/h);
      const infill=Number(additions[ward])>0 && rand(i,j,84)<Math.min(.95,Number(additions[ward])*.02);
      const p=palettes[Math.floor(rand(i,j,9)*palettes.length)];
      if(r<.21 && !infill){
        quad(i+.43,j+.11,i+.51,j+.89,0,'#e4d4a9');
        quad(i+.11,j+.44,i+.89,j+.50,0,'#e4d4a9');
        if(r<.07){
          quad(i+.14,j+.16,i+.41,j+.43,.2,'#78a899','#e2dabb');
          line(P(i+.275,j+.16),P(i+.275,j+.43),'#e0e7c9',.9);
        }else tree(i+.26,j+.27,13,r*4);
        tree(i+.69,j+.22,14,rand(i,j,11));tree(i+.24,j+.64,12,rand(i,j,15));tree(i+.7,j+.69,15,rand(i,j,18));
      }else if((r>.70 && ward===1) || infill || r>.92){
        const stories=3+(metro && (ward===2||ward===3)?Math.floor(r*12):ward===1?Math.floor(r*4):1);
        building(i+.16,j+.18,.56,.49,stories,p,false);
        tree(i+.82,j+.56,10,r);
        tree(i+.38,j+.80,10,1-r);
      }else if(r<.49){
        building(i+.15,j+.15,.46,.59,2+Math.floor(rand(i,j,12)*2),p,false);
        tree(i+.77,j+.35,13,r);tree(i+.72,j+.76,10,1-r);
      }else{
        building(i+.15,j+.15,.29,.42,2,p,true);
        building(i+.53,j+.20,.28,.43,2,palettes[(1+Math.floor(r*6))%6],true);
        tree(i+.25,j+.75,9,r);tree(i+.68,j+.79,11,1-r);
      }
    });
    if(metro){
      const horizon=h*.145;
      const sky=c.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#93c7cb');sky.addColorStop(1,'#d8e3cf');
      c.fillStyle=sky;c.fillRect(0,0,w,horizon);
      for(let row=0;row<2;row++){
        const base=horizon-row*2;let x=-20;
        while(x<w){const r=rand(x,6,row),sw=(8+r*15)*zoom,ht=(4+rand(x,9,row)*27)*zoom;
          c.fillStyle=row?'#95b7ac':'#bad0c2';c.fillRect(x,base-ht,sw,ht);
          if(r>.62){c.fillRect(x+sw*.27,base-ht-4*zoom,sw*.45,5*zoom);line([x+sw*.5,base-ht-3*zoom],[x+sw*.5,base-ht-11*zoom],c.fillStyle,.85)}
          x+=sw+(2+r*4)*zoom;
        }
      }
      c.fillStyle='#a1baaa';c.fillRect(0,horizon-1,w,3);
    }
    // A foreground transit line stays legible as vehicles travel across the district.
    const railY=x=>h*.87+Math.sin(x/w*Math.PI)*h*.052-x/w*h*.052;
    const track=(offset,color,size)=>{
      c.beginPath();for(let k=0;k<=40;k++){const x=w*k/40;c[k?'lineTo':'moveTo'](x,railY(x)+offset*zoom)}
      c.strokeStyle=color;c.lineWidth=size*zoom;c.stroke();
    };
    track(17,'#c8ccaf',12);track(17,'#91a39a',9);
    c.setLineDash([5*zoom,8*zoom]);track(17,'#e7e0bd',.8);c.setLineDash([]);
    for(let x=14*zoom;x<w;x+=63*zoom){
      const y=railY(x);poly([[x-2*zoom,y],[x+3*zoom,y],[x+6*zoom,y+15*zoom],[x+1*zoom,y+15*zoom]],'#7a8979');
    }
    track(2,'#687d72',4);track(-1,'#e1d5af',5);track(-2,'#82928a',.9);
    const animate=(timestamp)=>{
      cancelAnimationFrame(animation);
      c=el.getContext('2d');c.setTransform(1,0,0,1,0,0);c.drawImage(staticCity,0,0);c.setTransform(dpr,0,0,dpr,0,0);
      const t=motion.matches?12:timestamp/1000;
      for(let k=0;k<(metro?9:5);k++){
        const direction=k%2?1:-1, u=(t*(.027+.005*(k%3))+rand(k,7))%1;
        const x=(direction===1?u:1-u)*(w+20)-10, y=railY(x)+(direction===1?19:15)*zoom;
        c.save();c.translate(x,y);c.rotate(Math.atan((railY(x+4)-railY(x))/4));c.scale(zoom*direction,zoom);
        c.fillStyle=['#bd6e52','#dcb75f','#587c86','#e6d4a8'][k%4];c.fillRect(-3.7,-2,7.4,3);
        c.fillStyle='#e0e5d8';c.fillRect(-1.7,-3,3.2,1.8);
        c.fillStyle='#60736f';c.fillRect(-2.6,.1,1.1,1.3);c.fillRect(1.6,.1,1.1,1.3);c.restore();
      }
      const shuttle=((t*(metro?17:13)+w*.36)%(w+95*zoom))-55*zoom;
      for(let car=0;car<(metro?3:2);car++){
        const x=shuttle-car*18*zoom,y=railY(x);
        c.save();c.translate(x,y);c.rotate(Math.atan((railY(x+5)-y)/5));c.scale(zoom,zoom);
        c.fillStyle='#466c6c';c.fillRect(-8,-8,17,7);
        c.fillStyle=metro?'#df9368':'#eaca87';c.fillRect(-8,-4,17,3);
        c.fillStyle='#e8ead5';for(let z=0;z<4;z++)c.fillRect(-6+z*3.7,-7,2.5,2.7);
        c.restore();
      }
      const fa=-4+((t*.13+3)%6),fb=4.75+(fa+3)*.17;
      const [fx,fy]=P(fa,fb,-3);
      c.save();c.translate(fx,fy);c.rotate(.46);c.scale(zoom,zoom);
      for(let q=0;q<3;q++)line([-16-q*4,-2-q],[-9-q*4,-1-q],'#ddf0d7',1);
      poly([[-10,-3],[7,-3],[13,0],[8,4],[-9,4]],'#496d72');poly([[-9,-4],[6,-4],[11,-1],[7,1],[-9,1]],'#f5e6be');
      c.fillStyle='#c67153';c.fillRect(-6,-8,11,4);c.fillStyle='#ffefc7';c.fillRect(-5,-7,2,2);c.fillRect(-1,-7,2,2);
      c.restore();
      cranes.forEach(([x,y],index)=>{
        c.save();c.translate(x,y);c.scale(zoom,zoom);
        line([0,0],[0,-47],'#745d43',3.8);line([1,0],[1,-47],'#edbb50',2.2);
        line([-10,-45],[24,-45],'#ab783a',3.7);line([-10,-47],[24,-47],'#f1c96c',2);
        line([0,-54],[24,-47],'#bd914b',1.3);line([0,-54],[-10,-47],'#bd914b',1.3);
        const hook=-29+Math.sin(t*.7+index)*5;line([17,-45],[17,hook],'#5c6659',.9);
        c.fillStyle='#dba454';c.fillRect(14,hook,6,2.5);c.restore();
      });
    hitLabels=[];
    labels.forEach((title,k)=>{
      const size=w<500?10:12;
      c.font='bold '+size+'px system-ui, sans-serif';
      const width=c.measureText(title).width+24,height=size+14;
      const x=Math.min(w-width/2-4,Math.max(width/2+4,points[k][0]*w)),y=points[k][1]*h;
      const active=k===selected;
      const fill=active?'#254e40':'#fff9e7';
      c.save();c.shadowColor='#294b4138';c.shadowBlur=4;c.shadowOffsetY=2;
      c.beginPath();c.roundRect(x-width/2,y-height/2,width,height,6);c.fillStyle=fill;c.fill();c.restore();
      poly([[x-4,y+height/2-.2],[x+4,y+height/2-.2],[x,y+height/2+5]],fill);
      c.fillStyle=active?'#fffcde':'#344d42';c.textAlign='center';c.textBaseline='middle';c.fillText(title,x,y+.4);
      hitLabels.push({x,y,k,width,height});
    });
      if(!motion.matches && visible && !document.hidden){
        const next=now=>{if(now-timestamp>=1000/16)animate(now);else animation=requestAnimationFrame(next)};
        animation=requestAnimationFrame(next);
      }
    };
    animate(performance.now());
    el.setAttribute('aria-label','City map. '+labels[selected]+' selected. Use arrow keys to select a neighborhood.');
    if(bound!==el){
      bound=el;el.style.cursor='pointer';
      el.addEventListener('click',evt=>{
        const b=el.getBoundingClientRect(),x=evt.clientX-b.left,y=evt.clientY-b.top;
        const hit=hitLabels.find(o=>Math.abs(o.x-x)<o.width/2+4&&Math.abs(o.y-y)<o.height/2+5);
        const k=hit?hit.k:currentAnchors.reduce((a,p,i)=>Math.hypot((x/b.width-p[0])*1.5,(y/b.height-p[1])*.53)<Math.hypot((x/b.width-currentAnchors[a][0])*1.5,(y/b.height-currentAnchors[a][1])*.53)?i:a,0);
        window.selectDistrict?.(k);
      });
      el.tabIndex=0;
      el.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
        event.preventDefault();const step=['ArrowRight','ArrowDown'].includes(event.key)?1:-1;
        window.selectDistrict?.((selected+step+currentNames.length)%currentNames.length);
      });
      if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;if(visible)render();else cancelAnimationFrame(animation);
      }).observe(el);
      motion.addEventListener('change',render);document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();else cancelAnimationFrame(animation)});
      new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}).observe(el);
    }
  }
  window.drawCity=(district=0,homes=[0,0,0],config={})=>{selected=district;additions=homes||[];options=config||{};const key=JSON.stringify([district,homes,options]);if(key!==lastKey){lastKey=key;render()}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
