// Mappamondo in WebGL2, senza librerie esterne.
import{leggi}from'./geometria.js?v=102';
const RAD=Math.PI/180,TEX=256,RMAX=900000;// RMAX: raggio massimo del globo in punti (il Vaticano diventa largo circa 150 punti)
// LIEVE e PASSO: vedi index.html. Si disegna al massimo a 2 punti per punto: un terzo di lavoro in meno rispetto a 2,5
const LIEVE=window.LIEVE||0,PASSO=window.PASSO||(()=>{});
const cv=document.getElementById('globo'),sg=document.getElementById('segni'),cx=sg.getContext('2d');
const gl=cv.getContext('webgl2',{antialias:!LIEVE,alpha:false,stencil:true});
export const vista={lon:12,lat:25,zoom:1};
let W=1,H=1,dpr=1,area={x:0,y:0,w:1,h:1},R=1,ox=0,oy=0,sporco=true,gira=false,passo=0,prima=0,mano=-1e9,volo=null,inerzia=null;
const paesi=new Map(),colori=new Uint8Array(TEX*4);let ordine=[];
let bassa=null,alta=null,acque=null,rilievo=0,larga=1;
let puntino=null,evidenze=[],suTocco=()=>{};
// isole e stati minuscoli: hanno un pallino da toccare. Quelli attaccati ad altri paesi solo da vicino.
const ATTACCATI=new Set(['SMR','MCO','LIE','AND','SGP','LUX','VAT','GIB','HKG','MAC','MAF','SXM','BLM','AIA','JEY','GGY','VGB','VIR','MSR']);
const ARCIP=new Set(['KIR','FSM','MHL','TUV','NRU','PLW','MDV','SYC','TON','WSM','COM','MUS','STP','CPV','VUT','SLB','FJI','BHS','TTO','BRN','CYP']);

// i punti si calcolano rispetto al centro della vista: cosi' restano precisi anche ingrandendo duemila volte
const PROIEZ=`uniform vec2 uC;uniform float uR;uniform vec2 uS;uniform vec4 uV,uN;// uV: sinLon cosLon sinLat cosLat; uN: lon e lat del centro in due parti
float se(float a){float k=a*a;return abs(a)<.35?a*(1.-k/6.*(1.-k/20.)):sin(a);}
vec3 ruota(vec2 g){float a=g.x-uN.x-uN.y;if(a>3.1415927)a=a-6.2831855+1.7484556e-7;if(a<-3.1415927)a=a+6.2831855-1.7484556e-7;float b=g.y-uN.z-uN.w,cb=cos(g.y),m=se(a*.5);m=2.*m*m;
return vec3(cb*se(a),se(b)+cb*uV.z*m,sin(g.y)*uV.z+cb*uV.w*(1.-m));}
vec4 schermo(vec3 q){vec2 s=(uC+q.xy*uR)/uS*2.-1.;return vec4(s,0.,1.);}`;
// onda di luce che parte dal paese toccato
const ONDA=`uniform vec3 uO,uK;uniform vec2 uW;vec3 onda(vec3 q){float d=(length(q-uO)-uW.x)/(.0001+uW.x*.16+.004);return uK*smoothstep(1.,.5,abs(d))*uW.y*.4;}`;
// --- lo stile: colori naturali, luce e montagne a gradini morbidi come in un disegno ---
const LUCE=`const vec3 LU=vec3(-.5013,.6216,.6016);uniform sampler2D uM;uniform float uE,uD,uG,uZ,uX;
float grana0(vec2 p){uvec2 k=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(k.x^k.y)*1597334677u;return float(n>>8)/16777216.;}
float grana1(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);p=floor(p);return mix(mix(grana0(p),grana0(p+vec2(1.,0.)),f.x),mix(grana0(p+vec2(0.,1.)),grana0(p+1.),f.x),f.y);}
// grana sottile che compare solo da vicino e cambia misura con lo zoom: il terreno non resta mai sfocato
float grana(vec2 g,float r){float e=smoothstep(2500.,12000.,r/uD);if(e<=0.)return 0.;float l=log2(r/uD/26.),k=floor(l),f=l-k;return e*(mix(grana1(g*exp2(k)),grana1(g*exp2(k+1.)),f)+.5*mix(grana1(g*exp2(k+2.)+7.),grana1(g*exp2(k+3.)+7.),f)-.75);}
float quota(vec2 g,float z,float r){float l=log2(uX/6.2831853/r)-.5*log2(max(cos(g.y),.1)*max(z,.12));return(textureLod(uM,vec2(g.x/6.2831853+.5,.5-g.y/3.14159265),max(l,0.)).r-.5)*uE;}
vec3 gradini(vec3 c,float m){float a=fwidth(m)*.9+.012,s=smoothstep(.055-a,.055+a,-m),t=smoothstep(.16-a,.16+a,-m),l=smoothstep(.06-a,.06+a,m);
return c*(1.+m*.85+l*.09-s*.10-t*.11)*mix(vec3(1.),vec3(.90,.94,1.08),s);}
vec3 giorno(vec3 c,vec3 q){float lu=dot(q,LU),v=.60+.20*smoothstep(-.12,.10,lu)+.14*smoothstep(.30,.48,lu)+.10*smoothstep(.72,.86,lu);return c*mix(vec3(1.),mix(vec3(.80,.90,1.12),vec3(1.),smoothstep(.55,.95,v))*v,uZ);}
vec3 spento(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.50,.58,.70)+vec3(.03,.05,.09),uG*.93);}`;
const SH={
mare:[`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;precision highp int;uniform vec2 uC,uS;uniform float uR;uniform vec4 uV;uniform sampler2D uQ;out vec4 o;${ONDA}${LUCE}
void main(){vec2 f=gl_FragCoord.xy,d=f-uC;float r=length(d)/uR;vec3 c;
if(r<1.004){float z=sqrt(max(0.,1.-r*r));vec3 q=vec3(d/uR,z);float Y=q.y*uV.w+z*uV.z,zz=z*uV.w-q.y*uV.z;vec2 g=vec2(atan(q.x*uV.y+zz*uV.x,zz*uV.y-q.x*uV.x),asin(clamp(Y,-1.,1.)));
c=textureLod(uQ,vec2(g.x/6.2831853+.5,.5-g.y/3.14159265),max(0.,log2(326./uR)-.5*log2(max(z,.12)))).rgb;float m=quota(g,z,uR);c*=1.+m*1.1+grana(g,uR)*.05;
c=giorno(c,q);vec2 b=q.xy-vec2(-.36,.44);c+=vec3(.10,.15,.17)*exp(-dot(b,b)*9.)*uZ;c=spento(c)+onda(q);}
else{ // cielo: blu notte pulito, con poche stelle piccole
c=mix(vec3(.030,.062,.125),vec3(.010,.022,.055),smoothstep(0.,1.,f.y/uS.y));float gi=atan(uV.x,uV.y);
for(int i=0;i<2;i++){float l=i==0?64.:118.;vec2 s=f/uD+vec2(gi*(i==0?18.:40.),0.),k=floor(s/l);float n=grana0(k+float(i)*37.);if(n>.45){vec2 e=s-(k+.2+.6*vec2(grana0(k+11.),grana0(k+23.)))*l;float t=i==0?.55:.95;c+=mix(vec3(.75,.85,1.),vec3(1.,.93,.80),step(.8,n))*smoothstep(t+.7,t-.3,length(e))*(i==0?.45:.85);}}}
o=vec4(c,1.);}`],
terra:[`#version 300 es
precision highp float;in vec2 g;in float n;uniform sampler2D uT;${PROIEZ}out vec4 vc;out vec3 q;out vec2 gg;
void main(){gg=g;q=ruota(g);vc=texelFetch(uT,ivec2(int(n),0),0);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;precision highp int;in vec4 vc;in vec3 q;in vec2 gg;out vec4 o;uniform float uR;uniform sampler2D uQ;${ONDA}${LUCE}
void main(){float m=quota(gg,q.z,uR);if(q.z<0.)discard;vec3 c=textureLod(uQ,vec2(gg.x/6.2831853+.5,.5-gg.y/3.14159265),max(0.,log2(326./uR)-.5*log2(max(q.z,.12)))).rgb;
c*=1.+grana(gg,uR)*.17;float acc=step(.02,vc.a),neutro=step(.004,vc.a)*(1.-acc);c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.94,.98,1.04),neutro*.8);
c=spento(c);c=mix(c,vc.rgb*(.94+.10*dot(c,vec3(.33))),acc*.9);c=gradini(c,m*(1.-acc*.35));o=vec4(giorno(c,q)+onda(q),1.);}`],
lago:[`#version 300 es
precision highp float;in vec2 g;in float n;${PROIEZ}uniform float uD;out vec3 q;out float a;
void main(){q=ruota(g);float s=330.*pow(1.30,n)*uD;a=smoothstep(s,s*1.5,uR);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;in vec3 q;in float a;uniform float uG;out vec4 o;void main(){if(q.z<0.||a<.01)discard;o=vec4(mix(vec3(.12,.42,.60),vec3(.17,.21,.28),uG),a);}`],
// il paese scelto: resta piatto, il colore (e poi la bandiera) e' stampato sul terreno
alto:[`#version 300 es
precision highp float;in vec2 g;${PROIEZ}out vec3 q;out vec2 gg;void main(){gg=g;q=ruota(g);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;precision highp int;in vec3 q;in vec2 gg;out vec4 o;uniform vec4 uT4,uB;uniform float uF,uR;uniform sampler2D uI;${LUCE}
void main(){float m=quota(gg,q.z,uR);if(q.z<0.)discard;vec2 u=vec2(.5+(gg.x-uB.x)*uB.z,.5-(gg.y-uB.y)*uB.w);
vec3 c=mix(uT4.rgb,texture(uI,clamp(u,.004,.996)).rgb,uF);o=vec4(giorno(gradini(c,m*.55),q),mix(uT4.a,1.,uF));}`],
linea:[`#version 300 es
precision highp float;in vec2 c;in vec4 s;in float t;uniform float uD,uW1,uY,uG;uniform vec4 uL;${PROIEZ}out float z;out vec4 k;
void main(){vec3 a=ruota(s.xy),b=ruota(s.zw);vec2 d=(b.xy-a.xy)*uR;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);
float r=uR/uD,v=smoothstep(300.,3000.,r),w=mix(.95,1.7,v);k=vec4(.035,.060,.105,mix(.70,.88,v));if(t<.5){w=mix(1.,2.,v);k.a=mix(.78,.92,v);}
else if(t>1.5){bool lago=t>19.5;float n=t-(lago?20.:2.),s0=(lago?330.:620.)*pow(1.30,n),a=smoothstep(s0,s0*1.6,r)*(lago?1.:1.-smoothstep(50000.,110000.,r));w=lago?1.:mix(1.9,1.1,clamp(n/9.,0.,1.))*clamp(r/s0/4.,.7,1.5);k=lago?vec4(.05,.16,.26,a*.6):vec4(mix(vec3(.13,.42,.62),vec3(.17,.21,.28),uG),a*.85);if(a<.01){z=-1.;gl_Position=vec4(9.);return;}}
if(uL.a>0.){k=uL;w=uW1;if(uY<.5)w*=clamp(.22+t*r/70.,.22,1.);if(uY>.5&&(t<.5||t>1.5)){z=-1.;gl_Position=vec4(9.);return;}}w*=uD*.5;vec3 q=mix(a,b,c.x);z=q.z;vec2 p=uC+q.xy*uR+(vec2(-d.y,d.x)*c.y+d*(c.x*2.-1.)*.6)*w;
gl_Position=vec4(p/uS*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;in float z;in vec4 k;uniform vec2 uC;uniform float uR;out vec4 o;
void main(){if(z<0.||distance(gl_FragCoord.xy,uC)>uR)discard;o=k;}`],
// l'atmosfera: velo azzurro sul bordo del globo e alone che sfuma nel cielo
cornice:[`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;uniform vec2 uC;uniform float uR,uD;out vec4 o;
void main(){vec2 q=(gl_FragCoord.xy-uC)/uR;float r=length(q),l=.62+.38*dot(q/max(r,.001),vec2(-.63,.777)),a;if(r<1.)a=pow(1.-sqrt(1.-r*r),3.)*.72;else{float x=(r-1.)*uR/uD;a=.72*exp(-x/min(5.+uR/uD*.022,22.));}
a*=l;if(a<.004)discard;o=vec4(mix(vec3(.36,.66,.93),vec3(.70,.88,1.),smoothstep(.93,1.,r)*step(r,1.002)),a);}`]};
// mai 'flat' nei colori: su iPhone (Metal) obbliga a ricopiare gli elenchi dei triangoli a ogni disegno
const PR={};let tex,texB,texR,texT,texS,vuoto;
function compila([v,f]){const p=gl.createProgram();gl.bindAttribLocation(p,0,'p');for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
function attr(p,n,dati,num,div=0){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,dati,gl.STATIC_DRAW);const l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,num,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,div);return b}

function carica(g){const q=new Float32Array([0,-1,1,-1,0,1,1,1]);
 if(g.idx.length){g.vT=gl.createVertexArray();gl.bindVertexArray(g.vT);const p=g.acqua?PR.lago:PR.terra;g.bP=attr(p,'g',g.pos,2);attr(p,'n',g.num,1);g.bI=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.bI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.idx,gl.STATIC_DRAW);g.nI=g.idx.length}
 g.vL=gl.createVertexArray();gl.bindVertexArray(g.vL);attr(PR.linea,'c',q,2);g.bS=attr(PR.linea,'s',g.seg,4,1);g.bT=attr(PR.linea,'t',g.tipo,1,1);
 gl.bindVertexArray(null);g.pos=g.num=g.idx=g.seg=g.tipo=null;return g}
const immagine=(t,f)=>{gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f==gl.NEAREST?f:gl.LINEAR],[gl.TEXTURE_WRAP_S,f==gl.NEAREST?gl.CLAMP_TO_EDGE:gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
export function prepara(dati,ids){
 if(!gl)throw Error('webgl');for(const k in SH)PR[k]=compila(SH[k]);
 ordine=['_',...ids];bassa=leggi(dati);
 for(const g of bassa.gruppi)paesi.set(ordine[g.n],{id:ordine[g.n],n:g.n,...g.centro});
 for(const p of paesi.values()){if(p.id!='_'&&misura(p)>=.95&&!ARCIP.has(p.id)&&(p.id=='ITA'||p.id=='MYS'||!dentro([p.lon,p.lat],bassa,p.n)))interno(p);p.punto=p.id!='_'&&(ARCIP.has(p.id)||misura(p)<.95)}
 const persi=ids.filter(i=>!paesi.has(i));if(persi.length)console.warn('senza forma',persi);
 vuoto=gl.createVertexArray();gl.bindVertexArray(vuoto);attr(PR.mare,'p',new Float32Array([-1,-1,3,-1,-1,3]),2);carica(bassa);
 tex=gl.createTexture();immagine(tex,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,TEX,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 const tinta1=(t,f,i,d)=>{immagine(t,gl.LINEAR);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i,1,1,0,f,gl.UNSIGNED_BYTE,new Uint8Array(d))};
 tinta1(texR=gl.createTexture(),gl.RED,gl.R8,[128]);tinta1(texT=gl.createTexture(),gl.RGB,gl.RGB8,[120,140,84]);tinta1(texS=gl.createTexture(),gl.RGB,gl.RGB8,[18,84,132]);
 texB=gl.createTexture();immagine(texB,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 pulisci();misuraSchermo();new ResizeObserver(misuraSchermo).observe(document.body);requestAnimationFrame(ciclo);
 // il dettaglio (coste fini, fiumi, laghi, montagne) arriva dopo, mentre si gioca già
 (async()=>{if(LIEVE>1)return;PASSO('terra');await foto('terra',texT,gl.RGB8,gl.RGB);await foto('mare',texS,gl.RGB8,gl.RGB);if(LIEVE)return;PASSO('rilievo');const l=await foto('rilievo',texR,gl.R8,gl.RED);if(l){larga=l;rilievo=1;sporco=true}PASSO('foto ok')})();
 fine=()=>{fine=null;PASSO('mappa fine');const w=new Worker(new URL('./dettaglio.js?v=102',import.meta.url),{type:'module'});w.onmessage=({data:d})=>{if(d.errore)return console.warn(d.errore);if(d.acqua)acque=carica(d);else alta=carica(d);sporco=true;if(alta&&acque)w.terminate()};w.onerror=e=>console.warn('dettaglio',e.message);w.postMessage(0)}}
// mappa fine: si carica la prima volta che si ingrandisce (serve sopra R 560), non all'apertura: su iPhone la pagina chiedeva troppa memoria
let fine=null;
async function foto(nome,t,i,f){try{const r=await fetch(`dati/${nome}.webp?v=102`);if(!r.ok)throw Error(r.status);const im=await createImageBitmap(await r.blob());gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i,f,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const l=im.width;im.close();sporco=true;return l}catch(e){console.warn(nome,e)}}
// le montagne piu' fini (file grande) si scaricano solo quando si ingrandisce, e solo se il telefono le regge
let fini=false;function montagne(){if(fini||!rilievo||R*dpr<1500)return;fini=true;if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192||(navigator.deviceMemory||(navigator.maxTouchPoints?2:8))<4)return;foto('rilievo-fine',texR,gl.R8,gl.RED).then(l=>{if(l){larga=l;sporco=true}})}
export const dettaglio=()=>!!(alta&&acque&&(rilievo||LIEVE));
// se il centro cade fuori dal paese (forme strette o a mezzaluna) si cerca il punto più interno
function interno(p){const[x0,y0,x1,y1]=p.box,k=Math.cos(p.lat*RAD),g=bassa.gruppi.find(g=>g.n==p.n),P=bassa.pts;let m=-1,s=[p.lon,p.lat];
 for(let i=1;i<30;i++)for(let j=1;j<30;j++){const c=[x0+(x1-x0)*i/30,y0+(y1-y0)*j/30];if(!dentro(c,bassa,p.n))continue;let d=1e9;for(let a=bassa.inizi[g.r0];a<bassa.inizi[g.r1];a+=2)d=Math.min(d,((P[a]-c[0])*k)**2+(P[a+1]-c[1])**2);if(d>m){m=d;s=c}}p.lon=s[0];p.lat=s[1]}
function misura(p){const b=p.box;return Math.max((b[2]-b[0])*Math.cos(p.lat*RAD),b[3]-b[1])}

// --- il paese scelto: colore e contorno, senza rilievo (i vicini restano toccabili) ---
let su3=null,onda=null,scintille=[],scossa=0;
export function alza(id,c){const p=paesi.get(id);if(!p)return;if(su3)butta(su3);const g=alta||bassa,gr=g.gruppi.find(x=>x.n==p.n),P=g.pts,s=[],t=[];
 for(let r=gr.r0;r<gr.r1;r++){const a0=g.inizi[r],a1=g.inizi[r+1];let y0=99,y1=-99,x0=999,x1=-999;for(let a=a0;a<a1;a+=2){x0=Math.min(x0,P[a]);x1=Math.max(x1,P[a]);y0=Math.min(y0,P[a+1]);y1=Math.max(y1,P[a+1])}const largo=Math.max(y1-y0,(x1-x0)*Math.cos(y0*RAD))*RAD;// isolette: contorno piu' sottile
  for(let a=a0,b=a1-2;a<a1;b=a,a+=2){const x=P[b],y=P[b+1],u=P[a],v=P[a+1];if((Math.abs(x)>179.98&&Math.abs(u)>179.98)||(y<-89.5&&v<-89.5))continue;t.push(largo);s.push(x*RAD,y*RAD,u*RAD,v*RAD)}}
 su3={id,p,g,gr,h:0,meta:1,f:0,fm:0,c:hex(c),nS:s.length/4};
 su3.vA=gl.createVertexArray();gl.bindVertexArray(su3.vA);gl.bindBuffer(gl.ARRAY_BUFFER,g.bP);const l=gl.getAttribLocation(PR.alto.p,'g');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.bI);
 su3.vL=gl.createVertexArray();gl.bindVertexArray(su3.vL);su3.bC=attr(PR.linea,'c',new Float32Array([0,-1,1,-1,0,1,1,1]),2);su3.bS=attr(PR.linea,'s',new Float32Array(s),4,1);su3.bT=attr(PR.linea,'t',new Float32Array(t),1,1);gl.bindVertexArray(null);sporco=true}
const butta=o=>{gl.deleteVertexArray(o.vA);gl.deleteVertexArray(o.vL);gl.deleteBuffer(o.bC);gl.deleteBuffer(o.bS);gl.deleteBuffer(o.bT)};
export function abbassa(){if(su3)butta(su3);su3=null;sporco=true}
export function tinta(c,spinta=0){if(su3){su3.c=hex(c);su3.h=Math.min(1.4,su3.h+spinta)}if(puntino)puntino.c=c;sporco=true}
export function affonda(){if(su3)su3.meta=.75;scossa=performance.now();sporco=true}
export async function bandiera(url){const o=su3;if(!o)return;try{const t=(await(await fetch(url)).text()).replace('<svg ','<svg width="640" height="480" '),u=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'})),i=new Image(640,480);i.src=u;await i.decode();const c=document.createElement('canvas');c.width=640;c.height=480;c.getContext('2d').drawImage(i,0,0,640,480);URL.revokeObjectURL(u);if(o!=su3)return;
 gl.bindTexture(gl.TEXTURE_2D,texB);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);o.fm=1;sporco=true}catch(e){console.warn('bandiera',e)}}
export function lancia(id,c,forza=1){const p=paesi.get(id);if(!p)return;onda={p,c:hex(c).map(v=>v/255),t:performance.now(),f:forza};sporco=true}
export function scoppia(id,cc,n){const q=posizione(id);if(!q)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=2+Math.random()*7;scintille.push({x:q.x,y:q.y-18,u:Math.cos(a)*v,v:Math.sin(a)*v-4.5,c:cc[i%cc.length],r:2.5+Math.random()*4,a:Math.random()*6,w:(Math.random()-.5)*.4,m:1,k:.009+Math.random()*.012})}sporco=true}

const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let grigio=0,grigioM=0;
export function spegni(b){grigioM=b?1:0;sporco=true}
export function pulisci(){abbassa();ordine.forEach((id,n)=>colori.set([0,0,0,n?0:3],n*4));evidenze=[];rotta=null;sporco=true}
export function colora(id,c,luce=1){const p=paesi.get(id);if(!p)return;colori.set([...hex(c),luce*255],p.n*4);evidenze=evidenze.filter(e=>e.id!=id);evidenze.push({id,c,luce});sporco=true}
// la rotta di un volo: la linea si disegna dietro l'aereo, poi l'aereo la ripercorre. v: [citta', lat, lon, citta', lat, lon]
let rotta=null,primaS=0,CAR=14;const VOLA=4200,SOSTA=1300;
export function rottaAerea(v,ms=900){const p=(la,lo)=>[Math.cos(la*RAD)*Math.cos(lo*RAD),Math.cos(la*RAD)*Math.sin(lo*RAD),Math.sin(la*RAD)],a=p(v[1],v[2]),b=p(v[4],v[5]),w=Math.acos(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]),n=Math.max(24,Math.round(w/RAD*1.2)),P=[];
 for(let i=0;i<=n;i++){const t=i/n,h=Math.sin((1-t)*w)/Math.sin(w),k=Math.sin(t*w)/Math.sin(w),q=a.map((x,j)=>x*h+b[j]*k);P.push([Math.atan2(q[1],q[0])/RAD,Math.asin(Math.max(-1,Math.min(1,q[2])))/RAD])}
 CAR=Math.max(14,parseFloat(getComputedStyle(document.documentElement).fontSize)*.9);rotta={P,da:v[0],a:v[3],t:performance.now()+ms*.8};const m=P[n>>1];verso(P[Math.floor(n/2)][0],lim(m[1]),Math.max(1,Math.min(7,.8/Math.sin(Math.min(w/2,1.57)))),ms)}
export const inVolo=()=>rotta&&{punti:rotta.P.length,passo:rotta.k};
export function segna(id,c){puntino=id?{id,c,t:performance.now()}:null;sporco=true}
export function ruotaDaSolo(b){gira=b;passo=0;sporco=true}
export function alTocco(f){suTocco=f}
export function zona(r){area=r;aggiornaCentro();sporco=true}
// vicino: fino a che punto ingrandire; quieto: se il paese si vede gia' bene, la vista non si muove
export function vola(id,ms=1100,{vicino=120,quieto=false}={}){const p=paesi.get(id);if(!p)return;const m=Math.max(misura(p),.004);
 if(quieto&&vista.zoom>1.5){const l=m*RAD*R,q=proietta(p.lon,p.lat);if(l>40){if(q.z>0&&q.x>area.x+20&&q.x<area.x+area.w-20&&q.y>area.y+20&&q.y<area.y+area.h-20)return;if(l<Math.min(area.w,area.h)*1.5)return verso(p.lon,p.lat,vista.zoom,ms)}}
 verso(p.lon,p.lat,Math.min(ARCIP.has(p.id)?40:vicino,zmax(),Math.max(1.15,26/m)),ms)}
export function verso(lon,lat,zoom,ms=1100){const d=((lon-vista.lon+540)%360+360)%360-180;volo={t:performance.now(),ms,a:{...vista},d,lat,zoom};inerzia=null;sporco=true}
function misuraSchermo(){dpr=Math.min(devicePixelRatio||1,LIEVE>1?1.5:2);W=innerWidth;H=innerHeight;const w=Math.round(W*dpr),h=Math.round(H*dpr);for(const c of[cv,sg])if(c.width!=w||c.height!=h){c.width=w;c.height=h}aggiornaCentro();sporco=true;dispatchEvent(new Event('globo-misura'))}
// la regia del decollo (volo.js): decide lei dove sta il mondo. regia(id) lo ferma e dice dov'e' il paese, inquadra(c) lo sposta, inquadra(null) lo restituisce
let diretto=false,resto=null;
export function regia(id){const p=paesi.get(id);diretto=true;resto=volo=inerzia=null;return{lon:p.lon,lat:p.lat,largo:misura(p),ini:{lon:vista.lon,lat:vista.lat,R:base()*vista.zoom,x:ox,y:oy}}}
export function inquadra(c){if(c){if(c.lon==vista.lon&&c.lat==vista.lat&&c.x==ox&&c.y==oy&&Math.abs(c.R-R)<.01)return;vista.lon=c.lon;vista.lat=c.lat;vista.zoom=c.R/base();ox=c.x;oy=c.y;sporco=true;return}if(!diretto)return;diretto=false;const x=ox,y=oy;vista.lat=lim(vista.lat);vista.zoom=Math.max(1,vista.zoom);aggiornaCentro();resto={x:x-ox,y:y-oy,t:performance.now()};sporco=true}
function aggiornaCentro(){if(diretto)return;ox=area.x+area.w/2;oy=area.y+area.h/2}
const base=()=>Math.min(area.w,area.h)*.47,zmax=()=>RMAX/base();
function proietta(lon,lat){const a=(lon-vista.lon)*RAD,b=lat*RAD,c=vista.lat*RAD,k=Math.cos(b)*Math.cos(a);return{x:ox+R*Math.cos(b)*Math.sin(a),y:oy-R*(Math.sin(b)*Math.cos(c)-k*Math.sin(c)),z:Math.sin(b)*Math.sin(c)+k*Math.cos(c)}}
function inverti(x,y){const u=(x-ox)/R,v=(oy-y)/R,r=u*u+v*v;if(r>1)return null;const z=Math.sqrt(1-r),c=vista.lat*RAD,yy=v*Math.cos(c)+z*Math.sin(c),zz=z*Math.cos(c)-v*Math.sin(c);let l=vista.lon+Math.atan2(u,zz)/RAD;return[((l+540)%360+360)%360-180,Math.asin(Math.max(-1,Math.min(1,yy)))/RAD]}
function dentro(p,g,n){const G=g.gruppi.find(x=>x.n==n),P=g.pts;if(!G||p[1]<G.box[1]||p[1]>G.box[3])return false;let i=false;
 for(let r=G.r0;r<G.r1;r++){const a0=g.inizi[r],a1=g.inizi[r+1];for(let a=a0,b=a1-2;a<a1;b=a,a+=2){const x=P[a],y=P[a+1],u=P[b],v=P[b+1];if((y>p[1])!=(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)i=!i}}return i}
const visibile=p=>p.punto&&(!ATTACCATI.has(p.id)||vista.zoom>3)&&misura(p)*RAD*R<26;
export function trova(x,y){const g=inverti(x,y);if(!g)return null;let t=null;
 for(const p of paesi.values())if(dentro(g,alta||bassa,p.n)){t=p.id;if(p.punto)return t}
 let m=null,md=t&&t!='_'?11:26;for(const p of paesi.values())if(visibile(p)){const q=proietta(p.lon,p.lat);if(q.z<.02)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<md){md=d;m=p.id}}
 return m||t||vicino(g,Math.min(16,R*.05))}
// tocco finito in acqua: vale l'isola o la costa più vicina, se è a un dito di distanza
function vicino([lo,la],px){const g=alta||bassa,P=g.pts,k=Math.cos(la*RAD),lim=px/R/RAD;let d=lim*lim,m=null;for(const x of g.gruppi){if(!x.n)continue;for(let a=g.inizi[x.r0],b=g.inizi[x.r1];a<b;a+=2){const v=P[a+1]-la;if(v>lim||v<-lim)continue;let u=Math.abs(P[a]-lo);if(u>180)u=360-u;u*=k;const q=u*u+v*v;if(q<d){d=q;m=ordine[x.n]}}}return m}
export const centro=id=>paesi.get(id);
export const posizione=id=>{const p=paesi.get(id);return p&&proietta(p.lon,p.lat)};

// tornando sul gioco il mondo aspetta che finisca l'animazione del telefono, poi riprende a girare; un tocco lo sveglia subito
let via=false,rientro=0;const esce=()=>{clearTimeout(rientro);via=true},rientra=()=>{clearTimeout(rientro);if(via)rientro=setTimeout(()=>{via=false;passo=0},900)};
if(navigator.maxTouchPoints){addEventListener('blur',esce);addEventListener('focus',rientra);addEventListener('pageshow',rientra)}addEventListener('pointerdown',()=>{clearTimeout(rientro);via=false},true);document.addEventListener('visibilitychange',()=>document.hidden?esce():rientra());
function ciclo(t){requestAnimationFrame(ciclo);
 if(resto){const k=Math.min(1,Math.max(0,(t-resto.t)/600)),e=(1-k)**3;ox=area.x+area.w/2+resto.x*e;oy=area.y+area.h/2+resto.y*e;if(k>=1)resto=null;sporco=true}
 if(volo){const k=Math.max(0,Math.min(1,(t-volo.t)/volo.ms)),e=k<0?0:k<.5?4*k*k*k:1-(-2*k+2)**3/2,a=volo.a;vista.lon=a.lon+volo.d*e;vista.lat=a.lat+(volo.lat-a.lat)*e;
  const alto=Math.min(1,Math.hypot(volo.d,volo.lat-a.lat)/70)*Math.log(Math.max(1,Math.min(a.zoom,volo.zoom)));vista.zoom=Math.exp(Math.log(a.zoom)+(Math.log(volo.zoom)-Math.log(a.zoom))*e-alto*Math.sin(Math.PI*e)*.8);if(k>=1)volo=null;sporco=true}
 else if(inerzia){vista.lon-=inerzia.x;vista.lat=lim(vista.lat+inerzia.y);inerzia.x*=.94;inerzia.y*=.94;if(Math.hypot(inerzia.x,inerzia.y)*R*RAD<.15)inerzia=null;sporco=true}
 // gira da solo solo a mondo intero, e riparte con calma qualche secondo dopo l'ultimo tocco
 // quando gira da solo bastano 30 disegni al secondo (gli schermi ne chiedono fino a 120), e si ferma mentre si esce dal gioco
 if(gira&&!volo&&!inerzia&&!dita.size&&vista.zoom<1.2&&t-mano>3500){if(via)return void(prima=t);if(!sporco&&t-prima<30)return;const d=Math.min(60,t-prima);passo=Math.min(1,passo+d/1400);vista.lon+=d*.0026*passo;sporco=true}else passo=0;prima=t;
 const vivo=(puntino&&t-puntino.t<700)||(su3&&(Math.abs(su3.meta-su3.h)>.004||su3.fm-su3.f>.004))||onda||scossa||scintille.length;if(!sporco&&!vivo){if(rotta&&!via&&t-primaS>30)segni(t);return}sporco=false;
 if(grigio!=grigioM){grigio+=Math.sign(grigioM-grigio)*Math.min(.06,Math.abs(grigioM-grigio));sporco=true}
 if(vista.lon>180)vista.lon-=360;if(vista.lon<-180)vista.lon+=360;disegna(t)}
const lim=v=>Math.max(-85,Math.min(85,v));
const taglia=(b,r)=>{if(r>1.2)return true;const g=r/RAD,la=vista.lat;if(b[3]<la-g||b[1]>la+g)return false;const m=Math.max(Math.abs(la-g),Math.abs(la+g));if(m>84)return true;const w=g/Math.cos(m*RAD),c=(b[0]+b[2])/2,d=Math.abs(((c-vista.lon+540)%360+360)%360-180);return d<w+(b[2]-b[0])/2};
function disegna(t){R=base()*vista.zoom;gl.viewport(0,0,cv.width,cv.height);const v=[Math.sin(vista.lon*RAD),Math.cos(vista.lon*RAD),Math.sin(vista.lat*RAD),Math.cos(vista.lat*RAD)];
 let sx=0;if(scossa){const k=(t-scossa)/420;if(k>1)scossa=0;else sx=Math.sin(k*34)*7*(1-k)}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TEX,1,gl.RGBA,gl.UNSIGNED_BYTE,colori);
 [texR,texB,texT,texS].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,x)});gl.activeTexture(gl.TEXTURE0);montagne();
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 let O=[0,0,0],Wv=[0,0],K=[0,0,0];if(onda){const k=Math.max(0,(t-onda.t)/1100);if(k>=1)onda=null;else{const q=proietta(onda.p.lon,onda.p.lat);O=[(q.x-ox)/R,(oy-q.y)/R,q.z];Wv=[Math.max(0,(1-(1-k)**2.4))*(Math.min(W,H)*.75)*onda.f/R,(1-k)**1.5*.8];K=onda.c}}
 const lo=vista.lon*RAD,la=vista.lat*RAD,N=[Math.fround(lo),lo-Math.fround(lo),Math.fround(la),la-Math.fround(la)],forza=rilievo*(1.15-.75*Math.min(1,Math.max(0,Math.log(R/2500)/Math.log(16))));
 const usa=k=>{const{p,u}=PR[k];gl.useProgram(p);gl.uniform2f(u.uC,ox*dpr+sx*dpr,(H-oy)*dpr);gl.uniform1f(u.uR,R*dpr);if(u.uV)gl.uniform4f(u.uV,...v);if(u.uN)gl.uniform4f(u.uN,...N);if(u.uG)gl.uniform1f(u.uG,grigio);if(u.uZ)gl.uniform1f(u.uZ,Math.max(0,Math.min(1,(4.5-vista.zoom)/3)));if(u.uS)gl.uniform2f(u.uS,W*dpr,H*dpr);if(u.uD)gl.uniform1f(u.uD,dpr);
  if(u.uM){gl.uniform1i(u.uM,1);gl.uniform1f(u.uE,forza);gl.uniform1f(u.uX,larga)}if(u.uQ)gl.uniform1i(u.uQ,k=='mare'?4:3);if(u.uO){gl.uniform3f(u.uO,...O);gl.uniform2f(u.uW,...Wv);gl.uniform3f(u.uK,...K)}return u};
 const diag=Math.max(Math.hypot(ox,oy),Math.hypot(W-ox,oy),Math.hypot(ox,H-oy),Math.hypot(W-ox,H-oy))/R,ang=diag>=.93?9:Math.asin(diag),g=alta&&R>560?alta:bassa;if(fine&&R>440)fine();
 const facce=g=>{gl.bindVertexArray(g.vT);for(const x of g.gruppi)if(taglia(x.box,ang))gl.drawElements(gl.TRIANGLES,x.count,gl.UNSIGNED_INT,x.start*4)};
 const tratti=g=>{gl.bindVertexArray(g.vL);const a=gl.getAttribLocation(PR.linea.p,'s'),b=gl.getAttribLocation(PR.linea.p,'t');for(const c of g.celle)if(taglia(c.box,ang)){gl.bindBuffer(gl.ARRAY_BUFFER,g.bS);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,c.start*16);gl.bindBuffer(gl.ARRAY_BUFFER,g.bT);gl.vertexAttribPointer(b,1,gl.FLOAT,false,0,c.start*4);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c.count)}};
 usa('mare');gl.bindVertexArray(vuoto);gl.drawArrays(gl.TRIANGLES,0,3);
 // bassi fondali: due veli chiari lungo le coste. Lo stencil evita che i tratti trasparenti si sommino fra loro
 const pulito=()=>{gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR)};gl.enable(gl.STENCIL_TEST);pulito();
 {const u=usa('linea'),k=Math.min(1,Math.max(.45,R/900));gl.uniform1f(u.uY,1);for(const[w,a]of[[8*k,.24],[19*k,.10]]){gl.uniform4f(u.uL,.50,.84,.90,a*(1-grigio*.75));gl.uniform1f(u.uW1,w);tratti(g)}}
 gl.disable(gl.STENCIL_TEST);let u=usa('terra');gl.uniform1i(u.uT,0);facce(g);
 if(acque){usa('lago');gl.bindVertexArray(acque.vT);gl.drawElements(gl.TRIANGLES,acque.nI,gl.UNSIGNED_INT,0)}
 gl.enable(gl.STENCIL_TEST);u=usa('linea');gl.uniform4f(u.uL,0,0,0,0);gl.uniform1f(u.uY,0);if(acque){pulito();tratti(acque)}pulito();tratti(g);gl.disable(gl.STENCIL_TEST);
 if(su3){const s=su3;s.h+=(s.meta-s.h)*.16;s.f+=(s.fm-s.f)*.08;const b=s.p.box,k=Math.cos(s.p.lat*RAD),S=Math.max(b[3]-b[1],(b[2]-b[0])*k*.75)*RAD||1;
  u=usa('alto');gl.uniform4f(u.uB,(b[0]+b[2])/2*RAD,(b[1]+b[3])/2*RAD,k*.75/S,1/S);gl.uniform1i(u.uI,2);gl.uniform1f(u.uF,s.f);gl.uniform4f(u.uT4,...s.c.map(x=>x/255),Math.min(.95,.74*s.h));gl.bindVertexArray(s.vA);gl.drawElements(gl.TRIANGLES,s.gr.count,gl.UNSIGNED_INT,s.gr.start*4);
  u=usa('linea');gl.uniform1f(u.uY,0);gl.bindVertexArray(s.vL);for(const[w,c]of[[2.8,[.035,.060,.105]],[1.3,[1,.98,.93]]]){gl.uniform4f(u.uL,...c,1);gl.uniform1f(u.uW1,w);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.nS)}}
 usa('cornice');gl.bindVertexArray(vuoto);gl.drawArrays(gl.TRIANGLES,0,3);segni(t)}
const CHINA='#0c1428';
const stella=(x,y,r,n,a,k=.45)=>{cx.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r*k:r,b=a+i*Math.PI/n;cx.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}cx.closePath()};
// la linea e l'aereo del volo, sullo strato sopra il mondo: quando si muove solo l'aereo il mondo non si ridisegna
function aereo(t){const{P,da,a}=rotta,q=P.map(([lo,la])=>proietta(lo,la)),n=P.length-1,e=t-rotta.t,giro=Math.floor(e/(VOLA+SOSTA)),x=Math.max(0,Math.min(1,(e-Math.max(0,giro)*(VOLA+SOSTA))/VOLA)),k=(x<.5?2*x*x:1-2*(1-x)**2)*n;rotta.k=k/n;
 const linea=(fine,c,w,tr)=>{cx.beginPath();let su=false;for(let i=0;i<=fine;i++){if(q[i].z<.01){su=false;continue}cx[su?'lineTo':'moveTo'](q[i].x,q[i].y);su=true}cx.setLineDash(tr||[]);cx.strokeStyle=c;cx.lineWidth=w;cx.stroke();cx.setLineDash([])};cx.lineCap='round';
 const punta=giro>0?n:Math.floor(k);linea(n,'rgba(255,246,224,.5)',1.6,[1,6]);linea(punta,CHINA,5);linea(punta,'#fff3d6',2.4);
 const testo=(p,s,sopra)=>{if(p.z<.05)return;cx.fillStyle='#fff3d6';cx.strokeStyle=CHINA;cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,4.5,0,7);cx.fill();cx.stroke();cx.font=`700 ${CAR}px Figtree,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';const w=cx.measureText(s).width/2+6,X=Math.max(area.x+w,Math.min(area.x+area.w-w,p.x)),Y=Math.max(area.y+12,Math.min(area.y+area.h-12,p.y+(sopra?-17:17)));cx.lineWidth=4;cx.strokeStyle='rgba(12,20,40,.9)';cx.strokeText(s,X,Y);cx.fillText(s,X,Y)};
 testo(q[0],da,q[0].y<=q[n].y);testo(q[n],a,q[n].y<q[0].y);
 const i=Math.min(n-1,Math.floor(k)),f=k-i,u=q[i],v=q[i+1];if(u.z<.02||v.z<.02)return;cx.save();cx.translate(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f);cx.rotate(Math.atan2(v.y-u.y,v.x-u.x));cx.scale(1.15,1.15);
 cx.beginPath();for(const[X,Y]of AEREO)cx.lineTo(X,Y);cx.closePath();cx.strokeStyle=CHINA;cx.lineWidth=4;cx.stroke();cx.fillStyle='#ffffff';cx.fill();cx.restore()}
// visto dall'alto, con il muso a destra
const AEREO=(m=>[...m,...m.slice(1,-1).reverse().map(([x,y])=>[x,-y])])([[16,0],[13,-2.2],[5,-2.4],[-3,-14],[-6.500,-14],[-2.500,-2.300],[-9.500,-1.900],[-12.500,-6],[-15,-6],[-13,0]]);
function segni(t){primaS=t;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.lineJoin='round';const ev=new Map(evidenze.map(e=>[e.id,e]));
 for(const p of paesi.values()){if(!visibile(p))continue;const q=proietta(p.lon,p.lat);if(q.z<.05)continue;const e=ev.get(p.id);
  const r=Math.min(4.6,1.9+vista.zoom*.35)+(e?2.5:0);cx.globalAlpha=Math.min(1,q.z*4);cx.fillStyle=e?e.c:grigio>.5?'#a9b6c4':'#fbf1d8';cx.strokeStyle=CHINA;cx.lineWidth=1.6;cx.beginPath();cx.arc(q.x,q.y,r,0,7);cx.fill();cx.stroke();
  }
 cx.globalAlpha=1;if(rotta)aereo(t);
 if(puntino){const p=paesi.get(puntino.id),q=proietta(p.lon,p.lat);if(q.z>.02&&misura(p)*RAD*R<60){const k=Math.max(0,Math.min(1,(t-puntino.t)/480)),b=k<.7?(k/.7)**2:1-Math.sin((k-.7)/.3*Math.PI)*.09,y=q.y-(1-b)*170,sc=k<.7?1.12:1+Math.sin((k-.7)/.3*Math.PI)*-.16;
  cx.globalAlpha=Math.min(1,Math.max(0,k*4));cx.fillStyle='rgba(12,20,40,.35)';cx.beginPath();cx.ellipse(q.x,q.y+1,9*b,4*b,0,0,7);cx.fill();cx.save();cx.translate(q.x,y);cx.scale(2-sc,sc);const g=()=>{cx.beginPath();cx.moveTo(0,0);cx.bezierCurveTo(-4,-13,-17,-19,-17,-33);cx.arc(0,-33,17,Math.PI,0);cx.bezierCurveTo(17,-19,4,-13,0,0);cx.closePath()};
  g();cx.strokeStyle=CHINA;cx.lineWidth=6;cx.stroke();cx.fillStyle=puntino.c;cx.fill();cx.save();g();cx.clip();cx.fillStyle='rgba(12,20,40,.22)';cx.beginPath();cx.arc(7,-29,22,0,7);cx.arc(-5,-35,20,0,7,true);cx.fill('evenodd');cx.restore();
  cx.fillStyle=CHINA;cx.beginPath();cx.arc(0,-33,6.5,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.ellipse(-8.5,-41,2.4,4.6,.6,0,7);cx.fill();cx.restore();cx.globalAlpha=1}}
 for(const s of scintille){s.x+=s.u;s.y+=s.v;s.v+=.2;s.u*=.985;s.a+=s.w;s.m-=s.k;if(s.m<=0)continue;cx.globalAlpha=Math.min(1,s.m*3);cx.fillStyle=s.c;cx.strokeStyle=CHINA;cx.lineWidth=3;stella(s.x,s.y,s.r*2.1,s.r>4?5:4,s.a);cx.stroke();cx.fill()}
 cx.globalAlpha=1;scintille=scintille.filter(s=>s.m>0&&s.y<H+20)}
// la sagoma di un paese, disegnata da sola (per le domande "con questa forma")
export function sagoma(id,c,colore){const p=paesi.get(id),g=bassa,gr=g.gruppi.find(x=>x.n==p.n),[x0,y0,x1,y1]=p.box,mx=(x0+x1)/2,my=(y0+y1)/2,ar={IDN:3,PHL:1.6,NZL:1.6,JPN:1.3,MYS:2.6,DNK:2,GRC:1.1}[id]||(x1-x0>18?.62:.8),dx=Math.max(x1-x0,2)*ar,dy=Math.max(y1-y0,2)*ar,b=my*RAD,anelli=[];let A=[9,9,-9,-9];
 for(let r=gr.r0;r<gr.r1;r++){const v=[];let ok=true;for(let a=g.inizi[r];a<g.inizi[r+1];a+=2){let x=g.pts[a]-mx;if(x>180)x-=360;if(x<-180)x+=360;const y=g.pts[a+1]*RAD;if(a==g.inizi[r]&&(Math.abs(x)>dx||Math.abs(g.pts[a+1]-my)>dy)){ok=false;break}x*=RAD;v.push([Math.cos(y)*Math.sin(x),Math.cos(b)*Math.sin(y)-Math.sin(b)*Math.cos(y)*Math.cos(x)])}if(!ok)continue;anelli.push(v);for(const[x,y]of v)A=[Math.min(A[0],x),Math.min(A[1],y),Math.max(A[2],x),Math.max(A[3],y)]}
 const w=c.width,h=c.height,k=Math.min(w/(A[2]-A[0]),h/(A[3]-A[1]))*.86,q=c.getContext('2d');q.clearRect(0,0,w,h);const P=new Path2D;for(const v of anelli){v.forEach(([x,y],i)=>P[i?'lineTo':'moveTo'](w/2+(x-(A[0]+A[2])/2)*k,h/2-(y-(A[1]+A[3])/2)*k));P.closePath()}
 q.lineJoin='round';q.strokeStyle=CHINA;q.save();q.translate(0,h*.03);q.lineWidth=h*.035;q.stroke(P);q.fillStyle=CHINA;q.fill(P,'evenodd');q.restore();q.lineWidth=h*.035;q.stroke(P);q.fillStyle=colore;q.fill(P,'evenodd');}

// --- dita, mouse, tastiera ---
const dita=new Map();let mosso=0,dist=0,ultimo=null;
export function ingrandisci(f,x=ox,y=oy){const p=inverti(x,y);vista.zoom=Math.max(1,Math.min(zmax(),vista.zoom*f));mano=performance.now();R=base()*vista.zoom;if(p)for(let i=0;i<3;i++){const q=inverti(x,y);if(!q)break;vista.lon+=((p[0]-q[0]+540)%360+360)%360-180;vista.lat=lim(vista.lat+p[1]-q[1])}volo=null;sporco=true}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);dita.set(e.pointerId,[e.clientX,e.clientY]);if(dita.size==1)mosso=0;else mosso=99;dist=0;inerzia=volo=null;ultimo=null;mano=performance.now();cv.classList.add('trascina')});
cv.addEventListener('pointermove',e=>{const a=dita.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mosso+=Math.hypot(dx,dy);dita.set(e.pointerId,[e.clientX,e.clientY]);if(mosso<7)return;
 const n=dita.size,k=1/(R*RAD)/n,mx=dx*k/Math.max(.3,Math.cos(vista.lat*RAD)),my=dy*k;vista.lon-=mx;vista.lat=lim(vista.lat+my);
 if(n==2){const[p,q]=[...dita.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dist)ingrandisci(d/dist,(p[0]+q[0])/2,(p[1]+q[1])/2);dist=d}else ultimo={x:mx,y:my,t:e.timeStamp};sporco=true});
const su=e=>{if(!dita.delete(e.pointerId))return;mano=performance.now();if(dita.size){dist=0;return}cv.classList.remove('trascina');if(e.type=='pointerup'&&mosso<7){suTocco(trova(e.clientX,e.clientY))}else if(ultimo&&e.timeStamp-ultimo.t<60)inerzia=ultimo};
cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
cv.addEventListener('wheel',e=>{e.preventDefault();ingrandisci(Math.exp(-e.deltaY*(e.deltaMode?.07:.0024)),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{const p=9/vista.zoom,m={ArrowLeft:[-p,0],ArrowRight:[p,0],ArrowUp:[0,p],ArrowDown:[0,-p]}[e.key];if(m){mano=performance.now();vista.lon+=m[0];vista.lat=lim(vista.lat+m[1]);sporco=true;e.preventDefault()}if(e.key=='+')ingrandisci(1.4);if(e.key=='-')ingrandisci(1/1.4)});
// se il telefono libera la memoria grafica, si riparte puliti
cv.addEventListener('webglcontextlost',()=>{PASSO('scheda grafica');window.CADE=1;location.reload()});
