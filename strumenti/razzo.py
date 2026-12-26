# Dal razzo di Massimo (AI, con i quadretti della finta trasparenza disegnati dentro) a img/volo/razzo.webp senza sfondo.
# Uso: python strumenti/razzo.py strumenti/fonti/razzo.png
import sys,os
import numpy as np,cv2
from PIL import Image
im=Image.open(sys.argv[1]);print(im.size,im.mode,im.convert('RGBA').getextrema()[3])
f=np.asarray(im.convert('RGB'))[...,::-1].copy();h,w=f.shape[:2];F=f.astype(int);sat=F.max(2)-F.min(2);l=F.mean(2)
bg=(sat<14)&(l>112)&(l<205)
# lo sfondo e' solo cio' che si raggiunge dai bordi; una chiusura leggera scavalca le righe tra un quadretto e l'altro
b=cv2.morphologyEx(bg.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,lab=cv2.connectedComponents(b,connectivity=4);fuori=np.isin(lab,np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))&(b>0)
d=(~fuori).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(d);d=(lab==1+st[1:,4].argmax()).astype(np.uint8);d=cv2.morphologyEx(d,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7)))
M=np.full((h,w),cv2.GC_BGD,np.uint8);M[cv2.dilate(d,np.ones((5,5)))>0]=cv2.GC_PR_BGD;M[d>0]=cv2.GC_PR_FGD;M[cv2.erode(d,np.ones((11,11)))>0]=cv2.GC_FGD
cv2.grabCut(f,M,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK);a=(np.isin(M,[1,3])&(d>0)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(a);a=(lab==1+st[1:,4].argmax()).astype(np.uint8);a=(cv2.GaussianBlur(a.astype(np.float32),(0,0),2.2)>.5).astype(np.uint8);a=cv2.erode(a,np.ones((3,3)))
# il bordo prende il colore da dentro: nessun filo grigio dei quadretti
dentro=cv2.erode(a,np.ones((5,5)));_,vic=cv2.distanceTransformWithLabels(1-dentro,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);T=np.zeros((vic.max()+1,3),np.uint8);T[vic[dentro>0]]=f[dentro>0];f=np.where(dentro[...,None]>0,f,T[vic])
al=cv2.GaussianBlur(a.astype(np.float32),(0,0),.9);ys,xs=np.where(al>.02);cx=(xs.min()+xs.max())//2;cy=(ys.min()+ys.max())//2;R=max(ys.max()-ys.min(),xs.max()-xs.min())//2+6
o=np.zeros((2*R,2*R,4),np.float32);y0,x0=cy-R,cx-R;s=np.dstack([f[...,::-1]/255.*al[...,None],al]);Y=slice(max(0,y0),min(h,y0+2*R));X=slice(max(0,x0),min(w,x0+2*R));o[Y.start-y0:Y.stop-y0,X.start-x0:X.stop-x0]=s[Y,X]
o=cv2.resize(o,(720,720),interpolation=cv2.INTER_AREA);o[...,:3]/=np.maximum(o[...,3:],1e-4)
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','volo','razzo.webp');Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(p,quality=86,method=6);print(os.path.getsize(p)//1024,'KB, ugello a',(1100-y0)/(2*R))
