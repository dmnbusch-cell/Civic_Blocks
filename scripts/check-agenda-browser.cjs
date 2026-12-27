const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
 const url='http://127.0.0.1:8766/';
 const server=spawn('python',['-m','http.server','8766','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
 try{
  for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  for(const width of [390,1280])for(const level of [1,2]){
   const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===390});
   page.setDefaultTimeout(4000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.location().url+" "+m.text())});
   const press=async selector=>width===390?page.tap(selector):page.click(selector);
   const dismiss=async()=>{if(await page.isVisible('#dialog'))await press('#close')};
   await page.goto(url);
   await page.click('#introSkip');
   await page.click('#fullCity');
   await dismiss();
   assert.equal(await page.evaluate(()=>s.mode),'city');
   await press('#hearing button');
   await press('#wordDone');
   assert.doesNotMatch(await page.innerText('#modal'),/re-elected|voted out/);
   await dismiss();
   await page.evaluate(level=>{s=newTerm(level);s.seed=29;render()},level);
   async function add(i){
    await press('#plan .secondary');
    await press('#cards [onclick="card('+i+')"]');
    await press('#choose');
   }
   await add(1);
   await press('.living-select button:nth-child(2)');
   await add(0);
   assert.equal(await page.locator('#plan li').count(),2);
   await press('#plan li:first-child button:nth-child(2)');
   await page.reload();
   await dismiss();
   assert.deepEqual(await page.evaluate(()=>s.agenda),[{i:0,d:1},{i:1,d:0}]);
   await press('#plan li:first-child button:last-child');
   await add(0);
   assert.equal(await page.evaluate(()=>s.year),1);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await press('#advance');
   assert.equal(await page.evaluate(()=>s.history[0]?.actions.length),2);
   assert.equal(await page.evaluate(()=>s.year),2);
   assert.match(await page.innerText('#modal'),/Tax-credit apartments/);
   await page.reload();await dismiss();
   assert.equal(await page.evaluate(()=>s.queue.length),1);
   assert.equal(await page.evaluate(()=>s.agenda.length),0);
   await press('#advance');
   assert.ok(await page.isVisible('.site-game'));
   const seed=await page.evaluate(()=>constructionCase(s).seed);
   const jobs=[
    [[0,2],[1,4],[3],[5,6],[7]],
    [[0,1],[2,3],[4,5],[6],[7]],
    [[1,2],[0],[3,4],[5,6],[7]]
   ][seed];
   if(process.env.CIVIC_CAPTURE&&level===1)await page.screenshot({path:'/tmp/site-'+width+'.png'});
   for(const [k,shift] of jobs.entries()){
    if(k===1){
     await page.reload();await dismiss();await press('#advance');
     assert.match(await page.innerText('.site-progress'),/Shift 2/);
    }
    for(const i of shift){
     if(width===1280)await page.locator('#job'+i).press('Enter');
     else await press('#job'+i);
    }
    await press('.site-game .primary');
   }
   assert.match(await page.innerText('.site-game'),/passed inspection/);
   await press('.site-game .primary');
   await press('#advance');
   assert.equal(await page.evaluate(()=>s.year),3);
   assert.equal(await page.evaluate(()=>s.siteLedger.length),1);
   assert.equal(await page.evaluate(()=>s.queue[0].due),3);
   assert.deepEqual(errors,[]);
   console.log({width,level,year:3,errors});
   await page.close();
  }
 }finally{server.kill();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
