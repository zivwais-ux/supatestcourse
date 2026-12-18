"""מייצר גרסאות WebP קלות של כל התמונות באתר (480/800/1200 פיקסלים) ושל הלוגואים.
הרצה:  python3 tools/images.py   (אחרי הוספת תמונה חדשה ל-assets/img)"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(ROOT, 'assets', 'img')
OUT = os.path.join(IMG, 'w')
os.makedirs(OUT, exist_ok=True)
WIDTHS = (480, 800, 1200)
SKIP = {'og.jpg', 'gili-avatar.jpg'}

for name in sorted(os.listdir(IMG)):
    if not name.endswith('.jpg') or name in SKIP:
        continue
    base = name[:-4]
    im = Image.open(os.path.join(IMG, name)).convert('RGB')
    for w in WIDTHS:
        target = os.path.join(OUT, f'{base}-{w}.webp')
        src = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        src.save(target, 'WEBP', quality=74, method=6)
    print(name, 'ok')

BRAND = os.path.join(ROOT, 'assets', 'brand')
for name, width in [('logo-white-bold.png', 272), ('logo-navy-bold.png', 272), ('logo-white-nophone.png', 520), ('logo-white.png', 480)]:
    im = Image.open(os.path.join(BRAND, name)).convert('RGBA')
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(BRAND, name[:-4] + '.webp'), 'WEBP', quality=88, method=6)
    print(name, '->', im.size)
