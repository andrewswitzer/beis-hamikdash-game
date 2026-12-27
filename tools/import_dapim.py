"""Makes src/packs/shas/dapim.js: on which daf of the Gemara each mishnah stands, from the links of Sefaria.
   python3 tools/import_dapim.py [cache folder]
Only needed again if the list of masechtos changes. What was fetched stays in the cache folder, so it can be stopped and started."""
import json, pathlib, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
CACHE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/dapim'); CACHE.mkdir(parents=True, exist_ok=True)
OUT = pathlib.Path(__file__).resolve().parent.parent / 'src/packs/shas/dapim.js'
BAVLI = '''Berakhot Shabbat Eruvin Pesachim Yoma Sukkah Beitzah Rosh_Hashanah Taanit Megillah Moed_Katan Chagigah Yevamot Ketubot Nedarim Nazir Sotah Gittin Kiddushin
Bava_Kamma Bava_Metzia Bava_Batra Sanhedrin Makkot Shevuot Avodah_Zarah Horayot Zevachim Menachot Chullin Bekhorot Arakhin Temurah Keritot Meilah Tamid Niddah'''.split()

def get(path, name):
    f = CACHE / name
    if f.exists(): return json.loads(f.read_text())
    for n in range(5):
        try:
            with urllib.request.urlopen('https://www.sefaria.org/api/' + path, timeout=40) as r: d = json.load(r)
            break
        except Exception as e:
            if n == 4: print('failed', path, e, file=sys.stderr); return None
            time.sleep(2 * (n + 1))
    if name.startswith('l-'): d = sorted({q['ref'] for q in d if (q.get('type') or '').lower() == 'mishnah in talmud'})
    f.write_text(json.dumps(d)); return d

def one(job):
    book, c, m = job; refs = get(f'links/Mishnah_{book}.{c}.{m}?with_text=0', f'l-{book}-{c}-{m}.json') or []
    name = book.replace('_', ' '); at = []
    for r in refs:
        q = re.match(re.escape(name) + r' (\d+)([ab])', r)
        if q: at.append((int(q[1]), q[2]))
    return job, (lambda d: f'{d[0]}{d[1]}')(min(at)) if at else ''

jobs = []
with ThreadPoolExecutor(5) as pool:
    for book, s in zip(BAVLI, pool.map(lambda b: get(f'shape/Mishnah_{b}', f's-{b}.json'), BAVLI)):
        for c, n in enumerate(s[0]['chapters'], 1): jobs += [(book, c, m) for m in range(1, (n if isinstance(n, int) else len(n)) + 1)]
    print(len(jobs), 'mishnayos', flush=True); found = dict(pool.map(one, jobs))
out = {}
for (book, c, m), daf in found.items(): out.setdefault(book, {}).setdefault(c, []).append(daf)
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text('// On which daf each mishnah stands, by perek and in order. An empty place means that Sefaria does not say. Made by tools/import_dapim.py, so do not edit it here.\nexport const DAPIM = {\n' + ''.join(f"  {b}: [{', '.join(repr(' '.join(x or '-' for x in l)) for l in p.values())}],\n" for b, p in out.items()) + '};\n')
print(sum(1 for v in found.values() if not v), 'without a daf:', [k for k, v in found.items() if not v][:60])
