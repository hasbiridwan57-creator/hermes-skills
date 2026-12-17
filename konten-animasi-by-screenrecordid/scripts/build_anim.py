#!/usr/bin/env python3
# konten-animasi v1 - dibuat oleh Hendry Dwi Agusman
"""Rakit animasi HTML dari checkpoint + file adegan.

  python build_anim.py CHECKPOINT-nama.md --dir anim/ --out nama.html

Folder --dir berisi:
  shared.js      (opsional) helper bersama: palet, latar, fungsi pembuat elemen yang dipakai ulang
  scenes-1.js    adegan batch 1, isinya panggilan S(no,{setup(r){...},update(t,r,p){...}})
  scenes-2.js    batch 2, dst. (urut nama file)
Ukuran, safe area, T (timing) dan CAPTIONS diambil dari checkpoint, jadi ganti timing = rakit ulang saja.
Caption mati bila keputusan.caption = false. PROFIL (profil lembaga) dari checkpoint; LOGO dari --logo
(file gambar, disematkan sebagai data URI) atau null.
Kalau sebuah file .html animasi diberikan sebagai --dir, adegan diambil kembali dari dalamnya.


  python build_anim.py --extract nama.html anim/   # pecah HTML lama jadi shared.js + scenes-1.js
                                                   # (untuk melanjutkan batch di chat baru)
"""
import argparse, base64, json, mimetypes, re, sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import checkpoint as ck

SIZE = {"9:16": (1080, 1920, 380), "16:9": (1920, 1080, 90), "1:1": (1080, 1080, 70), "4:5": (1080, 1350, 70)}
MARK_A, MARK_B = "/* >>> ADEGAN-MULAI */", "/* <<< ADEGAN-SELESAI */"
SH_A, SH_B = "/* >>> SHARED-MULAI */", "/* <<< SHARED-SELESAI */"


def from_html(p):
    s = p.read_text(encoding="utf-8")
    get = lambda a, b: s[s.index(a) + len(a):s.index(b)] if a in s else ""
    return get(SH_A, SH_B).strip(), get(MARK_A, MARK_B).strip()


def main():
    if len(sys.argv) == 4 and sys.argv[1] == "--extract":
        shared, scenes = from_html(pathlib.Path(sys.argv[2]))
        d = pathlib.Path(sys.argv[3]); d.mkdir(parents=True, exist_ok=True)
        (d / "shared.js").write_text(shared + "\n", encoding="utf-8")
        (d / "scenes-1.js").write_text(scenes + "\n", encoding="utf-8")
        print("Diekstrak ke %s: shared.js, scenes-1.js (%d adegan). Batch baru tulis ke scenes-2.js dst."
              % (d, len(re.findall(r"\bS\(\s*\d+", scenes))))
        return
    ap = argparse.ArgumentParser()
    ap.add_argument("ckpt")
    ap.add_argument("--dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--logo", help="file logo PNG/JPG/SVG (opsional)")
    a = ap.parse_args()
    st = ck.load(a.ckpt)
    k = st.get("keputusan", {})
    W, H, safeB = SIZE.get(k.get("rasio", "9:16"), SIZE["9:16"])
    T = st.get("timing")
    if not T:
        sys.exit("Checkpoint belum punya timing. Jalankan timing.py dulu.")
    d = pathlib.Path(a.dir)
    if d.suffix == ".html":
        shared, scenes = from_html(d)
    else:
        shared = (d / "shared.js").read_text(encoding="utf-8") if (d / "shared.js").exists() else ""
        files = sorted(d.glob("scenes-*.js"), key=lambda f: int(re.sub(r"\D", "", f.stem) or 0))
        if not files:
            sys.exit("Tidak ada scenes-*.js di " + a.dir)
        scenes = "\n".join(f.read_text(encoding="utf-8") for f in files)
    tpl = (pathlib.Path(__file__).parent.parent / "assets" / "engine-template.html").read_text(encoding="utf-8")
    logo = None
    if a.logo:
        lp = pathlib.Path(a.logo)
        mt = mimetypes.guess_type(lp.name)[0] or "image/png"
        logo = "data:%s;base64,%s" % (mt, base64.b64encode(lp.read_bytes()).decode())
    caps = st.get("captions", []) if k.get("caption", True) else []
    js = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
    assets = pathlib.Path(__file__).parent.parent / "assets"
    out = (tpl.replace("{{JUDUL}}", st.get("judul", "Animasi"))
              .replace("/*__CFG__*/{W:1080,H:1920,FPS:30,safeB:380}", js({"W": W, "H": H, "FPS": 30, "safeB": safeB}))
              .replace("/*__T__*/[]", js(T))
              .replace("/*__CAPTIONS__*/[]", js(caps))
              .replace("/*__PROFIL__*/null", js(st.get("profil")))
              .replace("/*__LOGO__*/null", js(logo))
              .replace("/*__SHARED__*/", SH_A + "\n" + shared + "\n" + SH_B)
              .replace("/*__SCENES__*/", MARK_A + "\n" + scenes + "\n" + MARK_B))
    pathlib.Path(a.out).write_text(out, encoding="utf-8")
    n = len(re.findall(r"\bS\(\s*\d+", scenes))
    print("Animasi dirakit: %s | %dx%d | %d dari %d adegan | %.1f dtk | %.0f KB"
          % (a.out, W, H, n, len(T), T[-1]["start"] + T[-1]["dur"], len(out.encode()) / 1024))
    missing = sorted({x["no"] for x in T} - {int(m) for m in re.findall(r"\bS\(\s*(\d+)", scenes)})
    if missing:
        print("Adegan belum ditulis:", ", ".join(map(str, missing)))


if __name__ == "__main__":
    main()
