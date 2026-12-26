# Prepara le immagini del volo del razzo (js/volo.js) in img/volo/.
# Uso: python strumenti/pianeti.py <cartella con luna.jpg, marte.jpg, iss.jpg> <NE2_50M_SR.tif>
# Sorgenti NASA di pubblico dominio: Luna = LRO (svs.gsfc.nasa.gov/4720), Marte = Viking MDIM21 (USGS), Stazione = foto ISS-56 fly-around (05)
import sys,os
import numpy as np,cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');U=os.path.join(R,'img','volo');os.makedirs(U,exist_ok=True)
leggi=lambda f,w,h:np.asarray(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
G=np.float32([.3,.59,.11])
def sal(a,n,q):
    p=os.path.join(U,n);Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,quality=q,method=6);print(n,os.path.getsize(p)//1024,'KB')
# Terra: gli stessi colori del mappamondo del gioco
W,H=2048,1024
ne=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)/255
a=((ne.min(2)>.972)&(ne.max(2)-ne.min(2)<.012)).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));a[int(len(a)*.965):]=0
t=cv2.resize(1-a.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)[...,None]
d=lambda n:leggi(os.path.join(R,'dati',n),W,H)
v=d('mare.webp')*(1-t)+d('terra.webp')*t;r=d('rilievo.webp')[...,:1];sal(v*(1+(r-.5)*2),'terra.webp',80)
# Luna: piu' contrasto, grigio appena caldo
m=leggi(os.path.join(D,'luna.jpg'),1280,640);l=(m@G)[...,None];g=np.clip((l-.22)/.62,0,1)**1.25;sal(g*np.float32([1,.975,.93])*.98+(m-l)*.8,'luna.webp',74)
# Marte: arancio pieno al posto del bruno, macchie scure calde e non blu
m=leggi(os.path.join(D,'marte.jpg'),1536,768);l=cv2.GaussianBlur(m@G,(0,0),.7)[...,None];k=np.clip((l-.12)/.50,0,1);scuro,medio,chiaro=[np.float32(x)/255 for x in([62,26,20],[196,88,46],[246,178,120])]
c=np.where(k<.5,scuro+(medio-scuro)*k*2,medio+(chiaro-medio)*(k*2-1));ghiaccio=np.clip((m.min(2,keepdims=True)-.46)/.16,0,1)*np.clip((np.abs(np.arange(len(m))/len(m)-.5)-.36)/.03,0,1)[:,None,None];sal(c*(1-ghiaccio)+np.float32([.97,.95,.93])*ghiaccio,'marte.webp',72)
# Stazione Spaziale: si ritaglia dal nero dello spazio e dal bordo della Terra
f=cv2.imread(os.path.join(D,'iss.jpg'));h,w=f.shape[:2];lum=f.max(2)
M=np.full((h,w),cv2.GC_PR_BGD,np.uint8);M[lum>46]=cv2.GC_PR_FGD;M[lum<20]=cv2.GC_BGD
y=np.arange(h)[:,None]/h;x=np.arange(w)[None]/w;giu=np.broadcast_to(y>.775,(h,w));M[giu]=cv2.GC_PR_BGD
b,_,ro=[f[...,i].astype(int) for i in range(3)];M[(b-ro>28)&np.broadcast_to(y>.70,(h,w))]=cv2.GC_BGD
M[np.broadcast_to((y>.86)|(x<.09)|(x>.93)|(y<.15),(h,w))]=cv2.GC_BGD;M[np.broadcast_to((y>.80)&(x<.66),(h,w))]=cv2.GC_BGD
cv2.grabCut(f,M,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);al=np.isin(M,[1,3]).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(al,connectivity=8)
for i in range(1,n):
    if st[i,4]<250:al[lab==i]=0
# i pannelli scuri di destra si confondono col cielo: contorni presi a mano dalla foto (1920x1280)
P=[[(123,48),(166,68),(138,450),(97,425)],[(183,78),(227,102),(193,490),(158,466)],[(326,45),(370,64),(328,450),(287,425)],[(392,76),(438,98),(388,487),(350,463)],[(81,520),(122,540),(106,852),(63,822)],[(142,533),(183,562),(151,890),(117,860)],[(268,520),(308,540),(283,848),(242,820)],[(333,530),(375,558),(335,887),(300,858)]]
q=np.zeros((h,w),np.uint8);cv2.fillPoly(q,[np.int32(p)+[1286,192] for p in P],1);al[856:,1286:]=0;al[q>0]=1
q=cv2.GaussianBlur(q.astype(np.float32),(0,0),1)[...,None]*np.clip((120-lum[...,None].astype(np.float32))/60,0,1);f=np.clip(f*(1+q*.9)+q*np.float32([58,36,22]),0,255)
al=cv2.GaussianBlur(al.astype(np.float32),(0,0),1.1);ys,xs=np.where(al>.3);q=[ys.min()-4,ys.max()+4,xs.min()-4,xs.max()+4]
o=np.dstack([np.clip((f[...,::-1]/255.)**.85*1.12,0,1),al])[q[0]:q[1],q[2]:q[3]];o=cv2.resize(o.astype(np.float32),(768,int(768*o.shape[0]/o.shape[1])),interpolation=cv2.INTER_AREA);print(o.shape);sal(o,'iss.webp',80)
