# Disegna la scritta "Fuori Rotta" (logo.svg): lettere dal carattere libero scelto, la O di ROTTA e' la Terra vera, la A e' una freccia che esce di rotta.
# Carattere: Unbounded (SIL OFL). Uso: python strumenti/logo.py <Unbounded.ttf> 800   -> img/logo.svg, img/logo-riga.svg, img/terra.svg
import sys,json,math,os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F=TTFont(sys.argv[1])
if len(sys.argv)>2 and 'fvar' in F:
    from fontTools.varLib.instancer import instantiateVariableFont
    F=instantiateVariableFont(F,{'wght':float(sys.argv[2])})
G=F.getGlyphSet();cm=F.getBestCmap();b=BoundsPen(G);G[cm[ord('T')]].draw(b);H=b.bounds[3];K=100/H
bb=BoundsPen(G);G[cm[ord('O')]].draw(bb);SP=6
def parola(t,x,y):
    out=[];pos=[]
    for c in t:
        g=G[cm[ord(c)]];q=BoundsPen(G);g.draw(q);x0,_,x1,_=q.bounds;p=SVGPathPen(G,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'));g.draw(TransformPen(p,(K,0,0,-K,x-x0*K,y)));out.append(p.getCommands());pos.append((x,x+(x1-x0)*K));x+=(x1-x0)*K+SP
    return out,pos
def terra(cx,cy,r,lo0=14,la0=24,fine=.035,minimo=.004):
    t=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../dati/mondo.json')));s,o=t['transform']['scale'],t['transform']['translate'];A=[]
    for a in t['arcs']:
        x=y=0;l=[]
        for p in a:x+=p[0];y+=p[1];l.append((x*s[0]+o[0],y*s[1]+o[1]))
        A.append(l)
    d=[];f=math.radians
    for g in t['objects']['mondo']['geometries']:
        if not g.get('arcs'):continue
        for P in ([g['arcs']] if g['type']=='Polygon' else g['arcs']):
            v=[];vis=False
            for i in P[0]:v+=(A[~i][::-1] if i<0 else A[i])
            q=[]
            for lo,la in v:
                a,b,c=f(lo-lo0),f(la),f(la0);k=math.cos(b)*math.cos(a);X=math.cos(b)*math.sin(a);Y=math.sin(b)*math.cos(c)-k*math.sin(c);Z=math.sin(b)*math.sin(c)+k*math.cos(c)
                if Z<0:n=math.hypot(X,Y) or 1;X/=n;Y/=n
                else:vis=True
                X=cx+X*r;Y=cy-Y*r
                if not q or math.hypot(X-q[-1][0],Y-q[-1][1])>r*fine:q.append((X,Y))
            w=abs(sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q))))/2
            if vis and len(q)>3 and w>r*r*minimo:d.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in q)+'Z')
    return ''.join(d)
def colori(cx,cy,r):return f'''<radialGradient id="m" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#3fa0d8"/><stop offset=".5" stop-color="#17629f"/><stop offset="1" stop-color="#06203f"/></radialGradient>
<linearGradient id="t" x1="0" y1="{cy-r:.0f}" x2="0" y2="{cy+r:.0f}" gradientUnits="userSpaceOnUse"><stop offset=".08" stop-color="#e9eef0"/><stop offset=".22" stop-color="#5f9a48"/><stop offset=".38" stop-color="#6aa04c"/><stop offset=".47" stop-color="#e3c37f"/><stop offset=".62" stop-color="#dcb873"/><stop offset=".72" stop-color="#4d8a3c"/><stop offset="1" stop-color="#8a8f4c"/></linearGradient>
<radialGradient id="o" cx=".33" cy=".26" r=".9"><stop offset=".45" stop-color="#03101f" stop-opacity="0"/><stop offset="1" stop-color="#03101f" stop-opacity=".78"/></radialGradient>
<radialGradient id="a"><stop offset=".80" stop-color="#6cc0ff" stop-opacity=".75"/><stop offset="1" stop-color="#6cc0ff" stop-opacity="0"/></radialGradient>'''
def globo(cx,cy,r,**k):return f'<circle cx="{cx:.1f}" cy="{cy}" r="{r*1.22:.1f}" fill="url(#a)"/><circle cx="{cx:.1f}" cy="{cy}" r="{r}" fill="url(#m)"/><path d="{terra(cx,cy,r,**k)}" fill="url(#t)" stroke="url(#t)" stroke-width="{r*.012:.2f}"/><circle cx="{cx:.1f}" cy="{cy}" r="{r}" fill="url(#o)"/>'
R=50.5;IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
def salva(n,t):open(IMG+n,'w',encoding='utf8').write(t);print(n,len(t)//1024,'KB')
def logo(nome,x,y,riga):
    a,pa=parola('FUORI',0,100)
    if riga:x,y=pa[-1][1]+58,0
    b,pb=parola('RO',x,100+y);ox=pb[1][0]+R;oy=50+y;c,pc=parola('TT',ox+R+SP,100+y);fx=pc[1][1]+44;fy=y+36;W=fx+52
    salva(nome,f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 {-34 if riga else -8} {W+6:.0f} {y+(170 if riga else 142)}" width="{W+6:.0f}" height="{y+(170 if riga else 142)}"><defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eaf5ff"/><stop offset="1" stop-color="#9ccbf0"/></linearGradient>{colori(ox,oy,R)}
<linearGradient id="r" x1="{pb[0][0]:.0f}" y1="0" x2="{fx:.0f}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb347" stop-opacity="0"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".8"/><stop offset="1" stop-color="#ff7a2f"/></linearGradient></defs>
<g fill="url(#l)">{"".join(f'<path d="{d}"/>' for d in a+b[:1]+c)}</g>{globo(ox,oy,R)}
<path d="M{pb[0][0]:.0f} {y+116}C{ox+40:.0f} {y+136} {pc[1][0]+10:.0f} {y+134} {fx-16:.0f} {fy+44:.0f}" fill="none" stroke="url(#r)" stroke-width="5.5" stroke-linecap="round"/>
<g transform="translate({fx:.1f} {fy:.1f}) rotate(20)" stroke-width="6" stroke-linejoin="round"><path d="M0 -58L42 50L0 22Z" fill="#f2622a" stroke="#f2622a"/><path d="M0 -58L-42 50L0 22Z" fill="#ffb347" stroke="#ffb347"/></g></svg>''')
logo('logo.svg',26,128,False);logo('logo-riga.svg',0,0,True)
salva('terra.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><defs>{colori(320,320,260)}</defs>{globo(320,320,260,fine=.012,minimo=.0006)}</svg>')
