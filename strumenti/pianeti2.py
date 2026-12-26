# Seconda parte delle immagini del volo: da Giove al confine dell'universo, in img/volo/.
# Uso: python strumenti/pianeti2.py <cartella sorgenti>. Tutte di pubblico dominio, dalla NASA:
# giove PIA07782, plutone PIA11707, andromeda PIA04921 (GALEX), eros PIA02923, ida (243 Ida, Galileo), bennu (OSIRIS-REx), arrokoth (New Horizons), voyager (modello JPL),
# orione e pleiadi e profondo (Hubble, NASA/ESA). Saturno, Urano, Nettuno, Eris, Sedna e gli anelli sono disegnati qui.
import sys,os
import numpy as np,cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
D=sys.argv[1];U=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','volo');G=np.float32([.3,.59,.11]);C=lambda *v:np.float32(v)/255
def leggi(f,w,h,m='RGB'):return np.asarray(Image.open(os.path.join(D,f)).convert(m).resize((w,h),Image.LANCZOS)).astype(np.float32)/255
def sal(a,n,q=76):
    p=os.path.join(U,n+'.webp');Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,method=6);print(n,a.shape[1::-1],os.path.getsize(p)//1024,'KB')
def sat(a,k):l=(a@G)[...,None];return l+(a-l)*k
R=np.random.default_rng(7)
def nube(h,w,sx,sy):
    # rumore che si chiude a destra e a sinistra, stirato lungo i paralleli
    a=R.standard_normal((h,w)).astype(np.float32);b=min(w,int(sx*4));a=np.concatenate([a[:,-b:],a,a[:,:b]],1);a=cv2.GaussianBlur(a,(0,0),sigmaX=sx,sigmaY=sy)[:,b:b+w];return a/a.std()
def fasce(punti,h):y=np.linspace(0,1,h);p=np.float32([x[0] for x in punti]);c=np.stack([C(*x[1]) for x in punti]);return np.stack([np.interp(y,p,c[:,i]) for i in range(3)],1)
def pianeta(punti,h,mosso,vena):
    w=h*2;f=cv2.GaussianBlur(fasce(punti,h)[:,None],(1,0),sigmaX=.1,sigmaY=1.2) if 0 else fasce(punti,h);y=np.arange(h)[:,None]+nube(h,w,34,5)*mosso;y=np.clip(y,0,h-1.01);i=y.astype(int);k=(y-i)[...,None];a=f[i]*(1-k)+f[i+1]*k
    return a*(1+nube(h,w,60,1.3)[...,None]*vena+nube(h,w,14,1)[...,None]*vena*.5)
g=leggi('giove.jpg',1536,768);l=(g@G)[...,None];g=sat(np.clip((g-.12)*1.22,0,1),1.75)*np.float32([1.06,.98,.86]);sal(g,'giove',74)
sal(pianeta([(0,(122,112,92)),(.08,(150,136,104)),(.16,(196,174,126)),(.24,(220,198,146)),(.31,(204,176,122)),(.36,(232,212,164)),(.42,(214,184,128)),(.46,(240,222,178)),(.52,(246,230,190)),(.57,(222,194,140)),(.62,(236,214,164)),(.70,(208,182,130)),(.78,(222,200,150)),(.88,(182,160,118)),(1,(140,124,98))],512,1.1,.012),'saturno',82)
sal(pianeta([(0,(214,242,240)),(.2,(180,230,232)),(.45,(150,214,222)),(.7,(138,204,216)),(1,(124,190,208))],256,2,.006),'urano',84)
n=pianeta([(0,(40,78,170)),(.15,(52,104,206)),(.3,(44,92,200)),(.42,(66,128,226)),(.55,(46,98,208)),(.68,(58,116,216)),(.85,(38,80,178)),(1,(34,66,150))],512,3,.02);h,w=n.shape[:2]
yy,xx=np.mgrid[:h,:w];q=((xx-430)/62.)**2+((yy-322)/25.)**2;m=np.exp(-q**1.4)[...,None];n=n*(1-m*.52);b=np.zeros((h,w),np.float32)
for cx,cy,lx,ly in[(430,352,56,3),(400,357,30,2),(700,250,90,2.5),(620,262,60,2),(220,240,70,2),(880,300,80,2.5),(120,330,50,2),(520,180,60,2),(840,190,44,2)]:b+=np.exp(-(((xx-cx)/lx)**2+((yy-cy-np.sin(xx/19.)*1.5)/ly)**2))
sal(n*(1-b[...,None]*.7)+C(226,240,255)*b[...,None]*.7,'nettuno',82)
# anelli di Saturno: dal bordo interno (1,24 raggi) a quello esterno (2,27)
r=np.linspace(1.24,2.27,512);op=np.interp(r,[1.24,1.30,1.52,1.53,1.62,1.94,1.95,2.02,2.03,2.21,2.22,2.265,2.27],[0,.16,.30,.72,.95,.93,.10,.12,.72,.66,.60,.58,0]);op*=1+.10*np.sin(r*210)+.07*np.sin(r*97+1)+.06*R.standard_normal(512);op[np.abs(r-2.214)<.006]*=.2
co=fasce([(0,(128,112,90)),(.27,(172,150,116)),(.4,(236,214,172)),(.68,(222,198,156)),(.75,(130,118,100)),(.8,(206,188,154)),(1,(184,170,144))],512)*(1+.05*np.sin(r*160))[:,None];a=np.dstack([np.repeat(co[None],4,0),np.repeat(op[None],4,0)]);sal(a,'anelli',92)
# Plutone: meno rosso della foto a colori accentuati; il sud, mai fotografato, continua sfumando
p=leggi('plutone.jpg',1536,768);buio=(cv2.erode((p.max(2)>.05).astype(np.uint8),np.ones((9,9)))==0);buio[:330]=False;ok=(~buio).astype(np.float32);num=p*ok[...,None];W=ok
s=8
for s in(6,14,34,80):
    u=np.concatenate([num[:,-300:],num,num[:,:300]],1);v=np.concatenate([W[:,-300:],W,W[:,:300]],1);u=cv2.GaussianBlur(u,(0,0),s);v=cv2.GaussianBlur(v,(0,0),s);k=v[:,300:-300]>.12;z=u[:,300:-300]/np.maximum(v[:,300:-300],1e-4)[...,None];met=buio&k&(W<.5);num=np.where(met[...,None],z,num);W=np.where(met,1,W)
num=np.where((W<.5)[...,None],C(150,112,88),num);sfu=cv2.GaussianBlur(num,(0,0),9);k=cv2.GaussianBlur(buio.astype(np.float32),(0,0),6)[...,None];p=num*(1-k)+sfu*(1+nube(768,1536,5,4)[...,None]*.05)*k
l=(p@G)[...,None];p=l*np.float32([1.10,.99,.86])+(p-l)*np.float32([.35,.35,.35]);sal(np.clip((p-.05)*1.12,0,1),'plutone',74)
L=np.asarray(Image.open(os.path.join(U,'luna.webp')).convert('RGB').resize((768,384),Image.LANCZOS)).astype(np.float32)/255;l=(L@G)[...,None];sal((.62+.38*l)*C(236,240,248)*1.02,'eris',74);sal((.35+.75*l)*C(206,92,56),'sedna',74)
# sassi: si ritaglia il corpo dal nero
def sasso(f,n,lato,tinta,soglia=16,k=1.,lo=0):
    a=leggi(f,*Image.open(os.path.join(D,f)).size);v=(a.max(2)*255).astype(np.uint8);m=(cv2.GaussianBlur(v,(0,0),1.5)>soglia).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(13,13)));_,t,st,_=cv2.connectedComponentsWithStats(m);i=1+st[1:,4].argmax();m=(t==i).astype(np.uint8);c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m=cv2.drawContours(np.zeros_like(m),c,-1,1,-1);m=cv2.erode(m,np.ones((3,3)))
    al=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.3);x,y,ww,hh=cv2.boundingRect(m);z=max(ww,hh)+8;o=np.zeros((z,z,4),np.float32);g=(a@G)[...,None]**k*np.float32(tinta) if tinta else a;q=np.dstack([g*al[...,None],al])[y:y+hh,x:x+ww];oy,ox=(z-hh)//2,(z-ww)//2;o[oy:oy+hh,ox:ox+ww]=q
    o=cv2.resize(o,(lato,lato),interpolation=cv2.INTER_AREA);o[...,:3]/=np.maximum(o[...,3:],1e-3);sal(o,n,78)
sasso('bennu.jpg','bennu',512,(1.0,.95,.88),24,.9);sasso('eros.jpg','eros',512,(1.12,.98,.80),20,.9);sasso('ida.jpg','ida',512,(1.08,.98,.86),18,.95);sasso('arrokoth.jpg','arrokoth',640,None,14)
v=leggi('voyager.png',896,650,'RGBA');o=np.zeros((896,896,4),np.float32);o[123:773]=v;sal(o,'voyager',82)
# luci: si sommano al cielo, percio' il nero sparisce e i bordi sfumano
def luce(a,n,nero,k,f=1.5,cx=.5,cy=.5,rag=.5,q=70):
    h,w=a.shape[:2];y,x=np.mgrid[:h,:w];r=np.hypot(x/w-cx,y/h-cy)/rag;m=np.clip((1-r)*f,0,1)[...,None];m=m*m*(3-2*m);sal(np.clip((a-nero)/(1-nero)*k,0,1)*m,n,q)
a=leggi('orione.jpg',1024,1024);rr,gg,bb=[a[...,i] for i in range(3)]
# il fucsia della foto diventa rame e oro: via il viola, resta il blu solo dov'e' davvero blu
viola=np.clip(np.minimum(rr,bb)-gg,0,1);a=np.dstack([rr+viola*.10,gg+viola*.62,bb-viola*.35]);a=sat(a,1.25);r1,g1,b1=[a[...,i] for i in range(3)];cal=np.clip((r1-b1)*3+.5,0,1);g1=np.maximum(g1,r1*(.50+.16*cal));b1=np.where(b1<r1,np.minimum(b1,g1*.86),b1);luce(np.dstack([r1,g1,b1]),'orione',.07,1.25,1.7)
a=leggi('pleiadi.jpg',1280,923)[:,178:1101];a=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA);luce(a,'pleiadi',.13,1.35,1.8)
a=leggi('andromeda.jpg',1280,1280);z=1100;a=a[60:60+z,30:30+z];a=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA);y,x=np.mgrid[:1024,:1024]/1024.;t=np.deg2rad(53);dx,dy=x-.50,y-.505;u=dx*np.cos(t)+dy*np.sin(t);v=-dx*np.sin(t)+dy*np.cos(t);m=np.clip(1.9-1.9*np.sqrt((u/.60)**2+(v/.21)**2),0,1)[...,None];alone=np.exp(-((u/.26)**2+(v/.085)**2)*1.6)[...,None];sal((np.clip((a-.05)*2.0,0,1)+alone*C(255,226,176)*.5)*m,'andromeda',72)
luce(leggi('profondo.jpg',1024,1024),'profondo',.06,1.5,2.2)
