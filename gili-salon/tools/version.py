"""מוסיף מספר גרסה (?v=...) לכל קובצי ה-CSS וה-JS בעמודים, כך שכל עדכון מגיע לדפדפן מיד.
הרצה אחרי כל שינוי, לפני העלאה:  python3 tools/version.py"""
import hashlib, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..')


def ver(rel):
    with open(os.path.join(ROOT, rel), 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()[:8]


pat = re.compile(r'((?:href|src)=")(/?)((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=[\w]+)?(")')
for page in sorted(os.listdir(ROOT)):
    if not page.endswith('.html'):
        continue
    p = os.path.join(ROOT, page)
    s = open(p, encoding='utf-8').read()
    n = pat.sub(lambda m: f'{m.group(1)}{m.group(2)}{m.group(3)}?v={ver(m.group(3))}{m.group(4)}', s)
    if n != s:
        open(p, 'w', encoding='utf-8').write(n)
    print(page, len(pat.findall(n)), 'files versioned')
