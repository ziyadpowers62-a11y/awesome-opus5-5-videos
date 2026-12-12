"""Calque 1080x1920 transparent : question fixe en haut, style de la référence
(blanc, gras, centré, juste au-dessus de la bande vidéo)."""
import sys
from PIL import Image, ImageDraw, ImageFont
W, H = 1080, 1920
FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
lines = ["Si tu pouvais décrire ces", "moments en un seul mot… \U0001F494"]
size = 66; font = ImageFont.truetype(FONT, size)
em = ImageFont.truetype(EMOJI, 109)
def emoji_img(ch, h):
    im = Image.new("RGBA", (136, 128), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((0, 0), ch, font=em, embedded_color=True)
    im = im.crop(im.getbbox()); r = h / im.height
    return im.resize((int(im.width * r), h), Image.LANCZOS)
img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
band_top = (H - 608) // 2            # 656 : haut de la bande vidéo
lh = int(size * 1.22); y0 = band_top - 70 - lh * len(lines)
for i, line in enumerate(lines):
    txt, emo = (line[:-2], line[-1]) if line.endswith("\U0001F494") else (line, None)
    tw = d.textlength(txt, font=font); eh = int(size * 0.95)
    e = emoji_img(emo, eh) if emo else None
    total = tw + ((e.width + 14) if e else 0)
    x = (W - total) / 2; y = y0 + i * lh
    d.text((x, y), txt, font=font, fill="white", stroke_width=0)
    if e: img.alpha_composite(e, (int(x + tw + 14), int(y + size * 0.08)))
img.save(sys.argv[1]); print("ok", y0, band_top)
