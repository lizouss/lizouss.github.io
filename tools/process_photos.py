#!/usr/bin/env python3
"""
旅行照片处理：压缩 + 生成缩略图 + 清除 EXIF（含 GPS 定位）

用法（在项目根目录运行）：
    python3 tools/process_photos.py <原图> <输出名> [<原图> <输出名> ...]
例如：
    python3 tools/process_photos.py ~/Pictures/敦煌.jpg dunhuang
会生成：
    assets/travel/dunhuang.jpg        大图，长边 1440px，用于放大查看
    assets/travel/thumb/dunhuang.jpg  缩略图，短边 360px，用于照片带
并打印拍摄日期（如果照片里有），可以填到 data.js 的 date 字段。

论文配图加 --pub：
    python3 tools/process_photos.py --pub ~/paper/fig1.png caper
会生成：
    assets/pubs/caper.jpg        大图，长边 2000px（保证图中文字清晰），点击放大时用
    assets/pubs/thumb/caper.jpg  缩略图，宽 560px，用于论文列表
需要 Pillow：pip install Pillow
"""
import os, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "travel")
FULL_LONG_EDGE = 1440
THUMB_SHORT_EDGE = 360


def taken_date(im):
    exif = im.getexif()
    raw = exif.get_ifd(0x8769).get(36867)  # DateTimeOriginal（拍摄时间）
    return raw[:7].replace(":", ".") if raw else ""


def save(im, path, quality):
    clean = Image.new("RGB", im.size)          # 新建图像，不带任何元数据
    clean.paste(im.convert("RGB"))
    clean.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


def process(src, name):
    im = Image.open(src)
    date = taken_date(im)
    im = ImageOps.exif_transpose(im)            # 按拍摄方向转正

    full = im.copy()
    full.thumbnail((FULL_LONG_EDGE, FULL_LONG_EDGE), Image.LANCZOS)
    save(full, os.path.join(OUT, f"{name}.jpg"), 78)

    w, h = im.size
    s = THUMB_SHORT_EDGE / min(w, h)
    thumb = im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    save(thumb, os.path.join(OUT, "thumb", f"{name}.jpg"), 76)

    kb = lambda p: os.path.getsize(p) // 1024
    print(f"{name:12s} {w}x{h} -> {full.size[0]}x{full.size[1]} "
          f"{kb(os.path.join(OUT, name + '.jpg'))}KB, thumb {kb(os.path.join(OUT, 'thumb', name + '.jpg'))}KB"
          + (f", taken {date}" if date else ""))


def process_pub(src, name):
    out = os.path.join(ROOT, "assets", "pubs")
    os.makedirs(os.path.join(out, "thumb"), exist_ok=True)
    im = ImageOps.exif_transpose(Image.open(src))
    if im.mode in ("RGBA", "LA", "P"):               # 透明背景铺白
        im = im.convert("RGBA"); bg = Image.new("RGB", im.size, "white"); bg.paste(im, mask=im.split()[-1]); im = bg
    full = im.copy(); full.thumbnail((2000, 2000), Image.LANCZOS)
    save(full, os.path.join(out, f"{name}.jpg"), 86)
    w, h = im.size; s = 560 / w
    thumb = im.resize((560, max(1, round(h * s))), Image.LANCZOS) if w > 560 else im.copy()
    save(thumb, os.path.join(out, "thumb", f"{name}.jpg"), 84)
    kb = lambda p: os.path.getsize(p) // 1024
    print(f"{name:12s} {w}x{h} -> {full.size[0]}x{full.size[1]} {kb(os.path.join(out, name + '.jpg'))}KB, "
          f"thumb {kb(os.path.join(out, 'thumb', name + '.jpg'))}KB")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--pub":
        rest = args[1:]
        if not rest or len(rest) % 2: print(__doc__); sys.exit(1)
        for src, name in zip(rest[::2], rest[1::2]): process_pub(src, name)
        sys.exit(0)
    if not args or len(args) % 2:
        print(__doc__); sys.exit(1)
    os.makedirs(os.path.join(OUT, "thumb"), exist_ok=True)
    for src, name in zip(args[::2], args[1::2]):
        process(src, name)
