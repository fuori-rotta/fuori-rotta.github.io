// Mappamondo in WebGL2, senza librerie esterne (solo earcut per riempire le forme).
import{costruisci}from'./geometria.js?v=2';
const RAD=Math.PI/180,TEX=256,ZMAX=90;
const cv=document.getElementById('globo'),sg=document.getElementById('segni'),cx=sg.getContext('2d');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
export const vista={lon:12,lat:25,zoom:1};
let W=1,H=1,dpr=1,area={x:0,y:0,w:1,h:1},R=1,ox=0,oy=0,sporco=true,gira=false,volo=null,inerzia=null;
const paesi=new Map(),colori=new Uint8Array(TEX*4);let ordine=[];
let bassa=null,alta=null,acque=null,rilievo=0;
let puntino=null,evidenze=[],suTocco=()=>{};
// isole e stati minuscoli: hanno un pallino da toccare. Quelli attaccati ad altri paesi solo da vicino.
const ATTACCATI=new Set(['SMR','MCO','LIE','AND','SGP','LUX','VAT']);
const ARCIP=new Set(['KIR','FSM','MHL','TUV','NRU','PLW','MDV','SYC','TON','WSM','COM','MUS','STP','CPV','VUT','SLB','FJI','BHS','TTO','BRN','CYP']);

const PROIEZ=`uniform vec2 uC;uniform float uR;uniform vec2 uS;uniform vec4 uV;// sinLon cosLon sinLat cosLat
vec3 ruota(vec2 g){float a=g.x,b=g.y,cb=cos(b);vec3 p=vec3(cb*sin(a),sin(b),cb*cos(a));
float x=p.x*uV.y-p.z*uV.x,z=p.x*uV.x+p.z*uV.y;return vec3(x,p.y*uV.w-z*uV.z,p.y*uV.z+z*uV.w);}
uniform float uH;
vec4 schermo(vec3 q){vec2 s=(uC+q.xy*uR+vec2(0.,uH))/uS*2.-1.;return vec4(s,0.,1.);}`;
// onda di luce che parte dal paese toccato
const ONDA=`uniform vec3 uO,uK;uniform vec2 uW;vec3 onda(vec3 q){float d=(length(q-uO)-uW.x)/(.0001+uW.x*.16+.004);return uK*exp(-d*d)*uW.y;}`;
const SH={
mare:[`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;uniform vec2 uC;uniform float uR,uD;uniform vec4 uV;out vec4 o;${ONDA}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 d=gl_FragCoord.xy-uC;float r=length(d)/uR;
vec3 c=mix(vec3(.018,.04,.115),vec3(.035,.085,.22),exp(-max(r-1.,0.)*1.6));
vec2 s=gl_FragCoord.xy/uD+vec2(atan(uV.x,uV.y)*18.,0.),k=floor(s/26.),f=fract(s/26.)-.5;float n=h(k);
vec2 j=(vec2(h(k+7.),h(k+13.))-.5)*.8;float st=smoothstep(.055*(.4+n),.0,length(f-j))*step(.62,n);c+=st*vec3(.75,.85,1.)*(n-.45);
c+=vec3(.16,.42,.95)*exp(-max(r-1.,0.)*uR/uD/22.)*.55*(.65+.35*dot(normalize(d+.001),vec2(-.6,.8)));
float bordo=smoothstep(.5,-.5,(r-1.)*uR);
if(bordo>0.){float z=sqrt(max(0.,1.-r*r));vec2 q=d/uR;float lu=clamp(dot(vec3(q,z),normalize(vec3(-.45,.6,.75))),0.,1.);
vec3 m=mix(vec3(.02,.07,.23),vec3(.07,.27,.6),lu*lu);
float y=q.y*uV.w+z*uV.z,zz=-q.y*uV.z+z*uV.w;float x=q.x*uV.y+zz*uV.x,w=-q.x*uV.x+zz*uV.y;
vec2 g=vec2(atan(x,w),asin(clamp(y,-1.,1.)))*57.29578/15.;vec2 fw=max(fwidth(g),1e-5);fw.x=min(fw.x,.2);
vec2 e=abs(fract(g-.5)-.5)/fw;float li=(1.-smoothstep(0.,uD,min(e.x,e.y)))*step(abs(g.y),5.4);m+=li*.055*z;
m+=vec3(.2,.5,1.)*pow(1.-z,3.)*.55+onda(vec3(q,z));c=mix(c,m,bordo);}
o=vec4(c,1.);}`],
terra:[`#version 300 es
precision highp float;in vec2 g;in float n;uniform sampler2D uT;${PROIEZ}flat out vec4 vc;out vec3 q;out vec2 gg;
void main(){gg=g;q=ruota(g);vc=texelFetch(uT,ivec2(int(n),0),0);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;flat in vec4 vc;in vec3 q;in vec2 gg;out vec4 o;uniform float uP,uE;uniform sampler2D uM;${ONDA}
void main(){if(q.z<0.)discard;float lu=clamp(dot(q,normalize(vec3(-.45,.6,.75))),0.,1.);
vec3 c=vc.rgb*mix(.5+.62*lu,1.,vc.a*.75);c+=vc.rgb*vc.a*uP*.22;float m=texture(uM,vec2(gg.x/6.2831853+.5,.5-gg.y/3.14159265)).r-.576;c*=1.+m*uE*(1.-vc.a*.6);
c+=vec3(.2,.45,.95)*pow(1.-q.z,3.)*.3+onda(q);o=vec4(c,1.);}`],
lago:[`#version 300 es
precision highp float;in vec2 g;in float n;${PROIEZ}uniform float uD;out vec3 q;flat out float a;
void main(){q=ruota(g);float s=300.*pow(1.28,n)*uD;a=smoothstep(s,s*1.4,uR);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;in vec3 q;flat in float a;out vec4 o;void main(){if(q.z<0.||a<.01)discard;float lu=clamp(dot(q,normalize(vec3(-.45,.6,.75))),0.,1.);
o=vec4(mix(vec3(.03,.12,.34),vec3(.07,.29,.62),lu*lu),a);}`],
// il paese scelto: sagoma che si alza, pareti ai lati, bandiera sopra
alto:[`#version 300 es
precision highp float;in vec2 g;in float k;in float n;uniform float uA;${PROIEZ}out vec3 q;out vec2 gg;flat out float l;
void main(){gg=g;q=ruota(g);l=n;vec4 p=schermo(q);p.y+=k*uA/uS.y*2.;gl_Position=p;}`,`#version 300 es
precision highp float;in vec3 q;in vec2 gg;flat in float l;out vec4 o;uniform vec4 uT4,uB;uniform float uF,uP,uQ;uniform sampler2D uG;
void main(){if(q.z<0.)discard;if(uQ<.5){o=uT4;return;}if(uQ<1.5){o=vec4(uT4.rgb*(.3+.35*l),1.);return;}
vec2 u=vec2(.5+(gg.x-uB.x)*uB.z,.5-(gg.y-uB.y)*uB.w);vec3 c=uT4.rgb;float s=fract((u.x-u.y)*.4-uP*.42);c+=(1.-uF)*vec3(.55)*smoothstep(.12,0.,abs(s-.5));
vec3 b=texture(uG,clamp(u,.004,.996)).rgb*(.94+.13*sin(u.x*9.+u.y*3.-uP*2.6));o=vec4(mix(c*.93,b,uF),1.);}`],
linea:[`#version 300 es
precision highp float;in vec2 c;in vec4 s;in float t;uniform float uD;uniform vec4 uL;${PROIEZ}out float z;flat out vec4 k;
void main(){vec3 a=ruota(s.xy),b=ruota(s.zw);vec2 d=(b.xy-a.xy)*uR;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);
float r=uR/uD,w=1.35;k=vec4(.66,.88,1.,.8);if(t<.5){w=.95;k=vec4(.02,.07,.2,.8);}
else if(t>1.5){bool lago=t>19.5;float n=t-(lago?20.:2.),s0=300.*pow(1.28,n);float a=smoothstep(s0,s0*1.4,r);w=lago?.8:mix(1.7,.8,clamp(n/9.,0.,1.))*clamp(r/s0/4.,.7,1.5);k=lago?vec4(.6,.85,1.,.5*a):vec4(.36,.74,1.,.8*a);if(a<.01){z=-1.;gl_Position=vec4(9.);return;}}
if(uL.a>0.){k=uL;w=2.;}w*=uD*.5*clamp(r/260.,.55,1.);vec3 q=mix(a,b,c.x);z=q.z;vec2 p=uC+vec2(0.,uH)+q.xy*uR+(vec2(-d.y,d.x)*c.y+d*(c.x*2.-1.)*.5)*w;
gl_Position=vec4(p/uS*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;in float z;flat in vec4 k;out vec4 o;
void main(){if(z<0.)discard;o=vec4(k.rgb,k.a*smoothstep(0.,.3,z));}`]};
const PR={};let tex,texB,texR,vuoto;
function compila([v,f]){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
function attr(p,n,dati,num,div=0){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,dati,gl.STATIC_DRAW);const l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,num,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,div);return b}

function carica(g){const q=new Float32Array([0,-1,1,-1,0,1,1,1]);
 if(g.idx.length){g.vT=gl.createVertexArray();gl.bindVertexArray(g.vT);const p=g.acqua?PR.lago:PR.terra;g.bP=attr(p,'g',g.pos,2);attr(p,'n',g.num,1);g.bI=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.bI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.idx,gl.STATIC_DRAW);g.nI=g.idx.length}
 g.vL=gl.createVertexArray();gl.bindVertexArray(g.vL);attr(PR.linea,'c',q,2);g.bS=attr(PR.linea,'s',g.seg,4,1);g.bT=attr(PR.linea,'t',g.tipo,1,1);
 gl.bindVertexArray(null);g.pos=g.num=g.idx=g.seg=g.tipo=null;return g}
const immagine=(t,f)=>{gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f==gl.NEAREST?f:gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
export function prepara(topo,ids){
 if(!gl)throw Error('webgl');for(const k in SH)PR[k]=compila(SH[k]);
 ordine=['_',...ids];bassa=costruisci(topo,ordine);
 for(const g of bassa.gruppi)paesi.set(ordine[g.n],{id:ordine[g.n],n:g.n,...g.centro});
 for(const p of paesi.values()){if(p.id!='_'&&misura(p)>=.95&&!ARCIP.has(p.id)&&(p.id=='ITA'||p.id=='MYS'||!dentro([p.lon,p.lat],bassa,p.n)))interno(p);p.punto=p.id!='_'&&(ARCIP.has(p.id)||misura(p)<.95)}
 const persi=ids.filter(i=>!paesi.has(i));if(persi.length)console.warn('senza forma',persi);
 vuoto=gl.createVertexArray();gl.bindVertexArray(vuoto);attr(PR.mare,'p',new Float32Array([-1,-1,3,-1,-1,3]),2);carica(bassa);
 tex=gl.createTexture();immagine(tex,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,TEX,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 texR=gl.createTexture();immagine(texR,gl.LINEAR);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([147]));
 texB=gl.createTexture();immagine(texB,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 pulisci();misuraSchermo();new ResizeObserver(misuraSchermo).observe(document.body);requestAnimationFrame(ciclo);
 // il dettaglio (coste fini, fiumi, laghi, montagne) arriva dopo, mentre si gioca già
 const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texR);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);rilievo=1;sporco=true};im.src='dati/rilievo.webp?v=2';
 const w=new Worker(new URL('./dettaglio.js?v=2',import.meta.url),{type:'module'});w.onmessage=({data:d})=>{if(d.errore)return console.warn(d.errore);if(d.acqua)acque=carica(d);else alta=carica(d);sporco=true;if(alta&&acque)w.terminate()};w.onerror=e=>console.warn('dettaglio',e.message);w.postMessage(ordine)}
export const dettaglio=()=>!!(alta&&acque&&rilievo);
// se il centro cade fuori dal paese (forme strette o a mezzaluna) si cerca il punto più interno
function interno(p){const[x0,y0,x1,y1]=p.box,k=Math.cos(p.lat*RAD),g=bassa.gruppi.find(g=>g.n==p.n),P=bassa.pts;let m=-1,s=[p.lon,p.lat];
 for(let i=1;i<30;i++)for(let j=1;j<30;j++){const c=[x0+(x1-x0)*i/30,y0+(y1-y0)*j/30];if(!dentro(c,bassa,p.n))continue;let d=1e9;for(let a=bassa.inizi[g.r0];a<bassa.inizi[g.r1];a+=2)d=Math.min(d,((P[a]-c[0])*k)**2+(P[a+1]-c[1])**2);if(d>m){m=d;s=c}}p.lon=s[0];p.lat=s[1]}
function misura(p){const b=p.box;return Math.max((b[2]-b[0])*Math.cos(p.lat*RAD),b[3]-b[1])}

// --- il paese scelto si alza dalla mappa ---
let su3=null,onda=null,raggio=null,scintille=[],scossa=0;
export function alza(id,c){const p=paesi.get(id);if(!p)return;if(su3)butta(su3);const g=alta||bassa,gr=g.gruppi.find(x=>x.n==p.n),P=g.pts,w=[],s=[];
 for(let r=gr.r0;r<gr.r1;r++){const a0=g.inizi[r],a1=g.inizi[r+1];for(let a=a0,b=a1-2;a<a1;b=a,a+=2){const x=P[b]*RAD,y=P[b+1]*RAD,u=P[a]*RAD,v=P[a+1]*RAD,l=Math.hypot(u-x,v-y)||1,o=.5+.5*(v-y)/l*(g.verso||1);w.push(x,y,0,o,u,v,0,o,u,v,1,o,x,y,0,o,u,v,1,o,x,y,1,o);s.push(x,y,u,v)}}
 su3={id,p,g,gr,h:0,meta:1,f:0,fm:0,c:hex(c),vita:performance.now(),nW:w.length/4,nS:s.length/4};
 su3.vW=gl.createVertexArray();gl.bindVertexArray(su3.vW);const b=su3.bW=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(w),gl.STATIC_DRAW);
 for(const[n,k,of]of[['g',2,0],['k',1,8],['n',1,12]]){const l=gl.getAttribLocation(PR.alto.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,16,of)}
 su3.vA=gl.createVertexArray();gl.bindVertexArray(su3.vA);gl.bindBuffer(gl.ARRAY_BUFFER,g.bP);const l=gl.getAttribLocation(PR.alto.p,'g');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.bI);
 su3.vL=gl.createVertexArray();gl.bindVertexArray(su3.vL);attr(PR.linea,'c',new Float32Array([0,-1,1,-1,0,1,1,1]),2);su3.bS=attr(PR.linea,'s',new Float32Array(s),4,1);gl.bindVertexArray(null);sporco=true}
const butta=o=>{for(const k of['vW','vA','vL'])gl.deleteVertexArray(o[k]);gl.deleteBuffer(o.bW);gl.deleteBuffer(o.bS)};
export function abbassa(){if(su3)butta(su3);su3=null;sporco=true}
export function tinta(c,spinta=0){if(su3){su3.c=hex(c);su3.h+=spinta}if(puntino)puntino.c=c;sporco=true}
export function affonda(){if(su3)su3.meta=.12;scossa=performance.now();sporco=true}
export async function bandiera(url){const o=su3;if(!o)return;try{const t=(await(await fetch(url)).text()).replace('<svg ','<svg width="640" height="480" '),u=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'})),i=new Image(640,480);i.src=u;await i.decode();const c=document.createElement('canvas');c.width=640;c.height=480;c.getContext('2d').drawImage(i,0,0,640,480);URL.revokeObjectURL(u);if(o!=su3)return;
 gl.bindTexture(gl.TEXTURE_2D,texB);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);o.fm=1;sporco=true}catch(e){console.warn('bandiera',e)}}
export function lancia(id,c,forza=1){const p=paesi.get(id);if(!p)return;onda={p,c:hex(c).map(v=>v/255),t:performance.now(),f:forza};raggio={p,c,t:performance.now(),f:forza};sporco=true}
export function scoppia(id,cc,n){const q=posizione(id);if(!q)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=2+Math.random()*7;scintille.push({x:q.x,y:q.y-18,u:Math.cos(a)*v,v:Math.sin(a)*v-4.5,c:cc[i%cc.length],r:2+Math.random()*4,a:Math.random()*6,w:(Math.random()-.5)*.4,m:1,k:.009+Math.random()*.012})}sporco=true}

const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function pulisci(){abbassa();ordine.forEach((id,n)=>{const v=(n*37%11)/10;colori.set(n?[34+v*22,112+v*34,158+v*30,0]:[58,78,112,0],n*4)});evidenze=[];sporco=true}
export function colora(id,c,luce=1){const p=paesi.get(id);if(!p)return;colori.set([...hex(c),luce*255],p.n*4);evidenze=evidenze.filter(e=>e.id!=id);evidenze.push({id,c,luce});sporco=true}
export function segna(id,c){puntino=id?{id,c,t:performance.now()}:null;sporco=true}
export function ruotaDaSolo(b){gira=b;sporco=true}
export function alTocco(f){suTocco=f}
export function zona(r){area=r;aggiornaCentro();sporco=true}
export function vola(id,ms=1100){const p=paesi.get(id);if(!p)return;const m=Math.max(misura(p),.05);verso(p.lon,p.lat,Math.min(p.punto?16:7,Math.max(1.15,38/m)),ms)}
export function verso(lon,lat,zoom,ms=1100){const d=((lon-vista.lon+540)%360+360)%360-180;volo={t:performance.now(),ms,a:{...vista},d,lat,zoom};inerzia=null;sporco=true}
function misuraSchermo(){dpr=Math.min(devicePixelRatio||1,2.5);W=innerWidth;H=innerHeight;for(const c of[cv,sg]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}aggiornaCentro();sporco=true;dispatchEvent(new Event('globo-misura'))}
function aggiornaCentro(){ox=area.x+area.w/2;oy=area.y+area.h/2}
const base=()=>Math.min(area.w,area.h)*.47;
function proietta(lon,lat){const a=(lon-vista.lon)*RAD,b=lat*RAD,c=vista.lat*RAD,k=Math.cos(b)*Math.cos(a);return{x:ox+R*Math.cos(b)*Math.sin(a),y:oy-R*(Math.sin(b)*Math.cos(c)-k*Math.sin(c)),z:Math.sin(b)*Math.sin(c)+k*Math.cos(c)}}
function inverti(x,y){const u=(x-ox)/R,v=(oy-y)/R,r=u*u+v*v;if(r>1)return null;const z=Math.sqrt(1-r),c=vista.lat*RAD,yy=v*Math.cos(c)+z*Math.sin(c),zz=z*Math.cos(c)-v*Math.sin(c);let l=vista.lon+Math.atan2(u,zz)/RAD;return[((l+540)%360+360)%360-180,Math.asin(Math.max(-1,Math.min(1,yy)))/RAD]}
function dentro(p,g,n){const G=g.gruppi.find(x=>x.n==n),P=g.pts;if(!G||p[1]<G.box[1]||p[1]>G.box[3])return false;let i=false;
 for(let r=G.r0;r<G.r1;r++){const a0=g.inizi[r],a1=g.inizi[r+1];for(let a=a0,b=a1-2;a<a1;b=a,a+=2){const x=P[a],y=P[a+1],u=P[b],v=P[b+1];if((y>p[1])!=(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)i=!i}}return i}
const visibile=p=>p.punto&&(!ATTACCATI.has(p.id)||vista.zoom>3);
export function trova(x,y){const g=inverti(x,y);if(!g)return null;let t=null;
 for(const p of paesi.values())if(dentro(g,alta||bassa,p.n)){t=p.id;if(p.punto)return t}
 let m=null,md=t&&t!='_'?11:26;for(const p of paesi.values())if(visibile(p)){const q=proietta(p.lon,p.lat);if(q.z<.02)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<md){md=d;m=p.id}}
 return m||t}
export const centro=id=>paesi.get(id);
export const posizione=id=>{const p=paesi.get(id);return p&&proietta(p.lon,p.lat)};

function ciclo(t){requestAnimationFrame(ciclo);
 if(volo){const k=Math.max(0,Math.min(1,(t-volo.t)/volo.ms)),e=k<0?0:k<.5?4*k*k*k:1-(-2*k+2)**3/2,a=volo.a;vista.lon=a.lon+volo.d*e;vista.lat=a.lat+(volo.lat-a.lat)*e;
  const alto=Math.min(1,Math.hypot(volo.d,volo.lat-a.lat)/70)*Math.log(Math.max(1,Math.min(a.zoom,volo.zoom)));vista.zoom=Math.exp(Math.log(a.zoom)+(Math.log(volo.zoom)-Math.log(a.zoom))*e-alto*Math.sin(Math.PI*e)*.8);if(k>=1)volo=null;sporco=true}
 else if(inerzia){vista.lon-=inerzia.x;vista.lat=lim(vista.lat+inerzia.y);inerzia.x*=.94;inerzia.y*=.94;if(Math.hypot(inerzia.x,inerzia.y)*R*RAD<.15)inerzia=null;sporco=true}
 if(gira&&!volo&&!dita.size){vista.lon+=.055;sporco=true}
 const vivo=puntino||su3||onda||raggio||scintille.length||evidenze.some(e=>e.luce>=1);if(!sporco&&!vivo)return;sporco=false;
 if(vista.lon>180)vista.lon-=360;if(vista.lon<-180)vista.lon+=360;disegna(t)}
const lim=v=>Math.max(-85,Math.min(85,v));
const taglia=(b,r)=>{if(r>1.2)return true;const g=r/RAD,la=vista.lat;if(b[3]<la-g||b[1]>la+g)return false;const m=Math.max(Math.abs(la-g),Math.abs(la+g));if(m>84)return true;const w=g/Math.cos(m*RAD),c=(b[0]+b[2])/2,d=Math.abs(((c-vista.lon+540)%360+360)%360-180);return d<w+(b[2]-b[0])/2};
function disegna(t){R=base()*vista.zoom;gl.viewport(0,0,cv.width,cv.height);const v=[Math.sin(vista.lon*RAD),Math.cos(vista.lon*RAD),Math.sin(vista.lat*RAD),Math.cos(vista.lat*RAD)];
 let sx=0;if(scossa){const k=(t-scossa)/420;if(k>1)scossa=0;else sx=Math.sin(k*34)*7*(1-k)}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TEX,1,gl.RGBA,gl.UNSIGNED_BYTE,colori);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texR);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texB);gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 let O=[0,0,0],Wv=[0,0],K=[0,0,0];if(onda){const k=Math.max(0,(t-onda.t)/1100);if(k>=1)onda=null;else{const q=proietta(onda.p.lon,onda.p.lat);O=[(q.x-ox)/R,(oy-q.y)/R,q.z];Wv=[Math.max(0,(1-(1-k)**2.4))*(Math.min(W,H)*.75)*onda.f/R,(1-k)**1.5*.85];K=onda.c}}
 const usa=k=>{const{p,u}=PR[k];gl.useProgram(p);gl.uniform2f(u.uC,ox*dpr+sx*dpr,(H-oy)*dpr);gl.uniform1f(u.uR,R*dpr);gl.uniform4f(u.uV,...v);if(u.uS)gl.uniform2f(u.uS,W*dpr,H*dpr);if(u.uD)gl.uniform1f(u.uD,dpr);if(u.uH)gl.uniform1f(u.uH,0);
  if(u.uO){gl.uniform3f(u.uO,...O);gl.uniform2f(u.uW,...Wv);gl.uniform3f(u.uK,...K)}return u};
 const diag=Math.max(Math.hypot(ox,oy),Math.hypot(W-ox,oy),Math.hypot(ox,H-oy),Math.hypot(W-ox,H-oy))/R,ang=diag>=.93?9:Math.asin(diag),g=alta&&R>560?alta:bassa;
 const facce=g=>{gl.bindVertexArray(g.vT);for(const x of g.gruppi)if(taglia(x.box,ang))gl.drawElements(gl.TRIANGLES,x.count,gl.UNSIGNED_INT,x.start*4)};
 const tratti=g=>{gl.bindVertexArray(g.vL);const a=gl.getAttribLocation(PR.linea.p,'s'),b=gl.getAttribLocation(PR.linea.p,'t');for(const c of g.celle)if(taglia(c.box,ang)){gl.bindBuffer(gl.ARRAY_BUFFER,g.bS);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,c.start*16);gl.bindBuffer(gl.ARRAY_BUFFER,g.bT);gl.vertexAttribPointer(b,1,gl.FLOAT,false,0,c.start*4);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c.count)}};
 usa('mare');gl.bindVertexArray(vuoto);gl.drawArrays(gl.TRIANGLES,0,3);
 let u=usa('terra');gl.uniform1f(u.uP,.5+.5*Math.sin(t/420));gl.uniform1i(u.uT,0);gl.uniform1i(u.uM,1);gl.uniform1f(u.uE,rilievo*Math.min(2,1.1+R/900)*Math.max(.45,1-R/14000));facce(g);
 if(acque){usa('lago');gl.bindVertexArray(acque.vT);gl.drawElements(gl.TRIANGLES,acque.nI,gl.UNSIGNED_INT,0)}
 u=usa('linea');gl.uniform4f(u.uL,0,0,0,0);if(acque)tratti(acque);tratti(g);
 if(su3){const s=su3;s.h+=(s.meta-s.h)*.13;s.f+=(s.fm-s.f)*.07;const a=Math.min(24,10+misura(s.p)*RAD*R*.07)*s.h*dpr,b=s.p.box,k=Math.cos(s.p.lat*RAD),S=Math.max(b[3]-b[1],(b[2]-b[0])*k*.75)*RAD||1;
  u=usa('alto');gl.uniform4f(u.uB,(b[0]+b[2])/2*RAD,(b[1]+b[3])/2*RAD,k*.75/S,1/S);gl.uniform1i(u.uG,2);gl.uniform1f(u.uP,(t-s.vita)/1000);gl.uniform1f(u.uF,s.f);const c=s.c.map(x=>x/255),K1=gl.getAttribLocation(PR.alto.p,'k'),N1=gl.getAttribLocation(PR.alto.p,'n');
  const cima=()=>{gl.bindVertexArray(s.vA);gl.vertexAttrib1f(K1,0);gl.vertexAttrib1f(N1,1);gl.drawElements(gl.TRIANGLES,s.gr.count,gl.UNSIGNED_INT,s.gr.start*4)};
  gl.uniform1f(u.uQ,0);gl.uniform4f(u.uT4,0,.02,.08,.45);gl.uniform1f(u.uH,-a*.45);cima();gl.uniform1f(u.uH,0);
  gl.uniform1f(u.uQ,1);gl.uniform4f(u.uT4,...c,1);gl.uniform1f(u.uA,a);gl.bindVertexArray(s.vW);gl.drawArrays(gl.TRIANGLES,0,s.nW);
  gl.uniform1f(u.uQ,2);gl.uniform1f(u.uH,a);cima();
  u=usa('linea');gl.uniform4f(u.uL,...c.map(x=>s.f>.4?x:Math.min(1,x*.4+.6)),1);gl.uniform1f(u.uH,a);gl.bindVertexArray(s.vL);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.nS);s.alto=a/dpr}
 segni(t)}
function segni(t){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);const ev=new Map(evidenze.map(e=>[e.id,e]));
 for(const p of paesi.values()){if(!visibile(p))continue;const q=proietta(p.lon,p.lat);if(q.z<.05)continue;const e=ev.get(p.id);if(!e&&misura(p)*RAD*R>26)continue;
  const r=Math.min(5,1.9+vista.zoom*.45)+(e?2:0);cx.globalAlpha=Math.min(1,q.z*3);cx.fillStyle=e?e.c:'#a9dcff';cx.beginPath();cx.arc(q.x,q.y,r,0,7);cx.fill();
  if(e||vista.zoom>2){cx.lineWidth=1.3;cx.strokeStyle=cx.fillStyle;cx.globalAlpha*=.55;cx.beginPath();cx.arc(q.x,q.y,r+4,0,7);cx.stroke()}}
 cx.globalAlpha=1;
 if(puntino){const p=paesi.get(puntino.id),q=proietta(p.lon,p.lat);if(su3&&su3.id==p.id)q.y-=su3.alto||0;if(q.z>.02){const k=Math.max(0,Math.min(1,(t-puntino.t)/480)),b=k<.7?(k/.7)**2:1-Math.sin((k-.7)/.3*Math.PI)*.09,y=q.y-(1-b)*170;
  if(k>=.7){const o=((t-puntino.t-330)%1700)/1700;cx.strokeStyle=puntino.c;cx.lineWidth=2.5;cx.globalAlpha=(1-o)*.8;cx.beginPath();cx.ellipse(q.x,q.y,6+o*34,(6+o*34)*.55,0,0,7);cx.stroke()}
  cx.globalAlpha=Math.min(1,Math.max(0,k*4));cx.fillStyle=puntino.c;cx.strokeStyle='#0a1533';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(q.x,y);cx.bezierCurveTo(q.x-4,y-13,q.x-15,y-18,q.x-15,y-30);cx.arc(q.x,y-30,15,Math.PI,0);cx.bezierCurveTo(q.x+15,y-18,q.x+4,y-13,q.x,y);cx.stroke();cx.fill();
  cx.fillStyle='#0a1533';cx.beginPath();cx.arc(q.x,y-30,5.5,0,7);cx.fill();cx.globalAlpha=1}}
 if(raggio){const k=Math.max(0,(t-raggio.t)/900),q=proietta(raggio.p.lon,raggio.p.lat);if(k>=1)raggio=null;else if(q.z>0){const w=(10+26*Math.sin(Math.min(1,k*2.2)*1.57))*raggio.f,g=cx.createLinearGradient(0,q.y,0,q.y-H*.7);g.addColorStop(0,raggio.c);g.addColorStop(1,'transparent');cx.globalCompositeOperation='lighter';cx.globalAlpha=(1-k)**1.6*.75;cx.fillStyle=g;cx.beginPath();cx.moveTo(q.x-w*.3,q.y);cx.lineTo(q.x-w,q.y-H*.7);cx.lineTo(q.x+w,q.y-H*.7);cx.lineTo(q.x+w*.3,q.y);cx.fill();cx.globalCompositeOperation='source-over';cx.globalAlpha=1}}
 for(const s of scintille){s.x+=s.u;s.y+=s.v;s.v+=.2;s.u*=.985;s.a+=s.w;s.m-=s.k;if(s.m<=0)continue;cx.save();cx.globalAlpha=Math.min(1,s.m*2);cx.translate(s.x,s.y);cx.rotate(s.a);cx.fillStyle=s.c;cx.fillRect(-s.r,-s.r*.55,s.r*2,s.r*1.1);cx.restore()}
 scintille=scintille.filter(s=>s.m>0&&s.y<H+20)}

// --- dita, mouse, tastiera ---
const dita=new Map();let mosso=0,dist=0,ultimo=null;
export function ingrandisci(f,x=ox,y=oy){const p=inverti(x,y);vista.zoom=Math.max(1,Math.min(ZMAX,vista.zoom*f));R=base()*vista.zoom;if(p)for(let i=0;i<3;i++){const q=inverti(x,y);if(!q)break;vista.lon+=((p[0]-q[0]+540)%360+360)%360-180;vista.lat=lim(vista.lat+p[1]-q[1])}volo=null;sporco=true}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);dita.set(e.pointerId,[e.clientX,e.clientY]);if(dita.size==1)mosso=0;else mosso=99;dist=0;inerzia=volo=null;ultimo=null;cv.classList.add('trascina')});
cv.addEventListener('pointermove',e=>{const a=dita.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mosso+=Math.hypot(dx,dy);dita.set(e.pointerId,[e.clientX,e.clientY]);if(mosso<7)return;
 const n=dita.size,k=1/(R*RAD)/n,mx=dx*k/Math.max(.3,Math.cos(vista.lat*RAD)),my=dy*k;vista.lon-=mx;vista.lat=lim(vista.lat+my);
 if(n==2){const[p,q]=[...dita.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dist)ingrandisci(d/dist,(p[0]+q[0])/2,(p[1]+q[1])/2);dist=d}else ultimo={x:mx,y:my,t:e.timeStamp};sporco=true});
const su=e=>{if(!dita.delete(e.pointerId))return;if(dita.size){dist=0;return}cv.classList.remove('trascina');if(e.type=='pointerup'&&mosso<7){suTocco(trova(e.clientX,e.clientY))}else if(ultimo&&e.timeStamp-ultimo.t<60)inerzia=ultimo};
cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
cv.addEventListener('wheel',e=>{e.preventDefault();ingrandisci(Math.exp(-e.deltaY*(e.deltaMode?.05:.0016)),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{const p=9/vista.zoom,m={ArrowLeft:[-p,0],ArrowRight:[p,0],ArrowUp:[0,p],ArrowDown:[0,-p]}[e.key];if(m){vista.lon+=m[0];vista.lat=lim(vista.lat+m[1]);sporco=true;e.preventDefault()}if(e.key=='+')ingrandisci(1.4);if(e.key=='-')ingrandisci(1/1.4)});
// se il telefono libera la memoria grafica, si riparte puliti
cv.addEventListener('webglcontextlost',()=>location.reload());
