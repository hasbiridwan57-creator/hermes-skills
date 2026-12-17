#!/usr/bin/env python3
# konten-animasi v1 - dibuat oleh Hendry Dwi Agusman
"""Simpan dan baca checkpoint proyek (satu file Markdown yang bisa dibaca manusia).

  python checkpoint.py save CHECKPOINT-nama.md patch.json   # gabungkan patch ke state, tulis ulang file
  python checkpoint.py show CHECKPOINT-nama.md              # ringkasan + state untuk melanjutkan
  python checkpoint.py show CHECKPOINT-nama.md --vo         # teks VO utuh (gabungan VO semua adegan)
  python checkpoint.py show CHECKPOINT-nama.md --key naskah # satu bagian state saja

Patch adalah JSON berisi bagian yang berubah saja. Dict digabung (rekursif), list dan nilai lain diganti.
Kunci dengan nilai null dihapus. Untuk merevisi adegan tertentu saja tanpa mengirim ulang
seluruh naskah: {"ubah_adegan": {"3": {"vo": "..."}, "5": {"teks": "..."}}}. State disimpan di blok <!-- STATE ... STATE --> di akhir file.
"""
import json, re, sys, pathlib, datetime

TAHAP = {0: "Belum mulai", 1: "Naskah", 2: "Paket VO", 3: "Animasi HTML", 4: "MP4"}
BLOK = re.compile(r"<!-- STATE\n(.*?)\nSTATE -->", re.S)


def load(path):
    p = pathlib.Path(path)
    if not p.exists():
        return {}
    m = BLOK.search(p.read_text(encoding="utf-8"))
    if not m:
        sys.exit("Blok STATE tidak ditemukan di %s. File checkpoint rusak atau bukan checkpoint." % path)
    return json.loads(m.group(1))


def merge(a, b):
    for k, v in b.items():
        if v is None:
            a.pop(k, None)
        elif isinstance(v, dict) and isinstance(a.get(k), dict):
            merge(a[k], v)
        else:
            a[k] = v
    return a


def apply_scene_edits(st, edits):
    sc = st.get("naskah", {}).get("scenes", [])
    for no, ch in edits.items():
        hit = [x for x in sc if str(x.get("no")) == str(no)]
        if not hit:
            sys.exit("Adegan %s tidak ada di naskah." % no)
        merge(hit[0], ch)


def vo_text(st):
    return "\n\n".join(s.get("vo", "").strip() for s in st.get("naskah", {}).get("scenes", []) if s.get("vo"))


def cell(x):
    return str(x if x not in (None, "") else "-").replace("|", "/").replace("\n", " ")


def render(st):
    k = st.get("keputusan", {})
    t = st.get("tahap", 0)
    out = ["# CHECKPOINT: %s" % st.get("judul", "Proyek video"), "",
           "**Tahap selesai:** %d dari 4 (%s)  " % (t, TAHAP.get(t, "?")),
           "**Diperbarui:** %s  " % st.get("diperbarui", "-"),
           "**Langkah berikutnya:** %s" % st.get("next", "-"), "",
           "> Cara melanjutkan: buka **chat baru**, unggah file ini"]
    perlu = [x for x in st.get("unggah_berikutnya", []) if not x.startswith("CHECKPOINT")]
    out[-1] += (" bersama: " + ", ".join(perlu)) if perlu else ""
    out[-1] += ', lalu ketik **"lanjutkan proyek"**.'
    out += ["", "## Keputusan", ""]
    for label, key in [("Jenis naskah", "jenis_naskah"), ("Platform", "platform"), ("Rasio", "rasio"),
                       ("Durasi target", "durasi_target"), ("Style animasi", "style_animasi"), ("Mode", "mode"),
                       ("Caption di video", "caption"), ("Voice", "voice"), ("Style suara", "base_style")]:
        v = k.get(key, st.get("vo", {}).get(key))
        if v is not None and v != "":
            out.append("- %s: %s" % (label, {True: "ya", False: "tidak"}.get(v, v)))
    if st.get("audio", {}).get("duration"):
        out.append("- Durasi final (ikut audio VO): %.1f dtk" % st["audio"]["duration"])
    if st.get("profil", {}).get("nama"):
        out.append("- Profil lembaga: %s" % st["profil"]["nama"])
    sc = st.get("naskah", {}).get("scenes", [])
    if sc:
        tm = {x["no"]: x for x in st.get("timing", [])}
        out += ["", "## Naskah", "", "| No | Bagian | Waktu | VO | Teks layar | Ide visual |", "|---|---|---|---|---|---|"]
        for s in sc:
            w = tm.get(s.get("no"))
            waktu = "%.1f-%.1f dtk" % (w["start"], w["start"] + w["dur"]) if w else s.get("waktu", "-")
            out.append("| %s | %s | %s | %s | %s | %s |" % tuple(map(cell, (s.get("no"), s.get("bagian"), waktu, s.get("vo"), s.get("teks"), s.get("visual")))))
    n = st.get("naskah", {})
    if n.get("cek_fakta"):
        out += ["", "## Cek fakta", "", "| Kalimat di naskah | Fakta di sumber | Status |", "|---|---|---|"]
        out += ["| %s | %s | %s |" % tuple(map(cell, (c.get("kalimat"), c.get("fakta"), c.get("status")))) for c in n["cek_fakta"]]
    if n.get("caption"):
        out += ["", "## Caption", "", n["caption"] + ("\n\n" + " ".join(n.get("tagar", [])) if n.get("tagar") else "")]
    f = st.get("files", {})
    if f:
        out += ["", "## File proyek (unduh dan simpan)", ""] + ["- %s: `%s`" % (a, b) for a, b in f.items()]
    if st.get("catatan"):
        out += ["", "## Catatan", ""] + ["- " + c for c in st["catatan"]]
    out += ["", "<!-- Jangan ubah blok di bawah ini. Isinya dibaca Claude untuk melanjutkan proyek. -->",
            "<!-- STATE", json.dumps(st, ensure_ascii=False, indent=1), "STATE -->", ""]
    return "\n".join(out)


def main():
    a = sys.argv[1:]
    if len(a) >= 3 and a[0] == "save":
        patch = json.loads(pathlib.Path(a[2]).read_text(encoding="utf-8"))
        edits = patch.pop("ubah_adegan", None)
        st = merge(load(a[1]), patch)
        if edits:
            apply_scene_edits(st, edits)
        st["diperbarui"] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
        pathlib.Path(a[1]).write_text(render(st), encoding="utf-8")
        print("Checkpoint tersimpan: %s (tahap %s)" % (a[1], st.get("tahap", 0)))
    elif len(a) >= 2 and a[0] == "show":
        st = load(a[1])
        if not st:
            sys.exit("File tidak ada: " + a[1])
        if "--vo" in a:
            print(vo_text(st))
        elif "--key" in a:
            print(json.dumps(st.get(a[a.index("--key") + 1]), ensure_ascii=False, indent=1))
        else:
            print("Tahap selesai: %s (%s) | Berikutnya: %s" % (st.get("tahap", 0), TAHAP.get(st.get("tahap", 0)), st.get("next", "-")))
            print(json.dumps({x: st[x] for x in st if x not in ("naskah",)}, ensure_ascii=False, indent=1))
            print("Naskah: %d adegan (pakai --key naskah untuk isinya)" % len(st.get("naskah", {}).get("scenes", [])))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
