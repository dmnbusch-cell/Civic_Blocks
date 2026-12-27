const assert = require('node:assert/strict');

module.exports = async function checkOpening(browser, base) {
  for (const [width,height,picks] of [[320,568,[0]], [375,740,[1]], [1280,800,[1,0]]]) {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:width<500, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(4000);
    const press = async selector => {
      const element = page.locator(selector);
      if (width<500) return element.tap();
      await element.focus();
      await page.keyboard.press('Enter');
    };
    const fits = async selector => {
      const rect = await page.locator(selector).boundingBox();
      assert.ok(rect && rect.y>=0 && rect.y+rect.height<=height && rect.x>=0 && rect.x+rect.width<=width,
        selector+' outside '+width+'x'+height+' '+JSON.stringify(rect));
    };
    try {
      await page.goto(base);
      await page.click('#introSkip');
      assert.ok((await page.innerText('body')).split(/\s+/).length<=55);
      assert.ok(!await page.isVisible('dialog[open]'));
      await fits('[data-choice="1"]');
      assert.ok(!await page.isVisible('#firstVote'));
      await press('[data-choice="0"]');
      await press('[data-choice="0"]');
      assert.equal(await page.evaluate(()=>s.agenda.length),0);
      for (const id of picks) await press('[data-choice="'+id+'"]');
      await fits('#firstVote');
      const draft = await page.evaluate(()=>s.agenda);
      assert.deepEqual(draft.map(a=>a.i),picks);
      assert.equal(await page.evaluate(()=>s.cash),5);
      await page.reload();
      assert.equal(await page.locator('.proposal[aria-pressed=true]').count(),picks.length);
      await press('#fullCity');
      assert.deepEqual(await page.evaluate(()=>s.agenda),draft);
      await press('#quickVote');
      await press('#firstVote');
      assert.equal(await page.evaluate(()=>s.history.length),1);
      assert.equal(await page.evaluate(()=>s.year),2);
      assert.equal(await page.evaluate(()=>s.queue.length),Number(picks.includes(1)));
      const need=await page.evaluate(()=>housingNeed(s));
      const recap=await page.innerText('#opening');
      assert.ok(recap.includes('120 → '+need));
      assert.equal(recap.includes('17 households signed leases'),picks.includes(0));
      assert.equal(recap.includes('year 3'),picks.includes(1));
      await page.reload();
      await fits('#nextYear');
      await press('#nextYear');
      assert.ok(await page.isVisible(picks.includes(1)?'.site-game':'.heat-game'));
      await press('#close');
      assert.ok(await page.isVisible('#hearing'));
      const saved=await page.evaluate(()=>localStorage.getItem(key));
      await page.goto(base+'/?practice=1');
      await page.click('#introSkip');
      assert.ok(await page.isVisible('#openingTitle'));
      await press('[data-choice="1"]');
      await page.goto(base);
      assert.equal(await page.evaluate(()=>s.year),2);
      assert.equal(await page.evaluate(()=>localStorage.getItem(key)),saved);
      assert.deepEqual(errors,[]);
    } finally {
      await page.close();
    }
  }
};
