// End-to-end classroom terms. Policy selection follows the calibration's
// growth strategy. Use the actual council, mission, recap and graduation UI.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
 const server=spawn('python',['-m','http.server','8767','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
 const url='http://127.0.0.1:8767/';
 try{
  for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===390,reducedMotion:'reduce'});
   page.setDefaultTimeout(4000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await page.goto(url);
   await page.click('#introSkip');
   await page.click('#fullCity');
   await page.click('#guide');
   const click=selector=>page.locator(selector).first().click();
   const close=()=>click('#close');
   assert.match(await page.locator('#tourTitle').textContent(),/Your goal/);
   await click('#tourNext');
   assert.deepEqual(await page.locator('#wordCards h3').allTextContents(),['Household','Agenda']);
   await click('#wordDone');
   assert.match(await page.locator('#tourTitle').textContent(),/Read the city/);
   await click('#tourSkip');
   assert.ok(await page.locator('.living-motion').isDisabled());
   await click('#hearing button');
   await click('#wordDone');
   await click('.first-choices .secondary');
   assert.ok(await page.locator('.interview audio[controls]').count());
   const audio=await page.evaluate(async()=>{
    const el=document.querySelector('.interview audio');
    const data=await fetch(el.querySelector('source').src);
    const context=new AudioContext();
    const clip=await context.decodeAudioData(await data.arrayBuffer());
    await context.close();
    return clip.duration;
   });
   assert.ok(audio>0);
   await close();
   await click('#hearing button');await click('.first-choices .primary');
   await click('#hearing button');await click('.first-choices .primary:enabled');
   assert.equal(await page.evaluate(()=>s.agenda.length),2);
   await click('#reset');await page.check('#classMode');await click('#confirmReset');
   await page.reload();
   assert.equal(await page.evaluate(()=>s.mode),'classroom');
   for(const level of [1,2]){
    const term=level===1?8:10;
    for(let year=1;year<=term;year++){
     const state=await page.evaluate(()=>{
      const year=s.year;
      for(const i of [1,2,0,11]){
       if(i===1&&year+2>city().years)continue;
       const st=validateAgenda(s).working;
       function score(d){
        if(i===0)return Math.min(st.listings[d],st.need[d]-sum(st.searchCases[d]));
        if(i===2)return city().zoning[d]-zoningMoves(st,d);
        if(i===1)return st.need[d]-st.newHomes[d]-sum(st.queue.filter(q=>q.d===d).map(q=>q.n));
        return st.need[d];
       }
       for(const d of city().names.map((_,d)=>d).sort((a,b)=>score(b)-score(a))){
        if([0,2].includes(i)&&score(d)<=0)continue;
        if(validateAgenda(s,[...s.agenda,{i,d}]).ok){proposeAction(i,d);break}
       }
      }
      return [s.level,s.year];
     });
     assert.deepEqual(state,[level,year]);
     await click('#advance');
     if(await page.isVisible('.heat-game')){
      await click('.room-pin');await click('.meter-pin');await click('[onclick="chooseHeatTrial(0)"]');
      await click('[onclick^="arrangeWinterHelp"]');await close();await click('#advance');
     }else if(await page.isVisible('.site-game')){
      const shifts=[[[0,2],[1,4],[3],[5,6],[7]],[[0,1],[2,3],[4,5],[6],[7]],[[1,2],[0],[3,4],[5,6],[7]]];
      for(const jobs of shifts[await page.evaluate(()=>s.siteDraft.seed)]){
       for(const i of jobs)await click('#job'+i);
       await click('.site-game .primary');
      }
      await click('.site-game .primary');await click('#advance');
     }else if(await page.isVisible('.field-game')){
      const count=await page.locator('fieldset').count();
      for(let k=0;k<count;k++)await click('#pick-'+k+'-0');
      await click('.field-game .primary');await click('#advance');
     }
     assert.ok(await page.isVisible('.street-recap'),JSON.stringify({level,year,errors}));
     await click('.recap-nav .primary');await click('.recap-nav .primary');await close();
     assert.equal(await page.evaluate(()=>s.history.length),year);
     if(year===4){await page.reload();await click('#planningTools summary');await click('#scenarios');await close()}
    }
    const report=await page.evaluate(()=>({lost:s.lost,goals:goals(s,completedYears(s)).filter(g=>g.met).map(g=>g.name),elections:s.elections}));
    assert.equal(report.lost,null);
    assert.ok(report.goals.length);
    assert.equal(report.elections.length,2);
    console.log(width,level,report);
    await click('#advance');assert.match(await page.innerText('#modal'),/TERM REPORT/);await close();
    if(level===1){
     await click('.goal-drawer summary');await click('#destination');await click('#enter');
     assert.equal(await page.evaluate(()=>s.bayfield.history.length),8);
    }
   }
   await page.evaluate(()=>{
    const previous=initial(1);delete previous.schema;delete previous.agenda;
    previous.d=2;previous.proposal=5;previous.unlocked=true;
    localStorage.setItem(key,JSON.stringify(previous));
   });
   await page.reload();
   assert.deepEqual(await page.evaluate(()=>s.agenda),[{i:5,d:2}]);
   assert.ok(await page.isVisible('#budgetDesk'));
   await click('#advance');await close();
   await page.reload();
   assert.deepEqual(await page.evaluate(()=>[s.year,s.bonds.length,s.unlocked,s.agenda.length]),[2,1,true,0]);
   await page.evaluate(()=>localStorage.setItem(key,'{"level":1,"need":[1,2,3],"history":[],"queue":[null]}'));
   await page.reload();
   assert.ok(await page.evaluate(()=>s.year===1&&s.queue.length===0&&!!localStorage.getItem(key+'-recovery')));
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{server.kill();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
