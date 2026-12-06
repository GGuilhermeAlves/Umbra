# Umbra icon: a total solar eclipse - the Moon's black disc (the umbra), a thin bright inner
# corona, pink prominences on the limb and pearly streamers fading into a true-black sky.
# Same pipeline as the Glaux owl, Lampyris firefly and Psittacus parrot: painted at 1024 px,
# reduced to 56x56 with Bayer dithering, on a rounded tile.
import numpy as np
from PIL import Image, ImageDraw

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)

def box(a, N): return np.array(Image.fromarray(a.astype(np.float32), 'F').resize((N, N), Image.BOX))

def ramp(t, cols, th):
    cols = [c if not isinstance(c, str) else hexc(c) for c in cols]; n = len(cols) - 1
    v = np.clip(t, 0, 1) * n; i = np.minimum(np.floor(v).astype(int), n - 1); f = v - i
    return np.stack(cols)[i + (f > th)]

def tile_icon(px, S=1024):
    big = px.convert('RGBA').resize((S, S), Image.NEAREST)
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rounded_rectangle([32, 32, S - 32, S - 32], radius=230, fill=255)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0)); out.paste(big, (0, 0), m); return out

R = 1024
yy, xx = (np.mgrid[0:R, 0:R] + .5) / R


def rot(cx, cy, a):
    ca, sa = np.cos(a), np.sin(a)
    dx, dy = xx - cx, yy - cy
    return dx * ca + dy * sa, -dx * sa + dy * ca


def make(layers, halo, halo_cols, bg, N=56, outline=True):
    """layers: list of (mask, tone, colours, threshold). halo: 0..1 glow field."""
    bgc = hexc(bg)
    th = np.tile(BAYER, (N // 4 + 1, N // 4 + 1))[:N, :N]
    img = ramp(box(halo, N), [bgc] + [hexc(c) if isinstance(c, str) else c for c in halo_cols], th)
    body = np.zeros((N, N), bool)
    for mask, tone, cols, thr in layers:
        cov = box(mask.astype(float), N); sel = cov >= thr
        t = box(tone * mask, N) / np.maximum(cov, 1e-6)
        img[sel] = ramp(t, cols, th)[sel]
        body |= sel
    if outline:
        edge = np.zeros_like(body)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            edge |= np.roll(np.roll(body, dy, 0), dx, 1)
        edge &= ~body
        img[edge] = bgc * .55
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB')


def mix(a, b, t): return hexc(a) * (1 - t) + hexc(b) * t


# ---------------- UMBRA (total solar eclipse) ----------------
# The Moon's black disc, a thin bright inner corona, pink prominences on the
# limb and pearly coronal streamers fading into a true-black (OLED) sky.
UMB_BG = '#000000'

def umbra():
    cx, cy, r0 = .5, .5, .27
    dx, dy = xx - cx, yy - cy
    r = np.hypot(dx, dy) / r0; th = np.arctan2(dy, dx)
    moon = r <= 1
    # corona: brighter near the limb, long streamers (solar-minimum shape,
    # stretched along the equator) plus fine polar plumes
    streak = (.55 + .45 * np.abs(np.cos(th - .25)) ** 3
              + .25 * np.clip(np.cos(5 * th + 1.1), 0, 1) ** 4
              + .2 * np.clip(np.cos(9 * th + .4), 0, 1) ** 6)
    cor = np.clip((1.0 / np.maximum(r, 1) ** (4.2 / streak ** 1.6)), 0, 1) * (r > 1)
    halo = np.clip(cor * 1.15, 0, 1)
    ring = (r > 1) & (r <= 1.075)
    ring_t = np.full_like(r, .9)
    prom = np.zeros_like(moon)
    for ang, h, w in ((-2.25, .2, .2), (.55, .14, .14), (2.6, .12, .12)):
        d = np.angle(np.exp(1j * (th - ang)))
        prom |= (r > 1) & (r < 1 + h * np.clip(1 - (d / w) ** 2, 0, 1)) & (np.abs(d) < w)
    hc = ['#2A2A30', '#6A6A72', '#B9B8BE', '#ECEBE6']
    layers = [(ring, ring_t, [hexc(c) for c in ['#D9D6CE', '#FFFDF6']], .45),
              (prom, np.clip(1.3 - r, 0, 1) * 2, [hexc(c) for c in ['#B0203C', '#F0466A', '#FF8FA6']], .3),
              (moon, np.zeros_like(r), [hexc('#000000'), hexc('#000000')], .5)]
    return make(layers, halo, hc, UMB_BG, outline=False)


