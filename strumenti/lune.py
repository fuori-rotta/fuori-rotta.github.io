# Europa, Encelado e Tritone interi (prima erano foto della NASA prese solo a meta').
# python -P strumenti/lune.py <cartella con PIA00502.jpg PIA18435.jpg PIA18668.jpg, da images-assets.nasa.gov>
# Escono img/astri/europa.webp, encelado.webp, tritone.webp: 512 punti, disco di raggio 196, luce da sinistra in alto come gli altri mondi.
import sys,os,numpy as np
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None
D=sys.argv[1];O=os.path.join(os.path.dirname(__file__),'..','img','astri')
N=1024;R=392;y,x=np.mgrid[0:N,0:N];x=(x+.5-N/2)/R;y=-(y+.5-N/2)/R;r=np.hypot(x,y);z=np.sqrt(np.clip(1-r*r,0,1))
def preleva(m,u,v):
    h,w=m.shape[:2];u=np.clip(u,0,w-1.01);v=np.clip(v,0,h-1.01);a=u.astype(int);b=v.astype(int);f=(u-a)[...,None];g=(v-b)[...,None]
    return (m[b,a]*(1-f)+m[b,a+1]*f)*(1-g)+(m[b+1,a]*(1-f)+m[b+1,a+1]*f)*g
def sfera(m,lat,lon):# mappa stesa vista dall'alto di (lat, lon)
    t=np.radians(lat);Y=y*np.cos(t)+z*np.sin(t);Z=z*np.cos(t)-y*np.sin(t);h,w=m.shape[:2]
    u=((np.degrees(np.arctan2(x,Z))+lon)/360+.5)%1*(w-1);v=(.5-np.arcsin(np.clip(Y,-1,1))/np.pi)*(h-1);return preleva(m,u,v)
def salva(nome,c,ombra=1):
    L=np.array([-.60,.52,.61]);L/=np.linalg.norm(L);lu=x*L[0]+y*L[1]+z*L[2];s=lambda a,b:(lambda t:t*t*(3-2*t))(np.clip((lu-a)/(b-a),0,1))
    v=.05+.30*s(-.14,.16)+.29*s(.08,.42)+.22*s(.36,.66)+.17*s(.62,.95);v=1-ombra*(1-v);k=s(-.1,.5)[...,None]
    c=c*v[...,None]*(np.array([.66,.80,1.2])*(1-k)+np.array([1.03,1.,.96])*k);a=np.clip((1-r)*R+.5,0,1)*255
    Image.fromarray(np.dstack([np.clip(c,0,255),a]).astype('uint8'),'RGBA').resize((512,512),Image.LANCZOS).save(os.path.join(O,nome+'.webp'),quality=86,method=6)
def apri(n,w=None):
    i=Image.open(os.path.join(D,n+'.jpg'));i=i.convert('RGB')
    return np.asarray(i.resize((w,w//2),Image.LANCZOS) if w else i,float)
# Europa: il disco intero ripreso dalla sonda Galileo (quello a sinistra, colori naturali)
e=apri('PIA00502');g=e.max(2)>34;W=e.shape[1]//2;g=g[:,:W];c=np.where(g.sum(0)>g.shape[0]*.04)[0];q=np.where(g.sum(1)>W*.04)[0];X,Y=(c[0]+c[-1])/2,(q[0]+q[-1])/2;P=min(c[-1]-c[0],q[-1]-q[0])/2
print('europa',e.shape,X,Y,P);d=preleva(e,X+x*P*.985,Y-y*P*.985);gr=d.mean(2,keepdims=True);d=(gr+(d-gr)*.82)*np.array([1.0,1.0,1.10]);d*=205/np.percentile(d[r<.8],85);salva('europa',d,.85)
# Encelado: mappa della sonda Cassini, con i colori riportati al bianco del ghiaccio
m=apri('PIA18435',4096);gr=m.mean(2,keepdims=True);lo=np.asarray(Image.fromarray(gr[...,0].astype('uint8')).filter(ImageFilter.GaussianBlur(90)),float)[...,None]
m=np.clip(205+(gr-lo)*1.15,60,250)+(m-gr-np.mean(m-gr,(0,1)))*.55;salva('encelado',sfera(m*np.array([.98,1.,1.03]),-22,200))
# Tritone: mappa di Voyager 2. Il nord era al buio: il pezzo mai fotografato si riempie con i toni vicini
m=apri('PIA18668',4096);buio=m.max(2)<16;B=np.asarray(Image.fromarray((buio*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)),float)>99
p=m.copy();
for k in range(m.shape[1]):
    j=np.where(~B[:,k])[0];n=j[0];i=np.arange(n);p[:n,k]=m[np.minimum(2*n-i,m.shape[0]-1),k]
s=np.dstack([np.asarray(Image.fromarray(p[...,i].astype('uint8')).filter(ImageFilter.GaussianBlur(26)),float) for i in range(3)]);w=np.asarray(Image.fromarray((B*255).astype('uint8')).filter(ImageFilter.GaussianBlur(14)),float)[...,None]/255
m=m*(1-w)+(s*.55+p*.45)*w;gr=m.mean(2,keepdims=True);m=(gr+(m-gr)*.22)*np.array([1.09,1.0,.95]);salva('tritone',sfera(m,-24,0))
