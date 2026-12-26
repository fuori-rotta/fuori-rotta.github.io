# Foto vere del cielo per le tappe (Pan-STARRS e DSS2, servizio hips2fits del CDS di Strasburgo).
# Per le famose e le nebulose usa prima le foto di Wikimedia Commons scaricate da cielo-commons.py; autori in img/cielo/CREDITI.txt
# python -P strumenti/cielo-foto.py <cartella dei cataloghi con foto.json>  ->  img/cielo/<numero>.webp, 320 punti, sfumate nel nero ai bordi
# Si puo' interrompere e rilanciare: quelle gia' scaricate restano in <cartella>/foto e non si richiedono
import json,os,re,sys,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
D=sys.argv[1];sys.path.insert(0,sys.argv[2]) if len(sys.argv)>2 else None
from PIL import Image,ImageChops,ImageStat
Q=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','cielo');os.makedirs(Q,exist_ok=True);os.makedirs(D+'/foto',exist_ok=True)
F=json.load(open(D+'/foto.json'))
V=Image.new('L',(320,320));V.putdata([int(255*max(0,min(1,(1-((x-159.5)**2+(y-159.5)**2)**.5/160)/.38))**1.2) for y in range(320) for x in range(320)])
P=[('ps','CDS/P/PanSTARRS/DR1/color-z-zg-g'),('dss','CDS/P/DSS2/color')]
C0=json.load(open(D+'/commons.json',encoding='utf8')) if os.path.exists(D+'/commons.json') else {}
NO={'Ammasso Proiettile','Grande Nube di Magellano','Iadi','NGC 7008','Nebulosa Nord America'} # rosa, righe, scritte
# ritaglio: quanta parte del lato corto, centro x, centro y
T={'Nebulosa Lampo Blu':(.5,.5,.47),'NGC 1360':(.7,.48,.47),'NGC 4361':(.45,.48,.52),'Piccola Nebulosa Manubrio':(.62,.5,.5),'IC 4997':(.5,.49,.45),'Nebulosa Papillon':(.6,.5,.5),'IC 5217':(.5,.5,.5),
 'IC 4642':(.45,.5,.5),'NGC 7094':(.7,.52,.48),'NGC 6842':(.45,.5,.5),'IC 1297':(.4,.5,.5),'Ammasso di Ercole':(.6,.49,.51),'Omega Centauri':(.6,.5,.5),'M62':(.7,.32,.55),'Galassia Ruota di Carro':(1,.7,.5),
 'Pilastri della Creazione':(1,.5,.5),'Nebulosa Saturno':(1,.5,.5),'NGC 5979':(.85,.52,.45),'NGC 6886':(.55,.5,.45),'NGC 6881':(.7,.5,.5),'NGC 6741':(.7,.5,.48),'Ammasso della Chioma':(.8,.5,.5),'NGC 7027':(.85,.55,.48),'NGC 6326':(1,.6,.5)}
# quanto e' rovinata: pixel bruciati, colori impossibili (centro delle stelle troppo luminose), buchi neri della mappa
def difetti(i):
    p=list(i.resize((80,80)).getdata());n=len(p)
    return (sum(min(c)>238 for c in p)*1.5+sum(max(c)>150 and min(c)<max(c)*.22 for c in p)*2.5+sum(max(c)<2 for c in p)*.4)/n
def pulita(i):
    z=sorted(i.convert('L').getdata())[320*320//4];i=i.point(lambda v:max(0,(v-z)*255/(255-z))) # il cielo di fondo torna nero
    h=sorted(i.convert('L').getdata())[int(320*320*.992)];k=max(1,min(3,185/max(h,1)));return i.point(lambda v:min(255,int(v*k)))
def una(k):
    n,(fov,ra,de),tipo=F[k];C=[];g=D+'/commons/'+re.sub(r'\W','_',n)+'.jpg'
    if n in C0 and n not in NO and os.path.exists(g):
        i=Image.open(g).convert('RGB');f,x,y=T.get(n,(1,.5,.5));w,h=i.size;l=min(w,h)*f;x=min(max(x*w,l/2),w-l/2);y=min(max(y*h,l/2),h-l/2)
        i=i.crop([int(v) for v in(x-l/2,y-l/2,x+l/2,y+l/2)]).resize((320,320),Image.LANCZOS);z=sorted(i.convert('L').getdata())[320*320//20];z=min(z,60)
        i=i.point(lambda v:max(0,(v-z)*255//(255-z)));Image.composite(i,Image.new('RGB',(320,320)),V).save(f'{Q}/{k}.webp',quality=74,method=6);return
    for s,h in P:
        if s=='ps' and (de<-29 or fov>1.2): continue
        if s=='dss' and C and C[0][0]<.03: continue
        g=D+'/foto/'+s+'_'+re.sub(r'\W','_',n)+'.jpg'
        if not os.path.exists(g):
            u='https://alasky.cds.unistra.fr/hips-image-services/hips2fits?'+urllib.parse.urlencode(dict(hips=h,width=320,height=320,fov=fov,projection='TAN',coordsys='icrs',ra=ra,dec=de,format='jpg'))
            for t in range(4):
                try: b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (compatible; data-fetch)'}),timeout=40).read();open(g,'wb').write(b);break
                except Exception: time.sleep(2+3*t)
            else: continue
        i=Image.open(g).convert('RGB');C.append((difetti(i),i,s))
    if not C: return n
    q,i,s=min(C,key=lambda c:c[0]);N=Image.new('RGB',(320,320));r=None
    if tipo=='nebulosa' and q>.10: # troppo piccola e luminosa per questi archivi: si usa il disegno
        t=Image.open(Q+'/../tappe/planetaria.webp').resize((320,320)).rotate(k*37%360);i=N.copy();i.paste(t,(0,0),t);r=n+' disegnata'
    else: i=pulita(i)
    Image.composite(i,N,V).save(f'{Q}/{k}.webp',quality=70,method=6);return r or (f'{n} {q:.2f}' if q>.2 else None)
with ThreadPoolExecutor(4) as p: m=[x for x in p.map(una,range(len(F))) if x]
print(len(F),'foto, da guardare',len(m),m,sum(os.path.getsize(Q+'/'+x) for x in os.listdir(Q))>>10,'KB')

import io
R=["Foto di questa cartella: Pan-STARRS e DSS2 (CDS, Strasburgo), tranne quelle qui sotto, prese da Wikimedia Commons, ritagliate e scurite ai bordi.","Le versioni CC BY-SA restano con la stessa licenza.",""]
R+=[f"{k}.webp | {n} | {C0[n]['file']} | {C0[n]['autore'] or 'autore indicato nella pagina del file'} | {C0[n]['licenza']}" for k,(n,_,_) in enumerate(F) if n in C0 and n not in NO]
io.open(Q+'/CREDITI.txt','w',encoding='utf8').write('\n'.join(R)+'\n')
