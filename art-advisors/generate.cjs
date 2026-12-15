// One approved batch. No retries, no redirects, no publication.
const { mkdirSync, writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const { style, advisors } = require('./prompts.json');
const model = 'gemini-nano-banana-3';
const maxOutputTokens = 4096;
const batch = Object.entries(advisors).map(([id, description]) => ({
  id, model, prompt: style + ' ' + description
}));
assert.deepEqual(batch.map(item => item.id), ['mara', 'dana', 'theo', 'rosa', 'sam']);
// https://ai.google.dev/gemini-api/docs/pricing
// Conservative estimate using one input token per byte plus overhead,
// pricing every output token at the higher image rate.
const upperEstimate = batch.reduce((sum, item) =>
  sum + ((Buffer.byteLength(item.prompt) + 256) * 1.5 + maxOutputTokens * 30) / 1e6, 0);
assert(upperEstimate < 2);
console.log('Five 1K images, estimated upper cost USD', upperEstimate.toFixed(4));

async function generate() {
  const key = process.env.GEMINI_API_KEY;
  assert(key, 'Missing GEMINI_API_KEY');
  mkdirSync('generated');
  const save = () => writeFileSync('generated/manifest.json', JSON.stringify(batch, null, 2));
  for (const item of batch) {
    item.status = 'attempted';
    save();
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(150000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: item.prompt }] }],
        generationConfig: { responseModalities: ['IMAGE'], candidateCount: 1, maxOutputTokens,
          imageConfig: { aspectRatio: '1:1', imageSize: '1K' } }
      })
    });
    assert(response.ok, item.id + ' HTTP ' + response.status);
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
    item.status = 'received';
    save();
    console.log('Received', item.id);
  }
}
if (process.argv[2] === '--generate') generate().catch(error => {
  console.error('Batch stopped without retry.', error.message);
  process.exitCode = 1;
});
