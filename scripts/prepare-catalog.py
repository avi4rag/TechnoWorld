"""Prepare the catalogue and responsive WebP images from the retained source inventory."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
analysis = root / "analysis"
out = root / "src/data"
media = root / "public/media/catalog"
media.mkdir(exist_ok=True, parents=True)
out.mkdir(exist_ok=True, parents=True)

def read(name):
    return json.loads((analysis / "data" / (name + ".json")).read_text(encoding="utf-8"))

def save(name, rows):
    (out / (name + ".json")).write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

products = read("products")
categories = read("categories")
images = {im["id"]: im for im in read("images")}
image_ids = sorted({im["imageId"] for p in products for im in p["images"] if im["localPath"]})

def convert(key):
    im = images[key]
    with Image.open(analysis / im["localPath"]) as original:
        pic = ImageOps.exif_transpose(original).convert("RGB")
        sizes = {}
        for label, maximum in (("card", 560), ("full", 1200)):
            resized = pic.copy()
            resized.thumbnail((maximum, maximum))
            filename = f"{key}-{label}.webp"
            dest = media / filename
            if not dest.exists():
                resized.save(dest, "WEBP", quality=80, method=3)
            sizes[label] = {"url": "/media/catalog/" + filename, "width": resized.width, "height": resized.height}
    return key, sizes

save("products", [{**{k: p[k] for k in ("id","name","category","categories","price","priceText","priceUnit","specs","sourcePage","anchor","sourceProductIds")}, "images": [im["imageId"] for im in p["images"] if im["localPath"]], "description": p["occurrences"][0]["descriptions"], "videoIds": [v["id"] for v in p["videos"]]} for p in products])
save("categories", [{k:c[k] for k in ("slug","name","description","productIds")} for c in categories])
save("videos", [{k:v[k] for k in ("id","productId","title","embedUrlBase","originalUrl")} for v in read("videos")])
with ThreadPoolExecutor(max_workers=6) as pool:
    save("image-map", dict(pool.map(convert, image_ids)))
print(len(products), "products and", len(image_ids), "images prepared")
