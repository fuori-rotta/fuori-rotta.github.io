# Il Sole e le altre stelle da una foto vera: Solar Dynamics Observatory della NASA (AIA 304), 29 dicembre 2026.
# python -P strumenti/stelle.py <cartella con s0304.jpg (sdo.gsfc.nasa.gov, latest_2048_0304) e lente-anelli.webp>
# La superficie e' quella del Sole; cambiano colore e giro. Disco = 0,72 della larghezza (0,52 per la lente): vedi taglia in volo.js
import sys,os,numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1];O=os.path.join(os.path.dirname(__file__),'..','img','astri')
f=np.asarray(Image.open(D+'/s0304.jpg').convert('RGB'),float);l=f.mean(2);l[1940:,:1100]=0 # via la scritta
X=Y=1024;P=820 # il Sole e' sempre al centro; raggio del bordo che si vede
L=Image.fromarray(np.clip(l,0,255).astype('uint8'))
def stella(nome,N,scuro,medio,chiaro,luce,giro=0,disco=.72,peso=74):
    M=N*2;R=M*disco/2;k=P/R;i=L.rotate(giro,Image.BICUBIC,center=(X,Y)).transform((M,M),Image.AFFINE,(k,0,X-k*M/2,0,k,Y-k*M/2),Image.BICUBIC)
    v=np.asarray(i,float)/255;y,x=np.mgrid[0:M,0:M];x=(x+.5-M/2)/R;y=(y+.5-M/2)/R;r=np.hypot(x,y);z=np.sqrt(np.clip(1-r*r,0,1))
    den=v[r<.97];a,b,h=np.percentile(den,[1,50,99.3]);t=np.where(v<b,.5*(v-a)/(b-a),.5+.5*(v-b)/(h-b));t=np.clip(t,0,1.1)
    t=np.clip(t*.80+.10+.16*z,0,1.08) # il centro e' piu' chiaro dell'orlo
    A,B,C=[np.array(w,float) for w in(scuro,medio,chiaro)];t=t[...,None];s=np.where(t<.5,A+(B-A)*t*2,B+(C-B)*(t-.5)*2)
    e=np.clip(r-1,0,9)*disco/(1-disco) # da 0 sull'orlo a 1 sul bordo dell'immagine
    al=np.exp(-e*9)*.62+np.exp(-e*3)*.24;al*=np.clip((1-e)/.35,0,1);ge=np.clip(v*3.2-.12,0,1)*np.clip((.8-e)/.4,0,1)*(r>1.0) # alone e getti veri
    U=np.array(luce,float);ca=np.clip(1-(1-al)*(1-ge*.9),0,1);fuori=U*(1-ge[...,None])+(B*.55+C*.45)*ge[...,None]
    m=np.clip((1-r)*R/1.6+.5,0,1);g=m+ca*(1-m);col=(s*m[...,None]+fuori*(ca*(1-m))[...,None])/np.maximum(g,1e-4)[...,None]
    im=Image.fromarray(np.dstack([np.clip(col,0,255),g*255]).astype('uint8'),'RGBA').resize((N,N),Image.LANCZOS)
    if nome=='lente': # il Sole con attorno gli archi di luce, come nel disegno di prima
        an=np.asarray(Image.open(D+'/lente-anelli.webp').convert('RGBA').resize((N,N),Image.LANCZOS),float);p=np.asarray(im,float);y,x=np.mgrid[0:N,0:N];d=np.hypot(x-N/2,y-N/2)/(N/2);w=np.clip((d-.635)/.02,0,1)[...,None]
        im=Image.fromarray((p*(1-w)+an*w).astype('uint8'),'RGBA')
    im.save(os.path.join(O,nome+'.webp'),quality=peso,method=6);print(nome,os.path.getsize(os.path.join(O,nome+'.webp'))>>10,'K')
ORO=((196,72,4),(255,158,26),(255,246,196),(255,164,48))
stella('sole',1400,*ORO,peso=78);stella('lente',1024,*ORO,disco=.52)
stella('s-gialla',1024,(206,96,10),(255,184,58),(255,250,214),(255,190,84),110)
stella('s-arancio',1024,(158,44,2),(246,118,24),(255,226,160),(255,126,44),205)
stella('s-rossa',1024,(96,12,4),(206,52,18),(255,176,110),(240,70,30),300)
stella('proxima',1024,(96,12,4),(206,52,18),(255,176,110),(240,70,30),40)
stella('s-bruna',1024,(38,10,10),(108,34,24),(190,96,58),(130,40,28),160)
stella('s-gigante',1024,(136,20,6),(236,78,26),(255,214,150),(255,88,40),250)
stella('s-bianca',1024,(120,150,206),(206,224,255),(255,255,255),(180,206,255),75)
stella('s-azzurra',1024,(44,84,190),(112,164,255),(236,246,255),(96,150,255),330)
