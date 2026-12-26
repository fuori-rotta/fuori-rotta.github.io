# Foto belle (Hubble, ESO...) per le tappe famose e le nebulose: immagine principale della voce di Wikipedia inglese, solo se di pubblico dominio o Creative Commons.
# python -I strumenti/cielo-commons.py <cartella dei cataloghi>  ->  <cartella>/commons/<nome>.jpg e commons.json con autore e licenza. Poi rilanciare cielo-foto.py
import json,io,os,re,sys,time,html,urllib.request,urllib.parse
D=sys.argv[1];Q=os.path.dirname(os.path.abspath(__file__));os.makedirs(D+'/commons',exist_ok=True)
F=json.load(open(D+'/foto.json'));V={}
for l in io.open(Q+'/cielo.txt',encoding='utf8'):
    if l[0]!='#': p=l.rstrip('\n').split('|');V[p[0]]=p[6]
T=dict(l.split('=') for l in '''Nebulosa Saturno=NGC 7009;Nebulosa Tartaruga=NGC 6210;Nebulosa Lampo Blu=NGC 6905;Nebulosa Anello del Sud=NGC 3132;Fantasma di Giove=NGC 3242;Nebulosa Ammiccante=NGC 6826;Piccola Nebulosa Manubrio=Little Dumbbell Nebula;Planetaria Blu=NGC 3918;Palla di Neve Blu=NGC 7662;Nebulosa Occhio Lucente=NGC 6751;Nebulosa Gufo=Owl Nebula;Piccolo Fantasma=NGC 6369;Nebulosa Ragno Rosso=NGC 6537;Nebulosa Papillon=NGC 40;Nebulosa Teschio=NGC 246;Scrigno di Gioielli=NGC 4755;M62=Messier 62'''.split(';'))
def api(h,**k):
    for t in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(f'https://{h}/w/api.php',urllib.parse.urlencode(dict(k,action='query',format='json',formatversion=2)).encode(),{'User-Agent':'Mozilla/5.0 (compatible; data-fetch)'}),timeout=30))['query']
        except Exception as e: time.sleep(3+3*t)
W={}
for n,f,k in F:
    if k in('famosa','nebulosa') or n in T: W[n]=T.get(n) or V.get(n) or n
L=sorted(set(W.values()));I={};R={}
for i in range(0,len(L),40):
    q=api('en.wikipedia.org',titles='|'.join(L[i:i+40]),prop='pageimages',piprop='name',redirects=1,pilimit=50)
    for x in q.get('normalized',[])+q.get('redirects',[]): R[x['from']]=x['to']
    for p in q['pages']:
        if p.get('pageimage'): I[p['title']]=p['pageimage']
    time.sleep(2)
def fin(t):
    for _ in range(3): t=R.get(t,t)
    return t
N=sorted({I[fin(w)] for w in W.values() if fin(w) in I});M={}
for i in range(0,len(N),40):
    q=api('commons.wikimedia.org',titles='|'.join('File:'+x for x in N[i:i+40]),prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=500,iiextmetadatafilter='LicenseShortName|Artist|Credit')
    for p in q['pages']:
        if p.get('imageinfo'): M[p['title'][5:].replace(' ','_')]=p['imageinfo'][0]
    time.sleep(2)
C={}
for n,w in W.items():
    x=I.get(fin(w));m=x and M.get(x.replace(' ','_'))
    if not m: print('niente',n,x);continue
    e=m['extmetadata'];lic=e.get('LicenseShortName',{}).get('value','');a=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',e.get('Artist',{}).get('value','')))).strip()[:90]
    if not re.match(r'public domain|cc|no restrictions',lic,re.I) or re.search('NC|ND',lic): print('licenza',n,lic);continue
    g=D+'/commons/'+re.sub(r'\W','_',n)+'.jpg'
    if not os.path.exists(g):
        for t in range(4):
            try: b=urllib.request.urlopen(urllib.request.Request(m['thumburl'],headers={'User-Agent':'Mozilla/5.0 (compatible; data-fetch)'}),timeout=30).read();open(g,'wb').write(b);break
            except Exception as z: err=z;time.sleep(3+4*t)
        else: print('errore',n,err);continue
        time.sleep(.35)
    C[n]=dict(file=x,autore=a,licenza=lic)
json.dump(C,io.open(D+'/commons.json','w',encoding='utf8'),ensure_ascii=False,indent=0);print(len(C),'su',len(W))
