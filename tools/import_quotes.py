# Gets the words of every source that the game names, from Sefaria: src/data/quotes.js (Hebrew) and src/data/quotes-en.js (English).
# Run it from the game's folder after new sources were added: python3 tools/import_quotes.py [folder that keeps the answers, so that a second run is quick]
# Only editions in the public domain, or with a license that lets everybody use them, are taken. What is very long is left out, and the game then gives only the link.
# Nobody has translated most of the Rambam's Avodah for free use, so tools/quotes-own.json holds our own translations. For the Rambam they come before every other. For the rest they are used only where there is no free Orthodox translation.
import collections,hashlib,html,json,os,re,subprocess,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
MOST=3000; FREE=('Public Domain','PD','CC0','CC-BY','CC-BY-SA'); KEEP=sys.argv[1] if len(sys.argv)>1 else None
# Only translations by Orthodox translators are used, and otherwise the Hebrew stands alone. The first of these that a source has is the one that is shown.
# Left out for that reason: Mishnah Yomit (Conservative Yeshiva), JPS 1917 and its later editions, and translators of whom nothing was found.
ENGLISH=('Sefaria Edition. Translated by R. Francis Nataf','The Mishna with Obadiah Bartenura by Rabbi Shraga Silverstein','Metsudah Chumash, Metsudah Publications, 2009','The Metsudah Tanach series','The Metsudah Five Megillot','The Rashi Ketuvim by Rabbi Shraga Silverstein','Rashi Chumash, Metsudah','Pentateuch with Rashi','The Judaica Press complete Tanach with Rashi')
own=json.load(open('tools/quotes-own.json'))
def get(ref):
    f=KEEP and os.path.join(KEEP,hashlib.md5(ref.encode()).hexdigest()+'.json')
    if f and os.path.exists(f): return json.load(open(f))['v']
    for k in range(4):
        try:
            d=json.load(urllib.request.urlopen(urllib.request.Request('https://www.sefaria.org/api/v3/texts/'+ref+'?version=hebrew|all&version=english|all',headers={'User-Agent':'quotes-import'}),timeout=60)); break
        except Exception as e:
            if k==3: print('failed:',ref,e); return []
            time.sleep(k+1)
    v=[{k:v.get(k) for k in('actualLanguage','license','versionTitle','priority','text')} for v in d.get('versions',[]) if v['license'] in FREE]
    if f: os.makedirs(KEEP,exist_ok=True); json.dump({'ref':ref,'v':v},open(f,'w'))
    return v
def flat(t): return [t] if isinstance(t,str) else [x for q in t or [] for x in flat(q)]
def plain(t): return html.unescape(re.sub(r'<[^>]+>','',re.sub(r'<sup.*?</sup>|<i class="footnote.*?</i>','',t)))
P='[\u05b0-\u05bc\u05bf\u05c1\u05c2\u05c7]*'
# Copying mistakes and note marks in the Hebrew edition, found when it was read against the standard text
MISTAKES={'בשערי המזבח ומעבירין':'בשערי המזרח ומעבירין','ומהלך בארץ למזבח הכבש':'ומהלך בארץ למזרח הכבש','שהה המנסך':'שחה המנסך','עם תמיד על בין הערבים':'עם תמיד של בין הערבים','שניע"יעצמו':'שני ע"י עצמו','עומדים בדרם':'עומדים בדרום','בהכנסת בגדי כהנים':'בהכנת בגדי כהנים','חחטאות':'חטאות','שבבר נתפרשו':'שכבר נתפרשו','מעשיהן כשרים בשר':'מעשיהן כשרים בזר','אע"פשה':'אע"פ שה','שנותנין עליו כל השרת':'שנותנין עליו כלי השרת','מי ה שפגע':'מי שפגע','המוצא א אבדה':'המוצא אבדה','לשלם א שנים':'לשלם שנים','סי.מנים':'סימנים','[עריכה]':''}
def hebrew(t): # the Shem is not written out
    t=plain(t); t=re.sub(r'סליקו להו הלכות.*$','',t,flags=re.S); t=re.sub(r'(?<!\S)\[[א-ת]\](?!\S)','',t)
    for a,b in MISTAKES.items(): t=t.replace(a,b)
    t=re.sub(r'[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3\u05C6]',lambda m:':' if m[0]=='\u05C3' else '',t); t=re.sub('י'+P+'ה'+P+'ו'+P+'ה'+P+'(?![א-ת])','ה׳',t); t=re.sub('(אל'+P+'ו?'+P+')ה(?='+P+'(י|ך|נ))',r'\1ק',t)
    t=re.sub('(?<![א-ת])([ובלכמשה]?)(י["״]י|יי[\'׳])(?![א-ת])',r'\1ה׳',t); t=re.sub('(?<![א-ת])([ובלכמשה]?'+P+')אֲ?דֹ?נָי(?![א-ת])',r'\1ה׳',t); return re.sub(r'\s+',' ',t).strip()
def short(t): # The Mishna by R. Silverstein has the Bartenura in brackets inside it. Long pieces of it are left out, and a few words that complete a sentence stay.
    out='';d=0;q=''
    for c in t:
        if c=='[': d+=1
        if d: q+=c
        else: out+=c
        if c==']' and d:
            d-=1
            if not d: out+=q if len(q)<=70 else ''; q=''
    return re.sub(r'\s+([,.;:?!)])',r'\1',re.sub(r'\s+',' ',out+q))
def english(t):
    t=plain(t).replace('\u200e','').replace('\u200f',''); t=re.sub(r'\bthe (LORD|Lord)( (GOD|God))?(?=\W|$)','Hashem',t); t=re.sub(r'\bO (LORD|Lord)\b','Hashem',t); t=re.sub(r'\bThe (LORD|Lord)\b','Hashem',t); t=re.sub(r'(?<=You, )Lord\b|(?<=lease, )Lord\b','Hashem',t); t=re.sub(r'\b[Tt]he L[- ]rd\b|\bL[- ]rd\b|\bAdonoy\b|\bLORD\b','Hashem',t); t=re.sub(r'\bG d\b','G-d',t); t=re.sub(r'\bG(od|OD)\b','G-d',t); return re.sub(r'\s+',' ',t).strip()
def ours(ref): # a range is put together from its halachos
    if ref in own: return own[ref]
    m=re.fullmatch(r'(.+\.\d+\.)(\d+)(?:-(\d+))?',ref.replace('Those_who_Serve','Those_Who_Serve'))
    if not m: return ''
    l=[own.get(f'{m[1]}{k}') for k in range(int(m[2]),int(m[3] or m[2])+1)]; return ' '.join(l) if all(l) else ''
def pick(ref):
    v=get(ref); he=sorted((q for q in v if q['actualLanguage']=='he'),key=lambda q:-float(q['priority'] or 0)); en=[q for q in v if q['actualLanguage']=='en']; a=b=None
    for q in he:
        t=hebrew(' '.join(flat(q['text'])))
        if t: a=(t,q['versionTitle'],q['license']); break
    if ref.startswith('Mishneh_Torah') and ours(ref): b=[(ours(ref),'our own','')]
    else: b=[(english((short if 'The Mishna with' in w else str)(' '.join(flat(q['text'])))),q['versionTitle'],q['license']) for w in ENGLISH for q in en if q['versionTitle'].startswith(w)]
    if not any(q[0] for q in b): b=[(ours(ref),'our own','')]
    return ref,a,next((q for q in b if q[0]),None)
urls=subprocess.run(['node','tools/quote_urls.mjs'],capture_output=True,text=True,check=True).stdout.split()
refs=list(dict.fromkeys(u.split('sefaria.org/')[1].split('?')[0] for u in urls if 'sefaria.org/' in u))
with ThreadPoolExecutor(8) as p: got=list(p.map(pick,refs))
he={r:a[0] for r,a,b in got if a and len(a[0])<=MOST}; en={r:b[0] for r,a,b in got if b and r in he and len(b[0])<=MOST*2}
# Words that were pointed for the game (the mishnayos, after the edition of Dan Be'eri, public domain, and the Rambam, the Gemara and the commentaries, by computer with Dicta's model and nobody's review) keep their nikud, as long as the letters are the same
bare=lambda t: re.sub('[\u0591-\u05c7]','',t)
old=open('src/data/quotes.js').read(); old=json.loads(old[old.index('{'):old.rindex('}')+1])
for r in he:
    if r in old and bare(old[r])==bare(he[r]) and len(old[r])>len(he[r]): he[r]=old[r]
def write(f,name,what,d): open(f,'w').write(f'// {what} Made by tools/import_quotes.py, so do not edit it here. The key is the end of the address of the source.\nexport const {name} = '+json.dumps(dict(sorted(d.items())),ensure_ascii=False,indent=1)+';\n')
write('src/data/quotes.js','QUOTES','The Hebrew words of the sources, from Sefaria.',he); write('src/data/quotes-en.js','ENGLISH','The sources in English, from Sefaria, and our own translations from tools/quotes-own.json.',en)
with open('src/data/quotes-en.js','a') as f: f.write('// The ones that are our own translation, and that nobody has reviewed yet\nexport const OURS = new Set('+json.dumps(sorted(r for r,a,b in got if r in en and b[1]=='our own'),indent=1)+');\n')
print(len(refs),'sources,',len(he),'in Hebrew,',len(en),'in English,',sum(1 for r,a,b in got if a and len(a[0])>MOST),'too long')
print('without Hebrew:',*[r for r,a,b in got if not a]); print('without English:',*[r for r in he if r not in en])
for k,l in (('he',1),('en',2)): print(k,collections.Counter(g[l][1:] for g in got if g[l] and g[0] in he).most_common(30))
