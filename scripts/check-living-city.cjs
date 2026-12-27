const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
(async()=>{
 const server=spawn('python',['-m','http.server','8765','--directory','dist'],{stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8765')).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
  await require('./check-intro.cjs')(browser,'http://127.0.0.1:8765');
  await require('./check-opening.cjs')(browser,'http://127.0.0.1:8765');
  await require('./check-dictionary.cjs')(browser,'http://127.0.0.1:8765');
  await require('./check-interviews.cjs')(browser,'http://127.0.0.1:8765');
  await require('./check-advisors.cjs')(browser,'http://127.0.0.1:8765');
  await require('./check-districts.cjs')(browser,'http://127.0.0.1:8765');
  await require('./check-atlas.cjs')(browser,'http://127.0.0.1:8765');
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:850}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8765');
   await page.click('#introSkip');
   await page.click('#fullCity');
   if(await page.locator('#dialog').isVisible())await page.locator('#close').click();
   await page.selectOption('#atlasLayer','living');
   assert.equal(await page.locator('#livingCity svg').count(),1);
   const before=await page.evaluate(()=>JSON.stringify(s));
   await page.evaluate(()=>renderLivingCity(s));
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),before);
   await page.evaluate(()=>{s.newHomes[0]=40;s.queue.push({d:0,n:12,due:2});render()});
   assert.equal(await page.locator('#livingCity image[href$="tower.webp"]').count(),1);
   assert.equal(await page.locator('#livingCity image[href*="housing-construction-"]').count(),1);
   assert.equal(await page.locator('#livingCity .living-panorama').count(),1);
   assert.equal(await page.locator('#livingCity svg image[href*="-expansion-"]').count(),3);
   await page.locator('.living-select button').nth(1).click();
   assert.equal(await page.evaluate(()=>s.d),1);
   await page.locator('.living-visit').click();
   assert.equal(await page.locator('.living-voices button').count(),4);
   const snapshot=await page.evaluate(()=>JSON.stringify(s));
   for(let i=0;i<4;i++){await page.locator('.living-voices button').nth(i).click();assert.ok((await page.locator('#livingVoice').innerText()).length>30);}
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),snapshot);
   await page.getByRole('button',{name:'Return to city →'}).click();
   await page.locator('.living-motion').click();
   assert.equal(await page.evaluate(()=>document.querySelector('#livingCity svg').animationsPaused()),true);
   await page.selectOption('#atlasLayer','places');
   assert.equal(await page.locator('#livingCity').isVisible(),false);
   for(const [kind,picks] of [['traffic',[0,1,1]],['repair',[0,2,1]],['search',[0,1,2]],['access',[0,1]],['systems',[0,1,2]]]){
    const initialCash=await page.evaluate(kind=>{
     s=initial(1);s.cash=8;
     if(kind==='traffic'){s.newHomes[0]=40;s.trafficKnown[0]=true;s.agenda=[{i:10,d:0}]}
     if(kind==='repair'){s.repairProjects[2]={stage:'hearing',homes:8};s.agenda=[{i:23,d:2}]}
     if(kind==='search'){s.searchCases[0]=[8,5,4];s.agenda=[{i:12,d:0}]}
     if(kind==='access'){s.access[2]={year:1,homes:8,votes:[],reserve:8000,due:0,open:false,people:['Mira','Leo'].map(name=>({name,home:'Third floor',choice:'Waiting',days:0,done:false}))};s.agenda=[{i:25,d:2}]}
     if(kind==='systems')s.newHomes[0]=50;
     render();return s.cash;
    },kind);
    await page.click('#advance');
    assert.equal(await page.evaluate(()=>fieldCase(s).kind),kind);
    assert.equal(await page.locator('.field-game .primary').isDisabled(),true);
    for(const [k,pick] of picks.entries())await page.locator('#pick-'+k+'-'+pick).click();
    if(kind==='traffic'){
     for(const [label,frame] of [['Stop at curb',1],['Open doors',2],['Depart safely',3],['Replay arrival',0]]){
      await page.getByRole('button',{name:label,exact:true}).click();
      assert.equal(await page.locator('.bus-stop-scene img').getAttribute('src'),'art/expansion/bus-motion-'+frame+'.webp');
     }
    }
    await page.locator('.field-game .primary').click();
    assert.equal(await page.evaluate(()=>s.cash),initialCash);
    assert.equal(await page.evaluate(()=>s.year),1);
    await page.click('#advance');
    assert.equal(await page.evaluate(()=>s.history[0].field.kind),kind);
    assert.equal(await page.evaluate(()=>s.fieldLedger.length),1);
    assert.match(await page.innerText('.street-recap'),/toward approval for four years/);
    await page.locator('#close').click();
   }
   await page.evaluate(()=>{s=initial(1);commitAgenda(1);commitAgenda(2);render()});
   assert.match(await page.innerText('.housing-alert'),/6 temporary/);
   await page.locator('.housing-alert button').last().click();
   assert.equal(await page.evaluate(()=>s.d),2);
   await page.evaluate(()=>{commitAgenda(3);render();showYearScene(1)});
   assert.match(await page.innerText('.street-recap'),/homelessness: 0 → 11/);
   await page.click('#close');
   await page.reload();
   assert.match(await page.innerText('.housing-alert'),/6 without a home/);
   await page.evaluate(()=>{s=initial(1);render()});
   await page.evaluate(()=>{s.queue=[{d:0,n:24,help:16,due:s.year+2},{d:1,n:22,help:20,due:s.year+1}];constructionVisit()});
   assert.equal(await page.locator('.site-jobs button').count(),9);
   const queueBefore=await page.evaluate(()=>JSON.stringify(s.queue));
   await page.locator('#job1:enabled,#job2:enabled').first().click();
   await page.locator('.site-game .primary').click();
   await page.getByRole('button',{name:'Pause & save'}).click();
   await page.evaluate(()=>constructionVisit());
   assert.match(await page.locator('.site-progress').innerText(),/Shift 2/);
   for(let j=0;j<4;j++)await page.locator('.site-game .primary').click();
   assert.match(await page.locator('.site-game [role=status]').innerText(),/inspection window closed/);
   await page.getByRole('button',{name:'Report to council →'}).click();
   assert.equal(await page.evaluate(()=>JSON.stringify(s.queue)),queueBefore);
   assert.equal(await page.evaluate(()=>constructionVisit()),false);
   await page.evaluate(()=>{s=initial(1);s.newHomes[0]=50});
   const survey=await page.evaluate(()=>infrastructureSurvey(s));
   assert.equal(survey[0].gap,2);
   assert.equal(survey[1].gap,0);
   await page.evaluate(()=>{s.newHomes[0]=60;s.cash=8;s.infrastructureProjects=[];});
   const projection=await page.evaluate(()=>{const base=cityBudget(s,s.year+1);const proposed=nextBudget(s,31);return {gap:base.deposit-proposed.deposit,choices:infrastructureChoices(s)}});
   assert.ok(Math.abs(projection.gap-.2)<1e-8);assert.ok(projection.choices.includes(31));
   await page.evaluate(()=>{s.infrastructureProjects=[{i:31,due:s.year+1}]});
   assert.equal(await page.evaluate(()=>infrastructureSurvey(s)[0].capacity),48);
   assert.equal(await page.evaluate(()=>infrastructureSurvey(s,s.year+1)[0].capacity),88);
   assert.equal(await page.evaluate(()=>infrastructureChoices(s).includes(31)),false);
   assert.equal(await page.evaluate(()=>cityBudget(s,s.year+1).infrastructure),.2);
   const feeResults=await page.evaluate(()=>{
    const old=s;try{
     s=initial(1);s.cash=20;s.contributionRate=.05;s.d=2;s.proposal=2;
     const before=s.risk[2];advanceSimulation();
     const blocked=s.queue.length===0&&s.risk[2]===before&&s.infrastructureReserve===0;
     s=initial(1);s.cash=20;s.contributionRate=.02;s.d=0;s.proposal=2;advanceSimulation();
     const scheduled=s.queue[0].contribution===.36&&s.infrastructureReserve===0;
     s.contributionRate=0;s.proposal=null;advanceSimulation();
     const received=s.infrastructureReserve===.36;
     s.newHomes[0]=60;s.cash=20;s.d=0;s.proposal=31;
     const priceNet=price(31);advanceSimulation();
     return {blocked,scheduled,received,priceNet,reserve:s.infrastructureReserve,project:s.infrastructureProjects.length};
    }finally{s=old}
   });
   assert.deepEqual(feeResults,{blocked:true,scheduled:true,received:true,priceNet:2.64,reserve:0,project:1});
   const creditCheck=await page.evaluate(()=>{
    const old=s;try{
     s=initial(1);s.cash=10;s.newHomes[0]=60;s.infrastructureReserve=.5;s.rating='A';
     const b=infrastructureBond(s,37),next=nextBudget(s,37);
     const coverageCorrect=Math.abs(next.coverage-(next.revenue-next.core-next.services-next.transit-next.infrastructure)/next.ds)<.000001;
     s.proposal=37;advanceSimulation();
     const funded=s.bonds[0].principal===2.5&&s.infrastructureReserve===0&&s.queue.length===0&&s.infrastructureProjects[0].i===31;
     const fixed=s.bonds[0].rate;s.rating='BBB';
     const repriced=infrastructureBond(s,38).rate===.05&&s.bonds[0].rate===fixed;
     s.rating='B';const closed=infrastructureBondChoices(s).length===0;
     return {principal:b.principal,rate:b.rate,coverageCorrect,funded,repriced,closed};
    }finally{s=old}
   });
   assert.deepEqual(creditCheck,{principal:2.5,rate:.0425,coverageCorrect:true,funded:true,repriced:true,closed:true});
   const capacityApproval=await page.evaluate(()=>{
    const st=initial(1);st.newHomes[0]=72;
    const before=capacityExperience(st,1);
    st.infrastructureProjects=[{i:31,due:2}];
    const pending=capacityExperience(st,1);
    const after=capacityExperience(st,2);
    const plan=initial(1);plan.queue=[{d:0,n:60,help:40,due:3}];
    return {water:before[1][1],pending:pending[1][1],after:after[1][1],anticipatory:contributionChoices(plan).includes(34),unbuilt:infrastructureSurvey(plan)[0].demand};
   });
   assert.ok(capacityApproval.water<0);
   assert.equal(capacityApproval.water,capacityApproval.pending);
   assert.ok(capacityApproval.after===0&&capacityApproval.anticipatory&&capacityApproval.unbuilt===0);
   const planCheck=await page.evaluate(()=>{
    const st=initial(1);st.queue=[{d:0,n:60,help:40,due:2,contribution:.6}];st.infrastructureProjects=[{i:31,due:3}];
    const before=JSON.stringify(st),rows=planningForecast(st,3);
    return {unchanged:before===JSON.stringify(st),homes:rows.map(r=>r.homes),water:rows.map(r=>r.capacity[0].gap),restricted:rows.map(r=>r.restricted),operations:rows.map(r=>r.budget.infrastructure)};
   });
   assert.deepEqual(planCheck,{unchanged:true,homes:[0,60,60],water:[0,12,0],restricted:[0,.6,.6],operations:[0,0,.2]});
   await page.evaluate(()=>{s=initial(2);s.year=5;s.elections=[{y:4,won:true,approval:61}];render()});
   await page.locator('#planningTools summary').click();
   const planState=await page.evaluate(()=>JSON.stringify(s));
   await page.getByRole('button',{name:'Multi-year capital plan ↗'}).click();
   assert.deepEqual(await page.locator('#wordCards h3').allTextContents(),['Capital plan','Forecast']);
   await page.click('#wordDone');
   assert.equal(await page.locator('.planning-sheet table').count(),3);
   await page.getByRole('button',{name:'10 years',exact:true}).click();
   assert.equal(await page.locator('.planning-sheet table').first().locator('tbody tr').count(),10);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),planState);
   await page.locator('#close').click();
   const scenarioCheck=await page.evaluate(()=>{
    const st=initial(1),before=JSON.stringify(st),live=s,saveBefore=localStorage.getItem(key);
    const a=runPolicyScenario(st,['1:0','hold','hold']),b=runPolicyScenario(st,['hold','hold','hold']);
    const invalid=runPolicyScenario(st,['39:0']);
    return {unchanged:before===JSON.stringify(st)&&s===live&&saveBefore===localStorage.getItem(key),a:a.rows.length,b:b.rows.length,more:a.rows.at(-1).homes>b.rows.at(-1).homes,blocked:!!invalid.blocked};
   });
   assert.deepEqual(scenarioCheck,{unchanged:true,a:3,b:3,more:true,blocked:true});
   const fiscalCheck=await page.evaluate(()=>{
    const st=initial(1),before=JSON.stringify(st),live=s;
    const base=runPolicyScenario(st,['hold'],1),tax=runPolicyScenario(st,['hold'],1,[{rate:10.5,cut:0}]),cut=runPolicyScenario(st,['hold'],1,[{rate:10,cut:.05}]);
    const invalid=runPolicyScenario(st,['hold'],1,[{rate:12}]);
    const invalidCut=runPolicyScenario(st,['hold'],1,[{cut:.2}]);
    const locked=initial(1);locked.year=8;
    return {unchanged:before===JSON.stringify(st)&&s===live,tax:tax.rows[0].tax,cut:cut.rows[0].cut,taxGain:Math.round((tax.rows[0].deposit-base.rows[0].deposit)*100)/100,cutGain:Math.round((cut.rows[0].deposit-base.rows[0].deposit)*100)/100,invalid:!!invalid.blocked,invalidCut:!!invalidCut.blocked,locked:!!runPolicyScenario(locked,['hold'],1,[{rate:10.5}]).blocked};
   });
   assert.deepEqual(fiscalCheck,{unchanged:true,tax:10.5,cut:.05,taxGain:.5,cutGain:.6,invalid:true,invalidCut:true,locked:true});
   const scenarioBefore=await page.evaluate(()=>JSON.stringify(s));
   await page.getByRole('button',{name:'Compare policy scenarios ↗'}).click();
   assert.equal(await page.locator('.scenario-sheet select').count(),18);
   await page.locator('.scenario-sheet select').first().selectOption('hold');
   const taxControl=page.locator('.scenario-sheet select[aria-label^="Plan A tax year"]').first();
   if(await taxControl.isEnabled()){const values=await taxControl.locator('option').evaluateAll(opts=>opts.map(o=>o.value));await taxControl.selectOption(values.at(-1));assert.equal(await taxControl.inputValue(),values.at(-1));}
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),scenarioBefore);
   await page.locator('#close').click();
   await page.selectOption('#atlasLayer','living');
   const infrastructureVisual=await page.evaluate(()=>{
    const old=s;try{s=initial(1);s.newHomes[0]=60;s.infrastructureProjects=[{i:31,due:2}];const snapshot=JSON.stringify(s);renderLivingCity(s);const g=()=>document.querySelector('#livingCity svg [data-infrastructure=water]');const pending=g().dataset.status;const unchanged=snapshot===JSON.stringify(s);s.year=2;renderLivingCity(s);return {pending,after:g().dataset.status,unchanged,capacity:livingInfrastructureMetrics(s)[0].capacity};}finally{s=old;renderLivingCity(s)}
   });
   assert.deepEqual(infrastructureVisual,{pending:'building',after:'within',unchanged:true,capacity:88});
   assert.equal(await page.locator('.living-infrastructure-controls button').count(),3);
   const visualBefore=await page.evaluate(()=>JSON.stringify(s));
   await page.locator('.living-infrastructure-controls button[data-infrastructure=water]').click();
   assert.match(await page.locator('.living-infrastructure-detail h2').innerText(),/Water and sewer/);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),visualBefore);
   await page.locator('#close').click();
   const recapCheck=await page.evaluate(()=>{
    const st=initial(1);const before=yearVisualSnapshot(st,1);st.newHomes[0]=60;st.infrastructureProjects=[{i:31,due:2}];const after=yearVisualSnapshot(st,2),changes=yearVisualChanges(before,after);
    return {housing:changes.some(c=>c.title.includes('housing opens')&&c.to===60),water:changes.some(c=>c.title.includes('Water and sewer')&&c.from===48&&c.to===88),empty:yearVisualChanges(before,before).length,legacy:yearVisualHtml({},1)};
   });
   assert.deepEqual(recapCheck,{housing:true,water:true,empty:0,legacy:''});
   const recapState=await page.evaluate(()=>{const old=s;try{s=initial(1);const before=yearVisualSnapshot(s,1);s.proposal=null;const result=advanceSimulation();result.record.visual={before,after:yearVisualSnapshot(s,2)};showYearScene(2);return JSON.stringify(s)}finally{s=old}});
   assert.equal(await page.locator('.year-change').count(),4);
   await page.locator('#close').click();
   const assets=await page.evaluate(async()=>{const paths=[...document.querySelectorAll('#livingCity img,#livingCity svg image')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(p=>p.includes('art/expansion/'));return Promise.all(paths.map(async p=>({path:p,ok:(await fetch(p)).ok})))});
   assert.ok(assets.length>=4);assert.ok(assets.every(a=>a.ok),JSON.stringify(assets));
   const expansionFiles=await page.evaluate(async()=>{const manifest=await fetch('art/expansion/manifest.json').then(r=>r.json());return Promise.all(manifest.files.map(async f=>{const im=new Image();im.src='art/expansion/'+f;try{await im.decode();return im.naturalWidth>0}catch{return false}}))});
   assert.equal(expansionFiles.length,60);assert.ok(expansionFiles.every(Boolean));
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
