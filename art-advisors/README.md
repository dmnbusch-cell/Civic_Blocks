# Civic Blocks advisor portraits

The [December 14 batch](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49436030910) returned five original 1024px square JPEGs from Gemini Nano Banana 3. Each prompt combines the style in `prompts.json`, one space and the description keyed by advisor ID. The character designs follow the existing canvas faces and advisor bios.

The initial request returned HTTP 400 with no artwork. The corrected batch used the same image settings as the expansion artwork. At [Google's standard rates](https://ai.google.dev/gemini-api/docs/pricing), the reported 1,321 prompt, 5,600 image and 7,306 thinking tokens cost an estimated $0.2247765. The API did not supply an invoice. See `manifest.json` for individual usage, original SHA-256 hashes and game filenames.

The one-time Actions workflow was retired after import. The generator requires a billable key and explicit generation flag. Any new batch needs a fresh budget check and approval.

For conversion from the reviewed originals, run the following in the repository with the JPEGs in the current directory.

```sh
for id in mara dana theo rosa sam; do
  convert "$id.jpg" -resize 320x320 -strip -quality 89 "dist/art/advisors/$id.webp"
done
```

Run `node scripts/check-living-city.cjs` with Playwright and Chromium installed. The advisor checks cover portrait decoding, labels, selection across reloads, hearing and year-end notes, and canvas fallback at two viewport sizes.
