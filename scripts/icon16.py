# 16 px toolbar icon, drawn pixel by pixel ('.' = black sky).
import numpy as np
from PIL import Image
from icon_art import hexc

UMBRA = [
"................",
".......G........",
"..G...gG.....G..",
"...GgGgrgGgG....",
"..GgPRRRRRrgG...",
".GgRR.....RRgG..",
"..gR.......RgG..",
".GgR.......Rgg.G",
"GgrR.......RrgGG",
".GgR.......RgG..",
"..gR.......PgG..",
".GgRR.....RRgG..",
"..GgrRRRRRPgG...",
"...GgGgrgGgG....",
"..G...Gg....G...",
"........G.......",
]
UMBRA_P = {'R': '#FFFDF6', 'r': '#D9D6CE', 'g': '#8A8A92', 'G': '#3E3E46', 'P': '#F0466A'}

def make16(bg='#000000'):
    bgc = hexc(bg); im = np.zeros((16, 16, 3)); im[:] = bgc
    for y, row in enumerate(UMBRA):
        assert len(row) == 16, (y, row)
        for x, ch in enumerate(row):
            if ch != '.': im[y, x] = hexc(UMBRA_P[ch])
    return Image.fromarray(im.astype(np.uint8), 'RGB')
