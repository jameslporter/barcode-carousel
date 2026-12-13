"""Draws the Barcode Carousel app icons (a unicorn carousel) and writes every
size the app needs into assets/.

Run from the repo root:  python3 scripts/generate-icons.py
Needs: pip install cairosvg pillow
"""

from io import BytesIO
from pathlib import Path
import sys

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "assets" / "images"
IOS_ASSETS = ROOT / "assets" / "expo.icon" / "Assets"

# Palette (keep in sync with src/lib/theme.ts)
PINK = "#FF7EB6"
PINK_DEEP = "#E5579A"
LAVENDER = "#B79CFF"
PURPLE = "#7A4FC4"
INK = "#4A2D73"
MINT = "#7FE0C8"
GOLD = "#F6C14B"
GOLD_DEEP = "#D99A1E"
CREAM = "#FFF8FC"
BG_TOP = "#FFD9EC"
BG_BOTTOM = "#CDB8FF"


def unicorn(mane=PINK, mane2=LAVENDER, saddle=MINT, mono=False):
    """A prancing carousel unicorn facing right, in a 200x200 box.

    Body shapes are drawn twice: first with a thick outline, then filled with
    no outline on top, so the overlapping shapes read as one silhouette.
    """
    body_shapes = """
      <ellipse cx="92" cy="112" rx="54" ry="29"/>
      <path d="M118 100 C124 78 136 60 150 50 L168 66 C156 80 150 98 146 118 Z"/>
      <ellipse cx="166" cy="62" rx="23" ry="13" transform="rotate(28 166 62)"/>
      <path d="M150 44 L156 28 L164 46 Z"/>
    """
    legs = """
      <path d="M132 122 L150 142 L138 160"/>
      <path d="M118 128 L132 152 L120 168"/>
      <path d="M58 126 L50 166"/>
      <path d="M74 130 L72 172"/>
    """
    if mono:
        return f"""
        <g fill="#000" stroke="#000" stroke-linejoin="round">
          <path d="M42 98 C10 92 8 128 20 150 C24 132 30 122 44 116 Z" stroke-width="5"/>
          <g stroke-width="10">{body_shapes}</g>
          <g fill="none" stroke-width="18" stroke-linecap="round">{legs}</g>
          <circle cx="148" cy="44" r="12"/><circle cx="139" cy="56" r="12"/>
          <circle cx="131" cy="69" r="12"/><circle cx="124" cy="83" r="12"/>
          <path d="M160 46 L178 8 L170 50 Z" stroke-width="4"/>
          <circle cx="166" cy="58" r="5" fill="#fff" stroke="none"/>
        </g>
        """
    return f"""
    <g>
      <!-- tail -->
      <path d="M42 98 C10 92 8 128 20 150 C24 132 30 122 44 116 Z" fill="{mane}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M40 106 C22 108 20 126 24 140" fill="none" stroke="{mane2}" stroke-width="6" stroke-linecap="round"/>
      <!-- outline pass -->
      <g fill="{INK}" stroke="{INK}" stroke-width="10" stroke-linejoin="round">{body_shapes}</g>
      <g fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round">{legs}</g>
      <!-- fill pass -->
      <g fill="#FFFFFF" fill-opacity="1" stroke="#FFFFFF" stroke-width="1">{body_shapes}</g>
      <g fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">{legs}</g>
      <!-- hooves -->
      <g fill="{GOLD}" stroke="{INK}" stroke-width="3">
        <circle cx="138" cy="160" r="6"/><circle cx="120" cy="168" r="6"/>
        <circle cx="50" cy="168" r="6"/><circle cx="72" cy="174" r="6"/>
      </g>
      <!-- mane: bubbly curls down the neck -->
      <g stroke="{INK}" stroke-width="4">
        <circle cx="148" cy="44" r="10" fill="{mane}"/>
        <circle cx="139" cy="56" r="10" fill="{mane2}"/>
        <circle cx="131" cy="69" r="10" fill="{mane}"/>
        <circle cx="124" cy="83" r="10" fill="{mane2}"/>
        <circle cx="119" cy="97" r="9" fill="{mane}"/>
      </g>
      <!-- horn -->
      <path d="M160 46 L178 8 L170 50 Z" fill="{GOLD}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M163 40 L172 38 M166 31 L174 29 M169 22 L176 20" stroke="{GOLD_DEEP}" stroke-width="3" stroke-linecap="round"/>
      <!-- ear -->
      <path d="M152 44 L150 30 L160 40 Z" fill="#FFFFFF" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- eye and cheek -->
      <circle cx="166" cy="58" r="4.5" fill="{INK}"/>
      <circle cx="174" cy="70" r="5" fill="{PINK}" opacity="0.55"/>
      <!-- saddle -->
      <path d="M72 86 C84 78 108 78 118 88 L112 106 C100 100 86 100 76 104 Z" fill="{saddle}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M78 100 C90 95 102 95 112 101" fill="none" stroke="{GOLD}" stroke-width="4" stroke-linecap="round"/>
    </g>
    """


def star(cx, cy, r, fill="#FFFFFF", opacity=1.0):
    s = r * 0.32
    d = (
        f"M{cx} {cy - r} Q{cx + s} {cy - s} {cx + r} {cy} "
        f"Q{cx + s} {cy + s} {cx} {cy + r} Q{cx - s} {cy + s} {cx - r} {cy} "
        f"Q{cx - s} {cy - s} {cx} {cy - r} Z"
    )
    return f'<path d="{d}" fill="{fill}" opacity="{opacity}"/>'


def barcode_bars(x, y, w, h):
    """Bars across the carousel base, a nod to what the app stores."""
    pattern = [2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2, 1]
    unit = w / (sum(pattern) * 1.0)
    out, cx, dark = [], x, True
    for p in pattern:
        bw = p * unit
        if dark:
            out.append(f'<rect x="{cx:.1f}" y="{y}" width="{bw:.1f}" height="{h}" fill="{INK}"/>')
        cx += bw
        dark = not dark
    return "".join(out)


def pole(x, top, bottom):
    stripes = "".join(
        f'<path d="M{x - 9} {yy + 9} L{x + 9} {yy} L{x + 9} {yy + 10} L{x - 9} {yy + 19} Z" fill="#FFFFFF" opacity="0.85"/>'
        for yy in range(int(top) + 10, int(bottom) - 10, 34)
    )
    return f"""
      <rect x="{x - 9}" y="{top}" width="18" height="{bottom - top}" rx="9" fill="{GOLD}" stroke="{INK}" stroke-width="5"/>
      <g clip-path="url(#pole{x})">{stripes}</g>
      <clipPath id="pole{x}"><rect x="{x - 9}" y="{top}" width="18" height="{bottom - top}" rx="9"/></clipPath>
    """


def carousel(mono=False):
    """The carousel, drawn in a 1024 box centred on x=512."""
    if mono:
        return f"""
        <g fill="#000">
          <circle cx="512" cy="150" r="26"/>
          <path d="M512 160 L246 360 L778 360 Z"/>
          <rect x="226" y="352" width="572" height="44" rx="22"/>
          <rect x="324" y="390" width="20" height="380"/>
          <rect x="502" y="390" width="20" height="380"/>
          <rect x="680" y="390" width="20" height="380"/>
          <rect x="216" y="762" width="592" height="70" rx="28"/>
        </g>
        <g transform="translate(346 416) scale(1.66)" stroke="#fff" stroke-width="0">
          {unicorn(mono=True)}
        </g>
        """

    # Canopy stripes: wedges from the apex to the valance.
    apex = (512, 160)
    left, right, base_y = 246, 778, 360
    n = 8
    wedges = []
    for i in range(n):
        x0 = left + (right - left) * i / n
        x1 = left + (right - left) * (i + 1) / n
        color = PINK if i % 2 == 0 else CREAM
        wedges.append(
            f'<path d="M{apex[0]} {apex[1]} L{x0:.1f} {base_y} L{x1:.1f} {base_y} Z" fill="{color}"/>'
        )
    scallops = []
    m = 10
    for i in range(m):
        cx = 226 + 572 * (i + 0.5) / m
        color = LAVENDER if i % 2 == 0 else PINK
        scallops.append(
            f'<path d="M{cx - 28.6:.1f} 388 A28.6 28.6 0 0 0 {cx + 28.6:.1f} 388 Z" fill="{color}" stroke="{INK}" stroke-width="5"/>'
        )
    bulbs = "".join(
        f'<circle cx="{246 + 532 * i / 9:.1f}" cy="374" r="7" fill="#FFF3B0" stroke="{GOLD_DEEP}" stroke-width="2"/>'
        for i in range(10)
    )

    return f"""
    <!-- finial -->
    <path d="M512 92 L512 132" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M512 92 L548 104 L512 116 Z" fill="{MINT}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="512" cy="148" r="22" fill="{GOLD}" stroke="{INK}" stroke-width="6"/>
    <!-- canopy -->
    <g>{''.join(wedges)}</g>
    <path d="M512 160 L246 360 L778 360 Z" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
    {''.join(scallops)}
    <rect x="226" y="352" width="572" height="44" rx="22" fill="{GOLD}" stroke="{INK}" stroke-width="7"/>
    {bulbs}
    <!-- poles -->
    {pole(334, 396, 776)}
    {pole(690, 396, 776)}
    <!-- side unicorns, bobbing at different heights -->
    <g transform="translate(222 468) scale(1.06)">{unicorn(mane=LAVENDER, mane2=MINT, saddle=PINK)}</g>
    <g transform="translate(586 536) scale(1.06)">{unicorn(mane=MINT, mane2=PINK, saddle=LAVENDER)}</g>
    <!-- centre pole and hero unicorn -->
    {pole(512, 396, 776)}
    <g transform="translate(346 416) scale(1.66)">{unicorn()}</g>
    <!-- base with barcode stripes -->
    <rect x="216" y="762" width="592" height="70" rx="28" fill="{CREAM}" stroke="{INK}" stroke-width="7"/>
    <g clip-path="url(#baseclip)">{barcode_bars(262, 774, 500, 46)}</g>
    <clipPath id="baseclip"><rect x="216" y="762" width="592" height="70" rx="28"/></clipPath>
    <rect x="236" y="832" width="552" height="22" rx="11" fill="{PINK_DEEP}" stroke="{INK}" stroke-width="6"/>
    """


def background():
    return f"""
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="{BG_TOP}"/>
        <stop offset="1" stop-color="{BG_BOTTOM}"/>
      </linearGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#bg)"/>
    {star(150, 180, 44, opacity=0.95)}
    {star(880, 230, 34, opacity=0.9)}
    {star(120, 640, 26, opacity=0.8)}
    {star(900, 700, 40, fill=GOLD, opacity=0.85)}
    {star(250, 930, 22, opacity=0.8)}
    {star(820, 920, 28, opacity=0.85)}
    """


def svg(inner, size=1024):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
        f'viewBox="0 0 1024 1024">{inner}</svg>'
    )


def render(svg_text, size):
    png = cairosvg.svg2png(bytestring=svg_text.encode(), output_width=size, output_height=size)
    return Image.open(BytesIO(png)).convert("RGBA")


def fit(inner, scale):
    """Shrink artwork around the centre (for adaptive-icon safe zones)."""
    off = 512 * (1 - scale)
    return f'<g transform="translate({off} {off}) scale({scale})">{inner}</g>'


def centred(inner):
    # The carousel spans roughly y=92..854; nudge it to the visual centre.
    return f'<g transform="translate(0 15)">{inner}</g>'


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    art = centred(carousel())

    full = svg(background() + fit(art, 0.98))
    icon = render(full, 1024)
    targets = {
        IMAGES / "icon.png": icon,
        IMAGES / "favicon.png": render(full, 48),
        # Android adaptive icon: art must sit inside the 66/108 safe circle.
        IMAGES / "android-icon-foreground.png": render(svg(fit(art, 0.72)), 512),
        IMAGES / "android-icon-background.png": render(svg(background()), 512),
        IMAGES / "android-icon-monochrome.png": render(svg(fit(centred(carousel(mono=True)), 0.72)), 432),
        IMAGES / "splash-icon.png": render(svg(art), 512),
        IOS_ASSETS / "carousel.png": render(svg(fit(art, 0.86)), 1024),
        IOS_ASSETS / "background.png": render(svg(background()), 1024),
    }
    for path, image in targets.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        image.save(path, optimize=True)
        print("wrote", path.relative_to(ROOT), image.size)

    if out:
        out.mkdir(parents=True, exist_ok=True)
        icon.convert("RGB").resize((512, 512), Image.LANCZOS).save(out / "play-icon-512.png")
        print("wrote", out / "play-icon-512.png")


if __name__ == "__main__":
    main()
