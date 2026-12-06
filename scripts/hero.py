# README hero: one scene cut in half. Left, the page as Windows draws it on an OLED: ClearType's
# coloured edges and a "near-black" #141414 sky with every pixel lit. Right, with Umbra: grey
# edges and a true-black sky with the pixels off. The word is a real Chrome capture
# (hero-src/word-off.png and word-on.png), enlarged pixel by pixel.
# Run from scripts/: python3 hero.py   (needs numpy, pillow and the Inter font)
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import icon_art as art

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, S = 400, 205, 4          # painted at 400x205, shown 4x
MID = W // 2
LEFT_BG, RIGHT_BG = np.array([20, 20, 20]), np.array([0, 0, 0])
FONT = '/usr/share/fonts/opentype/inter/Inter-%s.otf'

TEXT = {
  'pt_BR': dict(tag='Tira a franja colorida das letras e apaga o quase preto no OLED',
                left=('Sem Umbra', 'ClearType colorido · fundo #141414'), right=('Umbra', 'texto em cinza · preto #000')),
  'en':    dict(tag='Takes the colour fringe off text and switches near-black off on OLED',
                left=('Without Umbra', 'colour ClearType · #141414 background'), right=('Umbra', 'grey text · true #000 black')),
}

def scene():
    img = np.zeros((H, W, 3)); img[:, :MID] = LEFT_BG; img[:, MID:] = RIGHT_BG
    rng = np.random.default_rng(11)
    for _ in range(70):   # stars: on the lit side they barely stand out
        x, y = int(rng.integers(0, W)), int(rng.integers(0, H - 30))
        b = 90 + rng.random() * 165
        img[y, x] = (LEFT_BG + (b - 20) * .45) if x < MID else np.array([b, b, b * 1.03]).clip(0, 255)
    # the eclipse, painted like the icon (same pipeline), on the true-black side
    ec = np.asarray(art_eclipse(62)).astype(float)
    ex, ey = 300, 16
    img[ey:ey + 62, ex:ex + 62] = ec
    # the word, real capture: left half with ClearType, right half grey on black
    off = np.asarray(Image.open(os.path.join(HERE, 'hero-src/word-off.png')).convert('RGB')).astype(float)[2:40, 6:104]
    on = np.asarray(Image.open(os.path.join(HERE, 'hero-src/word-on.png')).convert('RGB')).astype(float)[2:40, 6:104]
    on = ((on - 20) * 255 / 235).clip(0, 255)        # the same word, on #000 instead of #141414
    k = 2
    off = off.repeat(k, 0).repeat(k, 1); on = on.repeat(k, 0).repeat(k, 1)
    h, w = off.shape[:2]
    x0, y0 = MID - w // 2, 104 - h // 2
    word = off.copy(); word[:, MID - x0:] = on[:, MID - x0:]
    img[y0:y0 + h, x0:x0 + w] = word
    return Image.fromarray(img.astype(np.uint8), 'RGB').resize((W * S, H * S), Image.NEAREST)

def art_eclipse(N):
    """The icon's eclipse at another size, on pure black, without the rounded tile."""
    import types
    src = open(os.path.join(HERE, 'icon_art.py')).read().replace('return make(layers, halo, hc, UMB_BG, outline=False)',
                                                                  'return make(layers, halo, hc, UMB_BG, N=%d, outline=False)' % N)
    mod = types.ModuleType('ec'); exec(compile(src, 'ec', 'exec'), mod.__dict__)
    return mod.umbra()

def pill(d, xy, parts, pad=(22, 13), r=26, anchor='mm', icon=None, out=None):
    fonts = [ImageFont.truetype(FONT % w, s) for (_, w, s, _) in parts]
    widths = [d.textlength(t, font=f) for (t, _, _, _), f in zip(parts, fonts)]
    gap = 12; iw = 40 + 14 if icon else 0
    tw = iw + sum(widths) + gap * (len(parts) - 1); th = 44
    x, y = xy
    if anchor == 'mm': x -= (tw + pad[0] * 2) / 2
    box = [x, y - th / 2 - pad[1] + 6, x + tw + pad[0] * 2, y + th / 2 + pad[1] - 6]
    layer = Image.new('RGBA', out.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    ld.rounded_rectangle(box, r, fill=(0, 0, 0, 175), outline=(255, 255, 255, 28), width=2)
    out.alpha_composite(layer)
    cx = x + pad[0]
    if icon:
        ic = icon.resize((40, 40), Image.LANCZOS); out.alpha_composite(ic, (int(cx), int(y - 20))); cx += iw
    for (t, _, _, col), f, wd in zip(parts, fonts, widths):
        d.text((cx, y), t, font=f, fill=col, anchor='lm'); cx += wd + gap

def build(lang):
    T = TEXT[lang]
    base = scene().convert('RGBA')
    # soft glow behind the eclipse on the black side only (a light bleed, not on the lit side)
    d = ImageDraw.Draw(base)
    icon = Image.open(os.path.join(HERE, '../extension/icons/icon128.png')).convert('RGBA')
    pill(d, (W * S / 2, 64), [('Umbra', 'Bold', 30, (255, 255, 255)), (T['tag'], 'Regular', 25, (205, 205, 210))], icon=icon, out=base)
    d = ImageDraw.Draw(base)
    # divider and handle
    d.line([(MID * S, 110), (MID * S, H * S)], fill=(255, 255, 255, 230), width=3)
    cy = 104 * S
    d.ellipse([MID * S - 34, cy - 34, MID * S + 34, cy + 34], fill=(0, 0, 0, 200), outline=(255, 255, 255), width=3)
    f = ImageFont.truetype(FONT % 'SemiBold', 26)
    d.text((MID * S, cy - 2), '‹ ›', font=f, fill=(255, 255, 255), anchor='mm')
    # labels
    for side, (a, b) in (('l', T['left']), ('r', T['right'])):
        x = MID * S - 24 if side == 'l' else MID * S + 24
        parts = [(a, 'SemiBold', 24, (255, 255, 255)), (b, 'Regular', 21, (190, 190, 196))]
        tmp = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
        tw = sum(tmp.textlength(t, font=ImageFont.truetype(FONT % w, s)) for t, w, s, _ in parts) + 12 + 44
        pill(d, (x - tw if side == 'l' else x, H * S - 70), parts, anchor='lm', out=base)
        d = ImageDraw.Draw(base)
    out = os.path.join(HERE, f'../docs/hero-{lang}.png')
    base.convert('RGB').save(out)
    print(out)

if __name__ == '__main__':
    for lang in TEXT: build(lang)
