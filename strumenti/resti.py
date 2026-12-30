# I tre resti di supernova del viaggio da foto vere (NASA, pubblico dominio, da Wikimedia Commons) -> img/mondi. Il nero diventa trasparente.
# python -P strumenti/resti.py <cartella con <sigla>.img> <cartella di uscita>
import sys,os
from PIL import Image,ImageChops
# ritaglio: lato rispetto al lato corto, centro x, centro y, nero da togliere
F={'cassiopea-a':(1,.5,.5,30),'resto-della-supernova-di-tycho':(1,.5,.5,14),'supernova-1987a':(.62,.5,.5,26)}
for n,(l,cx,cy,z) in F.items():
    p=os.path.join(sys.argv[1],n+'.img')
    if not os.path.exists(p): continue
    i=Image.open(p).convert('RGB');w,h=i.size;s=min(w,h)*l;x=cx*w-s/2;y=cy*h-s/2;i=i.crop((int(x),int(y),int(x+s),int(y+s))).resize((512,512),Image.LANCZOS).point(lambda v:max(0,(v-z)*255//(255-z)))
    V=Image.new('L',(512,512));V.putdata([int(255*max(0,min(1,(1-((a-255.5)**2+(b-255.5)**2)**.5/256)/.22))**1.1) for b in range(512) for a in range(512)])
    r,g,b=i.split();A=ImageChops.lighter(ImageChops.lighter(r,g),b);c=[Image.new('L',(512,512)) for _ in range(3)]
    al=list(A.getdata())
    for k,q in enumerate((r,g,b)): c[k].putdata([min(255,v*255//max(a,1)) for v,a in zip(q.getdata(),al)])
    A=ImageChops.multiply(A.point(lambda v:min(255,int(v*1.25))),V);Image.merge('RGBA',(*c,A)).save(os.path.join(sys.argv[2],n+'.webp'),quality=72,method=6)
