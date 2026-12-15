// One approved batch. No retries, no redirects, no publication.
const { mkdirSync, writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const { style, advisors } = require('./prompts.json');
const model = 'gemini-nano-banana-3';
const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + model;
const batch = Object.entries(advisors).map(([id, description]) => ({
  id, model, prompt: style + ' ' + description
}));
assert.deepEqual(batch.map(item => item.id), ['mara', 'dana', 'theo', 'rosa', 'sam']);
// https://ai.google.dev/gemini-api/docs/pricing
// Reserve one 1K image, up to 65,536 thinking/text tokens and up to
// 4,096 prompt tokens. Use the model's native image generation settings.
const reserveUSD = (1120 * 30 + 65536 * 7.5 + 4096 * 1.5) / 1e6;
assert(batch.every(item => Buffer.byteLength(item.prompt) < 3000));

async function checkResponse(response, operation) {
  if (response.ok) return;
  const { error } = await response.json().catch(() => ({}));
  const reason = error?.details?.find(detail => detail.reason)?.reason || error?.status;
  // Never log raw API responses, request headers or the key.
  const category = /^[A-Z_]{3,64}$/.test(reason) ? reason : 'UNKNOWN';
  throw new Error(operation + ' HTTP ' + response.status + ' ' + category);
}

async function generate() {
  const key = process.env.GEMINI_API_KEY;
  assert(key, 'Missing GEMINI_API_KEY');
  const headers = { 'x-goog-api-key': key, 'Content-Type': 'application/json' };
  const info = await fetch(endpoint, { headers, redirect: 'error', signal: AbortSignal.timeout(15000) });
  await checkResponse(info, 'Model check');
  const details = await info.json();
  assert(details.name === 'models/' + model && details.outputTokenLimit <= 65536);
  console.log('Model verified', model);
  let spentUSD = 0;
  mkdirSync('generated');
  const save = () => writeFileSync('generated/manifest.json', JSON.stringify(batch, null, 2));
  for (const item of batch) {
    assert(spentUSD + reserveUSD < 2, 'Budget exhausted');
    item.status = 'attempted';
    save();
    const response = await fetch(endpoint + ':generateContent', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(150000),
      headers,
      body: JSON.stringify({
        contents: [{ parts: [{ text: item.prompt }] }],
        generationConfig: { responseModalities: ['IMAGE'], candidateCount: 1,
          imageConfig: { aspectRatio: '1:1', imageSize: '1K' } }
      })
    });
    await checkResponse(response, item.id);
    const result = await response.json();
    item.usageMetadata = result.usageMetadata || {};
    save();
    const images = (result.candidates || []).flatMap(c => c.content?.parts || [])
      .map(p => p.inlineData).filter(p => p?.mimeType?.startsWith('image/'));
    assert.equal(images.length, 1);
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[images[0].mimeType];
    assert(ext, 'Unknown image type');
    const bytes = Buffer.from(images[0].data, 'base64');
    item.file = item.id + '.' + ext;
    item.sha256 = createHash('sha256').update(bytes).digest('hex');
    writeFileSync('generated/' + item.file, bytes);
    // Overestimate by pricing every reported token as image output.
    const count = item.usageMetadata.totalTokenCount;
    spentUSD += Number.isSafeInteger(count) && count > 0 ? count * 30 / 1e6 : reserveUSD;
    item.status = 'received';
    save();
    console.log('Received', item.id);
  }
}
if (process.argv[2] === '--generate') generate().catch(error => {
  console.error('Batch stopped without retry.', error.message);
  process.exitCode = 1;
});
