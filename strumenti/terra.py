# Prepara le immagini del mappamondo da Natural Earth (pubblico dominio).
# Uso: python strumenti/terra.py <NE2_50M_SR.tif> <OB_50M.tif>   (da naciscdn.org/naturalearth/50m/raster)
# dati/terra.webp = colori della terra; dati/mare.webp = colori del mare; dati/rilievo.webp e rilievo-fine.webp = luci e ombre delle montagne e dei fondali
import sys,os
import numpy as np,cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dati')
ne=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)/255;ob=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)/255
H,W=ne.shape[:2]
acqua=(ne.min(2)>.972)&(ne.max(2)-ne.min(2)<.012)
acqua=cv2.morphologyEx(acqua.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
acqua[int(H*.965):]=0
terra=1-cv2.dilate(acqua,np.ones((3,3),np.uint8)).astype(np.float32)
def riempi(im,m,passi=9):
    # allarga i colori della terra dentro il mare: cosi' le coste precise non mostrano mai un bordo bianco
    L0=im.shape[1];B=1160;g=lambda a:np.concatenate([a[:,-B:],a,a[:,:B]],1);im=g(im);m=g(m)   # la mappa si chiude su se' stessa: niente cucitura a 180 gradi
    P=[(im*m[...,None],m)]
    for _ in range(passi):a,b=P[-1];P.append((cv2.pyrDown(a),cv2.pyrDown(b)))
    v=P[-1][0]/np.maximum(P[-1][1],1e-6)[...,None]
    for a,b in P[-2::-1]:
        v=cv2.resize(v,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR);k=np.clip(b*1.0,0,1)[...,None];v=v*(1-k)+(a/np.maximum(b,1e-6)[...,None])*k
    return v[:,B:B+L0]
def giro(a,s):
    # sfoca tenendo conto che la mappa si chiude su se' stessa
    b=int(s*3)+1;return cv2.GaussianBlur(np.concatenate([a[:,-b:],a,a[:,:b]],1),(0,0),s)[:,b:-b]
pieno=riempi(ne,terra)
L=pieno@np.float32([.3,.59,.11])
base=giro(L,26)
# colore: senza ombre, piu' saturo e piu' scuro dell'originale, che e' molto pallido
liscio=giro(pieno,7);lu=(liscio@np.float32([.3,.59,.11]))[...,None]
c=np.clip(lu+(liscio-lu)*1.45,0,1)**1.7
verde=np.clip((c[...,1]-np.maximum(c[...,0],c[...,2]))/.16,0,1)[...,None]   # boschi e praterie: verde bosco, non verde prato
giallo=np.clip((np.minimum(c[...,0],c[...,1])-c[...,2])/.35,0,1)[...,None]*(1-verde)
lc=(c@np.float32([.3,.59,.11]))[...,None]
c=c*(1-verde*.8)+np.float32([.50,.80,.34])*lc*1.0*verde*.8
c=c*(1-giallo*.45)+np.float32([1.12,1.0,.66])*lc*giallo*.45
neve=np.clip((lu-.80)/.10,0,1)*np.clip(1-(liscio.max(2)-liscio.min(2))[...,None]/.10,0,1)
c=c*(1-neve)+np.float32([.90,.94,.97])*neve
T=cv2.resize(np.clip(c,0,1),(2048,1024),interpolation=cv2.INTER_AREA)
# mare: profondita' ricavata dai fondali, piu' chiaro vicino alle coste
piatta=(np.abs(ob-ob[2000,5900]).max(2)<.02).astype(np.uint8)   # la terra nei fondali e' una macchia piatta: si toglie, isolette comprese
largo=cv2.erode(acqua&(1-cv2.dilate(piatta,np.ones((5,5),np.uint8))),np.ones((5,5),np.uint8)).astype(np.float32)
p=riempi(ob,largo)@np.float32([.3,.59,.11]);f=giro(p,9);k=np.clip((f-np.percentile(f,3))/(np.percentile(f,97)-np.percentile(f,3)),0,1)
k=k**1.5;vic=np.clip(giro(terra,16)*2.0,0,1)*np.clip(k*1.6,0,1)
A,B,C=[np.float32(x)/255 for x in([10,52,98],[22,104,152],[72,172,190])]
m=A+(B-A)*k[...,None];m=m+(C-m)*(vic**1.3)[...,None]*.8
M=cv2.resize(np.clip(m,0,1),(2048,1024),interpolation=cv2.INTER_AREA)
# rilievo: solo la differenza rispetto alla luce media
rt=(L-base)*terra*np.clip((giro(terra,7)-.35)/.3,0,1);   # niente macchie chiare al posto delle isolette
rs=np.minimum((p-giro(p,14))*cv2.GaussianBlur(largo,(0,0),2)*1.6,.035)
r=.5+.42*np.tanh((rt*1.15+rs*.75)/.42);r=cv2.resize(r,(8192,4096),interpolation=cv2.INTER_AREA)
sal=lambda a,n,q:(Image.fromarray((a*255+.5).astype(np.uint8)).save(os.path.join(R,n),quality=q,method=6),print(n,os.path.getsize(os.path.join(R,n))//1024,'KB'))
sal(T,'terra.webp',88);sal(M,'mare.webp',88);sal(cv2.resize(r,(4096,2048),interpolation=cv2.INTER_AREA),'rilievo.webp',66);sal(r,'rilievo-fine.webp',62)
if len(sys.argv)>3:
    a=cv2.resize(terra,(2048,1024))[...,None];v=(M*(1-a)+T*a);g=cv2.resize(r,(2048,1024))[...,None];v=np.clip(v*(1+(g-.5)*2.2),0,1);v=(v*255).astype(np.uint8);z=Image.fromarray(v);w=Image.new('RGB',(1400,1420));w.paste(z.resize((1400,700)),(0,0));w.paste(z.crop((900,200,1600,560)).resize((1400,720)),(0,700));w.save(sys.argv[3])
