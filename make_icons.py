import os
from PIL import Image, ImageDraw, ImageFilter

def create_icon(size=512):
    # Base gradient square (deep indigo-navy -> vibrant royal cobalt)
    grad = Image.new("RGBA", (size, size), (0, 0, 0, 255))
    gdraw = ImageDraw.Draw(grad)
    for y in range(size):
        t = y / (size - 1)
        r = int(14 * (1 - t) + 37 * t)
        g = int(26 * (1 - t) + 99 * t)
        b = int(68 * (1 - t) + 235 * t)
        gdraw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    # Soft alpha-composited radial glow (proper RGBA layer!)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gldraw = ImageDraw.Draw(glow)
    gldraw.ellipse([int(size * 0.14), int(size * 0.08), int(size * 0.86), int(size * 0.80)], fill=(96, 165, 250, 95))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=int(size * 0.11)))
    grad = Image.alpha_composite(grad, glow)

    # Rounded squircle mask
    mask = Image.new("L", (size, size), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255)
    bg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bg.paste(grad, (0, 0), mask)

    # Subtle drop shadow for open book
    s = size / 512.0
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.polygon([
        (int(104 * s), int(206 * s)), (int(256 * s), int(234 * s)),
        (int(408 * s), int(206 * s)), (int(408 * s), int(366 * s)),
        (int(256 * s), int(398 * s)), (int(104 * s), int(366 * s)),
    ], fill=(6, 12, 32, 130))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=int(14 * s)))
    bg = Image.alpha_composite(bg, shadow)

    # Crisp foreground layer (supersampled 2x for razor-sharp anti-aliasing)
    fg = Image.new("RGBA", (size * 2, size * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(fg)
    k = s * 2.0

    # Open book pages
    left_page = [
        (int(106 * k), int(192 * k)),
        (int(248 * k), int(222 * k)),
        (int(248 * k), int(384 * k)),
        (int(106 * k), int(350 * k)),
    ]
    right_page = [
        (int(406 * k), int(192 * k)),
        (int(264 * k), int(222 * k)),
        (int(264 * k), int(384 * k)),
        (int(406 * k), int(350 * k)),
    ]
    d.polygon(left_page, fill=(248, 250, 255, 255))
    d.polygon(right_page, fill=(226, 236, 255, 255))

    # Book spine crease
    d.polygon([
        (int(248 * k), int(222 * k)),
        (int(264 * k), int(222 * k)),
        (int(264 * k), int(384 * k)),
        (int(248 * k), int(384 * k)),
    ], fill=(30, 64, 175, 255))

    # Clean reading/speed lines
    for i, yoff in enumerate([240, 272, 304, 336]):
        c_l = (255, 77, 90, 255) if i == 1 else (76, 141, 255, 200)
        d.line([(int(134 * k), int(yoff * k)), (int(222 * k), int((yoff + 17) * k))], fill=c_l, width=int(11 * k))
        d.line([(int(290 * k), int((yoff + 17) * k)), (int(378 * k), int(yoff * k))], fill=(59, 130, 246, 185), width=int(11 * k))

    # Top ORP focal target (crimson core + amber focus ring)
    d.ellipse([int(226 * k), int(102 * k), int(286 * k), int(162 * k)], fill=(255, 77, 90, 255))
    d.ellipse([int(206 * k), int(82 * k), int(306 * k), int(182 * k)], outline=(251, 191, 36, 235), width=int(8 * k))

    fg = fg.resize((size, size), Image.Resampling.LANCZOS)
    return Image.alpha_composite(bg, fg)

base = create_icon(512)
root = r"C:\Users\efeme\.gemini\antigravity\scratch\readerpro-ultra\android\res"
for folder, px in [("mipmap-xxxhdpi", 192), ("mipmap-xxhdpi", 144), ("mipmap-xhdpi", 96)]:
    out = os.path.join(root, folder, "ic_launcher.png")
    base.resize((px, px), Image.Resampling.LANCZOS).save(out, "PNG")
    print("Wrote", out)
