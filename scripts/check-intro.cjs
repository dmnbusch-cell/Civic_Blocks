const assert = require('node:assert/strict');

module.exports = async function checkIntro(browser, base) {
  for (const [width, height] of [[320,568],[1280,800]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'});
    const errors=[];
    page.on('pageerror', error=>errors.push(error.message));
    page.setDefaultTimeout(6000);
    try {
      await page.goto(base);
      const film=page.locator('#bayfieldIntro');
      const audio=film.locator('audio');
      const game=()=>page.evaluate(()=>JSON.stringify(s));
      const before=await game();
      const visible=async selector=>{
        const b=await page.locator(selector).boundingBox();
        assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width && b.y+b.height<=height,selector);
      };
      await visible('#introSkip');
      await visible('#introStart');
      assert.ok(await audio.evaluate(el=>el.paused));
      const captions=await film.locator('.intro-captions p').evaluateHandle(el=>{
        const lines=[];
        new MutationObserver(()=>lines.push(el.textContent)).observe(el,{childList:true});
        return lines;
      });
      await page.click('#introStart');
      await page.waitForFunction(()=>document.querySelector('#bayfieldIntro audio').currentTime>.15);
      await visible('.intro-captions');
      const frame=()=>film.locator('canvas').evaluate(canvas=>canvas.toDataURL('image/jpeg',.4));
      const first=await frame();
      await page.waitForTimeout(220);
      assert.equal(first===await frame(),width===320,'Respect reduced motion during the ferry shot');
      await page.click('#introSound');
      assert.ok(await audio.evaluate(el=>el.muted));
      await page.click('#introPause');
      assert.ok(await audio.evaluate(el=>el.paused));
      const stopped=await frame();
      await page.waitForTimeout(125);
      assert.equal(stopped===await frame(),true,'Pause should freeze the animation');
      await audio.evaluate(el=>{el.playbackRate=3});
      await page.click('#introPause');
      for(const index of [1,2,3,4,5,6]){
        await page.waitForSelector('#bayfieldIntro[data-scene="'+index+'"]');
        await visible('.intro-captions');
        const name=await film.locator('.intro-captions span').textContent();
        assert.equal(name.split(' · ')[0],['Jada','Jada','Mara','Dana','Theo','Rosa','Sam'][index]);
      }
      await film.waitFor({state:'detached'});
      assert.deepEqual((await captions.jsonValue()).slice(-3),[
        'It’s your vote,','but we can’t do everything for everyone.','We have to make choices.'
      ]);
      await captions.dispose();
      assert.equal(await game(),before);
      await page.click('[data-choice="1"]');
      const draft=await game();
      await page.reload();
      assert.equal(await film.count(),0);
      await page.click('.replay-intro');
      await page.keyboard.press('Escape');
      await film.waitFor({state:'detached'});
      assert.equal(await game(),draft);
      await page.goto(base+'/?intro=1');
      await page.click('#introSkip');
      assert.equal(await game(),draft);
      await page.click('#firstVote');
      await page.reload();
      assert.equal(await film.count(),0);
      assert.ok(await page.isVisible('#nextYear'));
      assert.deepEqual(errors,[]);
    } finally { await page.close() }
  }
  const offline=await browser.newPage();
  try {
    await offline.route('**/audio/bayfield.mp3', route=>route.abort());
    await offline.goto(base);
    await offline.click('#introStart');
    await offline.waitForSelector('#bayfieldIntro[data-scene="1"]',{timeout:9000});
    assert.ok(await offline.isHidden('#introSound'));
    await offline.click('#introSkip');
    assert.ok(await offline.isVisible('[data-choice="1"]'));
  } finally {await offline.close()}
};
