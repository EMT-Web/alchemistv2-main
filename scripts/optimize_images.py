"""Make small, pre-compressed WebP copies of the images the home page loads.

Writes public/opt/<name>-<width>.webp and data/optimized-images.json, mapping the
original public path to the widths available. Originals are left untouched, so
pages that still send them through next/image are not affected.

usage: python3 -I optimize_images.py <repo_dir>
"""
import json
import os
import re
import sys

from PIL import Image, ImageOps

repo = sys.argv[1]
pub = os.path.join(repo, "public")
out_dir = os.path.join(pub, "opt")
os.makedirs(out_dir, exist_ok=True)

HERO = [
    "/cms/21b97a43bc01a80f83acc204029f580c03013c6b.jpg",
    "/images/hero-bgs/chefchaouen2.jpg",
    "/images/hero-bgs/testemo.jpg",
]
HERO_WIDTHS = [640, 828, 1080, 1920]
CARD_WIDTHS = [800]


def resolve(img):
    if not img:
        return None
    m = re.search(r"([0-9a-f]{6,})-\d+x\d+[.-](\w+)", json.dumps(img))
    return f"/cms/{m.group(1)}.{m.group(2)}" if m else None


dataset = json.load(open(os.path.join(repo, "data/cms/dataset.json")))
cards = set()
for doc in dataset:
    if doc.get("_type") in ("destination", "post"):
        r = resolve(doc.get("mainImage"))
        if r:
            cards.add(r)
local = open(os.path.join(repo, "data/localBlogPosts.ts")).read()
cards.update(re.findall(r'"image":\s*"([^"]+)"', local))

jobs = {}
for s in cards:
    jobs.setdefault(s, set()).update(CARD_WIDTHS)
for s in HERO:
    jobs.setdefault(s, set()).update(HERO_WIDTHS)

manifest = {}
before = after = 0
for src, widths in sorted(jobs.items()):
    path = pub + src
    if not os.path.exists(path):
        print("missing", src)
        continue
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    base = os.path.splitext(os.path.basename(src))[0]
    done = []
    for w in sorted(widths):
        tw = min(w, im.width)
        if done and tw <= done[-1]:
            continue  # source smaller than this width, already covered
        h = round(im.height * tw / im.width)
        small = im.resize((tw, h), Image.LANCZOS) if tw < im.width else im
        name = f"{base}-{tw}.webp"
        small.save(os.path.join(out_dir, name), "WEBP", quality=72, method=6)
        done.append(tw)
        after += os.path.getsize(os.path.join(out_dir, name))
    before += os.path.getsize(path)
    manifest[src] = {str(w): f"/opt/{base}-{w}.webp" for w in done}

with open(os.path.join(repo, "data/optimized-images.json"), "w") as f:
    json.dump(manifest, f, indent=1, sort_keys=True)
    f.write("\n")
print(len(manifest), "images", before, "bytes of originals", after, "bytes of webp")
