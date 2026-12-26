# Disegna il titolo: lettere morbide (Alegreya Sans SC, OFL) e, al posto della O di ROTTA, il buco nero preso dall'immagine di Massimo.
# python strumenti/titolo.py strumenti/fonti/titolo.png strumenti/fonti/AlegreyaSansSC-Bold.ttf  ->  img/titolo.webp, img/icona.png, img/anello.webp
import numpy as np,cv2,sys
from PIL import Image,ImageDraw,ImageFont
src=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
CX,CY=548,672;R0=124
def buco(r):  # buco nero preso dall'immagine: anello pieno, polvere calda che sfuma
    k=r/R0;L=int(300*k);y,x=np.mgrid[-L:L,-L:L].astype(np.float32)
    im=cv2.remap(src,x/k+CX,y/k+CY,cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
    X,Y=x/k,y/k;d=np.hypot(X,Y);t=np.radians(-10);u=X*np.cos(t)+Y*np.sin(t);v=-X*np.sin(t)+Y*np.cos(t)
    lum=im.max(2)/255;caldo=np.clip((im[...,0]-im[...,2])/60+.25,0,1)
    s=lambda a,b,z:(lambda q:q*q*(3-2*q))(np.clip((z-a)/(b-a),0,1))
    a=np.maximum(1-s(112,126,d),lum**1.2*(.12+.88*caldo)*(1-s(120,176,d)))
    lama=lum**1.1*caldo*(1-s(3,17,np.abs(v)))*(1-s(130,232,np.abs(u)))
    a=np.maximum(a,lama);return im,a
def titolo(f,assi,S=2,alt=250,raggio=9,sp=.07,inter=.16,blu=False,xs=1.0,tira=.0):
    F=ImageFont.truetype(f,int(alt*S*1.42))
    if assi:F.set_variation_by_axes(assi)
    b=F.getbbox('T');k=alt*S/(b[3]-b[1]);F=ImageFont.truetype(f,int(alt*S*1.42*k))
    if assi:F.set_variation_by_axes(assi)
    b=F.getbbox('T');H=b[3]-b[1];gap=int(sp*H)
    def lett(c):
        q=F.getbbox(c);m=Image.new('L',(q[2]-q[0],H+int(.12*H)),0);ImageDraw.Draw(m).text((-q[0],-b[1]+int(.06*H)),c,font=F,fill=255)
        return m.resize((int(m.width*xs),m.height),Image.LANCZOS)
    r1=[lett(c) for c in 'FUORI'];rr=H*.54;r2=[lett('R'),None,lett('T'),lett('T'),lett('A')]
    w=lambda l,g:sum((2*rr if m is None else m.width) for m in l)+g*(len(l)-1)
    kern=int(.05*H)
    w1=w(r1,gap);w2=w(r2,gap)-kern;W=max(w1,w2);g1=gap+(W-w1)/4;g2=gap+(W-w2)/4
    M=int(.3*H);h=int(2*H+inter*H+2*M);A=Image.new('L',(int(W+2*M),h),0)
    x=M
    for m in r1:A.paste(255,(int(x),M-int(.06*H)),m);x+=m.width+g1
    x=M;y=M+H+int(inter*H)
    for i,m in enumerate(r2):
        if m is None:cx,cy=x+rr,y+H/2;x+=2*rr+g2;continue
        A.paste(255,(int(x),y-int(.06*H)),m);x+=m.width+g2-(kern if i==3 else 0)
    a=np.array(A).astype(np.float32)/255
    # le lettere vicine si piegano piano verso il buco nero
    yy,xx=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32);dx,dy=xx-cx,yy-cy;d=np.hypot(dx,dy)+1
    p=tira*H*np.exp(-((d-rr*1.15)/(H*.42))**2);a=cv2.remap(a,xx+dx/d*p,yy+dy/d*p,cv2.INTER_LINEAR)
    # angoli arrotondati
    g=cv2.GaussianBlur(a,(0,0),raggio*S);a=np.clip((g-.5)*raggio*S*1.6+.5,0,1)
    t=np.clip((yy-M)/(2*H+inter*H),0,1)[...,None]
    riga=np.clip(np.where(yy<M+H+inter*H/2,(yy-M)/H,(yy-y)/H),0,1)[...,None]
    C=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)
    if blu:col=C('#2f74cf')*(1-riga)+C('#0d2a63')*riga
    else:
        col=np.where(riga<.5,C('#ffffff')*(1-riga*2)+C('#dff0ff')*riga*2,C('#dff0ff')*(2-riga*2)+C('#7db8f2')*(riga*2-1))
    luce=np.exp(-((d-rr)/(H*.42)).clip(0)**1.25)[...,None];q=np.clip(luce*2.2,0,1);col=col*(1-q)+C('#fff1d2')*q;q=np.clip(luce*1.5-.45,0,1);col=col*(1-q)+C('#ffbf5c')*q
    # luce sul bordo
    dist=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)/S
    bordo=np.exp(-(dist/(3.2 if blu else 2.4))**2)[...,None]*(.95 if blu else .55)
    col=col*(1-bordo)+(C('#b9e8ff') if blu else C('#ffffff'))*bordo
    im,al=buco(rr);L=im.shape[0]//2;x0,y0=int(cx)-L,int(cy)-L
    out=np.dstack([col,a*255]);
    zx0,zy0=max(0,x0),max(0,y0);zx1,zy1=min(out.shape[1],x0+2*L),min(out.shape[0],y0+2*L)
    sub=out[zy0:zy1,zx0:zx1];ii=im[zy0-y0:zy1-y0,zx0-x0:zx1-x0];aa=al[zy0-y0:zy1-y0,zx0-x0:zx1-x0,None]
    ab=sub[...,3:]/255;ao=aa+ab*(1-aa);sub[...,:3]=(ii*aa+sub[...,:3]*ab*(1-aa))/np.maximum(ao,1e-4);sub[...,3:]=ao*255
    o=Image.fromarray(out.clip(0,255).astype(np.uint8));bb=Image.fromarray((out[...,3]>14).astype(np.uint8)*255).getbbox()
    o=o.crop(bb);return o.resize((1000,round(1000*o.height/o.width)),Image.LANCZOS)
o=titolo(sys.argv[2],None,raggio=8,xs=1.18,tira=.11)
o.save('img/titolo.webp',quality=88,method=6);print('titolo',o.size)
# iconcina: il buco nero
r=128;i=Image.fromarray(src[CY-r:CY+r,CX-r:CX+r].astype(np.uint8));y,x=np.mgrid[:2*r,:2*r]
i.putalpha(Image.fromarray((np.clip(r-2-np.hypot(x-r,y-r),0,1)*255).astype(np.uint8)));i.resize((96,96),Image.LANCZOS).save('img/icona.png',optimize=True)
# anello vuoto per la roulette: solo la luce, il centro e' trasparente
im,al=buco(R0);L=im.shape[0]//2;y,x=np.mgrid[-L:L,-L:L];d=np.hypot(x,y);al=np.minimum(al,im.max(2)/255)*np.clip((d-97)/9,0,1)
i=Image.fromarray(np.dstack([im,al*255]).clip(0,255).astype(np.uint8)).crop((L-240,L-240,L+240,L+240));i.save('img/anello.webp',quality=86,method=6)
# buco nero intero per il tasto principale
im,al=buco(R0);L=im.shape[0]//2
i=Image.fromarray(np.dstack([im,al*255]).clip(0,255).astype(np.uint8)).crop((L-190,L-190,L+190,L+190)).resize((220,220),Image.LANCZOS);i.save('img/buco.webp',quality=88,method=6)
