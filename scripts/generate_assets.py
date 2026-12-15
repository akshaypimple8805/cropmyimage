#!/usr/bin/env python3
"""Generate CropMyImage brand icons, favicons, manifest.webmanifest, and 1200x630 OG image."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "img"
IMG_DIR.mkdir(parents=True, exist_ok=True)

EMERALD = (4, 120, 87, 255)         # #047857
EMERALD_DARK = (6, 95, 70, 255)     # #065f46
EMERALD_SOFT = (209, 250, 229, 255) # #d1fae5
APRICOT = (217, 119, 6, 255)        # #d97706
APRICOT_LT = (251, 191, 36, 255)    # #fbbf24
BG_DAY = (250, 251, 249, 255)       # #fafbf9
SURFACE_2 = (241, 245, 243, 255)    # #f1f5f3
BORDER = (216, 226, 220, 255)       # #d8e2dc
INK = (17, 24, 39, 255)             # #111827
MUTED = (75, 85, 99, 255)           # #4b5563
WHITE = (255, 255, 255, 255)


def write_favicon_svg() -> None:
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none">
  <defs>
    <linearGradient id="cropEm" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#065f46"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#cropEm)"/>
  <path d="M20 13V41C20 42.6569 21.3431 44 23 44H51" stroke="#ffffff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M13 20H41C42.6569 20 44 21.3431 44 23V51" stroke="#d1fae5" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="32" cy="32" r="6.5" stroke="#fbbf24" stroke-width="3"/>
  <rect x="17" y="17" width="6" height="6" rx="1.5" fill="#fbbf24"/>
  <rect x="41" y="41" width="6" height="6" rx="1.5" fill="#fbbf24"/>
</svg>
"""
    (ROOT / "favicon.svg").write_text(svg, encoding="utf-8")


def draw_brand_icon(size: int) -> Image.Image:
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pad = int(s * 0.06)
    rad = int(s * 0.22)
    d.rounded_rectangle([pad, pad, s - pad, s - pad], radius=rad, fill=EMERALD)

    # Subtle inner darker band on lower half for depth
    inset = int(s * 0.14)
    d.rounded_rectangle(
        [inset, inset, s - inset, s - inset],
        radius=int(s * 0.14),
        outline=(255, 255, 255, 42),
        width=max(2, s // 40),
    )

    sw = max(3, int(s * 0.068))
    # Primary crop L-bracket (left + bottom)
    x1, y1 = int(s * 0.31), int(s * 0.20)
    x2, y2 = int(s * 0.80), int(s * 0.69)
    d.line([x1, y1, x1, y2], fill=WHITE, width=sw)
    d.line([x1, y2, x2, y2], fill=WHITE, width=sw)

    # Secondary crop L-bracket (top + right)
    ax1, ay1 = int(s * 0.20), int(s * 0.31)
    ax2, ay2 = int(s * 0.69), int(s * 0.80)
    d.line([ax1, ay1, ax2, ay1], fill=EMERALD_SOFT, width=sw)
    d.line([ax2, ay1, ax2, ay2], fill=EMERALD_SOFT, width=sw)

    # Center precision circle mask hint
    cx, cy = s // 2, s // 2
    cr = max(3, int(s * 0.105))
    d.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], outline=APRICOT_LT, width=max(2, int(s * 0.045)))

    # Corner apricot crop handles at intersections
    hr = max(2, int(s * 0.048))
    for hx, hy in ((x1, ay1), (ax2, y2)):
        d.rounded_rectangle([hx - hr, hy - hr, hx + hr, hy + hr], radius=max(1, hr // 2), fill=APRICOT_LT)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def load_font(size: int, bold: bool = False):
    candidates = [
        "C:/Windows/Fonts/segoeui.ttf" if not bold else "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arial.ttf" if not bold else "C:/Windows/Fonts/arialbd.ttf",
    ]
    for path in candidates:
        try:
            return ImageFont.truetype(path, size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def generate_og_image() -> None:
    w, h = 1200, 630
    img = Image.new("RGBA", (w, h), BG_DAY)
    d = ImageDraw.Draw(img)

    # Top Atelier Emerald & Apricot bars
    d.rectangle([0, 0, w, 10], fill=EMERALD)
    d.rectangle([0, 10, w, 15], fill=APRICOT)

    # Right studio backdrop panel
    d.rounded_rectangle([670, 56, 1140, 574], radius=24, fill=SURFACE_2, outline=BORDER, width=2)

    # Transparency checkerboard inside preview frame
    cb_x0, cb_y0, cb_x1, cb_y1 = 716, 128, 1094, 456
    tile = 18
    for yy in range(cb_y0, cb_y1, tile):
        for xx in range(cb_x0, cb_x1, tile):
            is_alt = ((xx - cb_x0) // tile + (yy - cb_y0) // tile) % 2 == 0
            col = (255, 255, 255, 255) if is_alt else (226, 232, 229, 255)
            d.rectangle([xx, yy, min(xx + tile, cb_x1), min(yy + tile, cb_y1)], fill=col)
    d.rectangle([cb_x0, cb_y0, cb_x1, cb_y1], outline=BORDER, width=2)

    # Circular crop showcase inside checkerboard
    ccx, ccy, cr = 905, 292, 126
    d.ellipse([ccx - cr, ccy - cr, ccx + cr, ccy + cr], fill=EMERALD, outline=WHITE, width=6)
    # Stylized landscape mountain + sun inside circle crop
    d.ellipse([ccx - 52, ccy - 62, ccx - 20, ccy - 30], fill=APRICOT_LT)
    d.polygon([(ccx - 86, ccy + 68), (ccx - 16, ccy - 12), (ccx + 42, ccy + 68)], fill=(16, 185, 129, 255))
    d.polygon([(ccx - 8, ccy + 68), (ccx + 44, ccy + 6), (ccx + 92, ccy + 68)], fill=(209, 250, 229, 255))

    # Dashed/corner crop box around circle
    bx0, by0, bx1, by1 = ccx - cr - 14, ccy - cr - 14, ccx + cr + 14, ccy + cr + 14
    d.rectangle([bx0, by0, bx1, by1], outline=APRICOT, width=3)
    for hx, hy in ((bx0, by0), (bx1, by0), (bx0, by1), (bx1, by1), (ccx, by0), (ccx, by1), (bx0, ccy), (bx1, ccy)):
        d.rectangle([hx - 7, hy - 7, hx + 7, hy + 7], fill=WHITE, outline=APRICOT, width=3)

    # Preview status pill inside right card
    f_pill = load_font(20, bold=True)
    d.rounded_rectangle([716, 480, 1094, 536], radius=12, fill=WHITE, outline=BORDER, width=2)
    d.text((740, 496), "512 x 512 px  |  PNG Transparent  |  0 Uploads", font=f_pill, fill=EMERALD_DARK)

    # Left branding + typography
    icon = draw_brand_icon(84)
    img.paste(icon, (68, 66), icon)

    f_brand = load_font(34, bold=True)
    f_title = load_font(54, bold=True)
    f_sub = load_font(25, bold=False)
    f_badge = load_font(20, bold=True)

    d.text((170, 88), "CropMyImage", font=f_brand, fill=EMERALD_DARK)
    d.text((68, 188), "Crop Image, Photo", font=f_title, fill=INK)
    d.text((68, 256), "& Screenshot Free", font=f_title, fill=EMERALD)
    d.text((68, 344), "Rect, Circle, Oval, Redact & Bulk ZIP", font=f_sub, fill=MUTED)
    d.text((68, 384), "100% Local HTML5 Canvas Processing", font=f_sub, fill=MUTED)

    # Feature pills at bottom left
    pills = ["1:1 & 16:9", "Circle PNG", "Redact Brush", "Batch ZIP"]
    px = 68
    for label in pills:
        pw = len(label) * 12 + 34
        d.rounded_rectangle([px, 466, px + pw, 514], radius=24, fill=EMERALD_SOFT, outline=EMERALD, width=2)
        d.text((px + 17, 478), label, font=f_badge, fill=EMERALD_DARK)
        px += pw + 14

    img.convert("RGB").save(IMG_DIR / "og-image.png", format="PNG", optimize=True)


def write_manifest() -> None:
    manifest = {
        "name": "CropMyImage Studio",
        "short_name": "CropMyImage",
        "description": "Crop images, photos, circles, and screenshots locally in your browser with zero uploads.",
        "start_url": "/",
        "display": "standalone",
        "background_color": "#fafbf9",
        "theme_color": "#047857",
        "icons": [
            {"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"},
        ],
    }
    (ROOT / "manifest.webmanifest").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    write_favicon_svg()

    icon16 = draw_brand_icon(16)
    icon32 = draw_brand_icon(32)
    icon48 = draw_brand_icon(48)
    icon180 = draw_brand_icon(180)
    icon192 = draw_brand_icon(192)
    icon512 = draw_brand_icon(512)

    icon16.save(IMG_DIR / "favicon-16x16.png", format="PNG", optimize=True)
    icon32.save(IMG_DIR / "favicon-32x32.png", format="PNG", optimize=True)
    icon180.save(IMG_DIR / "apple-touch-icon.png", format="PNG", optimize=True)
    icon192.save(IMG_DIR / "icon-192.png", format="PNG", optimize=True)
    icon512.save(IMG_DIR / "icon-512.png", format="PNG", optimize=True)

    icon48.save(ROOT / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    generate_og_image()
    write_manifest()
    print("ASSETS_GENERATED_OK")


if __name__ == "__main__":
    main()
