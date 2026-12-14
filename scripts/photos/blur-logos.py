"""Difumina logos y marcas de las fotos de banco (usuario, 14-12-2026: opción "difuminar el logo").

Las licencias de Unsplash y Pexels permiten modificar las fotos. Se difumina solo la zona de cada
marca (elipse con borde suave) y se conserva el resto de la imagen. Lee el original de
`originals/` (copia sin tocar, guardada al primer uso fuera del repo) y escribe en la carpeta de fotos.

Uso: python3 scripts/photos/blur-logos.py <carpeta-de-originales>
Las zonas (x0, y0, x1, y1, radio) están medidas sobre el original de 1600 px de ancho.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

PHOTOS = Path(__file__).resolve().parents[2] / 'apps/web/src/assets/photos'

ZONES = {
    # Balón de la Champions League: los dos logos y el trofeo; parche de la manga.
    'unsplash-101': [
        (828, 345, 925, 428, 10),
        (982, 350, 1078, 428, 10),
        (915, 402, 980, 450, 8),
        (940, 695, 1038, 790, 9),
    ],
    # Texto del balón ("Trofeo", modelo y talla), logo de la bota y publicidad del pantalón.
    'unsplash-103': [
        (700, 515, 895, 650, 9),
        (730, 625, 840, 715, 8),
        (490, 665, 575, 720, 8),
        (190, 540, 300, 620, 8),
        (0, 0, 215, 175, 10),
    ],
    # Logos del fabricante, escudos y patrocinador de las camisetas; rayas del pantalón y de las botas.
    'unsplash-120': [
        (266, 423, 322, 450, 7),
        (316, 416, 362, 468, 8),
        (222, 476, 330, 527, 9),
        (458, 447, 522, 490, 7),
        (580, 427, 624, 486, 7),
        (665, 469, 733, 540, 9),
        (458, 688, 512, 725, 7),
        (497, 808, 568, 846, 7),
        (970, 365, 1036, 397, 7),
        (1022, 365, 1090, 433, 9),
        (910, 411, 1062, 479, 9),
        (1165, 433, 1222, 490, 8),
        (1126, 490, 1212, 526, 7),
        (1261, 483, 1319, 526, 7),
        (1351, 476, 1408, 533, 8),
        (1047, 662, 1104, 701, 7),
        (1261, 754, 1308, 790, 7),
        (170, 704, 346, 783, 8),
        (330, 960, 495, 1065, 9),
    ],
    # Balón (estampado y letras), botas con logo y logo del calcetín.
    'unsplash-125': [
        (930, 20, 1072, 165, 5),
        (120, 915, 285, 1060, 8),
        (620, 985, 765, 1055, 8),
    ],
}


def blur_zones(image: Image.Image, zones) -> Image.Image:
    out = image.copy()
    for x0, y0, x1, y1, radius in zones:
        pad = radius * 3
        box = (max(0, x0 - pad), max(0, y0 - pad), min(image.width, x1 + pad), min(image.height, y1 + pad))
        patch = image.crop(box)
        blurred = patch.filter(ImageFilter.GaussianBlur(radius))
        mask = Image.new('L', patch.size, 0)
        ImageDraw.Draw(mask).ellipse((x0 - box[0], y0 - box[1], x1 - box[0], y1 - box[1]), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(radius / 2))
        out.paste(Image.composite(blurred, out.crop(box), mask), box)
    return out


def main() -> None:
    originals = Path(sys.argv[1])
    for name, zones in ZONES.items():
        src = Image.open(originals / f'{name}.jpg').convert('RGB')
        blur_zones(src, zones).save(PHOTOS / f'{name}.jpg', quality=75, optimize=True, progressive=True)
        print(f'{name}: {len(zones)} zonas difuminadas')


if __name__ == '__main__':
    main()
