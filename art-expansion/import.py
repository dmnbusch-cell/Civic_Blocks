"""Import the approved expansion artifact. Never call an image API."""
import json
from pathlib import Path
from PIL import Image
from collections import deque
source=Path("approved")
out=Path("dist/art/expansion")
out.mkdir(parents=True,exist_ok=True)
prompts=json.loads(Path("art-expansion/prompts.json").read_text())
ledger=json.loads((source/"manifest.json").read_text())
assert len(ledger)==len(prompts)==24
assert {r["id"] for r in ledger if r["status"]=="validated"}=={p["id"] for p in prompts}
files=[]
for p in prompts:
    name=p["id"]
    with Image.open(source/(name+".png")) as im:
        if p["kind"]=="scene":
            scene=im.convert("RGB")
            scene.thumbnail((1280,720))
            target=out/(name+".webp")
            scene.save(target,quality=88,method=6)
            files.append(target.name)
            continue
        im=im.convert("RGBA")
        w,h=im.size
        # Retain consistent frame geometry rather than independently trimming subjects.
        for i in range(4):
            x,y=i%2,i//2
            tile=im.crop((x*w//2+4,y*h//2+4,(x+1)*w//2-4,(y+1)*h//2-4))
            if name!="bus-motion":
                pix=tile.load()
                tw,th=tile.size
                q=deque([(a,0) for a in range(tw)]+[(a,th-1) for a in range(tw)]+[(0,b) for b in range(th)]+[(tw-1,b) for b in range(th)])
                seen=set()
                while q:
                    a,b=q.popleft()
                    if not (0<=a<tw and 0<=b<th) or (a,b) in seen:continue
                    seen.add((a,b))
                    r,g,bl,alpha=pix[a,b]
                    if min(r,g,bl)<225 or max(r,g,bl)-min(r,g,bl)>25:continue
                    pix[a,b]=(r,g,bl,0)
                    q.extend(((a-1,b),(a+1,b),(a,b-1),(a,b+1)))
                assert tile.getbbox(),name
            tile.thumbnail((480,480))
            target=out/(name+"-"+str(i)+".webp")
            tile.save(target,quality=88,method=6)
            files.append(target.name)
assert len(files)==len(set(files))==sum(4 if p["kind"]=="sheet" else 1 for p in prompts)
for name in files:
    with Image.open(out/name) as im:im.verify()
(out/"manifest.json").write_text(json.dumps({"source_run":49117615103,"files":files,"bytes":sum((out/n).stat().st_size for n in files)},indent=2))
print("Validated",len(files),"optimized assets")
