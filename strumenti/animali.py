# Foto degli animali per le domande. Elenco in animali.txt. python -P strumenti/animali.py <cartella di lavoro> scarica|monta
# scarica: foto principale della voce di Wikipedia inglese, solo se di pubblico dominio o CC (mai NC o ND). monta: img/animali/*.webp, dati/animali.js, img/animali/CREDITI.txt
import json,io,os,re,sys,time,html,urllib.request,urllib.parse
D,che=sys.argv[1:3];Q=os.path.dirname(os.path.abspath(__file__));os.makedirs(D+'/foto',exist_ok=True)
R=[(l.rstrip('\r\n').split('|')+['','',''])[:5] for l in io.open(Q+'/animali.txt',encoding='utf8') if l.strip() and l[0]!='#']
sigla=lambda w:re.sub(r'[^a-z0-9]+','-',w.lower()).strip('-')
UA={'User-Agent':'Mozilla/5.0 (compatible; data-fetch)'}
def api(h,**k):
    for t in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(f'https://{h}/w/api.php',urllib.parse.urlencode(dict(k,action='query',format='json',formatversion=2)).encode(),UA),timeout=30))['query']
        except Exception as e: err=e;time.sleep(4+4*t)
    raise err
F=D+'/dati.json';C=json.load(io.open(F,encoding='utf8')) if os.path.exists(F) else {}
if che=='scarica':
    da=[r for r in R if not(C.get(r[1]) and (not r[4] or C[r[1]]['file']==r[4].replace(' ','_')) and os.path.exists(D+'/foto/'+sigla(r[1])+'.jpg'))];I={r[1]:r[4] for r in da if r[4]};W=[r[1] for r in da if not r[4]];S={}
    for i in range(0,len(W),40):
        q=api('en.wikipedia.org',titles='|'.join(W[i:i+40]),prop='pageimages',piprop='name',redirects=1,pilimit=50)
        for x in q.get('normalized',[])+q.get('redirects',[]): S[x['from']]=x['to']
        P={p['title']:p.get('pageimage') for p in q['pages']}
        for w in W[i:i+40]:
            t=S.get(w,w);t=S.get(t,t);I[w]=P.get(t)
            if t!=w: print('rimando',w,'->',t)
        time.sleep(2)
    N=sorted({x.replace(' ','_') for x in I.values() if x});M={}
    for i in range(0,len(N),40):
        q=api('commons.wikimedia.org',titles='|'.join('File:'+x for x in N[i:i+40]),prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=960,iiextmetadatafilter='LicenseShortName|Artist')
        for p in q['pages']:
            if p.get('imageinfo'): M[p['title'][5:].replace(' ','_')]=p['imageinfo'][0]
        time.sleep(2)
    for w,x in I.items():
        m=x and M.get(x.replace(' ','_'))
        if not m: print('NIENTE',w,x);continue
        e=m['extmetadata'];lic=e.get('LicenseShortName',{}).get('value','');a=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',e.get('Artist',{}).get('value','')))).strip()[:70]
        if not re.match(r'public domain|cc|no restrictions',lic,re.I) or re.search('NC|ND',lic): print('LICENZA',w,x,lic);continue
        for t in range(5):
            try: b=urllib.request.urlopen(urllib.request.Request(m['thumburl'],headers=UA),timeout=30).read();open(D+'/foto/'+sigla(w)+'.jpg','wb').write(b);C[w]=dict(file=x.replace(' ','_'),autore=a,licenza=lic);break
            except Exception as z: err=z;time.sleep(5+6*t)
        else: print('ERRORE',w,err);continue
        json.dump(C,io.open(F,'w',encoding='utf8'),ensure_ascii=False,indent=0);time.sleep(.5)
    print(len(C),'su',len(R))
else:
    from PIL import Image,ImageOps
    O=Q+'/../img/animali';os.makedirs(O,exist_ok=True);J={};cr=[];tot=0
    for cod,w,nome,p,_ in R:
        if w not in C: print("SENZA FOTO",w);continue
        c=C[w];s=sigla(w);i=ImageOps.exif_transpose(Image.open(D+'/foto/'+s+'.jpg')).convert('RGB');W,H=i.size;v=[float(x) for x in p.split()] if p else [];x,y=(v[:2] if len(v)>1 else (50,50));z=v[2] if len(v)>2 else 1
        l=min(W,H)/z;a=min(max(W*x/100-l/2,0),W-l);b=min(max(H*y/100-l/2,0),H-l)
        i.crop((round(a),round(b),round(a+l),round(b+l))).resize((160,160),Image.LANCZOS).save(f'{O}/{s}-t.webp',quality=80,method=6)
        g=i.copy();g.thumbnail((720,560),Image.LANCZOS);g.save(f'{O}/{s}.webp',quality=74,method=6);tot+=os.path.getsize(f'{O}/{s}.webp')+os.path.getsize(f'{O}/{s}-t.webp')
        aut=re.sub(r'\(c\)|, some rights reserved.*|\s*\(\s*(talk|discussion|messages|ta|User:|https?:)[^)]*\)?|\s*/?\s*https?://\S+|User:|^Photo(graph)? by |^This picture was realized by | by using a .*|, upload von.*','',c['autore'],flags=re.I);aut=re.sub(r'\s+,',',',re.sub(r'^(Unknown author ?)+$','autore sconosciuto',aut.strip(' ,;:'),flags=re.I)) or {'harpy-eagle':'birdphotos.com'}.get(s,'autore non indicato');aut='François Marchal e Dana boomer' if s=='horse' and 'Marchal' in aut else aut;J[s]=[nome,g.width,g.height,f"{aut}, {c['licenza']}"]
        for k in cod.split(','): J.setdefault('_',{})['cur-'+k]=s
        cr.append(f"{nome}: {aut}, {c['licenza']}, https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(c['file'])}")
    d=J.pop('_');io.open(Q+'/../dati/animali.js','w',encoding='utf8',newline='\n').write('// GENERATO da strumenti/animali.py: foto = [nome, larghezza, altezza, autore e licenza]; di = domanda -> foto\nexport const FOTO='+json.dumps(J,ensure_ascii=False,separators=(',',':'))+',\n DI='+json.dumps(d,separators=(',',':'))+';\n')
    io.open(O+'/CREDITI.txt','w',encoding='utf8',newline='\n').write('Foto degli animali, da Wikimedia Commons, ridimensionate e ritagliate:\n'+'\n'.join(sorted(cr))+'\n');print(len(J),'foto',len(d),'domande',tot>>10,'KB')
