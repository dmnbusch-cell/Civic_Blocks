const assert=require('node:assert/strict');

module.exports=async function checkAtlas(browser,url){
 const page=await browser.newPage({reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',msg=>{if(msg.type()==='error'&&msg.text().includes('<svg'))errors.push(msg.text())});
 await page.goto(url);
 await page.click('#introSkip');
 await page.click('#fullCity');
 if(await page.isVisible('#dialog'))await page.click('#close');
 const motion=page.locator('#atlasLife');
 await page.selectOption('#atlasLayer','places');
 for(const level of [1,2]){
  await page.evaluate(level=>{s=initial(level);render()},level);
  await page.locator('#atlasImage').evaluate(image=>image.decode());
  await motion.scrollIntoViewIfNeeded();
  assert.equal(await motion.evaluate(svg=>svg.animationsPaused()),true);
  const before=await page.evaluate(()=>JSON.stringify(s));
  for(const width of [320,360,390,480,1280]){
   await page.setViewportSize({width,height:850});
   const label=page.locator('.atlas-pin').first();
   assert.match(await label.getAttribute('aria-label'),/at risk .* funded/);
   assert.equal(await label.locator('.pin-funding').isVisible(),width>=480);
   const layout=await page.evaluate(()=>{
    const scene=by('atlasScene').getBoundingClientRect();
    const pins=Array.from(by('atlasPins').children,p=>p.getBoundingClientRect());
    return {
     aspect:Math.abs(scene.width-2*scene.height)<1,
     inside:pins.every(p=>p.left>=scene.left-1&&p.right<=scene.right+1&&p.top>=scene.top-1),
     separate:pins.every((p,i)=>pins.slice(i+1).every(q=>p.right<=q.left||p.left>=q.right||p.bottom<=q.top||p.top>=q.bottom))
    };
   });
   assert.deepEqual(layout,{aspect:true,inside:true,separate:true},'Map layout at '+width+' in city '+level);
  }
  await page.setViewportSize({width:320,height:850});
  await page.click('#atlasZoom');
  assert.equal(await page.locator('.pin-funding').first().isVisible(),true);
  await page.click('#atlasZoom');
  await page.setViewportSize({width:1280,height:850});
  assert.equal(await motion.locator('image[href*="map-"]').count(),0);
  // Sweep a complete crossing in scene pixels, including the loop seam.
  const samples=await motion.evaluate(svg=>{
   const boat=svg.querySelector('.harbor-crossing image');
   const frames=[];
   const start=22; // The boat enters from the left after its 10s phase offset.
   for(let t=start;t<=start+32;t+=.5){
    svg.setCurrentTime(t);
    const b=boat.getBoundingClientRect(),r=svg.getBoundingClientRect();
    frames.push({left:(b.left-r.left)*1254/r.width,top:(b.top-r.top)*627/r.height});
   }
   svg.setCurrentTime(0);
   return frames;
  });
  const visible=samples.filter(b=>b.left>-76&&b.top<627);
  assert.ok(visible.length>15);
  for(const [i,b] of visible.entries()){
   const shore=level===1?(b.left>40?564:520):(b.left>150?536:500);
   assert.ok(b.top>shore&&(!i||b.left>visible[i-1].left),JSON.stringify({level,b,prev:visible[i-1]}));
  }
  assert.ok(Math.abs(samples[0].left-samples.at(-1).left)<.1);
  await page.click('#atlasZoom');
  await page.selectOption('#atlasLayer','travel');
  assert.equal(await page.evaluate(()=>JSON.stringify(s)),before);
  await page.evaluate(()=>{s.busThrough[1]=1;s.priorityLane[0]=true;renderAtlas()});
  assert.equal(await page.locator('.bus-marker').count(),2);
  assert.match(await page.locator('.atlas-pin').nth(1).getAttribute('aria-label'),/Extra buses/);
  await page.evaluate(()=>{s.year=2;renderAtlas()});
  assert.equal(await page.locator('.bus-marker').count(),1);
  await page.click('#atlasZoom');
  await page.selectOption('#atlasLayer','places');
 }
 await page.click('#atlasMotion');
 await motion.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>!by('atlasLife').animationsPaused()&&by('atlasLife').getCurrentTime()>.1);
 await page.selectOption('#atlasLayer','living');
 assert.equal(await motion.evaluate(svg=>svg.animationsPaused()),true);
 await page.selectOption('#atlasLayer','places');
 await page.click('#atlasMotion');
 assert.equal(await motion.evaluate(svg=>svg.animationsPaused()),true);
 await page.route('**/art/map-bayfield.webp',r=>r.abort());
 await page.reload();
 if(await page.isVisible('#dialog'))await page.click('#close');
 await page.selectOption('#atlasLayer','places');
 await page.evaluate(()=>{s=initial(1);render()});
 await page.waitForSelector('#atlasScene.art-missing');
 assert.equal(await motion.locator('#drawn-water').count(),1);
 assert.equal(await motion.evaluate(svg=>svg.animationsPaused()),true);
 assert.deepEqual(errors,[]);
 await page.close();
};
