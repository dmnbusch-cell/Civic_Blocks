(() => {
  'use strict';
  const ink='#30385a', cream='#fff0c9', gold='#efb752', brick='#d86650', teal='#54918a', blue='#536fa3';
  const skies=['#f7d9a2','#a4cdd0','#bed4c2','#f0c3ab','#b9d8cb','#d0d5e8','#decfae','#bbd8b6','#e9cad4','#c2d7e6','#f3d2a6','#b9d9da','#c7dac9','#f1ceb0','#c9dce0','#e6c9af','#c1d4c3','#ddd8b1','#b5bdcc','#c4d7ce','#f4d9a7'];
  function draw(ctx, index) {
    function path(points, fill, stroke=ink, width=1.5, closed=true) {
      ctx.beginPath();
      points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      if(closed)ctx.closePath();
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    }
    const line=(p,col=ink,w=1.6)=>path(p,null,col,w,false);
    function rect(x,y,w,h,fill,stroke=ink,lw=1.5){
      path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,stroke,lw);
    }
    function oval(x,y,rx,ry,fill,stroke=null,lw=1.5){
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}
    }
    function cloud(x,y,s=1){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      oval(0,0,11,3.7,'#fff4dc');oval(-3,-2,4.5,3.5,'#fff4dc');oval(4,-2.3,4,4,'#fff4dc');ctx.restore();
    }
    function tree(x,y,s=1,dark=false){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      const leaf=dark?'#40857a':'#82af79';
      oval(2,1,9,2,'#729888');rect(-1,-21,2.5,22,'#927454',ink,1);
      oval(-4,-19,6,8,leaf,ink,1);oval(3,-24,7,10,leaf,ink,1);oval(7,-18,5.5,7,leaf,ink,1);
      line([[0,-10],[2,-23]],ink,1);line([[1,-16],[-3,-20]],ink,.85);ctx.restore();
    }
    function windowPane(x,y,w,h,light=false){
      rect(x,y,w,h,light?'#fae5ac':'#779da0',ink,1);
      line([[x+w*.5,y+.4],[x+w*.5,y+h-.4]],ink,.8);
      line([[x+.3,y+h*.43],[x+w-.2,y+h*.43]],ink,.8);
      line([[x-.4,y+h+.7],[x+w+.6,y+h+.7]],cream,1);
    }
    function block(x,base,w,h,wall,opts={}){
      const y=base-h, depth=opts.depth??9, side=opts.side||'#a48b70';
      path([[x,y],[x+w,y],[x+w+depth,y-5],[x+depth,y-5]],'#ebe4c5');
      path([[x+w,y],[x+w+depth,y-5],[x+w+depth,base-5],[x+w,base]],side);
      rect(x,y,w,h,wall);
      if(opts.gable){
        path([[x-3,y+1],[x+w*.48,y-18],[x+w+3,y+1]],opts.roof||brick);
        path([[x+w*.48,y-18],[x+w*.48+depth,y-23],[x+w+depth+3,y-4],[x+w+3,y+1]],opts.side||'#986e60');
        oval(x+w*.5,y-6,2,2,cream,ink,1);
      }else{
        rect(x-2,y-2,w+4,3,cream,ink,1);
        line([[x+w+2,y-2],[x+w+depth+2,y-7]],ink,1.4);
      }
      const cols=opts.cols||Math.max(2,Math.floor(w/13)), rows=opts.rows||Math.max(1,Math.floor((h-13)/14));
      const usable=h-15, step=w/(cols+.25), ww=Math.min(7,step*.56);
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        windowPane(x+(c+.62)*step-ww*.5,y+4+r*usable/rows,ww,Math.min(8,usable/rows*.65),(c+r+index)%3===0);
      }
      rect(x+w*.5-4,base-11,8,11,opts.door||teal,ink,1.1);
      oval(x+w*.5+2,base-5,.65,.65,cream);
      if(opts.awning){
        rect(x+1,base-16,w-2,4,cream);
        for(let k=3;k<w-3;k+=9)rect(x+k,base-15.6,4.5,3.6,brick,null);
      }
      if(h>34)for(let i=y+10;i<base-9;i+=14)line([[x+w+3,i],[x+w+depth-2,i-3]],ink,1.1);
    }
    function person(x,y,s=1,shirt=teal,skin='#b97e59',pose='rest'){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      oval(1,0,5,1.2,'#96a392');
      line([[-1.6,-6],[-2,-1],[-3,0]],ink,2);line([[1.3,-6],[2.3,-1],[3.2,0]],ink,2);
      path([[-2,-14],[1,-14],[3,-6],[-3,-6]],shirt,ink,1);
      line([[-2,-12],[-4,-8]],ink,1.5);
      line(pose==='wave'?[[2,-12],[5,-14],[6,-17]]:[[2,-12],[4,-9]],ink,1.5);
      oval(-.1,-17,2.9,3.4,skin,ink,.85);
      path([[-3,-17],[-2.6,-20],[0,-21],[2.7,-19],[2.9,-17.8],[0,-18.5]],ink,null);
      path([[-2.7,-19],[1.8,-20.5],[2.1,-18],[1.1,-19],[.1,-17.7],[-.3,-18.9],[-2.5,-17.8]],ink,null);
      line([[.4,-17.1],[1.7,-17.2]],ink,.6);
      ctx.restore();
    }
    function sign(x,y,label,bg,w){
      line([[x+4,y+2],[x+4,y+18]],ink,2);line([[x+w-4,y+2],[x+w-4,y+18]],ink,2);
      rect(x,y-7,w,13,bg);
      ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText(label,x+w/2,y+2.7);
    }
    function planter(x,y){rect(x-6,y-4,12,5,'#b67550',ink,1);line([[x,y-5],[x-2,y-11]],ink,1.1);oval(x-3.6,y-10,2.5,1.5,'#619d72');oval(x+2,y-8,2.7,1.7,'#619d72');}
    function lamp(x,y){line([[x,y],[x,y-24],[x+2,y-26],[x+6,y-26]],ink,1.7);path([[x+2,y-23],[x+4,y-26],[x+7,y-26],[x+9,y-23]],gold,ink,1);}
    function hatch(x,y,w,count,col){for(let i=0;i<count;i++)line([[x+i*w/count,y],[x+i*w/count+2.5,y-2]],col,.8);}
    function balloon(x,y,col){
      line([[x,y+3],[x+1,y+10],[x-.8,y+13],[x,y+18]],ink,.8);
      oval(x,y,3.5,4.4,col,ink,.7);path([[x,y+3.7],[x-1,y+5],[x+1,y+5]],col,ink,.6);
    }
    function keyShape(x,y,s=1){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.48);
      path([[4,-2],[25,-2],[25,3],[20,3],[20,7],[17,7],[17,3],[5,3]],gold,ink,1.5);
      oval(0,0,7,7,gold,ink,1.6);oval(-1,-1,2,2,cream,ink,1);ctx.restore();
    }
    function civicHall(x,y){
      rect(x+3,y-36,60,36,'#ecc392');
      for(let i=0;i<5;i++)rect(x+8+i*11,y-34,4,31,cream,ink,1.1);
      path([[x-1,y-36],[x+32,y-54],[x+66,y-36]],'#d98561');oval(x+33,y-42,3,3,cream,ink,1.1);
      rect(x,y-4,66,4,'#cec7aa',ink,1);rect(x-3,y,72,3,cream,ink,1);
    }
    function crane(x,y){
      rect(x,y-66,6,66,gold,ink,1.4);
      for(let yy=y-63;yy<y-5;yy+=10)line([[x,yy],[x+6,yy+4],[x,yy+9]],ink,1);
      rect(x-16,y-67,64,4,gold);path([[x-14,y-68],[x+2,y-80],[x+46,y-68]],null,ink,1.15);
      rect(x-12,y-63,9,5,teal,ink,1);line([[x+42,y-62],[x+42,y-47],[x+40,y-45],[x+38,y-46]],ink,1.1);
    }
    function scaffold(x,y,w,h){
      for(const j of [0,w/2,w])line([[x+j,y],[x+j,y-h]],'#685e50',2.1);
      for(let dy=0;dy<h;dy+=14){
        line([[x,y-dy],[x+w,y-dy]],gold,3);
        if(dy+14<h)for(const dx of [0,w/2])line([[x+dx,y-dy],[x+dx+w/2,y-dy-14]],ink,.95);
      }
    }
    function paper(x,y,title){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.095);
      rect(0,0,31,38,'#fff5d7',ink,1.5);
      ctx.fillStyle=ink;ctx.font='bold 6.5px sans-serif';ctx.textAlign='center';ctx.fillText(title,15.5,10);
      for(let r=0;r<3;r++)line([[5,15+r*4],[r===2?17:25,15+r*4]],'#789284',1.2);
      oval(23,30,3.7,3.7,gold,ink,1);ctx.restore();
    }
    function horizon(){
      rect(0,0,240,140,skies[index],null);
      oval(27+(index*29)%170,24,10,10,'#ffe9ae');
      cloud(38,22,.9);cloud(197,28,1);cloud(161,12,.66);
      const distant='#9db7a6';
      path([[-4,83],[15,68],[32,73],[56,54],[73,65],[95,57],[122,73],[148,50],[166,66],[183,60],[204,71],[224,58],[245,71],[245,98],[-4,98]],distant,null);
      for(let n=0;n<13;n++){
        const bx=n*20-6,h=8+((n*11+index*6)%21);
        rect(bx,91-h,14,h,'#b6c3b2',null);
        if(n%2)rect(bx+5,87-h,5,5,'#b6c3b2',null);
      }
      path([[0,88],[65,85],[132,89],[190,83],[240,86],[240,140],[0,140]],'#a2be90',null);
      path([[0,108],[49,105],[99,110],[160,101],[240,98],[240,140],[0,140]],'#ddcfaa',null);
      path([[0,124],[65,117],[130,124],[240,112],[240,140],[0,140]],'#b8bda6',null);
      hatch(6,133,76,7,'#849886');hatch(152,126,69,6,'#879985');
      for(let i=0;i<5;i++){const x=(i*47+index*17)%240,y=94+(i%2)*7;line([[x,y],[x+2,y+1],[x+4,y-2]],'#779774',.8);}
    }
    function search(){
      tree(18,103,.9);block(35,98,34,41,'#edbb8d',{gable:true,roof:'#a26958'});block(78,98,46,57,'#ebc983',{awning:true});
      block(131,96,35,41,'#add0bb',{gable:true,side:'#81a191'});
      person(85,109,.95,blue);person(98,109,.76,brick,'#e8b78b','wave');lamp(172,100);
      line([[174,88],[199,112]],ink,10);line([[174,88],[199,112]],'#d57d50',5.4);
      oval(160,71,22,22,'#b8ded7',ink,4);oval(160,71,18.8,18.8,'#c9e4dc','#759e99',1.5);
      path([[147,72],[160,60],[173,72]],brick);rect(150,72,20,11,cream);rect(157,76,5,7,teal,ink,1);
      line([[147,64],[151,60],[156,58]],'#fff9de',2.2);planter(50,107);
    }
    function credits(){
      crane(28,103);block(81,102,51,59,'#c77b61',{side:'#a16454',cols:4});block(137,101,42,40,'#edbc77',{rows:2});
      tree(208,102,1.05,true);person(79,108,.85,gold);person(156,109,.74,teal);
      rect(22,100,21,8,'#d5a768');for(let n=0;n<3;n++)line([[24+n*7,101],[24+n*7,108]],ink,.8);
      paper(46,77,'CREDIT');
    }
    function zoning(){
      block(19,97,30,26,'#edd7a1',{gable:true});block(66,96,37,42,'#b7cabb',{awning:true});block(117,95,51,61,'#e19b74',{cols:4});
      tree(195,98,.94);person(181,108,.85,blue);
      path([[46,110],[102,102],[160,112],[96,127]],'#a6c7bb',ink,1.6);
      for(let i=1;i<=3;i++)line([[47+i*14,110-i*2],[97+i*16,126-i*3.8]],'#567e78',1);
      for(let i=1;i<=2;i++)line([[47+i*17,110+i*5.6],[103+i*18,102+i*3.2]],'#567e78',1);
      path([[86,106],[100,104],[117,107],[102,111]],gold,ink,.8);
    }
    function repairs(){
      tree(22,103,.9);block(49,101,76,58,'#d69076',{cols:5,side:'#af7763'});
      scaffold(90,103,43,65);person(114,60,.72,gold,'#c08762');person(79,111,.9,teal);
      block(162,95,32,32,'#e3caa0',{gable:true,side:'#aca483'});tree(216,100,.82);
      line([[142,105],[151,66]],ink,2.6);line([[148,106],[157,67]],ink,2.6);
      for(let d=0;d<32;d+=6)line([[144+d*.22,98-d],[150+d*.22,99-d]],'#9e7b4f',1.7);
      rect(140,106,20,7,gold);line([[145,105],[146,101],[153,101],[155,105]],ink,1);
    }
    function levy(){
      civicHall(83,94);tree(51,101,.83);tree(180,99,1.02,true);
      person(156,108,.85,brick,'#e0a781');person(173,109,.8,blue,'#835d47');person(194,110,.78,gold);
      path([[45,95],[70,90],[88,95],[63,101]],'#77aa9b');path([[45,95],[63,101],[63,118],[45,112]],teal);path([[63,101],[88,95],[88,111],[63,118]],'#87ae97');
      line([[59,96],[73,93]],ink,2);
      path([[57,82],[69,78],[75,90],[64,94]],cream);line([[62,85],[66,88],[69,82]],'#3c7c61',1.6);
      lamp(209,97);
    }
    function bonds(){
      block(32,98,31,37,'#dba17f',{gable:true});block(148,96,42,55,'#dfbc89',{cols:3});tree(207,97,.76);
      path([[0,103],[47,106],[83,98],[124,96],[168,103],[216,99],[240,101],[240,119],[192,123],[138,114],[101,114],[54,121],[0,116]],'#8ebbb4',null);
      for(let i=0;i<5;i++)line([[8+i*47,110+i%2*2],[16+i*47,110+i%2*2]],'#d4ece1',1.2);
      path([[72,99],[96,88],[126,88],[151,96],[151,101],[125,94],[98,94],[72,105]],'#c28b68');
      line([[73,97],[73,91],[98,81],[125,81],[151,89],[151,96]],ink,1.5);
      for(let x=82;x<146;x+=10){let by=x<98?89-(x-82)*.41:x<=125?82:82+(x-125)*.28;line([[x,by],[x,by+7]],ink,1);}
      paper(40,84,'BOND');person(115,86,.55,brick);
    }
    function operations(){
      tree(28,103,1);block(56,101,88,64,'#ddb981',{cols:6,side:'#aa8970'});
      rect(66,81,44,20,'#a7c2b3');rect(70,85,13,12,'#d5e0c4');oval(76.5,91,4,4,'#eeeccd',ink,1);
      line([[84,94],[91,94],[91,86],[101,86],[101,81]],'#ad7354',2.8);
      line([[122,48],[133,48],[133,31],[138,31]],ink,2.3);
      block(170,99,31,33,'#b4caba',{gable:true});person(115,110,.93,blue);person(130,109,.81,brick,'#98684d','wave');
      lamp(203,103);planter(50,106);
    }
    function land(){
      block(19,94,27,29,'#e8bc90',{gable:true});block(175,95,33,37,'#c99978',{gable:true});tree(220,102,.85);
      path([[54,101],[108,83],[171,96],[111,118]],'#cfad7e');path([[61,100],[109,86],[163,96],[112,113]],'#a7bb86',ink,.9);
      for(let n=0;n<4;n++)line([[77+n*14,100+n*3],[107+n*14,90+n*3]],'#77936b',1);
      for(let n=0;n<5;n++){const x=55+14*n,y=102-4.5*n;line([[x,y],[x,y-7]],'#805f4e',1.7);}
      line([[55,98],[111,80]],'#a88664',1.25);sign(124,81,'LAND',cream,28);
      person(78,117,.83,teal);person(92,117,.8,gold,'#d39d77','wave');planter(156,110);
    }
    function supportive(){
      tree(23,101,.87);block(46,99,42,39,'#d69a80',{gable:true});block(94,101,56,55,'#accdb9',{side:'#809d87',cols:4});
      block(157,99,28,29,'#e7c08e',{gable:true});tree(208,98,.86);
      path([[120,99],[133,99],[158,110],[144,111]],'#d6b58b');line([[121,98],[121,92],[145,103],[145,109]],ink,1.2);
      person(101,112,.95,gold,'#8e654d','wave');person(85,112,.95,blue,'#d9a77c');
      oval(172,111,5,5,'#a4b7a4',ink,1.3);oval(179,113,2.1,2.1,cream,ink,1);
      line([[170,99],[170,106],[177,106],[180,111]],ink,2.8);oval(171,96,2.7,3,'#b88058',ink,.9);
      planter(56,108);
    }
    function acquire(){
      tree(28,100,.83);block(52,99,40,42,'#b3c9ac',{gable:true,side:'#88a18b'});block(101,99,53,51,'#d98d74',{awning:true,cols:4});
      tree(197,101,1,true);person(97,110,.87,teal,'#a57353','wave');person(82,110,.86,brick,'#dfaa80');
      paper(151,83,'DEED');keyShape(188,110,.94);lamp(43,100);
    }
    function transitBus(x,y,s,express=false){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      path([[0,-20],[3,-25],[50,-25],[57,-17],[57,-4],[2,-4]],express?teal:gold);
      rect(3,-20,39,9,'#b6d3cb',ink,1);
      for(let k=0;k<4;k++)line([[10+k*8,-20],[10+k*8,-11]],ink,1.1);
      path([[44,-20],[50,-20],[54,-15],[54,-11],[44,-11]],'#a6c8c4',ink,1);
      rect(3,-8,49,2,express?cream:brick,null);[11,45].forEach(k=>{oval(k,-4,4.4,4.4,ink);oval(k,-4,2,2,'#d6d4b3')});
      ctx.restore();
    }
    function frequency(){
      block(22,96,37,38,'#c48e71',{awning:true});block(65,95,43,45,'#d9bc8d',{cols:3});
      rect(126,71,36,26,'#c3d7cc');path([[122,71],[127,66],[163,66],[167,71]],teal);
      for(let k=0;k<3;k++)person(133+k*10,99,.73,[blue,gold,brick][k]);
      transitBus(51,117,1.24);transitBus(177,97,.55);tree(216,97,.76);
      oval(113,48,12,12,cream,ink,2);line([[113,40],[113,48],[119,51]],ink,2);
    }
    function priority(){
      block(15,90,36,33,'#bb9d83',{awning:true});block(58,89,41,45,'#bed0b6');tree(133,90,.73);
      path([[-10,113],[230,85],[249,96],[2,132]],'#c28369',null);
      line([[0,112],[239,85]],cream,1.8);line([[0,132],[240,97]],cream,1.8);
      transitBus(110,108,1.20,true);
      shapeArrow(47,116);shapeArrow(78,112);
      line([[199,92],[199,64]],ink,2);rect(195,55,9,16,ink);oval(199.5,65,2.4,2.4,'#a7d2a6');person(181,91,.68,brick);
      function shapeArrow(x,y){path([[x-8,y+1],[x+1,y],[x,y-2],[x+8,y],[x+1,y+4],[x+1,y+2],[x-7,y+4]],cream,null)}
    }
    function outreach(){
      block(24,97,49,48,'#d09a79',{cols:3});block(165,95,38,43,'#b9cdaa',{gable:true});
      tree(213,100,.8);rect(83,70,65,27,'#c2d3bd',ink);
      path([[78,73],[86,60],[145,60],[153,73]],teal);
      for(let k=0;k<4;k++)rect(88+k*15,61,7,11,cream,null);
      rect(91,80,48,9,cream);ctx.font='bold 6px sans-serif';ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText('OWNER MEETUP',115,87);
      person(102,109,.96,brick,'#ab7457','wave');person(128,106,.95,blue,'#d5aa83');
      rect(111,102,15,3,'#9f825e');line([[112,105],[111,114]],ink);line([[124,105],[125,113]],ink);
      paper(49,84,'LISTING');
    }
    function deposits(){
      block(23,96,40,35,'#dcb7a0',{gable:true});block(83,96,79,54,'#a9c2b1',{cols:5});
      block(180,97,32,37,'#d6b688',{awning:true});person(86,111,.93,teal,'#b57d5f');
      for(let k=0;k<3;k++){const x=114+k*5,y=104-k*3;rect(x,y,28,13,'#a4b791',ink,1);oval(x+14,y+6,4,3,cream,ink,.8)}
      keyShape(161,106,.58);paper(46,79,'DEPOSIT');
      rect(186,105,11,8,'#bb966d');rect(198,105,14,8,'#ddba87');line([[202,106],[202,112]],ink,.7);
    }
    function navigation(){
      block(14,94,28,31,'#cfa78d',{gable:true});block(164,91,41,46,'#a8c2b3',{cols:3});
      path([[57,95],[109,78],[163,93],[111,113]],'#e9d9ac',ink);
      for(let k=1;k<4;k++)line([[57+k*13,95-k*4],[111+k*13,113-k*5]],'#a6ba96',1.2);
      line([[74,96],[93,90],[120,99],[145,92]],brick,2.3);
      [[74,96],[145,92]].forEach(([x,y])=>{path([[x-3,y-5],[x+3,y-5],[x,y]],teal);oval(x,y-7,4,4,teal);oval(x,y-7,1.6,1.6,cream)});
      sign(44,76,'SCHOOL',cream,40);sign(155,72,'WORK',cream,32);
      person(102,121,.95,blue,'#8e634e','wave');person(116,121,.72,gold);tree(215,100,.85);
    }
    function endLevy(){
      block(19,98,37,38,'#cab699',{gable:true});block(167,96,43,42,'#d7aa8c',{cols:3});
      tree(222,100,.77);person(63,109,.92,brick,'#8d624d','wave');person(156,109,.92,blue,'#d1a07e');
      rect(77,99,67,6,'#977256');rect(82,105,4,12,'#967c60');rect(135,105,4,12,'#967c60');
      line([[111,94],[111,57]],ink,3);oval(111,55,3.5,3.5,gold,ink,1);
      line([[81,64],[141,53]],ink,2.2);
      line([[84,64],[74,84],[94,84],[84,64]],teal,1);
      line([[138,54],[128,74],[148,74],[138,54]],teal,1);
      path([[73,84],[95,84],[91,88],[77,88]],gold);path([[127,74],[149,74],[145,78],[131,78]],gold);
      rect(77,74,13,9,cream,ink,.7);ctx.font='bold 4.2px sans-serif';ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText('RENT',83.5,80);
      rect(133,66,10,7,'#b4c5a2',ink,.6);path([[131,66],[138,60],[145,66]],brick,ink,.75);
      paper(33,84,'BALLOT');line([[103,96],[119,96]],ink,2);
    }
    function renterCredit(){
      block(17,96,34,37,'#d2a894',{gable:true});block(58,96,62,52,'#bbccb5',{cols:4});tree(209,98,.94);
      person(74,108,.95,blue,'#d2a37f');person(87,109,.74,gold,'#a87558');person(112,107,.9,teal,'#90604d','wave');
      rect(129,61,41,43,cream,ink,1.4);rect(129,61,41,9,teal,ink,1);
      for(let k=0;k<4;k++)line([[135+k*9,59],[135+k*9,65]],ink,1.6);
      ctx.textAlign='center';ctx.fillStyle=ink;ctx.font='bold 6px sans-serif';ctx.fillText('RENEWAL',149.5,80);
      for(let row=0;row<2;row++)for(let j=0;j<5;j++)rect(134+j*7,84+row*7,4,4,'#c0cbb4',null);
      oval(156,93,3,3,null,brick,1.3);
      paper(171,83,'CREDIT');planter(56,108);
    }
    function deliveryVan(x,y,s,paint){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      rect(0,-24,38,21,paint);path([[38,-20],[48,-20],[55,-12],[55,-3],[38,-3]],cream);
      path([[41,-18],[47,-18],[51,-12],[41,-12]],'#88adaa',ink,.9);
      rect(5,-19,12,9,cream,ink,.8);line([[11,-19],[11,-12]],brick,1.3);
      [9,45].forEach(pos=>{oval(pos,-3,4,4,ink);oval(pos,-3,1.7,1.7,cream)});
      ctx.restore();
    }
    function timedBay(){
      block(19,94,66,44,'#b7c6a7',{awning:true,cols:4});block(111,94,41,37,'#d5af8e');
      path([[18,110],[170,101],[193,110],[34,124]],'#b19e71',null);
      line([[19,111],[171,102],[190,110],[35,123],[19,111]],gold,2.3);
      deliveryVan(64,112,.99,teal);person(55,110,.75,brick);
      rect(42,107,11,9,'#d7aa76');rect(45,100,8,7,'#c49b69');
      line([[173,105],[173,47]],ink,2);rect(159,45,28,21,cream);ctx.font='bold 6px sans-serif';ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText('LOADING',173,53);ctx.fillText('TIMED',173,61);
      tree(216,101,.81);
    }
    function offPeak(){
      rect(0,0,240,74,'#acb6c6',null);oval(54,24,10,10,cream);oval(58,21,9.2,9.2,'#acb6c6');
      for(let k=0;k<7;k++)oval(16+k*34,12+(k%3)*9,.8,.8,cream);
      block(13,100,62,45,'#bf9b85',{awning:true});block(88,99,42,33,'#aab7ac');block(164,97,40,39,'#c9af8e');
      deliveryVan(111,110,1.02,'#a6b7c7');lamp(75,106);oval(82,82,3.1,1.3,gold);
      person(97,109,.86,teal);rect(74,104,13,11,'#d8af83');rect(80,97,10,7,'#c89c70');
      oval(191,48,11,11,cream,ink,1.6);line([[191,41],[191,48],[185,51]],ink,1.5);
    }
    function currentCurb(){
      block(15,96,47,35,'#c69d80',{awning:true});block(68,94,47,45,'#b8cbb6',{gable:true});tree(147,96,.74);
      sign(188,76,'P',cream,13);
      for(let k=0;k<2;k++){const x=40+74*k;path([[x,112],[x+4,103],[x+20,103],[x+26,109],[x+33,110],[x+34,116],[x,116]],k?teal:brick);
        rect(x+8,105,11,5,'#bbd5c8',ink,.7);[7,26].forEach(dx=>oval(x+dx,116,2.8,2.8,ink));}
      deliveryVan(145,123,.78,'#cbad86');person(170,93,.72,blue);line([[10,122],[112,118]],cream,1.4);
    }
    function graduation(){
      block(13,96,31,30,'#ddb48a',{gable:true});block(48,98,29,42,'#b8d2bd');civicHall(87,93);
      block(164,98,39,43,'#d59b7b',{cols:3});tree(219,102,.79);
      line([[19,43],[53,53],[88,54],[122,45],[161,53],[195,49],[223,38]],ink,1.25);
      [[31,47],[46,51],[62,53],[78,54],[94,52],[107,49],[130,47],[146,50],[164,52],[181,51],[200,47]].forEach(([x,y],k)=>path([[x,y],[x+8,y+1],[x+4,y+9]],[gold,brick,teal][k%3],ink,.75));
      for(let i=0;i<7;i++)person(50+i*22,109+(i%2)*3,.85,[teal,brick,blue,gold][i%4],['#9e6c51','#d5a27c','#b97c56'][i%3],i%2?'wave':'rest');
      balloon(45,80,brick);balloon(48,75,gold);balloon(197,83,teal);balloon(202,79,brick);
      for(let i=0;i<20;i++){const x=15+(i*67)%213,y=10+(i*29)%61;line([[x,y],[x+2,y+(i%2?2:-2)]],[brick,teal,gold][i%3],1.8);}
    }
    ctx.lineJoin='round';ctx.lineCap='round';horizon();
    [search,credits,zoning,repairs,levy,bonds,operations,land,supportive,acquire,frequency,priority,outreach,deposits,navigation,endLevy,renterCredit,timedBay,offPeak,currentCurb,graduation][index]();
    line([[0,139],[240,139]],'#899e85',1);
  }
  const cache=new WeakMap();
  function paint(canvas){
    const index=canvas.hasAttribute('data-graduation')?20:Number(canvas.dataset.policy);
    if(!Number.isInteger(index)||index<0||index>20)return;
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);
    const signature=[w,h,index].join('/');
    if(cache.get(canvas)===signature)return;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    canvas.width=w;canvas.height=h;
    const scale=Math.max(w/240,h/140);
    ctx.setTransform(scale,0,0,scale,(w-240*scale)/2,(h-140*scale)/2);
    draw(ctx,index);cache.set(canvas,signature);
  }
  const observed=new WeakSet();
  const resizing=typeof ResizeObserver==='function'?new ResizeObserver(changes=>{for(const {target} of changes){if(target.isConnected)paint(target);else resizing.unobserve(target);}}):null;
  window.paintScenes=function(){
    document.querySelectorAll('canvas[data-policy],canvas[data-graduation]').forEach(canvas=>{
      paint(canvas);
      if(resizing&&!observed.has(canvas)){resizing.observe(canvas);observed.add(canvas);}
    });
  };
})();
