#!/usr/bin/env python3
# konten-animasi v1 - dibuat oleh Hendry Dwi Agusman
"""Render animasi HTML (engine-template) ke MP4, frame demi frame.

Contoh:
  python render_mp4.py anim.html --out anim.mp4 --audio voice.mp3
  python render_mp4.py anim.html --scale 0.5            # draft cepat
  python render_mp4.py anim.html --still 0.5,3,7        # simpan PNG untuk cek visual
  python render_mp4.py anim.html --still scenes --sheet cek.png --scale 0.3
                                                        # satu lembar kontak: tengah tiap adegan (hemat token)
  python render_mp4.py anim.html --out a.mp4 --audio vo.m4a --music musik.mp3 [--music-vol 0.18]
                                                        # musik latar, otomatis mengecil saat VO bicara
  python render_mp4.py anim.html --cover 4.2            # simpan cover PNG resolusi penuh di detik 4,2
  python render_mp4.py anim.html --range 0-120 --out p1.mp4      # video panjang: render per potongan (tanpa suara)
  python render_mp4.py anim.html --range 120-240 --out p2.mp4
  python render_mp4.py --join p1.mp4 p2.mp4 --audio vo.m4a [--music m.mp3] --out final.mp4
  python render_mp4.py --check                          # cek prasyarat (termasuk WebGL untuk style 3D)
Animasi 3D (dirakit dengan pustaka 3D) dikenali otomatis dan dirender lewat WebGL software.
  python render_mp4.py anim.html --out a.mp4 --q3d 0.75 --fps 24   # 3D lebih cepat (lapisan 3D sedikit lebih lembut)
"""
import argparse, shutil, subprocess, sys, pathlib, time


def check():
    ok = True
    if shutil.which("ffmpeg"):
        print("ffmpeg: ada")
    else:
        print("ffmpeg: TIDAK ADA (install ffmpeg)"); ok = False
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b = p.chromium.launch(); b.close()
        print("playwright + chromium: ada")
        try:
            with sync_playwright() as p:
                b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
                pg = b.new_page()
                gl_ok = pg.evaluate("!!document.createElement('canvas').getContext('webgl')"); b.close()
            print("WebGL (hanya untuk style 3D):", "ada" if gl_ok else "TIDAK ADA (style 2D tetap bisa)")
        except Exception:
            print("WebGL (hanya untuk style 3D): TIDAK ADA (style 2D tetap bisa)")
    except Exception as e:
        print("playwright/chromium: TIDAK SIAP ->", str(e).splitlines()[0])
        print("  pip install playwright && playwright install chromium"); ok = False
    return ok


def make_sheet(shots, out, cols=None):
    from PIL import Image, ImageDraw
    ims = [Image.open(f).convert("RGB") for _, f in shots]
    w, h = ims[0].size
    tw = 240 if h >= w else 360
    th = round(h * tw / w)
    cols = min(len(ims), cols or (6 if h >= w else 4))
    rows = -(-len(ims) // cols)
    sheet = Image.new("RGB", (cols * (tw + 8) + 8, rows * (th + 30) + 8), (24, 24, 24))
    dr = ImageDraw.Draw(sheet)
    for i, ((t, f), im) in enumerate(zip(shots, ims)):
        x, y = 8 + (i % cols) * (tw + 8), 8 + (i // cols) * (th + 30)
        sheet.paste(im.resize((tw, th)), (x, y + 22))
        dr.text((x, y + 4), "#%d  %.1fs" % (i + 1, t), fill=(255, 210, 63))
        f.unlink()
    sheet.save(out)
    print("lembar kontak:", out, "(%d frame)" % len(ims))


def audio_args(a, T):
    """Argumen ffmpeg untuk VO (input 1) dan musik latar (input 2); video = input 0."""
    if a.audio and a.music:
        fo = max(0.0, T - 1.5)
        return ["-filter_complex",
                "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo][sc];"
                f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={a.music_vol},atrim=0:{T:.3f},"
                f"afade=t=in:d=1,afade=t=out:st={fo:.3f}:d=1.5[m];"
                "[m][sc]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=400[md];"
                "[vo][md]amix=inputs=2:duration=longest:normalize=0[a]",
                "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k", "-t", f"{T:.3f}"]
    if a.audio:
        return ["-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-t", f"{T:.3f}"]
    return []


def join(a):
    """Gabung potongan hasil --range (urut), lalu tambahkan VO dan musik."""
    out = pathlib.Path(a.out or "gabungan.mp4")
    lst = out.with_suffix(".parts.txt")
    lst.write_text("".join("file '%s'\n" % pathlib.Path(p).resolve().as_posix() for p in a.join), encoding="utf-8")
    T = sum(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "csv=p=0", p]).decode().strip()) for p in a.join)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst)]
    if a.audio:
        cmd += ["-i", a.audio]
    if a.audio and a.music:
        cmd += ["-stream_loop", "-1", "-i", a.music]
    cmd += ["-c:v", "copy", "-movflags", "+faststart"] + audio_args(a, T) + [str(out)]
    rc = subprocess.call(cmd); lst.unlink()
    if rc != 0:
        sys.exit("ffmpeg gagal menggabung potongan.")
    print(f"selesai: {out}  ({len(a.join)} potongan, {T:.1f} dtk)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("html", nargs="?")
    ap.add_argument("--out", help="file MP4 keluaran (default: samanama .mp4)")
    ap.add_argument("--audio", help="file voice over untuk digabung")
    ap.add_argument("--fps", type=int, help="default: dari CFG.FPS di HTML")
    ap.add_argument("--scale", type=float, default=1.0, help="0.5 = draft setengah resolusi")
    ap.add_argument("--crf", type=int, default=18, help="kualitas x264 (lebih kecil = lebih bagus)")
    ap.add_argument("--still", help="daftar detik dipisah koma, simpan PNG lalu keluar")
    ap.add_argument("--outdir", help="folder untuk still (default: folder HTML)")
    ap.add_argument("--sheet", help="gabungkan semua still jadi satu PNG lembar kontak di path ini")
    ap.add_argument("--music", help="musik latar (opsional, butuh --audio); diulang bila lebih pendek")
    ap.add_argument("--music-vol", type=float, default=0.18, help="volume dasar musik (0-1)")
    ap.add_argument("--cover", type=float, help="detik untuk cover PNG resolusi penuh, lalu keluar")
    ap.add_argument("--q3d", type=float, help="resolusi lapisan 3D, 0.25-1 (default 1). 0.75 = render 3D sekitar 35%% lebih cepat, sedikit lebih lembut; teks tetap tajam")
    ap.add_argument("--range", help="render hanya rentang detik A-B (mis. 0-120) jadi potongan tanpa suara; untuk video panjang")
    ap.add_argument("--join", nargs="+", help="gabung potongan MP4 hasil --range (urut), plus --audio/--music, ke --out")
    ap.add_argument("--gl", action="store_true", help="paksa mode WebGL (otomatis untuk animasi 3D)")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    if a.check:
        sys.exit(0 if check() else 1)
    if a.join:
        return join(a)
    if not a.html:
        ap.error("butuh path HTML (atau --check)")
    if a.cover is not None:
        a.still, a.scale = str(a.cover), 1.0
    if not a.still and not shutil.which("ffmpeg"):
        sys.exit("ffmpeg tidak ditemukan. Jalankan dengan --check untuk detail.")

    from playwright.sync_api import sync_playwright
    html = pathlib.Path(a.html).resolve()
    url = html.as_uri() + "?render=1"
    if a.q3d:
        url += "&q3d=%g" % a.q3d

    with sync_playwright() as p:
        is3d = a.gl or "/*ENGINE3D*/" in html.read_text(encoding="utf-8", errors="ignore")
        gl = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
        b = p.chromium.launch(args=(gl if is3d else ["--disable-gpu"]) + ["--font-render-hinting=none"])
        if is3d:
            print("mode 3D (WebGL lewat render software): lebih lambat dari 2D", flush=True)
        pg = b.new_page()
        pg.goto(url); pg.wait_for_function("window.__ready===true", timeout=30000)
        meta = pg.evaluate("window.__meta"); pg.close()
        W, H, dur = meta["W"], meta["H"], meta["duration"]
        fps = a.fps or meta["FPS"]

        ctx = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=a.scale)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: print("JS error:", e, file=sys.stderr))
        pg.goto(url); pg.wait_for_function("window.__ready===true", timeout=30000)

        if a.still:
            outdir = pathlib.Path(a.outdir) if a.outdir else html.parent
            outdir.mkdir(parents=True, exist_ok=True)
            if a.still == "scenes":
                times = [round(st + d * 0.6, 2) for st, d in meta.get("scenes", [])] or [dur / 2]
            else:
                times = [float(x) for x in a.still.split(",")]
            shots = []
            for t in times:
                pg.evaluate("t=>__seek(t)", t)
                f = outdir / (f"{html.stem}_cover.png" if a.cover is not None else f"{html.stem}_still_{t:g}s.png")
                pg.screenshot(path=str(f)); shots.append((t, f))
                if not a.sheet:
                    print(f)
            b.close()
            if a.sheet:
                make_sheet(shots, a.sheet)
            return

        out = pathlib.Path(a.out) if a.out else html.with_suffix(".mp4")
        n = max(1, round(dur * fps))
        f0, f1 = 0, n
        if a.range:
            ra, rb = (float(x) for x in a.range.split("-"))
            f0, f1 = max(0, round(ra * fps)), min(n, round(rb * fps))
            if f1 <= f0:
                sys.exit("--range kosong: video hanya %.1f dtk." % dur)
            if a.audio or a.music:
                sys.exit("--range merender potongan tanpa suara. Suara dan musik digabung saat --join.")
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps),
               "-c:v", "mjpeg", "-i", "-"]
        T = n / fps
        if a.audio:
            cmd += ["-i", a.audio]
        if a.audio and a.music:
            cmd += ["-stream_loop", "-1", "-i", a.music]
        cmd += ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", str(a.crf), "-movflags", "+faststart"]
        cmd += audio_args(a, T) + [str(out)]
        ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        t_start = time.time()
        try:
            for i in range(f0, f1):
                pg.evaluate("t=>__seek(t)", i / fps)
                ff.stdin.write(pg.screenshot(type="jpeg", quality=95))
                if (i - f0) % 30 == 0 or i == f1 - 1:
                    el = time.time() - t_start
                    eta = el / (i - f0 + 1) * (f1 - i - 1)
                    print(f"frame {i-f0+1}/{f1-f0}  sisa ~{eta:.0f} dtk", flush=True)
            ff.stdin.close(); ff.wait()
        except BrokenPipeError:
            sys.exit("ffmpeg berhenti lebih awal. Cek pesan error di atas.")
        finally:
            b.close()
        if ff.returncode != 0:
            sys.exit("ffmpeg gagal.")
        print(f"selesai: {out}  ({W}x{H} x{a.scale}, {fps} fps, {(f1-f0)/fps:.1f} dtk)")


if __name__ == "__main__":
    main()
