const assert = require('node:assert/strict');

module.exports = async function checkInterviews(browser, base) {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  try {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.click('#introSkip');
    await page.click('#fullCity');
    if (await page.isVisible('#dialog')) await page.locator('#close').click();
    await page.evaluate(() => hearing());
    await page.click('#wordDone');
    await page.getByRole('button', { name: /^Family interview/ }).first().click();
    const audio = page.locator('.interview audio');
    const first = await audio.elementHandle();
    await first.evaluate(el => el.play());
    await page.getByRole('button', { name: /^Ask: / }).click();
    assert.ok(await first.evaluate(el => el.paused));
    const second = await audio.elementHandle();
    await second.evaluate(el => el.play());
    await page.getByRole('button', { name: 'Return to the hearing' }).click();
    assert.ok(await second.evaluate(el => el.paused));

    // Make all residents available together, including event-specific interviews.
    const clips = await page.evaluate(async () => {
      const originalOptions = window.familyOptions;
      const options = Object.keys(familyStories).map(key => [key, 'Test district']);
      const checked = new Set();
      try {
        window.familyOptions = () => options;
        for (const [index, [key]] of options.entries()) {
          for (const follow of [false, true]) {
            familyInterview(0, index, follow);
            const player = document.querySelector('.interview audio');
            const story = familyStories[key];
            const path = new URL(player.querySelector('source').src).pathname;
            if (!path.endsWith('/voices/' + key + '-' + (follow ? 2 : 1) + '.mp3') ||
                document.querySelector('.interview blockquote').textContent !== '“' + story[follow ? 4 : 2] + '”' ||
                player.getAttribute('aria-label') !== 'Listen to ' + story[0].split(',')[0] ||
                !player.controls || player.preload !== 'none' || !player.paused) {
              throw new Error('Wrong interview player or transcript for ' + path);
            }
            await player.play();
            if (!(player.duration > 1) || player.error) throw new Error('Cannot play ' + path);
            checked.add(path);
          }
        }
        return checked.size;
      } finally {
        window.familyOptions = originalOptions;
      }
    });
    assert.equal(clips, 36);
    await page.locator('#close').click();
    await page.waitForFunction(() => document.querySelector('.interview audio').paused);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
};
