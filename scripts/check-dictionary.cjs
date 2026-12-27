const assert = require('node:assert/strict');

module.exports = async function checkDictionary(browser, url) {
  for (const width of [320, 1280]) {
    const page = await browser.newPage({viewport:{width, height:width === 320 ? 600 : 850}});
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url);
    await page.click('#introSkip');
    await page.click('#fullCity');
    const book = page.locator('#dictionary');
    const names = () => book.locator('h3').allTextContents();
    const state = () => page.evaluate(() => JSON.stringify(s));
    const done = () => page.click('#wordDone');
    const fits = async () => {
      assert.ok(await book.evaluate(el => el.scrollWidth <= el.clientWidth &&
        el.getBoundingClientRect().right <= innerWidth && el.getBoundingClientRect().bottom <= innerHeight));
      assert.ok(await page.locator('#wordCards').evaluate(el => el.scrollWidth <= el.clientWidth));
    };
    const initial = await state();
    await page.click('#advisor [onclick="dictionary.open()"]');
    assert.ok((await names()).length > 50);
    await fits();
    await page.fill('#wordSearch', 'MILLS');
    assert.deepEqual(await names(), ['Mill']);
    await page.fill('#wordSearch', 'zzz');
    assert.match(await book.innerText(), /No words found/);
    await done();
    assert.equal(await state(), initial);

    await page.click('#advisor [onclick="openAdvisorPicker()"]');
    await page.locator('.pick button').first().click();
    await page.click('#hearing button');
    assert.deepEqual(await names(), ['Tax-credit apartments', 'Voucher']);
    assert.match(await book.innerText(), /Mara Ellison/);
    await fits();
    await page.click('#allWords');
    await page.click('#recentWords button');
    assert.deepEqual(await names(), ['Voucher']);
    await done();
    assert.ok(await page.isVisible('.first-choices'));
    assert.equal(await state(), initial);
    await page.click('#dialog .lookup');
    await page.fill('#wordSearch', 'tax credit');
    assert.deepEqual(await names(), ['Tax-credit apartments']);
    await page.keyboard.press('Escape');
    if (await book.isVisible()) await page.keyboard.press('Escape'); // Search may clear first.
    assert.ok(await page.isVisible('.first-choices'));
    await page.locator('.first-choices .primary').first().click();
    assert.equal(await page.evaluate(() => s.agenda.length), 1);
    await page.reload();
    await page.click('#hearing button');
    assert.equal(await book.isVisible(), false);
    await page.click('#close');

    await page.click('#finances summary');
    assert.deepEqual(await names(), ['Mill', 'Revenue']);
    await page.uncheck('#wordTips');
    await done();
    await page.reload();
    await page.click('#finances summary');
    await page.click('#debt');
    assert.equal(await book.isVisible(), false);
    await page.click('#dialog .lookup');
    await page.check('#wordTips');
    await done();
    await page.click('#close');
    await page.click('#debt');
    assert.deepEqual(await names(), ['Bond', 'Credit rating']);
    await done();
    await page.click('#close');
    await page.click('#budgetDesk [onclick="openBudget()"]');
    assert.deepEqual(await names(), ['Debt service', 'Debt service coverage']);
    await fits();
    await done();
    await page.click('#close');
    assert.equal(await page.evaluate(() => s.agenda.length), 1);
    await page.click('#plan .secondary');
    await page.click('#cards [onclick="card(2)"]');
    assert.deepEqual(await names(), ['Mixed-income zoning']);
    await done();
    await page.click('#close');
    assert.deepEqual(errors, []);
    await page.close();
    console.log('Dictionary passed at', width);
  }
};
