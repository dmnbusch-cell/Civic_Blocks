"""Fixed pilot: six requests maximum; no automatic retries."""
import base64
import io
import json
import os
import urllib.request
from pathlib import Path
from PIL import Image

MODEL = "gemini-nano-banana-3"
IDS = ("city-housing", "city-condition", "city-activity", "boiler-scene", "boiler-motion", "street-scene")
prompts = json.loads(Path("art-pilot/prompts.json").read_text())
if tuple(p["id"] for p in prompts) != IDS:
    raise SystemExit("Unexpected pilot manifest")
key = os.environ.get("GEMINI_API_KEY")
if not key:
    raise SystemExit("Missing API key")
out = Path("generated")
out.mkdir(exist_ok=False)
ledger = out / "manifest.json"
records = []
for item in prompts:
    ident = item["id"]
    record = {"id": ident, "model": MODEL, "prompt": item["prompt"], "status": "attempted"}
    records.append(record)
    ledger.write_text(json.dumps(records, indent=2))
    payload = {"contents":[{"parts":[{"text":item["prompt"]}]}],
               "generationConfig":{"responseModalities":["IMAGE"],"candidateCount":1,
               "imageConfig":{"aspectRatio":"16:9" if ident.endswith("scene") else "1:1","imageSize":"1K"}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=json.dumps(payload).encode(),
        headers={"x-goog-api-key":key,"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(req, timeout=150) as response:
            result = json.load(response)
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"Stopped at {ident}: HTTP {exc.code}; no retry") from None
    parts = [p["inlineData"] for c in result.get("candidates",[]) for p in c.get("content",{}).get("parts",[]) if p.get("inlineData",{}).get("mimeType","").startswith("image/")]
    if len(parts) != 1:
        raise SystemExit(f"Unexpected image count for {ident}; stopped")
    with Image.open(io.BytesIO(base64.b64decode(parts[0]["data"],validate=True))) as image:
        image.load()
        if min(image.size)<256:
            raise SystemExit("Image too small")
        image.save(out / f"{ident}.png")
        record.update(status="validated", dimensions=list(image.size), file=f"{ident}.png")
    record["usageMetadata"] = result.get("usageMetadata",{})
    ledger.write_text(json.dumps(records,indent=2))
    print("Validated", ident)
