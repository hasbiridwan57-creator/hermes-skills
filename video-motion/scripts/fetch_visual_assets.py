#!/usr/bin/env python3
"""fetch_visual_assets.py <project_dir> [--manifest PATH] [--dry]
Resolve visual_manifest.json -> aset lokal di <project>/assets/visuals/.

Alur per entitas (sesuai SOP upgrade):
  1. Cek skills/video-motion/assets/brands/ via brands_index.json -> copy.
  2. brand_logo belum ada -> Simple Icons CDN / jsDelivr.
  3. real_photo -> Wikimedia Commons (fallback Pexels/Unsplash tanpa key tidak
     dipakai; kalau gagal, dilaporkan).
  4. product_screenshot -> Playwright headless screenshot URL (manifest harus
     punya "url"); tanpa URL -> ditandai gagal agar diisi manual.
Validasi: ukuran >1KB + format valid (SVG diawali <svg, PNG magic, JPG magic,
bukan HTML error). Exit 1 bila ada aset gagal.
"""
import argparse, hashlib, json, pathlib, re, shutil, sys, urllib.parse, urllib.request

SKILL = pathlib.Path(__file__).resolve().parent.parent
BRANDS = SKILL / "assets" / "brands"
INDEX = json.loads((BRANDS / "brands_index.json").read_text())

UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) HermesVideoAssets/1.0"}


def valid(path: pathlib.Path) -> bool:
    # ikon Simple Icons bisa 300–600 byte (mis. google-gemini.svg 416B) — ambang
    # 1KB membuang logo sah. Yang ditolak: kosong/HTML error/404 text.
    if not path.exists() or path.stat().st_size <= 64:
        return False
    head = path.read_bytes()[:2048].lstrip()
    if head.startswith(b"<svg") or b"<svg" in head[:512]:
        return True
    if head.startswith(b"\x89PNG"):
        return True
    if head.startswith(b"\xff\xd8\xff"):
        return True
    if head.startswith(b"GIF8"):
        return True
    return False


def http_get(url, timeout=30):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get_content_type()


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def brand_lookup(keyword):
    k = keyword.lower().strip()
    for name, meta in INDEX.items():
        if k == name or k in meta.get("aliases", []):
            p = BRANDS / meta["file"]
            return name, p if p.exists() and valid(p) else None
    # fallback: cocokkan slug (tanpa spasi/tanda hubung, mis. "google gemini" -> "googlegemini")
    def flat(s):
        return re.sub(r"[^a-z0-9]", "", s.lower())
    fk = flat(k)
    for name, meta in INDEX.items():
        cands = [name] + list(meta.get("aliases", []))
        if any(flat(c) == fk for c in cands):
            p = BRANDS / meta["file"]
            return name, p if p.exists() and valid(p) else None
    return None, None


def fetch_brand(keyword):
    slug = slugify(keyword)
    urls = [
        f"https://cdn.simpleicons.org/{slug}",
        f"https://cdn.jsdelivr.net/npm/simple-icons/icons/{slug}.svg",
    ]
    for u in urls:
        try:
            data, _ = http_get(u)
            if len(data) > 64 and b"<svg" in data[:2048]:
                return data, u, "svg"
        except Exception:
            continue
    return None, None, None


def fetch_wikimedia(query):
    params = {
        "action": "query", "format": "json", "generator": "search",
        "gsrnamespace": "6", "gsrlimit": "5", "gsrsearch": query,
        "prop": "imageinfo", "iiprop": "url|size|mime", "iiurlwidth": "1200",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    data, _ = http_get(url)
    j = json.loads(data)
    pages = j.get("query", {}).get("pages", {})
    for pg in pages.values():
        ii = (pg.get("imageinfo") or [{}])[0]
        u = ii.get("thumburl") or ii.get("url")
        mime = ii.get("mime", "")
        if not u or mime not in ("image/jpeg", "image/png"):
            continue
        raw, _ = http_get(u)
        ext = ".png" if mime == "image/png" else ".jpg"
        return raw, u, ext
    return None, None, None


def fetch_screenshot(url, out_path):
    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        return False, "playwright tidak terpasang"
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        pg = b.new_page(viewport={"width": 1280, "height": 800}, device_scale_factor=2)
        try:
            pg.goto(url, wait_until="networkidle", timeout=30000)
            pg.wait_for_timeout(1200)
            pg.screenshot(path=str(out_path))
            b.close()
            return valid(out_path), "screenshot playwright"
        except Exception as e:
            b.close()
            return False, f"goto gagal: {e}"


def resolve_entity(ent, dest_dir):
    kw = ent.get("keyword", "")
    typ = ent.get("type", "brand_logo")
    fn = slugify(kw) + (".svg" if typ == "brand_logo" else ".jpg")
    dest = dest_dir / fn
    if dest.exists() and valid(dest):
        return {"keyword": kw, "status": "cached", "path": str(dest), "size": dest.stat().st_size}
    # 1. brand lokal
    name, local = brand_lookup(kw)
    if local:
        shutil.copy2(local, dest_dir / local.name)
        dest = dest_dir / local.name
        return {"keyword": kw, "status": "local_brand", "path": str(dest), "size": dest.stat().st_size}
    # 2. brand CDN
    if typ == "brand_logo":
        data, src, ext = fetch_brand(kw)
        if data:
            dest = dest_dir / (slugify(kw) + ".svg")
            dest.write_bytes(data)
            if valid(dest):
                return {"keyword": kw, "status": "cdn", "source": src, "path": str(dest), "size": len(data)}
        return {"keyword": kw, "status": "FAILED", "error": "brand CDN tidak ketemu"}
    # 3. foto nyata
    if typ == "real_photo":
        data, src, ext = fetch_wikimedia(kw)
        if data:
            dest = dest_dir / (slugify(kw) + ext)
            dest.write_bytes(data)
            if valid(dest):
                return {"keyword": kw, "status": "wikimedia", "source": src, "path": str(dest), "size": len(data)}
        return {"keyword": kw, "status": "FAILED", "error": "foto Wikimedia tidak ketemu"}
    # 4. screenshot produk
    if typ == "product_screenshot":
        url = ent.get("url") or ent.get("asset_url")
        if not url:
            return {"keyword": kw, "status": "FAILED", "error": "manifest tanpa url untuk screenshot"}
        dest = dest_dir / (slugify(kw) + ".png")
        ok, why = fetch_screenshot(url, dest)
        if ok:
            return {"keyword": kw, "status": "screenshot", "source": url, "path": str(dest), "size": dest.stat().st_size}
        return {"keyword": kw, "status": "FAILED", "error": why}
    return {"keyword": kw, "status": "FAILED", "error": f"type tak dikenal: {typ}"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--manifest")
    ap.add_argument("--dry", action="store_true")
    args = ap.parse_args()
    proj = pathlib.Path(args.project).resolve()
    man_path = pathlib.Path(args.manifest).resolve() if args.manifest else proj / "visual_manifest.json"
    if not man_path.exists():
        print(f"FATAL: manifest tidak ada: {man_path}")
        return 2
    manifest = json.loads(man_path.read_text())
    dest_dir = proj / "assets" / "visuals"
    if not args.dry:
        dest_dir.mkdir(parents=True, exist_ok=True)
    results, fails = [], []
    for beat in manifest:
        for ent in beat.get("entities", []):
            if args.dry:
                name, local = brand_lookup(ent.get("keyword", ""))
                print(f"[dry] {beat.get('scene_id')} {ent.get('keyword')} type={ent.get('type')} "
                      f"-> {'LOCAL ' + str(local) if local else 'perlu fetch'}")
                continue
            r = resolve_entity(ent, dest_dir)
            r["scene_id"] = beat.get("scene_id")
            r["sha256"] = hashlib.sha256(pathlib.Path(r["path"]).read_bytes()).hexdigest()[:12] if r.get("path") and pathlib.Path(r["path"]).exists() else None
            results.append(r)
            tag = "OK " if r["status"] != "FAILED" else "FAIL"
            print(f"[{tag}] scene {r['scene_id']} {r['keyword']:<24} {r['status']:<12} "
                  f"{r.get('size', 0)}B {r.get('path', r.get('error',''))}")
            if r["status"] == "FAILED":
                fails.append(r)
    if args.dry:
        return 0
    report = proj / "assets" / "visuals" / "fetch_report.json"
    report.write_text(json.dumps({"results": results, "failed": fails}, indent=2))
    print(f"\nTotal {len(results)} entitas, gagal {len(fails)}. Laporan: {report}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
