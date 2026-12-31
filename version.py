"""Setzt in sw.js die Dateiliste und eine neue Versionskennung aus dem Inhalt."""
import hashlib, json, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
aus = {'sw.js', 'index.html', 'robots.txt', 'symbol-1024.png', 'README.md', 'CLAUDE.md', 'version.py'}
F = sorted(x for x in os.listdir('.') if os.path.isfile(x) and not x.startswith('.') and x not in aus)
v = hashlib.sha256(b''.join(open(x, 'rb').read() for x in F + ['index.html'])).hexdigest()[:10]
s = open('sw.js', encoding='utf-8').read()
s = re.sub(r"const V = .*;", lambda m: f"const V = 'xletix-{v}', F = {json.dumps(['./'] + F)};", s, count=1)
open('sw.js', 'w', encoding='utf-8').write(s); print(v, len(F) + 1, 'Dateien')
