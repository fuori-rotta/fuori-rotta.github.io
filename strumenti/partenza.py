# Disegna la Terra da cui parte il viaggio nello spazio, dai confini veri di mondo.json.
# python strumenti/partenza.py   -> img/terra.svg
import json,math,os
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
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
def salva(n,t):open(IMG+n,'w',encoding='utf8').write(t);print(n,len(t)//1024,'KB')
salva('terra.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><defs>{colori(320,320,260)}</defs>{globo(320,320,260,fine=.012,minimo=.0006)}</svg>')
