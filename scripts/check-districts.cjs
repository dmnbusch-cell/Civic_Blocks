const assert=require('node:assert/strict');

// Follow a vote from its district to the recap, and a changed repair plan
// from a partial schedule through reload to a single council settlement.
module.exports=async function checkDistricts(browser,url){
 for(const width of [320,1280]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);
  const press=async selector=>{
   const target=page.locator(selector).first();
   if(width===320)await target.tap();
   else{await target.focus();await page.keyboard.press('Enter')}
  };
  await page.goto(url);
  await page.click('#introSkip');
  await page.click('#fullCity');
  if(await page.isVisible('#dialog'))await press('#close');
  await press('#hearing button');
  await press('#wordDone');
  assert.match(await page.innerText('.first-choices'),/16 households/);
  assert.match(await page.innerText('.first-choices'),/17 households/);
  await press('.first-choices .primary');
  await press('#hearing button');
  assert.match(await page.innerText('#modal'),/\$2M available · 1 staff point left/);
  await press('#close');
  await page.evaluate(()=>{
   s=initial(1);
   s.queue=[{d:0,due:4,n:24,help:16}];
   s.siteLedger=['prior'];
   s.agenda=[{i:1,d:0}];render();
  });
  await press('#advance');
  await press('.recap-nav .primary');
  assert.match(await page.innerText('.year-transition'),/24 due Y3 · 24 due Y4/);
  await press('.recap-nav .primary');
  assert.match(await page.innerText('.recap-dates'),/48 funded/);
  await press('.recap-dates button');
  assert.equal(await page.inputValue('#atlasLayer'),'places');
  const schedule=()=>page.innerText('#districtDelivery');
  assert.match(await schedule(),/0 opened · 48 funded/);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'districtDelivery');
  await page.selectOption('#atlasLayer','living');
  assert.match(await page.innerText('.living-select button:first-child'),/24 due Y3/);
  assert.match(await schedule(),/24 due Y4/);
  await press('.living-select button:nth-child(2)');
  assert.equal(await page.locator('#districtDelivery').count(),0);
  await press('.living-select button:first-child');
  assert.match(await schedule(),/24 due Y3/);
  await page.evaluate(()=>{
   s=initial(1);s.repairProjects[2]={stage:'hearing',homes:8};
   s.agenda=[{i:23,d:2}];render();
  });
  await press('#advance');
  assert.ok(await page.isDisabled('#pick-0-1'));
  await press('#pick-0-0');
  await press('#changeRepair');
  assert.equal(await page.evaluate(()=>s.agenda[0].i),24);
  assert.deepEqual(await page.evaluate(()=>s.fieldDraft.picks),[]);
  await press('#pick-0-0');
  await press('#pick-1-0');
  assert.deepEqual(await page.evaluate(()=>s.fieldDraft.picks),[2,0]);
  await press('.repair-board .site-tools button:first-child');
  assert.deepEqual(await page.evaluate(()=>s.fieldDraft.picks),[]);
  await press('#pick-1-2');
  await press('.repair-board .site-tools button:last-child');
  await page.reload();
  await press('#advance');
  assert.equal(await page.getAttribute('#pick-1-2','aria-pressed'),'true');
  await press('#pick-0-0');await press('#pick-2-1');
  assert.match(await page.innerText('.repair-board [role=status]'),/Inspection passed.*10 days.*4 received/);
  assert.ok(await page.evaluate(()=>by('dialog').scrollWidth<=by('dialog').clientWidth));
  await press('.repair-board .primary');
  assert.equal(await page.evaluate(()=>s.cash),5);
  await page.reload();
  await press('#advance');
  assert.deepEqual(await page.evaluate(()=>[s.year,s.fieldLedger.length,s.history[0].field.waiting,s.cash]),[2,1,4,7]);
  await press('.recap-nav .primary');
  assert.match(await page.innerText('.street-recap'),/4 needed next-day support/);
  await press('#close');
  await page.evaluate(()=>{s=initial(2);s.cash=0;s.agenda=[{i:24,d:2}];s.repairProjects[2]={stage:'hearing',homes:8};render()});
  await press('#advance');
  assert.ok(await page.isDisabled('#changeRepair'));
  assert.ok(await page.isDisabled('#pick-0-0'));
  for(let k=0;k<4;k++)await press('#pick-'+k+'-2');
  assert.match(await page.innerText('.repair-board [role=status]'),/Missed inspection.*12 days/);
  await press('.repair-board .primary');await press('#advance');
  assert.equal(await page.evaluate(()=>s.history[0].field.extra),2);
  assert.deepEqual(errors,[]);
  await page.close();
 }
};
