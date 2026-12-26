// Il volo del razzo in prospettiva: la telecamera segue il razzo, i mondi si avvicinano e scorrono di lato.
// Misure: x = posizione sul percorso (5,5 = a meta' tra la quinta e la sesta tappa); le tappe stanno a distanza 1 l'una dall'altra lungo la profondita'.
import*as S from'./suoni.js?v=24';
const Q=new URL(import.meta.url).search;
// sciame di sassi sempre uguale: [immagine, x, y, z, raggio, rotazione]; al centro resta libera la strada del razzo
const sciame=(n,seme,imm,rag)=>{let k=seme;const c=()=>(k=(k*16807)%2147483647)/2147483647;return Array.from({length:n},(_,i)=>{const l=i%2?1:-1;return[imm[i%imm.length],l*(.13+c()*.55),-.06+c()*.42,-.5+c()*1.0,rag*(.35+c()*1.1),c()*6.28]})};
// x, y: quanto sta di lato e sotto il punto di fuga; r: raggio; aria: colore dell'atmosfera; asse: inclinazione; anello: [interno, esterno, apertura, forza]
const MONDI={
 terra:{t:'terra',aria:[.36,.66,1],forza:1,giro:.018,da:1.1,asse:.2},
 iss:{t:'iss',tipo:'foto',alta:.569,x:.235,y:.15,r:.17,ang:-.16},
 luna:{t:'luna',x:-.19,y:.165,r:.135,aria:[.8,.85,1],forza:0,giro:.05,da:.15,asse:.05,rilievo:2.6},
 marte:{t:'marte',x:.2,y:.165,r:.15,aria:[1,.60,.36],forza:.55,giro:.06,da:-1.4,asse:.4,rilievo:1.8},
 asteroidi:{tipo:'sciame',x:-.17,y:.16,r:.085,pezzi:[['bennu',-.17,.16,0,.085,.4],['eros',.21,.05,.16,.06,2],...sciame(18,77,['ida','eros','bennu'],.03)],tinta:[1,.96,.9]},
 giove:{t:'giove',x:.235,y:.175,r:.19,aria:[1,.84,.62],forza:.3,giro:.07,da:-1.1,asse:.06},
 saturno:{t:'saturno',x:-.215,y:.165,r:.108,aria:[1,.90,.68],forza:.22,giro:.06,da:0,asse:-.38,anello:[1.24,2.27,.30,1]},
 urano:{t:'urano',x:.2,y:.165,r:.13,aria:[.66,.95,1],forza:.5,giro:.03,da:0,asse:1.35,anello:[1.62,1.94,.26,.30]},
 nettuno:{t:'nettuno',x:-.19,y:.165,r:.13,aria:[.36,.58,1],forza:.65,giro:.07,da:.9,asse:.45},
 plutone:{t:'plutone',x:.18,y:.16,r:.115,aria:[.55,.72,1],forza:.28,giro:.04,da:.15,asse:.25,rilievo:1.6},
 kuiper:{tipo:'sciame',x:-.17,y:.16,r:.10,pezzi:[['arrokoth',-.17,.16,0,.10,.7],...sciame(18,313,['arrokoth','ida','bennu'],.026)],tinta:[.92,.95,1.06]},
 eris:{t:'eris',x:.18,y:.16,r:.11,aria:[.8,.88,1],forza:.12,giro:.04,da:1,asse:.3,rilievo:2},
 eliopausa:{tipo:'bolla',x:0,y:.10,r:.52,h:.0001},
 voyager:{t:'voyager',tipo:'foto',alta:1,x:.2,y:.16,r:.20,h:.12,ang:.1},
 lente:{tipo:'stella',x:-.16,y:.15,r:.19,h:.15,c:[1,.80,.46],lente:1},
 sedna:{t:'sedna',x:.18,y:.16,r:.10,aria:[1,.5,.34],forza:.16,giro:.04,da:2,asse:.2,rilievo:2},
 oort:{tipo:'sciame',x:-.18,y:.16,r:.05,pezzi:[['bennu',-.18,.16,0,.05,1],...sciame(30,911,['bennu','ida','arrokoth'],.018)],tinta:[.74,.94,1.25]},
 fuori:{tipo:'stella',x:.15,y:.15,r:.12,h:.05,c:[1,.90,.66],nucleo:.10},
 proxima:{tipo:'stella',x:-.18,y:.16,r:.25,h:.12,c:[1,.36,.14],nucleo:.40},
 pleiadi:{t:'pleiadi',tipo:'luce',x:.17,y:.15,r:.30,h:.17},
 orione:{t:'orione',tipo:'luce',x:-.15,y:.15,r:.33,h:.20},
 centro:{t:'buco',tipo:'foto',alta:1,x:.17,y:.16,r:.21,h:.16,ang:-.3},
 andromeda:{t:'andromeda',tipo:'luce',x:-.12,y:.16,r:.30,h:.20},
 confine:{t:'profondo',tipo:'luce',x:0,y:.10,r:.46,h:.0001}};
const immagini=o=>o.pezzi?[...new Set(o.pezzi.map(p=>p[0]))]:[o.t,o.anello&&'anelli'].filter(Boolean),FUORI={buco:'img/buco.webp'};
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
mondo:[VR,TESTA+`in vec2 p;out vec4 o;uniform sampler2D uT;uniform vec4 uP,uG;uniform vec3 uA;uniform float uB,uR,uW,uL;uniform vec4 uN;uniform sampler2D uI;const vec3 L=vec3(-.60,.52,.61);
// anello: visto di taglio, con l'ombra del pianeta sopra; k: +1 meta' davanti, -1 meta' dietro
vec4 anello(vec2 q,float k){if(uN.w<=0.)return vec4(0.);vec2 v=vec2(q.x*uG.z+q.y*uG.w,q.y*uG.z-q.x*uG.w);if(v.y*k>0.)return vec4(0.);float ro=length(vec2(v.x,v.y/uN.z)),t=(ro-uN.x)/(uN.y-uN.x);if(t<0.||t>1.)return vec4(0.);
vec4 c=textureLod(uI,vec2(t,.5),max(0.,log2(512./((uN.y-uN.x)*uR))));vec3 P=vec3(q,-v.y/uN.z*sqrt(1.-uN.z*uN.z));float d=dot(P,L),om=d<0.?smoothstep(.93,1.04,length(P-L*d)):1.;c.a*=uN.w;return vec4(c.rgb*c.a*(.12+.98*om),c.a);}
void main(){vec2 q=p*uB;float r=length(q),px=1./uR,lato=dot(q/max(r,.001),L.xy);vec3 c=vec3(0.);float a=0.;
if(r<1.+px){vec2 k=r>.9995?q/r*.9995:q;float z=sqrt(max(0.,1.-dot(k,k)));vec3 n=vec3(k,z);
vec3 m=vec3(n.x*uG.z+n.y*uG.w,n.y*uG.z-n.x*uG.w,n.z);float lo=atan(m.x,m.z)+uG.x,la=asin(clamp(m.y,-1.,1.));vec2 u=vec2(lo/6.2831853+.5,.5-la/3.14159265);
float lod=max(0.,log2(uW/6.2831853/uR)-.5*log2(max(z,.1)));c=textureLod(uT,u,lod).rgb;
if(uG.y>0.){float s=max(.0016,px*.5);float v=dot(textureLod(uT,u+vec2(-s,-s*1.6),lod+.5).rgb-textureLod(uT,u+vec2(s,s*1.6),lod+.5).rgb,vec3(.33));c*=1.-v*uG.y*smoothstep(1.,.2,dot(n,L)*.8);}
float lu=dot(n,L);// luce a gradini morbidi, come sul mappamondo
float v=.035+.30*smoothstep(-.14,.10,lu)+.28*smoothstep(.10,.38,lu)+.22*smoothstep(.36,.62,lu)+.20*smoothstep(.62,.9,lu);
c*=v*mix(vec3(.62,.78,1.25),vec3(1.04,1.,.95),smoothstep(.05,.6,v));
c+=uA*uL*pow(1.-z,2.6)*smoothstep(-.35,.5,lu)*.95;c+=vec3(.55,.75,1.)*pow(1.-z,5.)*.07;
a=smoothstep(1.+px*.5,1.-px*.5,r);c*=a;}
if(uL>0.){float f=exp(-max(r-1.,0.)*13.)*.62+exp(-max(r-1.,0.)*4.5)*.20;f*=smoothstep(-.75,.75,lato)*uL*(1.-a)*smoothstep(1.45,1.25,r);c+=uA*f;}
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
// la fiamma: getto bianco e oro con l'alone; uF = forza
fiamma:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uF,uT;${RUMORE}
void main(){float y=(1.-p.y)*.5,al=exp(-dot(p*vec2(1.7,1.)-vec2(0.,.62),p*vec2(1.7,1.)-vec2(0.,.62))*5.)*uF*.36*smoothstep(1.,.6,length(p));vec2 q=vec2(p.x*4.6,(y-.17)/(.10+.62*uF));
float n=g(vec2(p.x*7.,y*9.-uT*15.))-.5,w=mix(.60,.04,pow(clamp(q.y,0.,1.),.75))*(1.+n*.55*q.y),d=abs(q.x+n*.5*q.y)/max(w,.01),t=step(0.,q.y)*smoothstep(1.,.25,d)*smoothstep(1.,.45,q.y+n*.35);
vec3 c=mix(vec3(1.,.40,.10),mix(vec3(1.,.72,.26),vec3(1.,.97,.90),smoothstep(.45,.95,t)*smoothstep(.75,.0,q.y)),smoothstep(.1,.55,t));o=vec4(c*t*min(1.,uF*3.)+vec3(1.,.55,.20)*al,t*.55*min(1.,uF*3.));}`],
sbuffo:[VR,TESTA+`in vec2 p;out vec4 o;uniform float uF,uT;${RUMORE}
void main(){float n=nube(p*1.7+uT),r=length(p),a=smoothstep(.95,.15,r+(n-.5)*.9)*uF;float l=smoothstep(-.6,.7,dot(p,vec2(-.7,.6))+(n-.5)*1.4);o=vec4(mix(vec3(.20,.27,.40),vec3(.74,.80,.88),l)*a,a);}`]};
let gl,C,G,tex={},foto={},turno=0,rotto=false;
// le immagini si scaricano mentre si gioca: al momento del volo sono gia' pronte
const carica=n=>foto[n]??=new Promise((si,no)=>{const i=new Image;i.onload=()=>i.decode().then(()=>si(i),()=>si(i));i.onerror=()=>{delete foto[n];no(Error('immagine '+n))};i.src=(FUORI[n]||'img/volo/'+n+'.webp')+Q});
export const prepara=(tappe=['iss','luna','marte'])=>Promise.allSettled(['terra','razzo',...tappe.flatMap(t=>MONDI[t]?immagini(MONDI[t]):[])].map(carica));
async function monta(){
 if(!C){C=document.createElement('canvas');C.addEventListener('webglcontextlost',e=>{e.preventDefault();G=null;tex={}});C.addEventListener('webglcontextrestored',()=>monta().catch(()=>{}));gl=C.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})}
 if(!gl)throw Error('manca WebGL2');
 if(G)return;const P={};
 for(const[n,s]of Object.entries(SH)){const p=gl.createProgram();s.forEach((t,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,t);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(n+': '+gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}P[n]={p,u}}
 gl.bindVertexArray(gl.createVertexArray());gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);G=P}
// passa alla scheda grafica le immagini gia' scaricate
function appoggia(n,i){if(tex[n]||!G)return;const t=tex[n]=gl.createTexture();t.w=i.naturalWidth;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameteri(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4)}
// il razzo e' l'immagine di Massimo (strumenti/razzo.py)
const RAZZO=`<img src="img/volo/razzo.webp${Q}" alt="">`;
const liscia=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},fermata=x=>{const i=Math.floor(x+1e-6);return i+(x-i)*RESTO};
export function ferma(V){turno++;V.hidden=true;S.motore(0)}
/* tappe = elenco di {id,n}; da, fine = posizioni; testo(x) = distanza da mostrare; area() = rettangolo libero dalla scheda; arrivato() = il volo e' finito; subito = solo la scena d'arrivo, senza volo */
export async function vola({V,tappe,da,fine,testo,area,arrivato,subito,durata}){const mio=++turno;let ok=false;V.hidden=false;V.className='volo3d';
 // si aspettano le immagini di questo tratto, ma non piu' di 4 secondi: senza rete il gioco va avanti lo stesso
 const serve=['terra',...tappe.slice(Math.max(1,Math.floor(da)),Math.ceil(fine)+3).flatMap(t=>MONDI[t.id]?immagini(MONDI[t.id]):[])];
 try{if(rotto)throw 0;await monta();const pronte=n=>carica(n).then(i=>appoggia(n,i),()=>{});await Promise.race([Promise.all([carica('razzo').catch(()=>{}),...serve.map(pronte)]),new Promise(si=>setTimeout(si,4000))]);ok=!!G}catch(e){if(e)console.error(e);rotto=true}
 if(mio!=turno)return;if(!ok){V.replaceChildren();V.classList.add('arrivato');S.motore(0);return arrivato?.()}
 const fermo=!subito&&da==fine,lungo=fine-da>4.5,D=subito?1:fermo?2300:durata||Math.min(4600,2500+Math.abs(fine-da)*600),c0=fermata(da),c1=fermata(fine);let t0=performance.now(),chiuso=!!subito,m=subito?1:0,prima=c0,vel=0,tp=t0,avvio=3,passata=Math.floor(da+1e-6),colpi=0;
 V.classList.toggle('arrivato',chiuso);V.replaceChildren(C);V.insertAdjacentHTML('beforeend',tappe.map((t,i)=>i?`<b class="nome">${t.n}</b>`:'').join('')+`<div class="razzo3d">${RAZZO}</div><p class="contakm"></p><p class="salta-volo">Tocca per saltare</p>`);
 const N=[...V.querySelectorAll('.nome')],Z=V.querySelector('.razzo3d'),K=V.querySelector('.contakm');V.onclick=()=>{if(!chiuso)t0=-1e9};
 const usa=n=>{gl.useProgram(G[n].p);return G[n].u},riq=(u,x,y,w,h,d)=>{gl.uniform4f(u.uP,x*d,y*d,w*d,h*d);gl.uniform2f(u.uS,C.width,C.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 const quadro=t=>{if(mio!=turno)return;requestAnimationFrame(quadro);if(!G)return;if(avvio&&t0>0){avvio--;t0=t} // i primi fotogrammi servono a preparare la scheda grafica
  const d=Math.min(devicePixelRatio||1,2),W=V.clientWidth,H=V.clientHeight;if(C.width!=Math.round(W*d)||C.height!=Math.round(H*d)){C.width=Math.round(W*d);C.height=Math.round(H*d)}gl.viewport(0,0,C.width,C.height);
  const dt=Math.min(.05,Math.max(.001,(t-tp)/1000));tp=t;const k=Math.max(0,Math.min(1,(t-t0)/D)),s=t/1000,e=subito?1:fermo?0:lungo?(k<.12?k*k/.2112:k>.88?1-(1-k)**2/.2112:(k-.06)/.88):k<.4?.4*(k/.4)**2:1-.6*((1-k)/.6)**2,x=da+(fine-da)*e,cam=c0+(c1-c0)*e;
  const v=Math.max(0,(cam-prima)/dt);prima=cam;vel+=((k<1?v:0)-vel)*Math.min(1,dt*9);if(k>=1&&!chiuso){chiuso=true;V.classList.add('arrivato');S.motore(0);if(!fermo)S.arrivo();arrivato?.()}
  if(!chiuso&&!fermo){S.motore(.25+Math.min(1,vel/1.6)*.75);const f=Math.floor(x+.45);if(f>passata){passata=f;S.passa(tappe[f]&&MONDI[tappe[f].id]?.x||0)}}
  if(chiuso)m=Math.min(1,m+dt*1.5);const q=liscia(0,1,m),r=area(),cor=Math.min(1,vel/1.6);
  // il punto di fuga e la grandezza della scena si adattano allo spazio lasciato libero dalla scheda
  const mis=a=>({x:a.x+a.w/2,y:a.y+a.h*.23,M:Math.min(a.w*1.02,a.h*(a.w>a.h?.8:.64)),h:a.h,w:a.w}),a=mis({x:0,y:0,w:W,h:H}),b=mis(r),mx=(i,j)=>i+(j-i)*q,trema=cor*1.6;
  const vx=mx(a.x,b.x)+Math.sin(s*31)*trema,vy=mx(a.y,b.y)+Math.cos(s*37)*trema,M=mx(a.M,b.M)*(1-.13*cor),ah=mx(a.h,b.h),largo=Math.max(1,Math.min(1.7,mx(a.w,b.w)/M*.72));
  gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
  let u=usa('cielo');gl.uniform2f(u.uV,vx*d,vy*d);gl.uniform1f(u.uD,d);gl.uniform1f(u.uM,M*d);gl.uniform1f(u.uL,1);gl.uniform1f(u.uA,cam);riq(u,W/2,H/2,W/2,H/2,d);
  u=usa('stelle');gl.uniform2f(u.uS,C.width,C.height);gl.uniform2f(u.uV,vx*d,vy*d);gl.uniform1f(u.uD,d);gl.uniform1f(u.uM,M*d);gl.uniform1f(u.uZ,cam*.9+s*.006);gl.uniform1f(u.uK,.002+Math.min(vel,2.4)*.085);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,420);
  const mondo=(o,X,Y,R)=>{const g=Math.max(o.forza?1.45:1.02,o.anello?o.anello[1]+.03:0);if(X+R*g<0||X-R*g>W||Y-R*g>H||Y+R*g<0)return;if(!tex[o.t])return;const u=usa('mondo'),an=o.anello&&tex.anelli?o.anello:[0,0,0,0];gl.uniform4f(u.uN,...an);gl.uniform1i(u.uT,0);gl.uniform1i(u.uI,1);if(an[3]){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.anelli);gl.activeTexture(gl.TEXTURE0)}gl.bindTexture(gl.TEXTURE_2D,tex[o.t]);gl.uniform1f(u.uB,g);gl.uniform1f(u.uR,R*d);gl.uniform1f(u.uW,tex[o.t].w);gl.uniform1f(u.uL,o.forza);gl.uniform3fv(u.uA,o.aria);gl.uniform4f(u.uG,o.da+s*o.giro,o.rilievo||0,Math.cos(o.asse),Math.sin(o.asse));riq(u,X,Y,R*g,R*g,d)};
  // la Terra resta sotto e affonda; tutto il resto viene incontro, dal piu' lontano al piu' vicino
  const g=cam,R0=M*(1.25-.30*liscia(0,1.3,g)),yT=vy+ah*(.40+.40*liscia(0,1.6,g)+.75*Math.max(0,g-1.1))+R0;mondo(MONDI.terra,vx+M*(.10-.35*g),yT,R0);
  const dentro=(X,Y,R)=>X+R>0&&X-R<W&&Y+R>0&&Y-R<H,sprite=(n,X,Y,R,an,al,c)=>{if(!tex[n]||!dentro(X,Y,R*1.2))return;const u=usa('foto');gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.uniform4f(u.uI,Math.cos(an),Math.sin(an),al,1.2);gl.uniform3fv(u.uC,c);riq(u,X,Y,R*1.2,R*1.2,d)};
  N.forEach(n=>n.style.opacity=0);
  for(let i=Math.min(tappe.length-1,Math.ceil(cam)+3);i>0&&i>cam-1.6;i--){const o=MONDI[tappe[i].id],z0=i-cam+DIETRO;if(!o)continue;
   if(o.pezzi){for(const[n,px,py,pz,pr,pa]of o.ordine??=[...o.pezzi].sort((a,b)=>b[3]-a[3])){const z=z0+pz;if(z<.05||z>2.6)continue;const f=M/z;sprite(n,vx+px*f*largo,vy+py*f,pr*f*liscia(2.6,1.9,z),pa+s*(pa>3?.12:-.09),1,o.tinta)}}
   const z=z0;if(z<.045||z>2.6)continue;const f=M/z,X=vx+o.x*f*largo,Y=vy+o.y*f,R=o.r*f*liscia(2.6,1.9,z),vic=liscia(.05,.22,z); // i mondi lontani spuntano piano
   if(o.tipo=='foto')sprite(o.t,X,Y,R,o.ang+Math.sin(s*.25)*.05,o.alta,[1,1,1.02]);
   else if(o.tipo=='luce'){if(tex[o.t]){const u=usa('luce'),an=Math.sin(s*.08)*.06;gl.bindTexture(gl.TEXTURE_2D,tex[o.t]);gl.uniform2f(u.uI,Math.cos(an),Math.sin(an));gl.uniform1f(u.uF,vic*liscia(2.6,1.7,z));riq(u,X,Y,R,R,d)}}
   else if(o.tipo=='stella'){const u=usa('stella');gl.uniform3fv(u.uC,o.c);gl.uniform1f(u.uK,o.nucleo||.26);gl.uniform1f(u.uT,s%1000);gl.uniform1f(u.uE,o.lente||0);gl.uniform1f(u.uF,vic);riq(u,X,Y,R,R,d)}
   else if(o.tipo=='bolla'){const u=usa('bolla');gl.uniform1f(u.uT,s%1000);gl.uniform1f(u.uF,liscia(.05,.3,z)*liscia(2.6,1.7,z));riq(u,X,Y,R,R,d)}
   else if(!o.pezzi)mondo(o,X,Y,R);
   const n=N[i-1],h=o.h?o.h*f:o.alta?R*.62:R,lw=n.offsetWidth/2+12;n.style.opacity=liscia(1.75,1.3,z)*liscia(.24,.36,z)*(1-cor*.35);n.style.transform=`translate(${Math.max(lw,Math.min(W-lw,X))}px,${Y+h+10}px) translate(-50%,0) scale(${Math.max(.72,Math.min(1,.62/z))})`}
  // il razzo
  const fr=x-Math.floor(x+1e-6),L=Math.max(84,Math.min(400,M*.32))*(1-.10*cor),tosse=fermo&&k<1?[.10,.42].reduce((p,c)=>p+Math.max(0,1-Math.abs(k-c)/.07),0):0,deriva=fermo?liscia(.5,1,k):0;
  const rx=vx+Math.sin(s*1.1)*M*.008+(fermo?deriva*M*.03:0)+tosse*Math.sin(s*60)*2.5,ry=vy+ah*(.485-.05*fr*(chiuso?1:.4))-tosse*L*.10+deriva*L*.12+Math.sin(s*1.7)*M*.006-cor*M*.05,ro=Math.sin(s*.9)*1.2+deriva*9+tosse*Math.sin(s*50)*3;
  const F=fermo?tosse*.55:Math.min(1,.16+cor*.95+(k<.3?liscia(0,.05,k)*.5*(1-k/.3):0))*(1+.06*Math.sin(s*47)),ang=ro*Math.PI/180;
  if(F>.01){u=usa('fiamma');gl.uniform1f(u.uF,F);gl.uniform1f(u.uT,s%60);const y0=L*.43;riq(u,rx-Math.sin(ang)*y0,ry+Math.cos(ang)*y0+L*.53,L*.80,L*.8,d)}
  if(fermo&&!chiuso){const c=(k>.10)+(k>.42);if(c>colpi){colpi=c;S.tosse()}}
  if(fermo)[.10,.42].forEach((c,i)=>{const w=(t-t0)/D-c;if(w>0&&w<.75){u=usa('sbuffo');const z=w/.75;gl.uniform1f(u.uF,.8*(1-z)*liscia(0,.06,w));gl.uniform1f(u.uT,i*9+z*.5);const l=L*(.13+.42*Math.sqrt(z));riq(u,rx+(i?-1:1)*L*.16*z,ry+L*(.56+.5*z),l,l,d)}});
  Z.style.width=L+'px';Z.style.transform=`translate(${rx-L/2}px,${ry-L/2}px) rotate(${ro}deg)`;K.textContent=testo(x)};
 requestAnimationFrame(quadro)}
