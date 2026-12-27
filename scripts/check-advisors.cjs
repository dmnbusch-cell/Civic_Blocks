const assert = require('node:assert/strict');

module.exports = async function checkAdvisors(browser, base) {
  const ids = ['mara', 'dana', 'theo', 'rosa', 'sam'];
  for (const width of [360, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: 800 },
      reducedMotion: width === 360 ? 'reduce' : 'no-preference'
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.click('#introSkip');
    await page.click('#fullCity');
    if (await page.locator('#dialog').isVisible()) await page.locator('#close').click();
    await page.evaluate(() => openAdvisorPicker());
    const faces = page.locator('.pick img.advisor-face');
    assert.deepEqual(await faces.evaluateAll(images => images.map(img => img.dataset.advisor)), ids);
    for (const id of ids) {
      const portrait = faces.and(page.locator('[data-advisor="' + id + '"]'));
      await portrait.evaluate(img => img.decode());
      const details = await portrait.evaluate(img => ({
        name: img.closest('button').querySelector('h3').textContent,
        label: img.alt, url: img.getAttribute('src'), size: [img.naturalWidth, img.naturalHeight],
        inside: img.getBoundingClientRect().right <= window.innerWidth
      }));
      assert.equal(details.url, 'art/advisors/' + id + '.webp');
      assert.equal(details.label, 'Portrait of ' + details.name);
      assert.equal(details.size[0], details.size[1]);
      assert.ok(details.size[0] >= 176 && details.inside);
    }
    await faces.nth(2).click();
    const selected = '#advisor img[data-advisor="theo"]';
    await page.locator(selected).evaluate(img => img.decode());
    await page.reload();
    await page.locator(selected).evaluate(img => img.decode());
    await page.evaluate(() => hearing());
    await page.click('#wordDone');
    await page.locator('.advisor-note img[data-advisor="theo"]').evaluate(img => img.decode(), null, { timeout: 3000 });
    await page.locator('#close').click();

    await page.evaluate(() => {
      s.proposal = null;
      advanceSimulation();
      showYearScene(0);
    });
    await page.locator('.advisor-note img[data-advisor="theo"]').evaluate(img => img.decode(), null, { timeout: 3000 });
    await page.locator('#close').click();

    await page.route('**/art/advisors/rosa.webp', route => route.abort());
    await page.evaluate(() => chooseAdvisor('rosa'));
    const fallback = page.locator('#advisor canvas[data-advisor="rosa"]');
    await fallback.waitFor({ timeout: 3000 });
    assert.equal(await fallback.getAttribute('aria-label'), 'Portrait of Rosa Delgado');
    assert.deepEqual(errors, []);
    await page.close();
  }
};
