# Icone dell'app: il buco nero del titolo (immagine di Massimo) sul blu notte del gioco.
# python -P strumenti/icone-app.py strumenti/fonti/titolo.png  ->  img/app-192.png, app-512.png, app-piena.png (Android, ritagliabile), app-apple.png
import sys,io,os
Q=os.path.dirname(os.path.abspath(__file__));s=io.open(Q+'/titolo.py',encoding='utf8').read();exec(s[:s.index('def titolo(')]) # src, buco
def icona(lato,quota,nome,tondo):
    S=2 if lato<400 else 1;L=lato*S;im,al=buco(L*quota/2);n=im.shape[0];y,x=np.mgrid[:L,:L].astype(np.float32);d=np.hypot(x-L/2,y-L/2)/(L/2)
    c=np.array([20,44,84],np.float32)*np.clip(1-d*.85,0,1)[...,None]+np.array([6,13,28],np.float32)
    a=(L-n)//2;x0=max(0,-a);p=slice(max(0,a),min(L,a+n));q=slice(x0,x0+p.stop-p.start);A=al[q,q,None];c[p,p]=im[q,q]*A+c[p,p]*(1-A)
    o=Image.fromarray(c.clip(0,255).astype(np.uint8)).convert('RGBA')
    if tondo:
        m=Image.new('L',(L,L),0);ImageDraw.Draw(m).rounded_rectangle((0,0,L-1,L-1),L*.22,fill=255);o.putalpha(m)
    else:o=o.convert('RGB')
    o.resize((lato,lato),Image.LANCZOS).save(Q+'/../img/'+nome,optimize=True)
icona(192,.66,'app-192.png',True);icona(512,.66,'app-512.png',True);icona(512,.52,'app-piena.png',False);icona(180,.62,'app-apple.png',False)
