// Il volo del razzo in prospettiva: la telecamera segue il razzo, i mondi si avvicinano e scorrono di lato.
// Misure: x = posizione sul percorso (5,5 = a meta' tra la quinta e la sesta tappa); le tappe stanno a distanza 1 l'una dall'altra lungo la profondita'.
import*as S from'./suoni.js?v=103';
import{ANELLI}from'../dati/anelli.js?v=103';
const Q=new URL(import.meta.url).search;
// sciame di sassi sempre uguale: [immagine, x, y, z, raggio, rotazione]; al centro resta libera la strada del razzo
const sciame=(n,seme,imm,rag)=>{let k=seme;const c=()=>(k=(k*16807)%2147483647)/2147483647;return Array.from({length:n},(_,i)=>{const l=i%2?1:-1;return[imm[i%imm.length],l*(.13+c()*.55),-.06+c()*.42,-.5+c()*1.0,rag*(.35+c()*1.1),c()*6.28]})};
// x, y: quanto sta di lato e sotto il punto di fuga; r: raggio; aria: colore dell'atmosfera; asse: inclinazione; anello: [interno, esterno, apertura, forza]
const GALASSIE=[['gal-girandola',.235,.045,.200,.03],['gal-vortice',.005,-.105,.110,-.04],['gal-occhio',.400,-.150,.085,.03],['gal-sombrero',.420,.225,.075,-.02],['gal-antenne',.120,-.215,.070,.05]],CITTA=[12,78,112,-85];
const PROVA=/[?&]serbatoio/.test(location.search); // viaggio unico e scena di Hubble in prova
const MONDI={
 terra:{t:'terra',aria:[.36,.66,1],forza:1,giro:.018,da:1.1,asse:.2},
 iss:{t:'iss',tipo:'foto',alta:.569,x:.22,y:.15,r:.12,vicino:.17,ang:-.16},
 luna:{t:'luna',x:-.17,y:.165,r:.103,vicino:.135,aria:[.8,.85,1],forza:0,giro:.05,da:.15,asse:.05,rilievo:2.6},
 marte:{t:'marte',x:.18,y:.165,r:.117,aria:[1,.60,.36],forza:.55,giro:.06,da:-1.4,asse:.4,rilievo:1.8},
 asteroidi:{tipo:'sciame',x:-.17,y:.16,r:.085,pezzi:[['bennu',-.17,.16,0,.085,.4],['eros',.21,.05,.16,.06,2],...sciame(18,77,['ida','eros','bennu'],.03)],tinta:[1,.96,.9]},
 giove:{t:'giove',x:.25,y:.18,r:.215,aria:[1,.84,.62],forza:.3,giro:.07,da:-1.1,asse:.06},
 saturno:{t:'saturno',x:-.27,y:.17,r:.17,aria:[1,.90,.68],forza:.22,giro:.06,da:0,asse:-.38,anello:[1.24,2.27,.30,1]},
 urano:{t:'urano',x:.22,y:.17,r:.175,aria:[.66,.95,1],forza:.5,giro:.03,da:0,asse:1.35,anello:[1.62,1.94,.26,.30]},
 nettuno:{t:'nettuno',x:-.215,y:.17,r:.173,aria:[.36,.58,1],forza:.65,giro:.07,da:.9,asse:.45},
 plutone:{t:'plutone',x:.17,y:.16,r:.095,aria:[.55,.72,1],forza:.28,giro:.04,da:.15,asse:.25,rilievo:1.6},
 kuiper:{t:'astri/kuiper',tipo:'foto',alta:1,x:-.17,y:.13,r:.25,h:.155,ang:0},
 eris:{t:'eris',x:.17,y:.16,r:.095,aria:[.8,.88,1],forza:.12,giro:.04,da:1,asse:.3,rilievo:2},
 eliopausa:{tipo:'bolla',x:0,y:.10,r:.52,h:.0001},
 voyager:{t:'voyager',tipo:'foto',alta:1,x:.18,y:.16,r:.13,h:.09,ang:.1},
 lente:{t:'astri/lente',tipo:'foto',alta:1,x:-.2,y:.15,r:.42,h:.31,ang:0},
 sedna:{t:'sedna',x:.16,y:.16,r:.08,aria:[1,.5,.34],forza:.16,giro:.04,da:2,asse:.2,rilievo:2},
 oort:{tipo:'sciame',x:-.18,y:.16,r:.05,pezzi:[['bennu',-.18,.16,0,.05,1],...sciame(30,911,['bennu','ida','eros'],.018)],tinta:[.74,.94,1.25]},
 fuori:{tipo:'stella',x:.15,y:.15,r:.12,h:.05,c:[1,.90,.66],nucleo:.10},
 proxima:{t:'astri/proxima',tipo:'foto',alta:1,x:-.2,y:.16,r:.33,h:.25,ang:0},
 pleiadi:{t:'pleiadi',tipo:'luce',x:.17,y:.15,r:.30,h:.17},
 orione:{t:'orione',tipo:'luce',x:-.15,y:.15,r:.33,h:.20},
 centro:{t:'buco',tipo:'foto',alta:1,x:.17,y:.16,r:.21,h:.16,ang:-.3},
 andromeda:{t:'andromeda',tipo:'luce',x:-.12,y:.16,r:.30,h:.20},
 confine:{t:'profondo',tipo:'luce',x:0,y:.10,r:.46,h:.0001},
 // fermate dei decolli, vicino alla Terra: gli aerei sono anche la prima tappa del giorno, Hubble e satelliti no
 aerei:{t:'aereo',tipo:'foto',alta:1,x:-.2,y:.15,r:.12,h:.11,ang:-.5},
 hubble:{t:'hubble',altre:PROVA?['hubble-aperto','notte','profondo',...GALASSIE.map(g=>g[0])]:[],tipo:'foto',alta:1,x:-.21,y:.15,r:.16,h:.125,ang:.1},
 satellite:{t:'satellite',altre:['sat-petali','sat-ala','sat-fiore','sat-file'],tipo:'foto',alta:1,x:.21,y:.15,r:.18,h:.09,ang:-.1}};
// Le grandezze (richiesta di Massimo: giuste tra loro). Il Sole e' 109 volte la Terra: a misura vera non si vedrebbe altro.
// Una legge sola per tutti, (raggio / raggio del Sole) alla 0,2: chi e' piu' grande si vede sempre piu' grande, solo con meno distacco. Il disco del Sole vale 1
const KM={terra:6371,luna:1737,marte:3390,giove:69911,saturno:38000,urano:25362,nettuno:24622,plutone:1188,eris:1163,sedna:500,mercurio:2440,venere:6052,sole:696e3,io:1822,europa:1561,titano:2575,encelado:252,tritone:1353,miranda:236,cerere:473,vesta:262,haumea:800,makemake:715,quaoar:555,gonggong:615,farout:250,farfarout:200,arrokoth:18,
 'p-lava':8500,'p-oceano':12000,'p-roccia':7500,'p-ghiaccio':8000,'p-freddo':25e3,'p-caldo':9e4,'p-blu':25e3,'p-nettuno':27e3,'p-fasce':75e3,
 's-azzurra':12e5,'s-bianca':11e5,'s-gialla':7e5,'s-arancio':52e4,'s-rossa':16e4,proxima:107e3,'s-bruna':68e3,'s-gigante':21e5,nana:7e3}, // saturno: palla un po' ridotta, per far stare gli anelli
 DISCO={saturno:.435,urano:.508,arrokoth:.6,quaoar:.44},OGGETTI=['iss','voyager','voyager2','sonda'];
// larghezza dell'immagine img/astri/<nome>.webp quando il disco del Sole e' largo 1; niente per cinture, nebulose e galassie
// k = tipo di astro, per quelli che hanno un disegno tutto loro in img/mondi (strumenti/astri.cjs)
export const taglia=(r,k)=>{const n=k||r.replace('astri/','');return OGGETTI.includes(n)?.36:KM[n]?(KM[n]/696e3)**.2/(k&&ANELLI.has(r.slice(6))?.44:DISCO[n]||(/^(s-|nana|sole|prox)/.test(n)?.72:.77)):0};
// le tappe aggiunte (dati/tappe.js) non hanno una scena loro: si mostra la loro immagine, un po' a destra e un po' a sinistra
const luogo=(t,i)=>{if(!t.id)return MONDI[t];if(MONDI[t.id]||!t.r)return MONDI[t.id];const g=taglia(t.r,t.k)*.34,r=g||(t.r[0]=='c'?.25:.19),h=g?g*.74:.14;return MONDI[t.id]={t:t.r,tipo:t.r[0]=='c'?'luce':'foto',alta:1,x:(i%2?-1:1)*Math.max(.16,h*.78),y:.16,r,h,ang:0}};
// gli asteroidi sono disegnati dalla scheda grafica (shader sasso): proporzioni e seme di ognuno
const SASSI={bennu:[1,.92,.96,3],eros:[1.5,.72,.76,11],ida:[1.42,.70,.62,23]};
const immagini=o=>o.pezzi?[...new Set(o.pezzi.map(p=>p[0]))].filter(n=>!SASSI[n]):[o.t,o.anello&&'anelli',...o.altre||[]].filter(Boolean),FUORI={buco:'img/buco.webp'};
const DIETRO=.55,RESTO=.28; // quanto sta dietro la telecamera; quanto avanza tra una tappa e la successiva quando e' ferma
const RUMORE=`float h(vec2 p){uvec2 k=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(k.x^k.y)*1597334677u;return float(n>>8)/16777216.;}
float g(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);p=floor(p);return mix(mix(h(p),h(p+vec2(1.,0.)),f.x),mix(h(p+vec2(0.,1.)),h(p+1.),f.x),f.y);}
float nube(vec2 p){return g(p)*.5+g(p*2.1+7.)*.27+g(p*4.3+3.)*.15+g(p*8.7)*.08;}`;
const TESTA='#version 300 es\nprecision highp float;precision highp int;';
// un riquadro: centro e mezzi lati in punti dello schermo
const VR=TESTA+`uniform vec4 uP;uniform vec2 uS;out vec2 p;void main(){p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec2 s=(uP.xy+p*uP.zw)/uS*2.-1.;p.y=-p.y;gl_Position=vec4(s.x,-s.y,0.,1.);}`;
const SH={
cielo:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec2 uS,uV;uniform float uD,uM,uL,uA;${RUMORE}
void main(){vec2 f=vec2(gl_FragCoord.x,uS.y-gl_FragCoord.y),q=(f-uV)/uM;
vec3 c=mix(vec3(.012,.026,.062),vec3(.030,.064,.132),smoothstep(1.5,-.1,length(q*vec2(.8,1.))));
float b=q.x*.55+q.y*.83-.10,n=nube(q*2.2+vec2(uA*.05,4.));float fascia=exp(-b*b*5.)*smoothstep(.30,.80,n);c+=vec3(.060,.105,.185)*fascia+vec3(.10,.085,.055)*fascia*smoothstep(.5,.85,nube(q*4.+11.))*.8;
c*=uL;
for(int i=0;i<2;i++){float l=(i==0?22.:47.)*uD;vec2 s=(f-uV)*(1.+.03*uA*float(i))+uV*.3,k=floor(s/l);float a=h(k+float(i)*37.);if(a>(i==0?.62:.55)){vec2 e=s-(k+.15+.7*vec2(h(k+11.),h(k+23.)))*l;float t=(i==0?.5:.8)*uD;c+=mix(vec3(.72,.84,1.),vec3(1.,.90,.74),step(.86,a))*smoothstep(t+.6*uD,t-.4*uD,length(e))*(i==0?.22+.5*fascia:.62);}}
c+=(h(gl_FragCoord.xy)-.5)/255.;o=vec4(c,1.);}`],
stelle:[TESTA+`uniform vec2 uS,uV;uniform float uM,uZ,uK,uD;out float a;out vec2 e;out vec3 t;${RUMORE}
void main(){float n=float(gl_InstanceID);vec2 q=vec2(h(vec2(n,3.)),h(vec2(n,8.)))*2.-1.;q*=2.4;q+=normalize(q+.001)*.10;float z=mod(h(vec2(n,5.))*3.-uZ,3.)+.03,z2=z+uK;
vec2 A=uV+q/z*uM,B=uV+q/z2*uM,d=A-B;float l=max(length(d),.001);d/=l;float w=clamp(.55/z,.55,1.7)*uD;vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 s=mix(B-d*w,A+d*w,k.x)+vec2(-d.y,d.x)*(k.y*2.-1.)*w;
e=vec2(k.x,k.y*2.-1.);a=smoothstep(3.,1.7,z)*smoothstep(.03,.16,z)*.9/(1.+l/(60.*uD));t=mix(vec3(.78,.88,1.),vec3(1.,.88,.70),step(.8,h(vec2(n,9.))));gl_Position=vec4(s.x/uS.x*2.-1.,1.-s.y/uS.y*2.,0.,1.);}`,TESTA+`in float a;in vec2 e;in vec3 t;out vec4 o;void main(){float k=(1.-e.y*e.y)*smoothstep(0.,.6,e.x)*a;o=vec4(t*k,0.);}`],
mondo:[VR,TESTA+`in vec2 p;out vec4 o;uniform sampler2D uT;uniform vec4 uP,uG;uniform vec3 uA;uniform float uB,uR,uW,uL,uH;uniform vec2 uX;uniform vec4 uN;uniform sampler2D uI;uniform vec3 L;
// anello: visto di taglio, con l'ombra del pianeta sopra; k: +1 meta' davanti, -1 meta' dietro
vec4 anello(vec2 q,float k){if(uN.w<=0.)return vec4(0.);vec2 v=vec2(q.x*uG.z+q.y*uG.w,q.y*uG.z-q.x*uG.w);if(v.y*k>0.)return vec4(0.);float ro=length(vec2(v.x,v.y/uN.z)),t=(ro-uN.x)/(uN.y-uN.x);if(t<0.||t>1.)return vec4(0.);
vec4 c=textureLod(uI,vec2(t,.5),max(0.,log2(512./((uN.y-uN.x)*uR))));vec3 P=vec3(q,-v.y/uN.z*sqrt(1.-uN.z*uN.z));float d=dot(P,L),om=d<0.?smoothstep(.93,1.04,length(P-L*d)):1.;c.a*=uN.w;return vec4(c.rgb*c.a*(.12+.98*om),c.a);}
void main(){vec2 q=p*uB;float r=length(q),px=1./uR,lato=dot(q/max(r,.001),L.xy);vec3 c=vec3(0.);float a=0.;
if(r<1.+px){vec2 k=r>.9995?q/r*.9995:q;float z=sqrt(max(0.,1.-dot(k,k)));vec3 n=vec3(k,z);
vec3 e=vec3(n.x,n.y*uX.x-n.z*uX.y,n.y*uX.y+n.z*uX.x),m=vec3(e.x*uG.z+e.y*uG.w,e.y*uG.z-e.x*uG.w,e.z);float lo=atan(m.x,m.z)+uG.x,la=asin(clamp(m.y,-1.,1.));vec2 u=vec2(lo/6.2831853+.5,.5-la/3.14159265);
float lod=max(0.,log2(uW/6.2831853/uR)-.5*log2(max(z,.1)));c=textureLod(uT,u,lod).rgb;
if(uG.y>0.){float s=max(.0016,px*.5);float v=dot(textureLod(uT,u+vec2(-s,-s*1.6),lod+.5).rgb-textureLod(uT,u+vec2(s,s*1.6),lod+.5).rgb,vec3(.33));c*=1.-v*uG.y*smoothstep(1.,.2,dot(n,L)*.8);}
float lu=dot(n,L);// luce a gradini morbidi, come sul mappamondo
float v=.035+.30*smoothstep(-.14,.10,lu)+.28*smoothstep(.10,.38,lu)+.22*smoothstep(.36,.62,lu)+.20*smoothstep(.62,.9,lu);
c*=v*mix(vec3(.62,.78,1.25),vec3(1.04,1.,.95),smoothstep(.05,.6,v));
if(uH>0.){float w=smoothstep(.10,-.16,lu)*uH,b=textureLod(uI,u,max(0.,lod-.3)).r;c+=w*(c*1.1+vec3(.010,.020,.048)+vec3(1.,.70,.34)*b*1.15+vec3(1.,.9,.7)*b*b*.7+uA*pow(1.-z,3.)*.42);}
c+=uA*uL*pow(1.-z,2.6)*smoothstep(-.35,.5,lu)*.95;c+=vec3(.55,.75,1.)*pow(1.-z,5.)*.07;
a=smoothstep(1.+px*.5,1.-px*.5,r);c*=a;}
if(uL>0.){float f=exp(-max(r-1.,0.)*13.)*.62+exp(-max(r-1.,0.)*4.5)*.20;f*=max(smoothstep(-.75,.75,lato),uH*.30)*uL*(1.-a)*smoothstep(1.45,1.25,r);c+=uA*f;}
if(uN.w>0.){vec4 b=anello(q,-1.),t=anello(q,1.);c+=b.rgb*(1.-a);a+=b.a*(1.-a);c=c*(1.-t.a)+t.rgb;a=t.a+a*(1.-t.a);}
o=vec4(c,a);}`],
foto:[VR,TESTA+`in vec2 p;out vec4 o;uniform sampler2D uT;uniform vec4 uI;uniform vec3 uC;void main(){vec2 q=vec2(p.x*uI.x-p.y*uI.y,p.x*uI.y+p.y*uI.x)*uI.w;if(abs(q.x)>1.||abs(q.y)>uI.z)discard;vec4 c=texture(uT,vec2(q.x,-q.y/uI.z)*.5+.5);o=vec4(c.rgb*c.a*uC,c.a);}`],
// nebulose e galassie: si sommano al cielo
luce:[VR,TESTA+`in vec2 p;out vec4 o;uniform sampler2D uT;uniform vec2 uI;uniform float uF;void main(){vec2 q=vec2(p.x*uI.x-p.y*uI.y,p.x*uI.y+p.y*uI.x);if(max(abs(q.x),abs(q.y))>1.)discard;vec3 c=texture(uT,vec2(q.x,-q.y)*.5+.5).rgb;o=vec4(c*uF,max(c.r,max(c.g,c.b))*uF*.45);}`],
// una stella: nucleo che ribolle, corona e raggi appena accennati. uE = 1: la lente del Sole, con gli archi di luce attorno
stella:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec3 uC;uniform float uK,uT,uE,uF;${RUMORE}
void main(){float r=length(p),a=atan(p.y,p.x),b=smoothstep(1.,.55,r);float n=nube(p/uK*3.+vec2(uT*.12,-uT*.07)),z=sqrt(max(0.,1.-r*r/(uK*uK)));float m=smoothstep(uK,uK*.94,r);
vec3 nu=mix(uC*.9,vec3(1.,.96,.86),clamp(z*.75+(n-.5)*.9,0.,1.))*(.72+.45*z);float e=max(r-uK,0.)/(1.-uK),co=exp(-e*7.)*.85+exp(-e*2.6)*.22;co*=1.+.5*(g(vec2(a*5.+20.,uT*.35))-.5)+.3*(g(vec2(a*13.+40.,-uT*.5))-.5);
vec3 c=nu*m+uC*co*(1.-m)*b;if(uE>0.){float d=abs(r-.70),k=.35+.65*smoothstep(.25,.85,g(vec2(cos(a),sin(a))*2.2+9.));c+=vec3(.70,.86,1.)*(exp(-d*d*5200.)*1.1*k+exp(-d*24.)*.16*k)+vec3(1.,.9,.7)*exp(-pow(abs(r-.60)*70.,2.))*.35*smoothstep(.55,.9,g(vec2(cos(a),sin(a))*3.+3.));}
o=vec4(c*uF,m*uF);}`],
// il confine del vento solare: una bolla sottile che si attraversa
bolla:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uT,uF;${RUMORE}
void main(){float r=length(p),n=nube(p*2.6+vec2(uT*.05,0.)),d=r-.86+(n-.5)*.09;float f=exp(-d*d*420.)*.75+exp(-abs(d)*9.)*.30*step(d,0.)+exp(-abs(d)*16.)*.25*step(0.,d);vec3 c=mix(vec3(.22,.55,1.),vec3(1.,.66,.30),smoothstep(-.5,.7,dot(p,vec2(-.6,.5))+(n-.5)));o=vec4(c*f*(.55+.8*n)*smoothstep(1.,.93,r)*uF,0.);}`],
// alone colorato della rarita' e onda che parte quando il razzo arriva (uW = raggio dell'onda, 0 = niente)
alone:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec3 uC;uniform float uF,uW;void main(){float r=length(p),b=smoothstep(1.,.7,r),a=exp(-r*r*7.)*.75;if(uW>0.){float d=(r-uW)*14.;a+=exp(-d*d)*.8*(1.-uW);}o=vec4(uC*a*uF*b,0.);}`],
// la fiamma: getto bianco e oro con l'alone; uF = forza
fiamma:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uF,uT;${RUMORE}
void main(){float y=(1.-p.y)*.5,al=exp(-dot(p*vec2(1.7,1.)-vec2(0.,.62),p*vec2(1.7,1.)-vec2(0.,.62))*5.)*uF*.36*smoothstep(1.,.6,length(p));vec2 q=vec2(p.x*4.6,(y-.17)/(.10+.62*uF));
float n=g(vec2(p.x*7.,y*9.-uT*15.))-.5,w=mix(.60,.04,pow(clamp(q.y,0.,1.),.75))*(1.+n*.55*q.y),d=abs(q.x+n*.5*q.y)/max(w,.01),t=step(0.,q.y)*smoothstep(1.,.25,d)*smoothstep(1.,.45,q.y+n*.35);
vec3 c=mix(vec3(1.,.40,.10),mix(vec3(1.,.72,.26),vec3(1.,.97,.90),smoothstep(.45,.95,t)*smoothstep(.75,.0,q.y)),smoothstep(.1,.55,t));o=vec4(c*t*min(1.,uF*3.)+vec3(1.,.55,.20)*al,t*.55*min(1.,uF*3.));}`],
// il decollo: ombra del razzo sul terreno e strato d'aria luminosa che si attraversa (uV = 0-1; a meta' copre tutto)
ombra:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uF;void main(){float r=length(p);o=vec4(0.,0.,0.,smoothstep(1.,.1,r)*uF);}`],
aria:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uV,uT;${RUMORE}
void main(){float y=p.y*.5+.5,c=mix(-1.35,2.35,uV),n=nube(vec2(p.x*1.3,(y-c)*1.5*uT)+5.),x=abs(y-c)+(n-.5)*.55,a=smoothstep(1.30,.66,x);vec3 k=mix(vec3(.20,.48,.80),vec3(.80,.92,1.),smoothstep(1.05,.1,x+(n-.5)*.5));o=vec4(k*a,a);}`],
// un asteroide intero: ellissoide irregolare con crateri, che gira su se stesso con la luce ferma. uE = proporzioni e seme, uK = giro, uB = punti di raggio
sasso:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec4 uE;uniform vec3 uC;uniform float uK,uB;
vec4 h4(vec3 q){uvec3 k=uvec3(ivec3(q)+1000)*uvec3(1597334677u,3812015801u,2798796415u);uint n=(k.x^k.y^k.z)*1597334677u;uint m=n*48271u^(n>>13);return vec4(float(n>>12),float(m>>12),float((m*69621u)>>12),float((n*39373u)>>12))/1048576.;}
float g3(vec3 q){vec3 f=fract(q),i=floor(q);f=f*f*(3.-2.*f);
#define E(a,b,c) h4(i+vec3(a,b,c)).x
return mix(mix(mix(E(0,0,0),E(1,0,0),f.x),mix(E(0,1,0),E(1,1,0),f.x),f.y),mix(mix(E(0,0,1),E(1,0,1),f.x),mix(E(0,1,1),E(1,1,1),f.x),f.y),f.z)-.5;}
float raggio(vec3 d){return .60/length(d/uE.xyz)+g3(d*1.4+uE.w)*.30+g3(d*2.9+uE.w*2.)*.10;}
float buche(vec3 q,float r){vec3 b=floor(q-.5);float v=0.;for(int i=0;i<8;i++){vec3 c=b+vec3(i&1,(i>>1)&1,i>>2);vec4 k=h4(c+31.);if(k.w<.45)continue;float R=r*(.35+.65*k.w*k.w),d=length(q-c-.25-.5*k.xyz)/R;if(d<1.5)v+=R*(d<1.?-.34*(1.-d*d)+.10*d*d*d:.10*smoothstep(1.5,1.,d));}return v;}
float corpo(vec3 q,float f){return length(q)-raggio(normalize(q))-f*(buche(q*2.6+uE.w,.46)/2.6+buche(q*5.5+uE.w*3.,.44)/5.5*.9+g3(q*7.)*.034+g3(q*15.+4.)*.017+g3(q*31.)*.009);}
void main(){vec2 v=p*1.12;if(dot(v,v)>1.25)discard;float cy=cos(uK),sy=sin(uK),ci=cos(uE.w),si=sin(uE.w);mat3 M=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(ci,si,0.,-si,ci,0.,0.,0.,1.);
float z=1.1,m=1.,d;vec3 q;int N=uB>260.?15:28;float pa=uB>260.?.82:.62;for(int i=0;i<N;i++){q=M*vec3(v,z);d=corpo(q,0.);m=min(m,d);if(z<-1.)break;z-=d*pa;}
float px=1.12/uB,a=1.-smoothstep(0.,1.6*px+.004,m);if(a<=0.)discard;
float f=smoothstep(8.,40.,uB),e=max(.007,px*.8),b=corpo(q,f);vec3 n=normalize(vec3(corpo(q+vec3(e,0.,0.),f),corpo(q+vec3(0.,e,0.),f),corpo(q+vec3(0.,0.,e),f))-b);n=n*M;// torna verso chi guarda
float lu=dot(n,vec3(-.60,.52,.61)),k=.04+.30*smoothstep(-.12,.14,lu)+.28*smoothstep(.10,.42,lu)+.22*smoothstep(.36,.66,lu)+.18*smoothstep(.62,.92,lu);
float t=g3(q*3.+7.)*.34+g3(q*13.)*.20;vec3 c=uC*mix(vec3(.50,.455,.41),vec3(.80,.74,.66),clamp(.5+t,0.,1.));c*=1.+clamp((corpo(q,0.)-b)*5.,-.26,.12);
c=c*k*mix(vec3(.75,.88,1.2),vec3(1.06,1.,.94),smoothstep(.05,.6,k))+c*vec3(.17,.21,.28)*(.8+.3*n.y)+vec3(.20,.32,.52)*pow(1.-clamp(n.z,0.,1.),3.)*.16;// il lato in ombra resta pieno
o=vec4(c*a,a);}`],
// nuvole bianche viste dall'alto e scia di un aereo (uI = coseno e seno della rotta)
nuvola:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uF,uT;uniform vec3 uG;${RUMORE}
const mat2 G2=mat2(.8,.6,-.6,.8);float nu(vec2 q){float v=0.,a=.52;for(int i=0;i<5;i++){v+=a*g(q);q=G2*q*2.07+3.1;a*=.5;}return v;}
void main(){vec2 q=p*vec2(1.9,1.)*1.7+uT;float n=nu(q),n2=nu(q+vec2(-.10,.13)),r=length(p),a=smoothstep(.40,.78,n+.40-r*.60)*smoothstep(1.,.72,r)*uF*smoothstep(1.002,.95,length(gl_FragCoord.xy-uG.xy)/uG.z);o=vec4(mix(vec3(.62,.74,.88),vec3(1.),clamp(.62+(n-n2)*2.6+(n-.5)*.7,0.,1.))*a,a);}`],
scia:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec2 uI;uniform float uF,uT;${RUMORE}
void main(){vec2 q=vec2(p.x*uI.x-p.y*uI.y,p.x*uI.y+p.y*uI.x);float y=-q.y;if(y<.09||y>1.)discard;float w=.008+.022*y,x=abs(abs(q.x)-.043*(1.-y*.55))/w,a=exp(-x*x*1.6)*smoothstep(.09,.16,y)*smoothstep(1.,.35,y)*(.65+.6*(g(vec2(q.x*30.,(q.y-uT)*22.))-.3))*uF;o=vec4(vec3(1.)*a,a);}`],
// il segnale di un satellite: archi sottili che scendono verso la Terra dentro un fascio che si allarga. uI = direzione, uT = tempo
segnale:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec2 uI;uniform float uF,uT,uB;void main(){vec2 q=vec2(p.x*uI.x+p.y*uI.y,p.y*uI.x-p.x*uI.y);float y=q.x*.5+.5,r=length(vec2(y,q.y*.5)),l=abs(q.y*.5)/max(y*.13+.004,.001),k=fract(r*uB-uT),w=smoothstep(.17,.04,abs(k-.5))*smoothstep(1.,.55,l);float a=(w*.50+.06*smoothstep(1.,.2,l))*smoothstep(.03,.14,r)*smoothstep(1.,.80,r)*uF;o=vec4(vec3(.50,.84,1.)*a,0.);}`],
sguardo:[VR,TESTA+`in vec2 p;out vec4 o;uniform vec2 uI;uniform float uF;void main(){vec2 q=vec2(p.x*uI.x+p.y*uI.y,p.y*uI.x-p.x*uI.y);float y=q.x*.5+.5,l=abs(q.y*.5)/max(.045+y*.36,.001);float a=smoothstep(1.,.0,l)*smoothstep(0.,.05,y)*smoothstep(1.,.25,y)*uF;o=vec4(vec3(.42,.62,1.)*a,0.);}`],
sbuffo:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uF,uT;${RUMORE}
void main(){float n=nube(p*1.7+uT),r=length(p),a=smoothstep(.95,.15,r+(n-.5)*.9)*uF;float l=smoothstep(-.6,.7,dot(p,vec2(-.7,.6))+(n-.5)*1.4);o=vec4(mix(vec3(.20,.27,.40),vec3(.74,.80,.88),l)*a,a);}`]};
// da dove viene la luce del sole: di giorno, e quando il razzo passa sopra il lato notte
const SOLE=[-.60,.52,.61],NOTTE=[-.35,-.55,-.76],verso=(a,b,k)=>{const v=a.map((x,i)=>x+(b[i]-x)*k),n=Math.hypot(...v);return v.map(x=>x/n)};
// le galassie davanti a Hubble (foto sue): posto e grandezza rispetto al punto di fuga. CITTA = longitudini con tante luci
// i satelliti in fila sulla loro orbita: posto e grandezza di ognuno, dal piu' lontano al piu' vicino
const FILA=[[-.283,.152,.034,.15,'sat-file'],[-.262,.045,.042,-.2,'sat-fiore'],[-.150,-.030,.056,.1,'sat-ala'],[.005,-.050,.070,-.12,'sat-petali'],[.170,.100,.125,-.1,'satellite']];
let lascia=null,gl,C,G,tex={},foto={},turno=0,rotto=false;
// le immagini si scaricano mentre si gioca: al momento del volo sono gia' pronte
const carica=n=>foto[n]??=new Promise((si,no)=>{const i=new Image;i.onload=()=>i.decode().then(()=>si(i),()=>si(i));i.onerror=()=>{delete foto[n];no(Error('immagine '+n))};i.src=(FUORI[n]||'img/'+(n.includes('/')?n:'volo/'+n)+'.webp')+Q});
const esa=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
export const prepara=(tappe=['iss','luna','marte'])=>Promise.allSettled(['terra','razzo',...tappe.flatMap((t,i)=>luogo(t,i)?immagini(luogo(t,i)):[])].map(carica));
async function monta(){
 if(!C){C=document.createElement('canvas');C.addEventListener('webglcontextlost',e=>{e.preventDefault();G=null;tex={}});C.addEventListener('webglcontextrestored',()=>monta().catch(()=>{}));gl=C.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})}
 if(!gl)throw Error('manca WebGL2');
 if(G)return;const P={};
 for(const[n,s]of Object.entries(SH)){const p=gl.createProgram();s.forEach((t,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,t);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(n+': '+gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}P[n]={p,u}}
 gl.bindVertexArray(gl.createVertexArray());gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);G=P}
// passa alla scheda grafica le immagini gia' scaricate
function appoggia(n,i){if(tex[n]||!G)return;const t=tex[n]=gl.createTexture();t.w=i.naturalWidth;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameteri(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4)}
// il razzo e' l'immagine di Massimo (strumenti/razzo.py)
const RAZZO=`<img src="img/volo/razzo.webp${Q}" alt="">`;
const liscia=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},fermata=x=>{const i=Math.floor(x+1e-6);return i+(x-i)*RESTO};
export function ferma(V){turno++;lascia?.();lascia=null;V.hidden=true;S.motore(0)}
/* tappe = elenco di {id,n}; da, fine = posizioni; testo(x) = distanza da mostrare; area() = rettangolo libero dalla scheda; arrivato() = il volo e' finito; subito = solo la scena d'arrivo, senza volo */
export async function vola({V,tappe,da,fine,testo,area,arrivato,subito,durata,lancio}){const mio=++turno;let ok=false;tappe.forEach(luogo);lascia?.();lascia=lancio?()=>lancio.inquadra(null):null;if(lancio)V.replaceChildren();V.hidden=false;V.className='volo3d'+(lancio?' lancio':'');window.PASSO?.('volo');
 // si aspettano le immagini di questo tratto, ma non piu' di 4 secondi: senza rete il gioco va avanti lo stesso
 const serve=['terra',...lancio?['aereo']:[],...tappe.slice(Math.max(1,Math.floor(da)),Math.ceil(fine)+3).flatMap(t=>MONDI[t.id]?immagini(MONDI[t.id]):[])];
 try{if(rotto)throw 0;await monta();const pronte=n=>carica(n).then(i=>appoggia(n,i),()=>{});await Promise.race([Promise.all([carica('razzo').catch(()=>{}),...serve.map(pronte)]),new Promise(si=>setTimeout(si,4000))]);ok=!!G}catch(e){if(e)console.error(e);rotto=true}
 if(mio!=turno)return;if(!ok){lascia?.();lascia=null;V.replaceChildren();V.classList.add('arrivato');S.motore(0);return arrivato?.()}
 const fermo=!subito&&da==fine,lungo=fine-da>4.5,D=subito?1:fermo?2300:lancio?1100+fine*650:durata||Math.min(4600,2500+Math.abs(fine-da)*600),c0=fermata(da),c1=fermata(fine);let t0=performance.now(),chiuso=!!subito,m=subito?1:0,prima=c0,vel=0,tp=t0,avvio=3,passata=Math.floor(da+1e-6),colpi=0,dec=lancio?{t:0,g:-1,m:0}:null,aperto=0,terra=MONDI.terra,visto=0,lonT=null;
 V.classList.toggle('arrivato',chiuso);V.replaceChildren(C);V.insertAdjacentHTML('beforeend',tappe.map((t,i)=>i?`<b class="nome">${t.n}</b>`:'').join('')+`<div class="razzo3d">${RAZZO}</div><p class="contakm"></p>${lancio?'<p class="premio lancio" style="opacity:0"><b></b><i></i></p>':''}<p class="salta-volo">Tocca per saltare</p>`);
 const N=[...V.querySelectorAll('.nome')],Z=V.querySelector('.razzo3d'),K=V.querySelector('.contakm');const Pr=V.querySelector('.premio');
 if(dec)K.hidden=true;
 V.onclick=()=>{if(dec){const f=lancio.l==null?2300:lancio.l?FUORI:FERMO+20;if(!chiuso)dec.t=VIA+(dec.t<VIA+f-1?f:f+VISTO+50)}else if(visto){visto=-1e9}else if(!chiuso)t0=-1e9};
 const usa=n=>{gl.useProgram(G[n].p);return G[n].u},riq=(u,x,y,w,h,d)=>{gl.uniform4f(u.uP,x*d,y*d,w*d,h*d);gl.uniform2f(u.uS,C.width,C.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 // --- il decollo dal paese scelto: sotto c'e' il mappamondo vero, qui si disegnano razzo, fiamma, fumo e aria ---
 const fuoco=(F,x,y,L,ang,d)=>{const u=usa('fiamma');gl.uniform1f(u.uF,F);gl.uniform1f(u.uT,performance.now()/1000%60);const y0=L*.43;riq(u,x-Math.sin(ang)*y0,y+Math.cos(ang)*y0+L*.53,L*.80,L*.8,d)},
  fumo=(x,y,l,F,seme,d)=>{if(F<.01)return;const u=usa('sbuffo');gl.uniform1f(u.uF,F);gl.uniform1f(u.uT,seme);riq(u,x,y,l,l,d)},
  aria=(v,W,H,d)=>{const u=usa('aria');gl.uniform1f(u.uV,v);gl.uniform1f(u.uT,H/W);riq(u,W/2,H/2,W/2,H/2,d)},mix=(a,b,k)=>a+(b-a)*k,RAD=Math.PI/180;
 const dentro0=(X,Y,R,W,H)=>X+R>0&&X-R<W&&Y+R>0&&Y-R<H;
 const INQ=900,VIA=1650,SPINTA=700,VK=.00024,FRENA=1017,FERMO=2184,FUORI=2517,VISTO=1150; // tempi: inquadra il paese, accende, prende velocita' (VK), da FRENA chi si ferma agli aerei frena fino a FERMO, gli altri accelerano ed escono dall'aria a FUORI; tempo per leggere com'e' andata
 const dillo=(nome,punti,col,cl)=>{Pr.style.setProperty('--c',col);Pr.firstChild.textContent=nome;Pr.lastChild.textContent=punti;Pr.style.opacity=1;Pr.classList.remove('uscito','gradino');void Pr.offsetWidth;Pr.classList.add(cl)},scopre=()=>{const c=lancio.voci[lancio.l];dillo(c[0],'+'+c[1],c[2],'uscito');S.rarita(lancio.l);navigator.vibrate?.(lancio.l>2?[30,40,60]:25)};
 function decollo(t,dt,d,W,H){const{l,voci,mondo:P,inquadra}=lancio,bene=l!=null,s=t/1000;if(!avvio)dec.t+=dt*1000;const T=dec.t,tv=T-VIA;
  const vx=W/2,M=Math.min(W*1.02,H*(W>H?.8:.64)),vy=H*.23,R0=M*1.25,yT=vy+H*.40+R0,L1=Math.max(84,Math.min(400,M*.32)),L0=L1*.66;
  // un movimento solo, senza soste: chi vale di piu' non rallenta tra gli aerei, chi si ferma frena e poi il mondo resta immobile (spostarlo piano lo faceva vibrare)
  let k=0,x=0,velo=0,sosta=0;if(bene&&tv>0){if(tv<FRENA)k=VK*(tv<SPINTA?tv*tv/(2*SPINTA):tv-SPINTA/2);else{const u=tv-FRENA,k0=VK*(FRENA-SPINTA/2);if(l){k=Math.min(1,k0+VK*u+(1-k0-VK*1500)*(u/1500)**2);x=Math.min(1,u/1500);velo=Math.max(0,(tv-FUORI+570)/1140)}else{const w=Math.min(1,u/(FERMO-FRENA));k=k0+VK*(FERMO-FRENA)*(w-w*w/2);sosta=liscia(.3,1,w)}}}
  // fine: il mondo e' gia' dove lo disegna il volo e l'aria copre tutto lo schermo
  if(velo>=.5){dec=null;aperto=t;terra={...MONDI.terra,da:P.lon*RAD-s*MONDI.terra.giro};V.classList.remove('lancio');inquadra(null);return false}
  if(chiuso)dec.m=Math.min(1,dec.m+dt*1.6);const z=liscia(0,1,dec.m),A=z?area():null,L2=A&&!bene?Math.min(L0,A.h*.5):L0;
  const Rl=Math.max(R0*1.7,Math.min(R0*5,.34*Math.min(W,H)/(P.largo*RAD))),yP=H*.64,dl=mix(14*RAD,Math.asin(Math.max(-.9,Math.min(.9,(yT-H*1.08)/R0))),k**1.8),R=Math.exp(mix(Math.log(Rl),Math.log(R0),k**1.8)),Y=mix(z&&!bene?mix(yP,A.y+A.h*.5+L2*.42,z):yP,H*1.08,1-(1-k)**1.7);
  const u=liscia(0,INQ,T),I=P.ini,c={lon:mix(P.lon-((P.lon-I.lon+540)%360+360)%360+180,P.lon,u),lat:mix(I.lat,P.lat-dl/RAD,u),R:Math.exp(mix(Math.log(I.R),Math.log(R),u)),x:mix(I.x,mix(z&&!bene?mix(vx,A.x+A.w/2,z):vx,vx+M*.10,k),u),y:mix(I.y,Y+R*Math.sin(dl),u)};
  const a=(P.lon-c.lon)*RAD,b=P.lat*RAD,th=c.lat*RAD;let px=c.x+c.R*Math.cos(b)*Math.sin(a),py=c.y-c.R*(Math.sin(b)*Math.cos(th)-Math.cos(b)*Math.cos(a)*Math.sin(th));
  // il razzo: compare sul paese, trema quando si accende, poi si stacca
  const nasce=liscia(INQ*.62,INQ+80,T),L=mix(mix(L0,L2,z),L1,liscia(0,1,k)),acc=liscia(INQ+150,VIA,T),colpo=bene?0:[60,720].reduce((p,c)=>p+Math.max(0,1-Math.abs(tv-c)/130),0),F=bene?(tv<0?acc*.30:Math.min(1,.45+liscia(0,350,tv)*.4+(dec.vel||0)*.10)*(1-.42*sosta)):(tv<0?acc*.30:Math.max(colpo*.45,.30*(1-liscia(0,90,tv))))*nasce;
  const vk=(k-(dec.k||0))/dt;dec.vel=mix(dec.vel||0,Math.min(4,vk*5),Math.min(1,dt*8));dec.k=k;
  const terraY=py-L*.455,alto=vy+H*.485+Math.sin(s*1.7)*M*.006,e=liscia(.35,1,k),stacco=Math.min(1,k*9),trema=(tv<0?acc*1.3:bene?1.1*(1-liscia(0,1200,tv)):0)+colpo*2.5,storto=bene?0:liscia(700,1150,tv)*7;
  let rx=mix(px,vx,Math.min(1,k*3))+Math.sin(s*83)*trema+Math.sin(s*1.1)*M*.008*k,ry=mix(k?mix(terraY,yP-L*.455,stacco):terraY,alto,e)-H*.17*liscia(0,.3,k)*(1-liscia(.5,1,k))+(1-nasce)*-L*.35+storto*L*.004,ro=Math.sin(s*.9)*1.2*k+storto+colpo*Math.sin(s*50)*3,ang=ro*RAD;
  let sx=0,sy=0;if(z&&bene){sx=(A.x+A.w/2-rx)*z;sy=(A.y+A.h*.5-ry)*z;c.x+=sx;c.y+=sy;px+=sx;py+=sy;rx+=sx;ry+=sy}inquadra(c);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  // ombra e chiarore sul terreno
  const h=Math.max(0,(py-ry-L*.455)/L);if(nasce){const u=usa('ombra');gl.uniform1f(u.uF,nasce*.55*Math.max(0,1-h*1.2));riq(u,px+L*.05,py,L*(.26+h*.2),L*(.085+h*.06),d)}
  if(F>.02&&h<2.5){const u=usa('alone');gl.uniform3f(u.uC,1,.62,.26);gl.uniform1f(u.uF,F*.75*(1-h/2.5));gl.uniform1f(u.uW,0);riq(u,px,py,L*(.7+h*.4),L*(.36+h*.2),d)}
  // il fumo della partenza resta a terra e si allarga
  const nuvole=(da,n,forza,vita)=>{for(let j=0;j<n;j++){const w=(T-da-j*45)/vita;if(w<=0||w>=1)continue;const lato=j%2?1:-1,f=1-(1-w)**2,g=((j*7)%5)/5;fumo(px+lato*L*(.10+(.35+.55*g)*f),py-L*(.02+.16*f*g),L*(.10+(.22+.2*g)*f),forza*(1-w)*liscia(0,.12,w),j*3.7+w*.5,d)}};
  nuvole(INQ+200,8,.6,1100);if(bene)nuvole(VIA-120,14,.95,1700);else for(const c of[60,720])for(let j=0;j<8;j++){const w=(tv-c-j*35)/2100;if(w>0&&w<1){const lato=(j%2?1:-1)*(.5+(j>>1)*.32);fumo(rx+L*lato*(.12+.42*Math.sqrt(w)),ry+L*.40-L*(.35+j*.10)*w,L*(.13+.36*Math.sqrt(w)),1.15*(1-w)*liscia(0,.05,w),j*5+c/60+w*.6,d)}}
  if(!bene&&tv>1100){const w=((T-VIA-1100)%2600)/2600;fumo(rx+L*(.20+.12*w)+Math.sin(w*4)*L*.05,ry+L*.36-L*.85*w,L*(.08+.24*w),.95*(1-w)*liscia(0,.15,w),7+w*.5,d)}
  // la quota degli aerei: nuvole e aeroplani visti dall'alto, che restano sotto quando il razzo riparte
  if(bene&&tv>0&&x<1){const q=k-.30,E=H*2.7*q+sy,g=1+q*1.6,vis=liscia(.02,.12,k),U=Math.min(H*1.15,Math.max(W,H*.62));
   for(const[X,Y,l,h,n]of[[.10,.30,.46,.20,3],[.88,.52,.52,.22,17],[.30,.66,.40,.17,31],[.74,.20,.34,.14,45],[.5,.47,.36,.13,59]]){const u=usa('nuvola');gl.uniform1f(u.uF,vis*.92);gl.uniform1f(u.uT,n);gl.uniform3f(u.uG,c.x*d,(H-c.y)*d,c.R*d);riq(u,W*X+sx+(T-VIA)*.004*(1+n%3),H*Y+E,U*l*g,U*h*g*1.2,d)}
   for(const[an,X,Y,r,v,ritardo]of[[1.12,.50,.27,.135,.150,0],[-1.32,.5,.60,.095,.120,-900],[.35,.86,.5,.070,.090,700]]){const G=U*2.6,m=(((T-VIA-1650+ritardo)*v*U/1000+G/2)%G+G)%G-G/2,X1=W*X+Math.sin(an)*m+sx,Y1=H*Y-Math.cos(an)*m+E,r1=U*r*g;
    if(!dentro0(X1,Y1,r1*9,W,H))continue;const u=usa('scia');gl.uniform2f(u.uI,Math.cos(an),Math.sin(an));gl.uniform1f(u.uF,.8*vis);gl.uniform1f(u.uT,m/(r1*8));riq(u,X1,Y1,r1*8,r1*8,d);
    if(tex.aereo){const u=usa('foto');gl.bindTexture(gl.TEXTURE_2D,tex.aereo);gl.uniform4f(u.uI,Math.cos(an),Math.sin(an),1,1.2);gl.uniform3f(u.uC,1,1,1);riq(u,X1,Y1,r1*1.2,r1*1.2,d)}}}
  if(dec.onda&&T-dec.onda<900){const w=(T-dec.onda)/900,u=usa('alone');gl.uniform3fv(u.uC,esa(voci[l][2]));gl.uniform1f(u.uF,(1-w)*(.55+l*.12));gl.uniform1f(u.uW,.02+w*.95);riq(u,rx,ry,M*(.55+l*.07),M*(.55+l*.07),d)}
  if(velo>0)aria(velo,W,H,d);if(F>.01)fuoco(F*(1+.06*Math.sin(s*47)),rx,ry,L,ang,d);
  if(!chiuso)S.motore(F>.05?Math.min(1,.15+F*.75):0);
  if(bene&&!l&&tv>FERMO){if(!dec.onda){dec.onda=T;scopre()}if(T-dec.onda>VISTO&&!chiuso){chiuso=true;Pr.remove();S.motore(0);S.arrivo();V.classList.add('arrivato');arrivato?.()}}
  if(!bene){const n=(tv>60)+(tv>720);if(n>colpi){colpi=n;S.tosse();navigator.vibrate?.(30)}if(tv>1000&&dec.g<0){dec.g=0;const c=voci[5];dillo(c[0],'0',c[2],'gradino');S.rarita(null)}
   if(tv>2300&&!chiuso){chiuso=true;Pr.remove();S.motore(0);V.classList.add('arrivato');arrivato?.()}}
  Z.style.opacity=nasce;Z.style.width=L+'px';Z.style.transform=`translate(${rx-L/2}px,${ry-L/2}px) rotate(${ro}deg)`;return true}
 const quadro=t=>{if(mio!=turno)return;requestAnimationFrame(quadro);if(!G)return;if(dec||avvio&&t0>0){if(avvio)avvio--;t0=t} // i primi fotogrammi servono a preparare la scheda grafica
  const d=Math.min(devicePixelRatio||1,2),W=V.clientWidth,H=V.clientHeight;if(C.width!=Math.round(W*d)||C.height!=Math.round(H*d)){C.width=Math.round(W*d);C.height=Math.round(H*d)}gl.viewport(0,0,C.width,C.height);
  const dt=Math.min(.05,Math.max(.001,(t-tp)/1000));tp=t;if(dec&&decollo(t,dt,d,W,H))return;const k=Math.max(0,Math.min(1,(t-t0)/D)),s=t/1000,e=subito?1:fermo?0:lancio?(k<.45?1.3793*k:1-1.2539*(1-k)**2):lungo?(k<.12?k*k/.2112:k>.88?1-(1-k)**2/.2112:(k-.06)/.88):k<.4?.4*(k/.4)**2:1-.6*((1-k)/.6)**2,x=da+(fine-da)*e,cam=c0+(c1-c0)*e;
  const v=Math.max(0,(cam-prima)/dt);prima=cam;vel+=((k<1?v:0)-vel)*Math.min(1,dt*9);if(k>=1&&lancio&&!visto){visto=t;scopre();S.motore(.12)}
  if(k>=1&&!chiuso&&(!lancio||t-visto>VISTO)){chiuso=true;if(lancio)Pr.remove();V.classList.add('arrivato');S.motore(0);if(!fermo)S.arrivo();arrivato?.()}
  if(!chiuso&&!fermo&&!visto){S.motore(.25+Math.min(1,vel/1.6)*.75);const f=Math.floor(x+.45);if(f>passata){passata=f;S.passa(tappe[f]&&MONDI[tappe[f].id]?.x||0)}}
  if(chiuso)m=Math.min(1,m+dt*1.5);const q=liscia(0,1,m),r=area(),cor=Math.min(1,vel/1.6);
  // il punto di fuga e la grandezza della scena si adattano allo spazio lasciato libero dalla scheda
  const mis=a=>({x:a.x+a.w/2,y:a.y+a.h*.23,M:Math.min(a.w*1.02,a.h*(a.w>a.h?.8:.64)),h:a.h,w:a.w}),a=mis({x:0,y:0,w:W,h:H}),b=mis(r),mx=(i,j)=>i+(j-i)*q,trema=cor*1.6;
  const vx=mx(a.x,b.x)+Math.sin(s*31)*trema,vy=mx(a.y,b.y)+Math.cos(s*37)*trema,M=mx(a.M,b.M)*(1-.13*cor),ah=mx(a.h,b.h),largo=Math.max(1,Math.min(1.7,mx(a.w,b.w)/M*.72));
  gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
  let u=usa('cielo');gl.uniform2f(u.uV,vx*d,vy*d);gl.uniform1f(u.uD,d);gl.uniform1f(u.uM,M*d);gl.uniform1f(u.uL,1);gl.uniform1f(u.uA,cam);riq(u,W/2,H/2,W/2,H/2,d);
  u=usa('stelle');gl.uniform2f(u.uS,C.width,C.height);gl.uniform2f(u.uV,vx*d,vy*d);gl.uniform1f(u.uD,d);gl.uniform1f(u.uM,M*d);gl.uniform1f(u.uZ,cam*.9+s*.006);gl.uniform1f(u.uK,.002+Math.min(vel,2.4)*.085);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,420);
  const mondo=(o,X,Y,R)=>{const g=Math.max(o.forza?1.45:1.02,o.anello?o.anello[1]+.03:0);if(X+R*g<0||X-R*g>W||Y-R*g>H||Y+R*g<0)return;if(!tex[o.t])return;const u=usa('mondo'),an=o.anello&&tex.anelli?o.anello:[0,0,0,0];gl.uniform4f(u.uN,...an);gl.uniform1i(u.uT,0);gl.uniform1i(u.uI,1);const no=o.notte&&tex.notte?o.notte:0,due=no?tex.notte:an[3]?tex.anelli:0;gl.uniform1f(u.uH,no);gl.uniform3fv(u.L,o.luce||SOLE);gl.uniform2f(u.uX,Math.cos(o.china||0),Math.sin(o.china||0));if(due){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,due);gl.activeTexture(gl.TEXTURE0)}gl.bindTexture(gl.TEXTURE_2D,tex[o.t]);gl.uniform1f(u.uB,g);gl.uniform1f(u.uR,R*d);gl.uniform1f(u.uW,tex[o.t].w);gl.uniform1f(u.uL,o.forza);gl.uniform3fv(u.uA,o.aria);gl.uniform4f(u.uG,o.da+s*o.giro,o.rilievo||0,Math.cos(o.asse),Math.sin(o.asse));riq(u,X,Y,R*g,R*g,d)};
  // la Terra resta sotto e affonda; tutto il resto viene incontro, dal piu' lontano al piu' vicino
  const AE=tappe[1]?.id=='aerei',g=!AE?cam:cam<=1.667?.3*cam*cam:cam-.833,R0=M*(1.25-.30*liscia(0,1.3,g)),terrestre=!!lancio||tappe[2]?.id=='hubble',yT=vy+ah*(PROVA&&terrestre?.40+.29*liscia(0,1.1,g)-.12*liscia(1.05,1.9,g):.40+.40*liscia(0,1.6,g)+.75*Math.max(0,g-1.1))+R0,xT=vx+M*(.10-.35*g);
  // verso i satelliti la Terra si allontana davvero: diventa una palla intera, in basso a sinistra
  const via=terrestre,vk=via?liscia(1.95,2.92,cam):0,RT=via?Math.exp(mix(Math.log(M*1.0),Math.log(M*.21),vk))*(cam>3?Math.exp((3-cam)*.9):1):R0,XT=via?mix(xT,Math.max(RT*1.12,vx-M*.34*largo),vk):xT,YT=via?mix(yT,vy+ah*.60,vk)+Math.max(0,cam-3)*ah*.7:yT,kT=via?liscia(1.95,2.3,cam):0;
  const hub=PROVA&&terrestre,kN=hub?liscia(1.12,1.82,cam)*(1-liscia(2.08,2.6,cam)):0,kP=hub?liscia(1.05,1.95,cam):0;
  const tx=mix(mix(xT,vx-M*.06,kP),XT,kT),ty=mix(yT,YT,kT),tr=mix(R0,RT,kT);
  if(hub){const G=liscia(1.40,1.96,cam)*(1-liscia(2.03,2.35,cam)); // il cielo si riempie di galassie
   if(G>.004){const luce=(n,x,y,r,an,F)=>{if(!tex[n])return;const u=usa('luce');gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.uniform2f(u.uI,Math.cos(an),Math.sin(an));gl.uniform1f(u.uF,F);riq(u,vx+x*M*largo,vy+y*M,r*M,r*M,d)},z=.72+.28*G+Math.max(0,cam-2)*.8;
    luce('profondo',.17,.02,.52*z,.3,G);GALASSIE.forEach(([n,x,y,r,g],j)=>luce(n,.1+(x-.1)*z,.05+(y-.05)*z,r*z,s*g,liscia(j*.10,.55+j*.11,G)))}
   const lo=lonT??=lancio?lancio.mondo.lon:(terra.da+s*terra.giro)/RAD,di=CITTA.map(c=>(c-lo+540)%360-180).reduce((a,b)=>Math.abs(b)<Math.abs(a)?b:a);
   mondo({...terra,da:terra.da+di*RAD*kP,china:.16*kP,luce:verso(SOLE,NOTTE,kN),notte:Math.max(.001,kN)},tx,ty,tr)}
  else mondo(terra,tx,ty,tr);
  const dentro=(X,Y,R)=>X+R>0&&X-R<W&&Y+R>0&&Y-R<H,sprite=(n,X,Y,R,an,al,c)=>{if(!tex[n]||!dentro(X,Y,R*1.2))return;const u=usa('foto');gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.uniform4f(u.uI,Math.cos(an),Math.sin(an),al,1.2);gl.uniform3fv(u.uC,c);riq(u,X,Y,R*1.2,R*1.2,d)};
  const sasso=(n,X,Y,R,giro,c)=>{if(!dentro(X,Y,R*1.2))return;const u=usa('sasso'),v=SASSI[n];gl.uniform4f(u.uE,...v);gl.uniform1f(u.uK,giro);gl.uniform1f(u.uB,R*d);gl.uniform3fv(u.uC,c);riq(u,X,Y,R*1.12,R*1.12,d)};
  N.forEach(n=>n.style.opacity=0);
  // gli aeroplani volano sopra la Terra, visti dall'alto e piccoli, e affondano con lei: mai nello spazio
  if(AE&&cam<2.6){for(const[w0,v,ro,an,r]of[[.36,.020,.91,.05,.046],[.80,.015,.87,-.10,.034],[.12,.017,.82,.10,.028]]){const w=(w0+s*v)%1,al=(w-.5)*.95,F=liscia(0,.14,w)*liscia(1,.86,w),X=xT+Math.sin(al)*R0*ro,Y=yT-Math.cos(al)*R0*ro,q=Math.PI/2+al+an,r1=M*r*(.4+.6*F);if(F<.02||!dentro(X,Y,r1*8))continue;
   const u=usa('scia');gl.uniform2f(u.uI,Math.cos(q),Math.sin(q));gl.uniform1f(u.uF,.75*F);gl.uniform1f(u.uT,s*v*6);riq(u,X,Y,r1*8,r1*8,d);if(F>.3)sprite('aereo',X,Y,r1,q,1,[1,1,1])}
   const n=N[0],lw=n.offsetWidth/2+12;n.style.opacity=liscia(.15,.6,cam)*liscia(1.75,1.3,cam);n.style.transform=`translate(${Math.max(lw,xT-M*.36)}px,${yT-R0*.90}px) translate(-50%,0)`}
  for(let i=Math.min(tappe.length-1,Math.ceil(cam)+3);i>0&&i>cam-1.6;i--){if(AE&&i==1)continue;const o=MONDI[tappe[i].id],z0=i-cam+DIETRO;if(!o)continue;
   if(o.pezzi){for(const[n,px,py,pz,pr,pa]of o.ordine??=[...o.pezzi].sort((a,b)=>b[3]-a[3])){const z=z0+pz;if(z<.05||z>2.6)continue;const f=M/z;const A=[vx+px*f*largo,vy+py*f,pr*f*liscia(2.6,1.9,z),pa+s*(pa>3?.22:-.17)];SASSI[n]?sasso(n,...A,o.tinta):sprite(n,A[0],A[1],A[2],pa+s*(pa>3?.12:-.09),1,o.tinta)}}
   const z=z0;if(z<.045||z>2.6)continue;const f=M/z,X=vx+o.x*f*largo,Y=vy+o.y*f,R=(terrestre&&o.vicino||o.r)*f*(via&&tappe[i].id=='luna'?liscia(1.5,1.05,z):liscia(2.6,1.9,z)),vic=liscia(.05,.22,z); // i mondi lontani spuntano piano
   if(via&&tappe[i].id=='satellite'){const F=liscia(.92,.60,z)*liscia(.30,.5,z),pos=FILA.map(([x,y,r,a,n],j)=>[vx+x*f*largo,vy+y*f+Math.sin(s*.7+j*2)*M*.004,r*f*(hub?liscia(1.5,1.08,z):liscia(2.6,1.9,z)),a+Math.sin(s*.25+j)*.05,n]);
    if(F>0)pos.forEach(([x,y,r],j)=>{const dx=tx-x,dy=ty-y,n=Math.hypot(dx,dy),l=n-tr*.96;if(l<20)return;const u=usa('segnale');gl.uniform2f(u.uI,dx/n,-dy/n);gl.uniform1f(u.uF,F*(.55+.1*j));gl.uniform1f(u.uT,s*.55+j*.37);gl.uniform1f(u.uB,l/(M*.085));riq(u,x+dx/n*l/2,y+dy/n*l/2,l/2,l/2,d)});
    pos.forEach(([x,y,r,a,n])=>sprite(n,x,y,r,a,1,[1,1,1.02]))}
   else if(hub&&tappe[i].id=='hubble'){const an=Math.sin(s*.25)*.04,r=.108*f*liscia(2.6,1.9,z),F=liscia(1.05,.58,z)*liscia(.30,.5,z);
    if(F>0){const u=usa('sguardo'),l=M*.62,g=-.62+an,x0=X+r*.50,y0=Y-r*.52;gl.uniform2f(u.uI,Math.cos(g),-Math.sin(g));gl.uniform1f(u.uF,F*.36);riq(u,x0+Math.cos(g)*l/2,y0+Math.sin(g)*l/2,l/2,l/2,d)}
    sprite('hubble-aperto',X,Y,r,an,1,[1,1.02,1.06])}
   else if(o.tipo=='foto')sprite(o.t,X,Y,R,o.ang+Math.sin(s*.25)*.05,o.alta,[1,1,1.02]);
   else if(o.tipo=='luce'){if(tex[o.t]){const u=usa('luce'),an=Math.sin(s*.08)*.06;gl.bindTexture(gl.TEXTURE_2D,tex[o.t]);gl.uniform2f(u.uI,Math.cos(an),Math.sin(an));gl.uniform1f(u.uF,vic*liscia(2.6,1.7,z));riq(u,X,Y,R,R,d)}}
   else if(o.tipo=='stella'){const u=usa('stella');gl.uniform3fv(u.uC,o.c);gl.uniform1f(u.uK,o.nucleo||.26);gl.uniform1f(u.uT,s%1000);gl.uniform1f(u.uE,o.lente||0);gl.uniform1f(u.uF,vic);riq(u,X,Y,R,R,d)}
   else if(o.tipo=='bolla'){const u=usa('bolla');gl.uniform1f(u.uT,s%1000);gl.uniform1f(u.uF,liscia(.05,.3,z)*liscia(2.6,1.7,z));riq(u,X,Y,R,R,d)}
   else if(!o.pezzi)mondo(o,X,Y,R);
   const n=N[i-1],sat=via&&tappe[i].id=='satellite',hb=hub&&tappe[i].id=='hubble',nx=sat?vx+FILA[4][0]*f*largo:X,ny=sat?vy+FILA[4][1]*f:Y,h=sat?FILA[4][2]*f*.62:hb?.095*f:o.h?o.h*f:o.alta?R*.62:R,lw=n.offsetWidth/2+12;n.style.opacity=(aperto?liscia(420,900,t-aperto):1)*(via&&tappe[i].id=='luna'||hub&&tappe[i].id=='satellite'?liscia(1.4,1.05,z):liscia(1.75,1.3,z))*liscia(.24,.36,z)*(1-cor*.35);n.style.transform=`translate(${Math.max(lw,Math.min(W-lw,nx))}px,${ny+h+10}px) translate(-50%,0) scale(${Math.max(.72,Math.min(1,.62/z))})`}
  if(visto>0&&t-visto<900){const w=(t-visto)/900,l=lancio.l,u=usa('alone');gl.uniform3fv(u.uC,esa(lancio.voci[l][2]));gl.uniform1f(u.uF,(1-w)*(.55+l*.12));gl.uniform1f(u.uW,.02+w*.95);riq(u,vx,vy+ah*.485,M*(.55+l*.07),M*(.55+l*.07),d)}
  const fr=x-Math.floor(x+1e-6),L=Math.max(84,Math.min(400,M*.32))*(1-.10*cor),tosse=fermo&&k<1?[.10,.42].reduce((p,c)=>p+Math.max(0,1-Math.abs(k-c)/.07),0):0,deriva=fermo?liscia(.5,1,k):0;
  const rx=vx+Math.sin(s*1.1)*M*.008+(fermo?deriva*M*.03:0)+tosse*Math.sin(s*60)*2.5,ry=vy+ah*(.485-.05*fr*q)-tosse*L*.10+deriva*L*.12+Math.sin(s*1.7)*M*.006-cor*M*.05,ro=Math.sin(s*.9)*1.2+deriva*9+tosse*Math.sin(s*50)*3;
  let F=fermo?tosse*.55:Math.min(1,.16+cor*.95+(k<.3?liscia(0,.05,k)*.5*(1-k/.3):0))*(1+.06*Math.sin(s*47)),ang=ro*Math.PI/180;
  if(aperto){const w=.5+(t-aperto)/1140;if(w<1)aria(w,W,H,d);F=Math.max(F,.95*(1-liscia(0,1100,t-aperto)))}
  if(F>.01){u=usa('fiamma');gl.uniform1f(u.uF,F);gl.uniform1f(u.uT,s%60);const y0=L*.43;riq(u,rx-Math.sin(ang)*y0,ry+Math.cos(ang)*y0+L*.53,L*.80,L*.8,d)}
  if(fermo&&!chiuso){const c=(k>.10)+(k>.42);if(c>colpi){colpi=c;S.tosse()}}
  if(fermo)[.10,.42].forEach((c,i)=>{const w=(t-t0)/D-c;if(w>0&&w<.75){u=usa('sbuffo');const z=w/.75;gl.uniform1f(u.uF,.8*(1-z)*liscia(0,.06,w));gl.uniform1f(u.uT,i*9+z*.5);const l=L*(.13+.42*Math.sqrt(z));riq(u,rx+(i?-1:1)*L*.16*z,ry+L*(.56+.5*z),l,l,d)}});
  Z.style.width=L+'px';Z.style.transform=`translate(${rx-L/2}px,${ry-L/2}px) rotate(${ro}deg)`;K.textContent=testo(x);};
 requestAnimationFrame(quadro)}
