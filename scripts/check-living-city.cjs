const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
(async()=>{
 const server=spawn('python',['-m','http.server','8765','--directory','dist'],{stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8765')).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  browser=await chromium.launch({headless:true});
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:850}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:8765');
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
   await page.evaluate(()=>{const old=JSON.stringify(s);trafficExperiment(s,0,1,false);if(old!==JSON.stringify(s))throw Error('Traffic experiment mutated state')});
   await page.evaluate(()=>{trafficVisit({district:0,curb:false});});
   const trafficState=await page.evaluate(()=>JSON.stringify(s));
   for(const mode of ['Peak bus pilot','Priority bus lane']){
    await page.getByRole('button',{name:mode,exact:true}).click();
    if(await page.locator('.bus-stop-panel').count()){
     for(const [label,frame] of [['Stop at curb',1],['Open doors',2],['Depart safely',3],['Replay arrival',0]]){
      await page.getByRole('button',{name:label,exact:true}).click();
      assert.equal(await page.locator('.bus-stop-scene img').getAttribute('src'),'art/expansion/bus-motion-'+frame+'.webp');
     }
     assert.equal(await page.evaluate(()=>JSON.stringify(s)),trafficState);
    }
    const target=await page.evaluate(()=>{const t=trafficExperiment(s,0,trafficPreview,false).travel;return Math.min(t.spare,t.trips-t.shift)});
    for(let i=0;i<target;i++)await page.getByRole('button',{name:'Assign slot',exact:true}).click();
    await page.getByRole('button',{name:'Check allocation'}).click();
    assert.match(await page.locator('.street-allocation [role=status]').innerText(),/Correct/);
   }
   assert.equal(await page.getByRole('button',{name:'Return to council proposals →'}).isEnabled(),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),trafficState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.repairProjects[2]={stage:'hearing',homes:8};repairVisit({district:2});});
   assert.ok(await page.locator('.repair-field img[src$="repair-interior.webp"]').evaluate(e=>e.complete&&e.naturalWidth>0||e.getAttribute('src').includes('repair-interior')));
   const repairState=await page.evaluate(()=>JSON.stringify(s));
   for(const labels of [['Arrange nearby homes with kitchens','Replace shared plumbing','Inspect and return residents home'],['Set up shared temporary kitchen','Stabilize plumbing for inspection','Complete final work next year']]){
    for(const label of labels)await page.getByRole('button',{name:label,exact:true}).click();
    await page.getByRole('button',{name:'Check sequence'}).click();
    assert.match(await page.locator('.repair-field [role=status]').innerText(),/Sequence complete/);
    if(labels[0].startsWith('Arrange'))await page.getByRole('button',{name:'Occupied repairs',exact:true}).click();
   }
   assert.equal(await page.getByRole('button',{name:'Return to council proposals →'}).isEnabled(),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),repairState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.searchCases[0]=[8,5,4];s.cash=3;searchVisit({district:0});});
   const searchState=await page.evaluate(()=>JSON.stringify(s));
   const selects=page.locator('.search-field select');
   assert.equal(await selects.count(),3);
   await selects.nth(0).selectOption('1');
   await page.getByRole('button',{name:'Return to council proposals →'}).click();
   assert.match(await page.locator('.search-field [role=status]').innerText(),/Match each household/);
   for(let i=0;i<3;i++)await selects.nth(i).selectOption(String(i));
   await page.getByRole('button',{name:'Landlord outreach',exact:true}).click();
   assert.match(await page.locator('.search-field .heat-readout').innerText(),/6 potential placements/);
   assert.match(await page.locator('.search-field .heat-readout').innerText(),/11 still searching/);
   await page.getByRole('button',{name:'Deposit grant',exact:true}).click();
   assert.match(await page.locator('.search-field .heat-readout').innerText(),/4 potential placements/);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),searchState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.queue=[{d:0,n:24,help:16,due:s.year+2},{d:1,n:22,help:20,due:s.year+1}];constructionVisit()});
   assert.equal(await page.locator('.field-stage-strip img').count(),4);
   const constructionState=await page.evaluate(()=>JSON.stringify(s));
   const years=page.locator('.construction-field select');
   assert.equal(await years.count(),2);
   await years.nth(0).selectOption(String(await page.evaluate(()=>s.year)));
   await page.getByRole('button',{name:'Confirm occupancy calendar →'}).click();
   assert.match(await page.locator('.construction-field [role=status]').innerText(),/not yet available/);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),constructionState);
   for(let i=0;i<2;i++)await years.nth(i).selectOption(String(await page.evaluate(i=>s.queue[i].due,i)));
   await page.getByRole('button',{name:'Confirm occupancy calendar →'}).click();
   assert.match(await page.locator('.construction-field [role=status]').innerText(),/remaining urgent waiting list/);
   const allocation=await page.evaluate(()=>constructionOccupancyPlan(constructionSession.projects,s.need).map(r=>r.placements));
   const fields=page.locator('.occupancy-planning input');
   assert.equal(await fields.count(),allocation.length);
   for(let i=0;i<allocation.length;i++){await fields.nth(i).fill(String(allocation[i]));await fields.nth(i).blur();}
   await page.getByRole('button',{name:'Confirm occupancy calendar →'}).click();
   assert.equal(await page.locator('#dialog').isVisible(),false);
   const overlap=await page.evaluate(()=>constructionOccupancyPlan([{d:0,n:20,help:20,due:3},{d:0,n:18,help:18,due:4}],[30]).map(r=>r.placements));
   assert.deepEqual(overlap,[20,10]);
   assert.equal(await page.evaluate(()=>{const current=JSON.parse(JSON.stringify(s));delete current.constructionFieldVisits;return JSON.stringify(current)}),constructionState);
   assert.equal(await page.evaluate(()=>constructionVisit()),false);
   await page.evaluate(()=>{s.access[2]={year:s.year,homes:8,votes:[],reserve:8000,due:0,open:false,people:['Mira','Leo'].map(name=>({name,home:'Third floor with stairs only',choice:'Awaiting an offer',days:0,done:false}))};accessFieldVisit({district:2})});
   const accessState=await page.evaluate(()=>JSON.stringify(s));
   for(const [name,answers] of [['Install an elevator',['accept','accept']],['Retrofit two ground-floor apartments',['decline','accept']],['Partner with a nearby accessible building',['decline','accept']]]){
    await page.getByRole('button',{name,exact:true}).click();
    for(let i=0;i<2;i++)await page.locator('.access-field select').nth(i).selectOption(answers[i]);
    await page.getByRole('button',{name:'Check resident responses'}).click();
    assert.match(await page.locator('.access-field [role=status]').innerText(),/Correct/);
   }
   assert.equal(await page.getByRole('button',{name:'Return to council proposals →'}).isEnabled(),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),accessState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.newHomes=s.newHomes.map(()=>0)});
   assert.equal(await page.evaluate(()=>infrastructureVisit()),false);
   await page.evaluate(()=>{s.newHomes[0]=50;infrastructureVisit()});
   const infraState=await page.evaluate(()=>JSON.stringify(s));
   const survey=await page.evaluate(()=>infrastructureSurvey(s));
   assert.equal(survey[0].gap,2);
   assert.equal(survey[1].gap,0);
   const infraSelect=page.locator('.infrastructure-field select');
   assert.equal(await infraSelect.count(),3);
   await page.getByRole('button',{name:'Complete citywide survey →'}).click();
   assert.match(await page.locator('.infrastructure-field [role=status]').innerText(),/Compare demand/);
   for(let i=0;i<survey.length;i++)await infraSelect.nth(i).selectOption(survey[i].gap?'strained':'within');
   await page.getByRole('button',{name:'Complete citywide survey →'}).click();
   assert.equal(await page.locator('#dialog').isVisible(),false);
   assert.equal(await page.evaluate(()=>{const x=JSON.parse(JSON.stringify(s));delete x.infrastructureVisits;return JSON.stringify(x)}),infraState);
   assert.equal(await page.evaluate(()=>infrastructureVisit()),false);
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
    const before=infrastructureApproval(st,1);
    st.infrastructureProjects=[{i:31,due:2}];
    const pending=infrastructureApproval(st,1);
    const after=infrastructureApproval(st,2);
    const plan=initial(1);plan.queue=[{d:0,n:60,help:40,due:3}];
    return {water:before[0][1],pending:pending[0][1],after:after[0][1],anticipatory:contributionChoices(plan).includes(34),unbuilt:infrastructureSurvey(plan)[0].demand};
   });
   assert.deepEqual(capacityApproval,{water:-3,pending:-3,after:0,anticipatory:true,unbuilt:0});
   const planCheck=await page.evaluate(()=>{
    const st=initial(1);st.queue=[{d:0,n:60,help:40,due:2,contribution:.6}];st.infrastructureProjects=[{i:31,due:3}];
    const before=JSON.stringify(st),rows=planningForecast(st,3);
    return {unchanged:before===JSON.stringify(st),homes:rows.map(r=>r.homes),water:rows.map(r=>r.capacity[0].gap),restricted:rows.map(r=>r.restricted),operations:rows.map(r=>r.budget.infrastructure)};
   });
   assert.deepEqual(planCheck,{unchanged:true,homes:[0,60,60],water:[0,12,0],restricted:[0,.6,.6],operations:[0,0,.2]});
   const planState=await page.evaluate(()=>JSON.stringify(s));
   await page.getByRole('button',{name:'Multi-year capital plan ↗'}).click();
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
));
     }
     assert.equal(await page.evaluate(()=>JSON.stringify(s)),trafficState);
    }
    const target=await page.evaluate(()=>{const t=trafficExperiment(s,0,trafficPreview,false).travel;return Math.min(t.spare,t.trips-t.shift)});
    for(let i=0;i<target;i++)await page.getByRole('button',{name:'Assign slot',exact:true}).click();
    await page.getByRole('button',{name:'Check allocation'}).click();
    assert.match(await page.locator('.street-allocation [role=status]').innerText(),/Correct/);
   }
   assert.equal(await page.getByRole('button',{name:'Return to council proposals →'}).isEnabled(),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),trafficState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.repairProjects[2]={stage:'hearing',homes:8};repairVisit({district:2});});
   assert.ok(await page.locator('.repair-field img[src$="repair-interior.webp"]').evaluate(e=>e.complete&&e.naturalWidth>0||e.getAttribute('src').includes('repair-interior')));
   const repairState=await page.evaluate(()=>JSON.stringify(s));
   for(const labels of [['Arrange nearby homes with kitchens','Replace shared plumbing','Inspect and return residents home'],['Set up shared temporary kitchen','Stabilize plumbing for inspection','Complete final work next year']]){
    for(const label of labels)await page.getByRole('button',{name:label,exact:true}).click();
    await page.getByRole('button',{name:'Check sequence'}).click();
    assert.match(await page.locator('.repair-field [role=status]').innerText(),/Sequence complete/);
    if(labels[0].startsWith('Arrange'))await page.getByRole('button',{name:'Occupied repairs',exact:true}).click();
   }
   assert.equal(await page.getByRole('button',{name:'Return to council proposals →'}).isEnabled(),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),repairState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.searchCases[0]=[8,5,4];s.cash=3;searchVisit({district:0});});
   const searchState=await page.evaluate(()=>JSON.stringify(s));
   const selects=page.locator('.search-field select');
   assert.equal(await selects.count(),3);
   await selects.nth(0).selectOption('1');
   await page.getByRole('button',{name:'Return to council proposals →'}).click();
   assert.match(await page.locator('.search-field [role=status]').innerText(),/Match each household/);
   for(let i=0;i<3;i++)await selects.nth(i).selectOption(String(i));
   await page.getByRole('button',{name:'Landlord outreach',exact:true}).click();
   assert.match(await page.locator('.search-field .heat-readout').innerText(),/6 potential placements/);
   assert.match(await page.locator('.search-field .heat-readout').innerText(),/11 still searching/);
   await page.getByRole('button',{name:'Deposit grant',exact:true}).click();
   assert.match(await page.locator('.search-field .heat-readout').innerText(),/4 potential placements/);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),searchState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.queue=[{d:0,n:24,help:16,due:s.year+2},{d:1,n:22,help:20,due:s.year+1}];constructionVisit()});
   assert.equal(await page.locator('.field-stage-strip img').count(),4);
   const constructionState=await page.evaluate(()=>JSON.stringify(s));
   const years=page.locator('.construction-field select');
   assert.equal(await years.count(),2);
   await years.nth(0).selectOption(String(await page.evaluate(()=>s.year)));
   await page.getByRole('button',{name:'Confirm occupancy calendar →'}).click();
   assert.match(await page.locator('.construction-field [role=status]').innerText(),/not yet available/);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),constructionState);
   for(let i=0;i<2;i++)await years.nth(i).selectOption(String(await page.evaluate(i=>s.queue[i].due,i)));
   await page.getByRole('button',{name:'Confirm occupancy calendar →'}).click();
   assert.equal(await page.locator('#dialog').isVisible(),false);
   assert.equal(await page.evaluate(()=>{const current=JSON.parse(JSON.stringify(s));delete current.constructionFieldVisits;return JSON.stringify(current)}),constructionState);
   assert.equal(await page.evaluate(()=>constructionVisit()),false);
   await page.evaluate(()=>{s.access[2]={year:s.year,homes:8,votes:[],reserve:8000,due:0,open:false,people:['Mira','Leo'].map(name=>({name,home:'Third floor with stairs only',choice:'Awaiting an offer',days:0,done:false}))};accessFieldVisit({district:2})});
   const accessState=await page.evaluate(()=>JSON.stringify(s));
   for(const [name,answers] of [['Install an elevator',['accept','accept']],['Retrofit two ground-floor apartments',['decline','accept']],['Partner with a nearby accessible building',['decline','accept']]]){
    await page.getByRole('button',{name,exact:true}).click();
    for(let i=0;i<2;i++)await page.locator('.access-field select').nth(i).selectOption(answers[i]);
    await page.getByRole('button',{name:'Check resident responses'}).click();
    assert.match(await page.locator('.access-field [role=status]').innerText(),/Correct/);
   }
   assert.equal(await page.getByRole('button',{name:'Return to council proposals →'}).isEnabled(),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(s)),accessState);
   await page.locator('#close').click();
   await page.evaluate(()=>{s.newHomes=s.newHomes.map(()=>0)});
   assert.equal(await page.evaluate(()=>infrastructureVisit()),false);
   await page.evaluate(()=>{s.newHomes[0]=50;infrastructureVisit()});
   const infraState=await page.evaluate(()=>JSON.stringify(s));
   const survey=await page.evaluate(()=>infrastructureSurvey(s));
   assert.equal(survey[0].gap,2);
   assert.equal(survey[1].gap,0);
   const infraSelect=page.locator('.infrastructure-field select');
   assert.equal(await infraSelect.count(),3);
   await page.getByRole('button',{name:'Complete citywide survey →'}).click();
   assert.match(await page.locator('.infrastructure-field [role=status]').innerText(),/Compare demand/);
   for(let i=0;i<survey.length;i++)await infraSelect.nth(i).selectOption(survey[i].gap?'strained':'within');
   await page.getByRole('button',{name:'Complete citywide survey →'}).click();
   assert.equal(await page.locator('#dialog').isVisible(),false);
   assert.equal(await page.evaluate(()=>{const x=JSON.parse(JSON.stringify(s));delete x.infrastructureVisits;return JSON.stringify(x)}),infraState);
   assert.equal(await page.evaluate(()=>infrastructureVisit()),false);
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
    const before=infrastructureApproval(st,1);
    st.infrastructureProjects=[{i:31,due:2}];
    const pending=infrastructureApproval(st,1);
    const after=infrastructureApproval(st,2);
    const plan=initial(1);plan.queue=[{d:0,n:60,help:40,due:3}];
    return {water:before[0][1],pending:pending[0][1],after:after[0][1],anticipatory:contributionChoices(plan).includes(34),unbuilt:infrastructureSurvey(plan)[0].demand};
   });
   assert.deepEqual(capacityApproval,{water:-3,pending:-3,after:0,anticipatory:true,unbuilt:0});
   const planCheck=await page.evaluate(()=>{
    const st=initial(1);st.queue=[{d:0,n:60,help:40,due:2,contribution:.6}];st.infrastructureProjects=[{i:31,due:3}];
    const before=JSON.stringify(st),rows=planningForecast(st,3);
    return {unchanged:before===JSON.stringify(st),homes:rows.map(r=>r.homes),water:rows.map(r=>r.capacity[0].gap),restricted:rows.map(r=>r.restricted),operations:rows.map(r=>r.budget.infrastructure)};
   });
   assert.deepEqual(planCheck,{unchanged:true,homes:[0,60,60],water:[0,12,0],restricted:[0,.6,.6],operations:[0,0,.2]});
   const planState=await page.evaluate(()=>JSON.stringify(s));
   await page.getByRole('button',{name:'Multi-year capital plan ↗'}).click();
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
