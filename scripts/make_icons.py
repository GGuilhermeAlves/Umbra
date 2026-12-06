# Regenerates extension/icons and docs/icon-*.png (run from this folder; needs numpy and pillow).
from icon_art import umbra, tile_icon
from icon16 import make16
from PIL import Image
big = tile_icon(umbra())
for n in (128, 48, 32): big.resize((n, n), Image.LANCZOS).save(f'../extension/icons/icon{n}.png')
tile_icon(make16(), S=1024).resize((16, 16), Image.BOX).save('../extension/icons/icon16.png')
big.resize((512, 512), Image.NEAREST).save('../docs/icon-512.png'); big.save('../docs/icon-1024.png')
