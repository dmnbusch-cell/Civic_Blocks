(() => {
  'use strict';
  const policies = [
    ['Rental search desk', 'RENTAL SEARCH', '#659e98'], ['Apartment construction', 'BUILDING SITE', '#dd955e'],
    ['Mixed-income zoning', 'PLANNING OFFICE', '#9a92bb'], ['Building repairs', 'REPAIR CREW', '#ce865c'],
    ['Housing levy', 'POLLING PLACE', '#6c9cac'], ['Capital borrowing', 'CAPITAL WORKS', '#89a69e'],
    ['Operating support', 'BUILDING OFFICE', '#89a6b0'], ['Land banking', 'LAND BANK', '#91a572'],
    ['Homes and services', 'SUPPORT SERVICES', '#b58eac'], ['Preservation purchase', 'HOUSING CO-OP', '#c98b78'],
    ['Frequent peak bus pilot','PEAK BUS STOP','#d9ab65'], ['Bus priority lane','BUS LANE','#77a69b'],
    ['Landlord outreach','OWNER OUTREACH','#88a791'], ['Deposit help','DEPOSIT HELP','#d9a479'],
    ['School and work search navigator','SEARCH NAVIGATOR','#89b1b1'],
    ['End the housing levy','LEVY REFERENDUM','#c49b84'],
    ['One-year renter credit','RENEWAL DESK','#9cb5a3'],
    ['Timed loading bay','LOADING BAY','#c4ad77'], ['Off-peak deliveries','DELIVERY HOURS','#a5adc4'],
    ['Keep current curb','CURB PARKING','#a5b9a7'],
    ['Carry funds forward', 'CITY TREASURY', '#c7ad74']
  ];
  const ink='#303555',paper='#f6e6bf',teal='#537f78',brick='#c96951',night='#45446a',gold='#eac170';
  const escapeText=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  window.streetScene=(record={},phase=0)=>{
    const i=Number.isInteger(record?.i)&&policies[record.i]?record.i:20;
    const s=Math.sign(Number(record?.stockChange)||0), n=Math.sign(Number(record?.needChange)||0);
    const moment=Math.max(0,Math.min(2,Math.floor(Number(phase)||0)));
    const setting=['Residents and council members at a public vote','Neighbors on the street after the council decision','Residents return to city hall for the next budget year'][moment];
    const markers=moment===1?'. '+(s>0?'A lit apartment window marks the net gain in affordable homes. ':s<0?'A boarded window marks the net loss of affordable homes. ':'')+(n>0?'More households need help.':n<0?'Fewer households need help.':'The number needing help held steady.'):'';
    return '<street-newsreel role="img" aria-label="'+escapeText(setting+'. '+(record.title||policies[i][0])+markers)+'" data-policy="'+i+'" data-phase="'+moment+'" data-stock="'+s+'" data-need="'+n+'" data-year="'+(Math.max(0,Math.min(98,Math.trunc(Number(record.y)||0)))+1)+'"><canvas aria-hidden="true"></canvas></street-newsreel>';
  };
  function paint(c,p,phase,stock,need,year,t){
    const W=660,H=228, accent=policies[p][2];
    function shape(points,color,stroke,width=1.6){
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
      if(color){c.fillStyle=color;c.fill()} if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    }
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const line=(pts,color,width=1.4)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()};
    const circle=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()};
    const oval=(x,y,rx,ry,color)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()};
    const text=(v,x,y,size,color,align='center')=>{c.fillStyle=color;c.font='bold '+size+'px system-ui, sans-serif';c.textAlign=align;c.fillText(v,x,y)};
    const wash=(a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);box(0,0,W,H,g)};
    const pane=(x,y,w,h,lamp=false)=>{
      box(x-2,y-2,w+4,h+4,'#e4cba6');box(x,y,w,h,lamp?'#f5ce75':'#64898a');
      shape([[x+1,y+1],[x+w*.70,y+1],[x+1,y+h*.78]],lamp?'#f8e0a2':'#91aeaa');
      box(x+w*.48,y,1.4,h,'#526b66');box(x,y+h*.48,w,1.3,'#526b66');box(x-3,y+h,w+6,2,'#ba9e80');
    };
    function person(x,y,scale,kind,pose=0){
      const skin=['#935f49','#ca8d69','#815742','#d7a07a'][kind%4], shirt=['#bf735f','#477c77','#c5a35c','#7688a0','#a37182'][kind%5],hair=['#3f4740','#594c43','#403f38','#624f44'][kind%4];
      c.save();c.translate(x,y);c.scale(scale,scale);oval(1,1,10.5,2,'#526c593b');
      line([[-3,-14],[-4,-7],[-5,0]],night,3.9);line([[3,-15],[4,-8],[6,-1]],night,3.9);
      box(-8,-1.5,5,2.4,ink);box(4,-1.6,5.2,2.4,ink);
      shape([[-4,-25],[3,-26],[6,-21],[5,-13],[-5,-13],[-6,-20]],shirt);
      box(-1.5,-27,3,4,skin);oval(0,-29,4.6,5.6,skin);oval(-.4,-32.2,4.6,2.9,hair);
      shape([[-4,-32],[3,-34],[4,-31],[2,-32],[1,-30.5],[0,-32],[-2,-30]],hair);
      line([[.8,-29.6],[2.8,-29.9]],ink,.8);circle(2,-29.1,.55,ink);
      if(kind%3===0){circle(-3.3,-33,2.3,hair);circle(-1,-35,2.2,hair);circle(1.6,-34.5,2,hair)}
      if(kind%3===1)box(-4,-32,2.3,5,hair);
      line([[-4,-23],[-7,-19],[-5,-15]],shirt,3.2);circle(-5,-15,1.5,skin);
      const elbow=pose===1?[9,-27]:[8,-18], hand=pose===1?[12,-33+Math.sin(t)*.7]:pose===2?[11,-20]:[8,-14];
      line([[4,-24],elbow,hand],shirt,3);circle(...hand,1.6,skin);
      if(pose===2){shape([[7,-22],[15,-22],[14,-17],[6,-17]],paper,ink,.6);line([[8,-20],[13,-20]],teal,.6)}
      c.restore();
    }
    const cloud=(x,y,z)=>{oval(x,y,16*z,3*z,'#f5ebcf');oval(x-3*z,y-3*z,7*z,5*z,'#f5ebcf');oval(x+5*z,y-1.4*z,8*z,4*z,'#f5ebcf')};
    function trees(x,y,z){
      box(x-z,y-22*z,2*z,23*z,'#8b7355');oval(x-4*z,y-20*z,8*z,8*z,'#70917a');oval(x+2*z,y-25*z,9*z,10*z,'#89a77e');oval(x+5*z,y-19*z,6*z,8*z,'#7e9e78');
    }
    function skyline(y,base){
      for(let k=0;k<28;k++){const x=k*27-8,ht=7+((17*k+11)%37);
        box(x,y-ht,20+k%7,ht+3,base);if(k%4===0){box(x+4,y-ht-5,10,5,base);line([[x+8,y-ht-4],[x+8,y-ht-10]],base,1.3)}
      }
    }
    function drawing(x,y,size){ // An illustrated proposal card, recognizable by its action.
      c.save();c.translate(x,y);c.scale(size,size);
      box(0,0,80,53,'#e7d8b2');box(2,2,76,49,'#f6e8c9');
      const home=(x,y,w,h,roof=accent)=>{box(x,y,w,h,roof);shape([[x-3,y],[x+w/2,y-10],[x+w+3,y]],teal);for(let u=4;u<w-2;u+=8)box(x+u,y+4,4,6,paper)};
      if(p===0){circle(29,20,8,teal);circle(29,20,4,paper);line([[35,25],[46,36],[50,32],[53,35]],teal,4);home(50,24,18,14)}
      else if(p===1||p===5){home(10,28,24,15);home(41,17,27,26);if(p===1){line([[40,43],[40,8],[70,8],[58,3],[40,8]],brick,2);line([[64,8],[64,18]],ink,1)}else{box(7,8,22,11,'#87a797');text('BOND',18,16,5,ink)}}
      else if(p===2||p===7){shape([[6,33],[43,11],[73,25],[39,44]],'#a6b88a',teal,1);line([[22,24],[54,38]],paper,2);line([[25,40],[59,17]],paper,2);if(p===2){home(43,18,14,10);home(19,29,12,8)}else{line([[50,29],[50,9]],ink,1.5);shape([[50,9],[64,12],[50,16]],brick)}}
      else if(p===3){home(8,24,30,19);line([[37,40],[59,14]],night,5);shape([[55,8],[64,5],[61,13],[67,16],[72,10],[71,21],[59,23]],teal)}
      else if(p===4){box(22,27,36,14,teal);box(29,29,22,2,ink);c.save();c.translate(43,18);c.rotate(-.22);box(-12,-9,20,18,paper);line([[-7,0],[-3,4],[3,-4]],teal,2.4);c.restore()}
      else if(p===6){home(11,21,28,22);circle(54,28,12,gold);text('$',54,34,17,ink)}
      else if(p===8){home(11,23,25,18);circle(51,20,6,brick);circle(60,22,5,teal);oval(51,34,10,6,brick);oval(62,35,9,5,teal)}
      else if(p===9){home(23,20,30,21);line([[8,30],[17,41],[33,44]],brick,5);line([[71,30],[60,41],[48,43]],teal,5)}
      else if(p===10||p===11){box(14,24,46,14,accent);box(17,26,30,6,night);for(let k=0;k<4;k++)box(18+k*7,26,5,5,'#c0d9cb');box(50,26,6,6,night);circle(23,38,3.5,ink);circle(51,38,3.5,ink);
        if(p===10){circle(59,15,9,teal);circle(59,15,7,paper);line([[59,10],[59,15],[63,17]],ink,1.5)}
        else{line([[13,43],[65,43]],brick,2.5);shape([[60,39],[68,43],[60,47]],brick)}
      }
      else if(p===12){home(13,20,22,20);home(44,16,22,24);circle(38,32,6,teal);circle(48,32,6,brick);line([[33,40],[38,36],[45,40],[51,36],[56,39]],ink,2)}
      else if(p===13){box(10,20,34,20,'#97ad89');box(13,23,28,14,'#c1cfaa');text('$',27,35,12,ink);circle(51,22,7,gold);circle(51,22,3,paper);line([[55,27],[65,36],[67,34],[70,36]],brick,3)}
      else if(p===14){shape([[9,16],[30,9],[50,16],[72,9],[72,38],[51,44],[31,37],[9,44]],'#b4c8a4',teal,1);line([[15,31],[29,20],[47,29],[62,20]],brick,2.5);circle(16,31,3.2,ink);circle(62,20,3.2,ink)}
      else if(p===15){line([[39,39],[39,15]],ink,2);line([[18,20],[62,13]],teal,2.4);line([[20,20],[13,33],[27,33],[20,20]],teal,1.4);line([[59,14],[52,27],[66,27],[59,14]],teal,1.4);box(14,27,12,5,paper);text('RENT',20,31,4,ink);home(53,21,12,6);box(30,40,18,3,brick);circle(39,15,2.5,gold)}
      else if(p===16){box(12,11,32,33,paper);box(12,10,32,8,teal);for(let k=0;k<3;k++)for(let j=0;j<2;j++)box(17+k*8,23+j*7,5,4,'#b6c6ad');circle(28,32,4,brick);box(40,21,29,15,'#98b296');circle(54,28,5,paper);text('$',54,31,8,ink)}
      else if(p>=17&&p<=19){
        box(12,24,29,13,accent);shape([[41,25],[49,25],[56,31],[56,37],[41,37]],teal);[18,49].forEach(k=>circle(k,38,3,ink));
        if(p===17){circle(58,15,9,paper);circle(58,15,7,teal);line([[58,10],[58,15],[63,17]],paper,1.7);line([[11,41],[66,41]],gold,2)}
        if(p===18){circle(56,14,8,gold);circle(60,11,7,paper);for(let k=0;k<3;k++)circle(18+k*12,11+k%2*3,1.2,night)}
        if(p===19){box(56,11,12,15,teal);text('P',62,22,10,paper);line([[62,26],[62,40]],ink,1.4);line([[12,41],[67,41]],teal,1)}
      }
      else{for(let k=0;k<3;k++){box(16+8*k,22-4*k,34,17,'#91ac90');line([[17+8*k,22-4*k],[50+8*k,22-4*k]],teal,1.6)}text('$',49,27,12,ink)}
      c.restore();
    }
    c.lineJoin='round';c.lineCap='round';
    if(phase===0){
      wash('#b7c7b5','#e1c7a2');box(0,0,660,10,'#8e9587');
      for(let i=0;i<3;i++){let x=25+83*i;box(x,24,68,103,'#e6d5ac');box(x+4,28,60,96,'#a4c4bd');shape([[x+5,30],[x+50,30],[x+5,88]],'#c0d6c8');box(x+32,28,3,96,'#dfd0ad');box(x+4,72,60,3,'#dfd0ad')}
      skyline(124,'#93a995');box(0,127,660,100,'#b99d78');box(267,10,393,118,'#c4af8d');
      for(let k=0;k<14;k++)box(274+k*31,11,1,115,'#b5a382');
      circle(501,49,25,'#e0cc9a');circle(501,49,20,'#7b9583');shape([[488,51],[502,37],[514,51]],paper);box(492,51,18,10,paper);box(499,55,4,6,teal);
      for(let j=0;j<3;j++){const x=373+j*62;box(x-12,96,24,27,'#847c67');person(x,132,1.38,j+1,j===1?1:2)}
      shape([[286,117],[660,105],[660,157],[286,171]],'#8e765d',ink);shape([[284,115],[660,104],[660,113],[284,127]],'#dec295');
      [385,447,511].forEach(x=>{line([[x,115],[x-1,106],[x+4,101]],ink,1.8);oval(x+5,100,2.7,1.6,ink)});
      shape([[0,169],[660,144],[660,228],[0,228]],'#cfb791');
      line([[207,165],[229,89],[250,161]],'#705f4c',3);drawing(188,75,.94);box(185,125,83,4,'#746b53');
      person(158,169,1.55,0,2);box(265,148,5,19,ink);line([[267,150],[267,131],[260,127]],ink,2);oval(258,126,4,2,ink);
      for(let j=0;j<6;j++){const x=48+j*99;person(x,221+(j%2)*7,1.66,j,j===3?1:0);shape([[x-17,201],[x+17,199],[x+18,229],[x-15,229]],j%2?'#798777':'#7d8f8a')}
    }else if(phase===1){
      const down=need>0||stock<0;
      wash(down?'#abc0bf':'#a3cfca',down?'#eed4ad':'#f1d7a5');
      circle(590,32,17,down?'#e9d6b0':'#f4d88e');cloud(70+Math.sin(t*.2)*9,25,1.2);cloud(450+Math.sin(t*.17)*8,36,.8);
      skyline(97,'#a9b9a5');box(0,111,660,117,'#c9baa0');
      function block(x,y,w,h,color,rows=2){
        box(x,y,w,h,color);shape([[x+w,y],[x+w+12,y-5],[x+w+12,y+h-5],[x+w,y+h]],'#938a72');
        box(x-3,y-4,w+6,5,'#6d776d');
        for(let row=0;row<rows;row++)for(let j=0;j<Math.floor(w/23);j++)pane(x+7+j*23,y+8+row*21,12,13,stock>0&&(j+row)%3===1);
      }
      block(-15,65,110,88,'#cb9474',3);block(99,82,72,70,'#dec19b');block(473,55,113,99,'#bb977c',3);block(590,68,84,86,'#d7bb94',2);
      if([1,2,5,7].includes(p)){
        box(182,135,279,21,'#c3ab7f');for(let i=0;i<12;i++)line([[189+i*23,133],[189+i*23,153]],'#897f65',1.5);
        line([[181,141],[466,141]],'#9b9173',2);line([[181,147],[466,147]],'#9b9173',2);
        if(p!==7){block(264,86,76,60,accent,2);box(348,115,58,33,'#cea474');for(let j=0;j<4;j++)box(349+j*17,93,3,26,brick);box(348,96,55,3,brick);
          if(p===2){block(350,67,66,70,accent,2);trees(420,148,1.05)}
          else{line([[238,147],[238,40],[331,40],[296,29],[238,40]],'#b78943',3);line([[315,41],[315,69+Math.sin(t)*4]],ink,1.1);box(309,69+Math.sin(t)*4,13,4,'#c69353')}
        }else{trees(326,146,1.2);trees(369,143,.7)}
        box(199,110,68,20,paper);text(policies[p][1],233,122,7.2,ink);box(202,130,2,18,teal);
      }else{
        block(184,72,143,80,accent,2);block(332,62,112,90,'#d4af8a',3);
        box(181,114,149,12,'#4d706a');text(policies[p][1],255,123,8.5,paper);
        box(233,128,22,25,teal);box(257,128,56,21,'#b9cec1');box(193,127,35,21,paper);
        if(p===3){for(let j=0;j<3;j++)line([[346+j*23,68],[346+j*23,150]],'#7b7660',2);for(let k=0;k<3;k++){line([[342,81+k*21],[399,81+k*21]],'#c29253',3);line([[346,82+k*21],[368,101+k*21]],'#857a66',1)}}
        if(p===4){box(275,139,15,14,night);box(274,136,18,4,teal);shape([[280,136],[278,128],[287,129],[287,136]],paper)}
        if(p===8){box(211,123,3,9,paper);box(208,126,9,3,paper)}
        if(p===9){for(let k=0;k<6;k++)shape([[349+k*12,111],[359+k*12,112],[354+k*12,119]],k%2?brick:gold)}
      }
      if(p===12){ // Two owners meet the city team outside a walk-up building.
        shape([[275,121],[282,111],[340,111],[349,121]],teal);box(280,121,2,32,ink);box(343,121,2,32,ink);
        box(282,136,59,6,paper);box(285,141,2,15,ink);box(337,141,2,15,ink);
        person(293,154,.78,1,2);person(325,155,.75,3,1);box(305,130,17,7,paper);text('OWNERS',313,135,3.2,ink);
      }else if(p===13){ // Lease signing with a moving cart and taped cartons.
        person(303,155,.86,0,2);person(326,154,.87,1,2);
        line([[352,133],[357,131],[362,154],[386,154]],ink,2.5);[363,383].forEach(x=>circle(x,156,2.6,ink));
        [[362,143,11,10],[374,145,12,8],[365,136,10,7]].forEach(([x,y,w,h])=>{box(x,y,w,h,'#c7996c');box(x+w*.46,y,2,h,'#f4cf8f')});
        keyShapeForStreet(313,138);
        function keyShapeForStreet(x,y){circle(x,y,3,gold);circle(x,y,1,teal);line([[x+2,y+1],[x+6,y+3],[x+7,y+2]],gold,1.6)}
      }else if(p===14){ // A family and navigator trace the school and work routes.
        box(301,113,51,31,ink);box(303,115,47,27,'#c1cfb2');box(304,144,2,12,teal);box(348,144,2,12,teal);
        line([[306,134],[317,125],[333,133],[346,120]],brick,1.9);[ [306,134],[346,120] ].forEach(([x,y])=>circle(x,y,2,teal));
        person(293,156,.88,3,1);person(328,155,.65,2);person(340,155,.90,4,0);
      }
      if(p===15){
        // A public ballot table with the two sides of the housing budget on view.
        box(277,123,30,16,paper);box(280,139,2,15,teal);text('RENT',292,133,6,ink);
        box(345,122,39,17,paper);box(347,139,2,14,teal);text('PROJECTS',365,133,5.7,ink);
        box(310,139,29,12,teal);box(308,136,33,4,night);box(319,137,10,1,paper);
        const offset=Math.sin(t*.7)*1.6;
        shape([[318,129+offset],[325,125+offset],[331,134+offset],[324,137+offset]],paper,ink,.75);
        person(301,157,.83,1,2);person(348,156,.82,2,1);
      }
      if(p===16){
        box(279,118,36,26,paper);box(279,118,36,6,teal);text('RENEWAL',297,130,5.5,ink);for(let k=0;k<5;k++)box(284+k*5,134,3,3,'#b6c5a6');
        box(318,139,40,4,'#92775d');box(320,143,2,12,ink);box(354,143,2,12,ink);
        person(312,155,.86,0,2);person(354,155,.84,1,2);
        const offset=Math.sin(t*.9)*1.3;box(328+offset,135,12,5,'#9bb899');circle(334+offset,137.5,1.8,paper);
      }
      if(p>=17&&p<=19){
        const shift=p===18?Math.sin(t*.32)*7:0;
        const x=p===17?340:p===18?382+shift:410,y=p===19?164:151;
        if(p===18){box(0,0,660,156,'rgba(76,83,124,.19)');circle(78,39,12,paper);circle(83,35,11,'#b2bec1');}
        if(p===17){line([[306,155],[420,153],[429,160],[312,163],[306,155]],gold,2);box(311,123,2,30,ink);box(301,117,21,11,paper);text('TIMED',311,125,4.6,ink);}
        if(p===19){box(321,122,2,31,ink);box(314,112,16,15,teal);text('P',322,123,11,paper);
          for(let k=0;k<2;k++){let q=339+k*41;shape([[q,146],[q+6,141],[q+15,141],[q+21,146],[q+27,147],[q+27,152],[q,152]],k?brick:teal);circle(q+5,153,2.5,ink);circle(q+22,153,2.5,ink)}
        }
        box(x,y-19,34,17,accent);shape([[x+34,y-16],[x+44,y-16],[x+50,y-9],[x+50,y-2],[x+34,y-2]],paper,ink,.85);box(x+37,y-14,6,5,teal);
        [7,41].forEach(dx=>{circle(x+dx,y-1,3.6,ink);circle(x+dx,y-1,1.3,paper)});
        if(p!==19){box(x-18,y-8,10,8,'#bb9068');box(x-14,y-14,8,6,'#d3af7e');person(x-28,y+2,.68,3,2)}
      }
      if(stock<0){pane(48,98,14,15);line([[45,100],[65,110]],'#ad805b',4);line([[45,107],[64,116]],'#ad805b',4)}
      shape([[0,159],[660,149],[660,163],[0,177]],'#e1d1af');shape([[0,177],[660,163],[660,228],[0,228]],'#90a09a');line([[0,177],[660,163]],'#89917e',2);
      line([[0,215],[660,199]],'#e5d4aa',2);
      trees(85,163,1.33);trees(539,151,1.15);
      for(let k=0;k<(need>0?6:need<0?2:3);k++){const x=297+k*22;person(x,164+(k%2)*3,.89,k+1,k===0?2:0)}
      if(p===10||p===11){
        const lane=p===11;
        if(lane){
          shape([[0,189],[660,170],[660,191],[0,211]],'#bb8170');line([[0,190],[660,171]],paper,1.5);line([[0,211],[660,191]],paper,1.5);
          for(let k=0;k<5;k++){const x=k*148+26,y=200-x*.029;shape([[x-10,y],[x+4,y-1],[x+3,y-4],[x+12,y],[x+3,y+4],[x+4,y+1],[x-10,y+2]],paper)}
        }else{
          box(322,129,54,26,'#a6c9be');box(318,127,62,4,teal);box(326,131,2,24,teal);box(372,131,2,24,teal);circle(376,119,8,ink);circle(376,119,6,paper);line([[376,115],[376,119],[379,120]],teal,1.3);
        }
        const buses=lane?1:2;
        for(let k=0;k<buses;k++){
          const x=((t*(lane?19:12)+150+k*313)%760)-48, y=(lane?197:185)-x*.029;
          shape([[x,y-16],[x+4,y-20],[x+45,y-20],[x+52,y-14],[x+52,y-2],[x,y-2]],lane?teal:gold,ink,1);
          box(x+3,y-16,34,8,night);for(let j=0;j<4;j++)box(x+4+j*8,y-15,6,6,'#c4d9c6');
          shape([[x+40,y-16],[x+45,y-16],[x+49,y-12],[x+49,y-8],[x+40,y-8]],'#c4d9c6');
          box(x+2,y-6,47,2,lane?paper:brick);[9,42].forEach(pos=>{circle(x+pos,y-2,3.7,ink);circle(x+pos,y-2,1.7,paper)});
        }
      }
      const dx=Math.sin(t*.42)*4;person(145+dx,183,1.28,4,2);person(174+dx,183,.72,2);
      person(498,175,1.05,0,stock>0?1:0);
      // A cyclist passing the foreground, with a slow repeating traverse.
      const bx=((t*12+32)%750)-37,by=200-bx*.021;
      [bx-8,bx+8].forEach(x=>{circle(x,by,5.5,ink);circle(x,by,4.1,'#b9c2a9')});line([[bx-8,by],[bx-2,by-8],[bx+3,by],[bx-8,by],[bx+5,by-8],[bx+8,by]],brick,1.8);
      line([[bx,by-13],[bx-4,by-8],[bx+1,by-4]],night,2.4);line([[bx,by-13],[bx+3,by-20]],gold,4.4);circle(bx+4,by-23,3,'#976d50');
    }else{
      wash('#e8b998','#f2deae');circle(99,58,29,'#f9d78e');cloud(195+Math.sin(t*.25)*7,35,1);cloud(486+Math.sin(t*.18)*7,22,.85);
      skyline(105,'#a8aea0');box(0,104,660,124,'#adc1ac');
      for(let k=0;k<11;k++)line([[k*66+6,114],[k*66+24,114]],'#d6ddbd',1);
      shape([[0,146],[660,128],[660,228],[0,228]],'#c3b69b');shape([[0,159],[660,140],[660,155],[0,177]],'#79928c');
      // Street kiosk posting next year's budget notice.
      box(372,77,103,58,'#c29e7a');shape([[363,79],[420,55],[485,78]],teal);
      for(let j=0;j<3;j++)pane(382+j*29,90,16,21,j===1);
      trees(348,140,1.12);trees(506,138,1.28);
      const x=186,y=52;box(x+6,y+45,7,77,teal);box(x+97,y+45,7,77,teal);
      box(x,y,111,73,night);box(x+4,y+4,103,65,paper);box(x+8,y+8,95,13,accent);
      text('BUDGET CALENDAR',x+56,y+18,8.2,ink);text('YEAR '+year,x+55,y+44,19,ink);
      for(let k=0;k<6;k++){box(x+13+k*14,y+53,10,7,k%3===0?accent:'#d2c5a6')}
      person(162,176,1.58,2,2);person(314,172,1.42,0,1);person(335,169,.85,1);
      shape([[0,193],[660,173],[660,229],[0,229]],'#d7c6a1');line([[0,193],[660,173]],'#a99676',1.8);
      // The prior proposal appears on a new agenda at the corner newsstand.
      box(486,154,68,42,'#997f61');drawing(491,152,.72);person(587,194,1.36,3,2);
    }
    // Inked frame edges and tiled paper texture keep all three scenes in one edition.
    c.fillStyle='rgba(81,76,52,.045)';
    for(let i=0;i<620;i++){const x=(i*491)%W,y=(i*127+Math.floor(i/6)*7)%H;c.fillRect(x,y,.7,1.2)}
  }
  class StreetNewsreel extends HTMLElement {
    connectedCallback(){
      if(this._connected)return;this._connected=true;
      const init=()=>{
        if(!this.isConnected)return;
        const canvas=this.querySelector('canvas')||this.appendChild(document.createElement('canvas'));
        canvas.setAttribute('aria-hidden','true');
        const media=window.matchMedia('(prefers-reduced-motion: reduce)');
        let timer=0,visible=true,start=performance.now(),width=0,height=0;
        const refresh=()=>{
          clearTimeout(timer);
          if(!visible||document.hidden||!this.isConnected)return;
          const bounds=this.getBoundingClientRect();
          if(!bounds.width||!bounds.height)return;
          const dpi=Math.min(2,window.devicePixelRatio||1);
          const w=Math.max(1,Math.round(bounds.width*dpi)),h=Math.max(1,Math.round(bounds.height*dpi));
          if(w!==width||h!==height){canvas.width=width=w;canvas.height=height=h}
          const ctx=canvas.getContext('2d');
          ctx.setTransform(w/660,0,0,h/228,0,0);
          paint(ctx,Number(this.dataset.policy),Number(this.dataset.phase),Number(this.dataset.stock),Number(this.dataset.need),Number(this.dataset.year),media.matches?0:(performance.now()-start)/1000);
          if(!media.matches)timer=setTimeout(refresh,100);
        };
        const resize=new ResizeObserver(refresh);resize.observe(this);
        const observer='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}):null;
        observer?.observe(this);media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
        this._dispose=()=>{clearTimeout(timer);resize.disconnect();observer?.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh)};
        refresh();
      };
      queueMicrotask(init);
    }
    disconnectedCallback(){this._connected=false;this._dispose?.();this._dispose=null}
  }
  if(!customElements.get('street-newsreel'))customElements.define('street-newsreel',StreetNewsreel);
})();
