// Mappamondo in WebGL2, senza librerie esterne (solo earcut per riempire le forme).
import{costruisci}from'./geometria.js?v=10';
const RAD=Math.PI/180,TEX=256,ZMAX=90;
const cv=document.getElementById('globo'),sg=document.getElementById('segni'),cx=sg.getContext('2d');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
export const vista={lon:12,lat:25,zoom:1};
let W=1,H=1,dpr=1,area={x:0,y:0,w:1,h:1},R=1,ox=0,oy=0,sporco=true,gira=false,volo=null,inerzia=null;
const paesi=new Map(),colori=new Uint8Array(TEX*4);let ordine=[];
let bassa=null,alta=null,acque=null,rilievo=0;
let puntino=null,evidenze=[],suTocco=()=>{};
// isole e stati minuscoli: hanno un pallino da toccare. Quelli attaccati ad altri paesi solo da vicino.
const ATTACCATI=new Set(['SMR','MCO','LIE','AND','SGP','LUX','VAT','GIB','HKG','MAC','MAF','SXM','BLM','AIA','JEY','GGY','VGB','VIR','MSR']);
const ARCIP=new Set(['KIR','FSM','MHL','TUV','NRU','PLW','MDV','SYC','TON','WSM','COM','MUS','STP','CPV','VUT','SLB','FJI','BHS','TTO','BRN','CYP']);

const PROIEZ=`uniform vec2 uC;uniform float uR;uniform vec2 uS;uniform vec4 uV;// sinLon cosLon sinLat cosLat
vec3 ruota(vec2 g){float a=g.x,b=g.y,cb=cos(b);vec3 p=vec3(cb*sin(a),sin(b),cb*cos(a));
float x=p.x*uV.y-p.z*uV.x,z=p.x*uV.x+p.z*uV.y;return vec3(x,p.y*uV.w-z*uV.z,p.y*uV.z+z*uV.w);}
uniform float uH;
vec4 schermo(vec3 q){vec2 s=(uC+q.xy*uR+vec2(0.,uH))/uS*2.-1.;return vec4(s,0.,1.);}`;
// onda di luce che parte dal paese toccato
const ONDA=`uniform vec3 uO,uK;uniform vec2 uW;vec3 onda(vec3 q){float d=(length(q-uO)-uW.x)/(.0001+uW.x*.16+.004);return uK*smoothstep(1.,.86,abs(d))*uW.y*.6;}`;
// --- lo stile fumetto: luce a gradini, retino a puntini, contorni a china ---
const FUMO=`const vec3 LU=vec3(-.5013,.6216,.6016);const vec3 CHINA=vec3(.045,.075,.15);
float retino(vec2 f,float p){vec2 c=fract(mat2(.7071,.7071,-.7071,.7071)*f/p)-.5;return length(c)*1.45;}
float puntini(float t,vec2 f,float p){float a=1.6/p;return smoothstep(a,-a,retino(f,p)-t*1.15+.06);}
float ombra(float lu,float s,float w,vec2 f,float p){return puntini(clamp((s+w-lu)/(2.*w),0.,1.),f,p);}`;
const SH={
mare:[`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;uniform vec2 uC,uS;uniform float uR,uD,uG,uZ;uniform vec4 uV;out vec4 o;${ONDA}${FUMO}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 f=gl_FragCoord.xy,d=f-uC;float l=length(d),r=l/uR,y=f.y/uS.y;
// cielo: raggi da fumetto, retino magenta e stelle a quattro punte
vec3 c=mix(vec3(.05,.30,.42),vec3(.045,.10,.22),smoothstep(-.1,.85,y));
float gi=atan(uV.x,uV.y),a=(atan(d.y,d.x)+gi*.5)*14./6.2831853,e=abs(fract(a)-.5),w=14./6.2831853/max(l,1.);c*=mix(1.,1.23,smoothstep(.25-w,.25+w,e));
c=mix(c,vec3(.10,.50,.58),.55*puntini(clamp(.62-y*1.25,0.,.8),f,15.*uD));
c=mix(c,vec3(.10,.21,.40),.7*puntini(clamp(y*1.2-.72,0.,.6),f,15.*uD));
vec2 s=f/uD+vec2(gi*30.,0.),k=floor(s/92.),g=s-(k+.5)*92.-(vec2(h(k+7.),h(k+13.))-.5)*50.;float n=h(k),st=sqrt(abs(g.x))+sqrt(abs(g.y)),z0=2.+n*2.4;
if(n>.42)c=mix(c,n>.8?vec3(1.,.85,.3):vec3(1.,.97,.9),smoothstep(z0+.35,z0-.1,st));
float px=(r-1.)*uR/uD;c=mix(c,vec3(.45,.80,.95),.25*smoothstep(25.,24.,px));c=mix(c,vec3(.93,.96,.95),smoothstep(11.,10.,px));
if(r<1.01){float z=sqrt(max(0.,1.-r*r));vec3 q=vec3(d/uR,z);float lu=dot(q,LU);
vec3 m=vec3(.05,.46,.66);m=mix(m,vec3(.035,.29,.50),ombra(lu,.2,.15,f,7.*uD));m=mix(m,vec3(.09,.56,.74),smoothstep(.86,.862,lu)*uZ);
float Y=q.y*uV.w+z*uV.z,zz=-q.y*uV.z+z*uV.w;vec2 G=vec2(atan(q.x*uV.y+zz*uV.x,-q.x*uV.x+zz*uV.y),asin(clamp(Y,-1.,1.)))*57.29578;
// ondine disegnate a mano sul mare
float pa=7./exp2(floor(log2(max(uR/uD/420.,1.))));vec2 ce=G/vec2(pa*1.5,pa),ki=floor(ce);ce=fract(ce)-.5;float hn=h(ki+3.);
if(hn>.6&&abs(G.y)<66.){ce.x+=(h(ki+9.)-.5)*.3;ce.y+=(h(ki+5.)-.5)*.4;float t=abs(ce.y-.055*cos(ce.x*26.)),q1=.028*smoothstep(.27,.12,abs(ce.x)),aa=max(fwidth(G.y)/pa,.002);
m=mix(m,vec3(.72,1.,.98),.75*smoothstep(q1+aa,q1-aa*.3,t)*step(abs(ce.x),.27)*smoothstep(.35,.5,z));}
// riflesso lucido
vec2 b=q.xy-vec2(-.56,.6);b=vec2(b.x*.7071+b.y*.7071,-b.x*.7071+b.y*.7071);float ri=length(b/vec2(.17,.052)),ab=2./(uR*.05);m=mix(m,vec3(.93,1.,1.),uZ*.9*smoothstep(1.+ab,1.-ab,ri));
m=mix(m,m*vec3(.55,.62,.72),uG*.75);m+=onda(q);c=mix(c,m,smoothstep(.5,-.5,(r-1.)*uR));}
o=vec4(c,1.);}`],
terra:[`#version 300 es
precision highp float;in vec2 g;in float n;uniform sampler2D uT;${PROIEZ}flat out vec4 vc;out vec3 q;out vec2 gg;
void main(){gg=g;q=ruota(g);vc=texelFetch(uT,ivec2(int(n),0),0);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;flat in vec4 vc;in vec3 q;in vec2 gg;out vec4 o;uniform float uP,uE,uD,uG,uZ;uniform sampler2D uM;${ONDA}${FUMO}
void main(){float m=(texture(uM,vec2(gg.x/6.2831853+.5,.5-gg.y/3.14159265)).r-.576)*uE,aa=fwidth(m)*.8+.006;if(q.z<0.)discard;vec2 f=gl_FragCoord.xy;float lu=dot(q,LU),acc=step(.02,vc.a);
vec3 b=mix(vc.rgb,mix(vec3(.52,.59,.67),vc.rgb,.08),uG*(1.-acc)),c=b;
c=mix(c,min(b*1.07+vec3(.10,.09,.04),1.),.8*smoothstep(.052-aa,.052+aa,m));c=mix(c,b*vec3(.74,.75,.80),.85*smoothstep(.052-aa,.052+aa,-m));
c=mix(c,c*vec3(.72,.60,.62)+vec3(.0,.01,.07),ombra(lu,.2,.15,f,7.*uD)*(1.-acc*.6));c=mix(c,min(c*1.06+.05,1.),smoothstep(.86,.862,lu)*uZ);
c=mix(c,vec3(1.),vc.a*uP*.22)+onda(q);o=vec4(c,1.);}`],
lago:[`#version 300 es
precision highp float;in vec2 g;in float n;${PROIEZ}uniform float uD;out vec3 q;flat out float a;
void main(){q=ruota(g);float s=300.*pow(1.28,n)*uD;a=smoothstep(s,s*1.4,uR);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;in vec3 q;flat in float a;out vec4 o;void main(){if(q.z<0.||a<.01)discard;o=vec4(.10,.56,.76,a);}`],
// il paese scelto: sagoma che si alza, pareti ai lati, bandiera sopra
alto:[`#version 300 es
precision highp float;in vec2 g;in float k;in float n;uniform float uA;${PROIEZ}out vec3 q;out vec2 gg;flat out float l;
void main(){gg=g;q=ruota(g);l=n;vec4 p=schermo(q);p.y+=k*uA/uS.y*2.;gl_Position=p;}`,`#version 300 es
precision highp float;in vec3 q;in vec2 gg;flat in float l;out vec4 o;uniform vec4 uT4,uB;uniform float uF,uP,uQ,uD;uniform sampler2D uG;${FUMO}
void main(){if(q.z<0.)discard;if(uQ<.5){o=uT4;return;}if(uQ<1.5){o=vec4(uT4.rgb*(l>.62?vec3(.76,.77,.82):l>.36?vec3(.57,.58,.66):vec3(.38,.40,.50)),1.);return;}
vec2 u=vec2(.5+(gg.x-uB.x)*uB.z,.5-(gg.y-uB.y)*uB.w);float s=fract((u.x-u.y)*1.6-uP*.45);vec3 c=mix(uT4.rgb,uT4.rgb*vec3(.88,.89,.93),step(.5,s));c=mix(c,vec3(1.),.8*puntini(clamp(.55-u.y*.9,0.,.6),gl_FragCoord.xy,8.*uD));
vec3 b=texture(uG,clamp(u,.004,.996)).rgb;float o1=sin(u.x*9.+u.y*3.-uP*2.6);b=o1>.35?min(b*1.05+.06,1.):o1<-.55?b*vec3(.80,.82,.88):b;o=vec4(mix(c,b,uF),1.);}`],
linea:[`#version 300 es
precision highp float;in vec2 c;in vec4 s;in float t;uniform float uD,uW1;uniform vec4 uL;${PROIEZ}out float z;flat out vec4 k;
void main(){vec3 a=ruota(s.xy),b=ruota(s.zw);vec2 d=(b.xy-a.xy)*uR;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);
float r=uR/uD,w=2.9;k=vec4(.045,.075,.15,1.);if(t<.5)w=1.9;
else if(t>1.5){bool lago=t>19.5;float n=t-(lago?20.:2.),s0=300.*pow(1.28,n);float a=smoothstep(s0,s0*1.4,r);w=lago?1.9:mix(2.6,1.4,clamp(n/9.,0.,1.))*clamp(r/s0/4.,.7,1.5);k=lago?vec4(.045,.075,.15,a):vec4(.07,.42,.68,a);if(a<.01){z=-1.;gl_Position=vec4(9.);return;}}
if(uL.a>0.){k=uL;w=uW1;if(uW1>9.5&&(t<.5||t>1.5)){z=-1.;gl_Position=vec4(9.);return;}}w*=uD*.5*clamp(r/420.,.5,1.);vec3 q=mix(a,b,c.x);z=q.z;vec2 p=uC+vec2(0.,uH)+q.xy*uR+(vec2(-d.y,d.x)*c.y+d*(c.x*2.-1.)*.6)*w;
gl_Position=vec4(p/uS*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;in float z;flat in vec4 k;uniform vec2 uC;uniform float uR,uH;out vec4 o;
void main(){if(z<0.||(uH==0.&&distance(gl_FragCoord.xy,uC)>uR))discard;o=k;}`],
// bordo del globo a china, con luce e ombra a falce
cornice:[`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;uniform vec2 uC;uniform float uR,uD;out vec4 o;${FUMO}
void main(){vec2 q=(gl_FragCoord.xy-uC)/uR;float r=length(q),a=1.5/uR,e=abs(r-1.)*uR/uD;if(r>1.+4.*uD/uR)discard;
float om=smoothstep(.94-a,.94+a,length(q-vec2(-.05,.065)))*.30,lu=smoothstep(.974-a,.974+a,length(q-vec2(.022,-.03)))*.5;if(r>1.)om=lu=0.;
o=om>lu?vec4(CHINA,om):vec4(1.,1.,1.,lu);float i=smoothstep(2.9,2.2,e);o=mix(o,vec4(CHINA,1.),i);if(o.a<.004)discard;}`]};
const PR={};let tex,texB,texR,vuoto;
function compila([v,f]){const p=gl.createProgram();gl.bindAttribLocation(p,0,'p');for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
function attr(p,n,dati,num,div=0){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,dati,gl.STATIC_DRAW);const l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,num,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,div);return b}

function carica(g){const q=new Float32Array([0,-1,1,-1,0,1,1,1]);
 if(g.idx.length){g.vT=gl.createVertexArray();gl.bindVertexArray(g.vT);const p=g.acqua?PR.lago:PR.terra;g.bP=attr(p,'g',g.pos,2);attr(p,'n',g.num,1);g.bI=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.bI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.idx,gl.STATIC_DRAW);g.nI=g.idx.length}
 g.vL=gl.createVertexArray();gl.bindVertexArray(g.vL);attr(PR.linea,'c',q,2);g.bS=attr(PR.linea,'s',g.seg,4,1);g.bT=attr(PR.linea,'t',g.tipo,1,1);
 gl.bindVertexArray(null);g.pos=g.num=g.idx=g.seg=g.tipo=null;return g}
const immagine=(t,f)=>{gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f==gl.NEAREST?f:gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
export function prepara(topo,ids,tinte){
 if(!gl)throw Error('webgl');for(const k in SH)PR[k]=compila(SH[k]);
 ordine=['_',...ids];bassa=costruisci(topo,ordine);
 for(const g of bassa.gruppi)paesi.set(ordine[g.n],{id:ordine[g.n],n:g.n,...g.centro});
 for(const p of paesi.values()){if(p.id!='_'&&misura(p)>=.95&&!ARCIP.has(p.id)&&(p.id=='ITA'||p.id=='MYS'||!dentro([p.lon,p.lat],bassa,p.n)))interno(p);p.punto=p.id!='_'&&(ARCIP.has(p.id)||misura(p)<.95)}
 const persi=ids.filter(i=>!paesi.has(i));if(persi.length)console.warn('senza forma',persi);
 vuoto=gl.createVertexArray();gl.bindVertexArray(vuoto);attr(PR.mare,'p',new Float32Array([-1,-1,3,-1,-1,3]),2);carica(bassa);
 tex=gl.createTexture();immagine(tex,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,TEX,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 texR=gl.createTexture();immagine(texR,gl.LINEAR);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([147]));
 texB=gl.createTexture();immagine(texB,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 tavolozza(tinte);pulisci();misuraSchermo();new ResizeObserver(misuraSchermo).observe(document.body);requestAnimationFrame(ciclo);
 // il dettaglio (coste fini, fiumi, laghi, montagne) arriva dopo, mentre si gioca già
 const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texR);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);rilievo=1;sporco=true};im.src='dati/rilievo.webp?v=10';
 const w=new Worker(new URL('./dettaglio.js?v=10',import.meta.url),{type:'module'});w.onmessage=({data:d})=>{if(d.errore)return console.warn(d.errore);if(d.acqua)acque=carica(d);else alta=carica(d);sporco=true;if(alta&&acque)w.terminate()};w.onerror=e=>console.warn('dettaglio',e.message);w.postMessage(ordine)}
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
export function scoppia(id,cc,n){const q=posizione(id);if(!q)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=2+Math.random()*7;scintille.push({x:q.x,y:q.y-18,u:Math.cos(a)*v,v:Math.sin(a)*v-4.5,c:cc[i%cc.length],r:2.5+Math.random()*4,a:Math.random()*6,w:(Math.random()-.5)*.4,m:1,k:.009+Math.random()*.012})}sporco=true}

const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// ogni continente ha la sua famiglia di colori; due vicini non hanno mai la stessa sfumatura
const FAMIGLIE={Europa:['#8fb0cf','#b3cadf','#7497bb','#cbdae6','#a0b9c9'],Africa:['#f2a92f','#f7c255','#e0922a','#f5d27c','#d9a441'],Asia:['#d9583b','#ec7a50','#bf4632','#f0986c','#cf6a45'],'America del Nord':['#6fa84a','#8dc160','#568f42','#a9cf78','#789a45'],'America del Sud':['#2fa183','#53ba9a','#23866f','#7bcdb0','#3b9478'],Oceania:['#e6d08a','#f0e0ab','#d3b968','#f5e9c4','#c9b27a']};
const fondo=new Map();
function tavolozza(tinte){for(const id of ordine.slice(1)){const{f,v,t}=tinte(id);if(t){fondo.set(id,'#'+hex(FAMIGLIE[f][1]).map(x=>Math.round(x*.5+122).toString(16).padStart(2,'0')).join(''));continue}const usati=new Set(v.map(x=>fondo.get(x)));let k=paesi.get(id).n*7%5,i=0;while(i++<5&&usati.has(FAMIGLIE[f][k]))k=(k+1)%5;fondo.set(id,FAMIGLIE[f][k])}}
let grigio=0,grigioM=0;
export function spegni(b){grigioM=b?1:0;sporco=true}
export function pulisci(){abbassa();ordine.forEach((id,n)=>colori.set(n?[...hex(fondo.get(id)),0]:[226,232,238,0],n*4));evidenze=[];sporco=true}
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
 return m||t||vicino(g,Math.min(16,R*.05))}
// tocco finito in acqua: vale l'isola o la costa più vicina, se è a un dito di distanza
function vicino([lo,la],px){const g=alta||bassa,P=g.pts,k=Math.cos(la*RAD),lim=px/R/RAD;let d=lim*lim,m=null;for(const x of g.gruppi){if(!x.n)continue;for(let a=g.inizi[x.r0],b=g.inizi[x.r1];a<b;a+=2){const v=P[a+1]-la;if(v>lim||v<-lim)continue;let u=Math.abs(P[a]-lo);if(u>180)u=360-u;u*=k;const q=u*u+v*v;if(q<d){d=q;m=ordine[x.n]}}}return m}
export const centro=id=>paesi.get(id);
export const posizione=id=>{const p=paesi.get(id);return p&&proietta(p.lon,p.lat)};

function ciclo(t){requestAnimationFrame(ciclo);
 if(volo){const k=Math.max(0,Math.min(1,(t-volo.t)/volo.ms)),e=k<0?0:k<.5?4*k*k*k:1-(-2*k+2)**3/2,a=volo.a;vista.lon=a.lon+volo.d*e;vista.lat=a.lat+(volo.lat-a.lat)*e;
  const alto=Math.min(1,Math.hypot(volo.d,volo.lat-a.lat)/70)*Math.log(Math.max(1,Math.min(a.zoom,volo.zoom)));vista.zoom=Math.exp(Math.log(a.zoom)+(Math.log(volo.zoom)-Math.log(a.zoom))*e-alto*Math.sin(Math.PI*e)*.8);if(k>=1)volo=null;sporco=true}
 else if(inerzia){vista.lon-=inerzia.x;vista.lat=lim(vista.lat+inerzia.y);inerzia.x*=.94;inerzia.y*=.94;if(Math.hypot(inerzia.x,inerzia.y)*R*RAD<.15)inerzia=null;sporco=true}
 if(gira&&!volo&&!dita.size){vista.lon+=.055;sporco=true}
 const vivo=nuvole||puntino||su3||onda||raggio||scintille.length||evidenze.some(e=>e.luce>=1);if(!sporco&&!vivo)return;sporco=false;
 if(grigio!=grigioM){grigio+=Math.sign(grigioM-grigio)*Math.min(.06,Math.abs(grigioM-grigio));sporco=true}
 if(vista.lon>180)vista.lon-=360;if(vista.lon<-180)vista.lon+=360;disegna(t)}
const lim=v=>Math.max(-85,Math.min(85,v));
const taglia=(b,r)=>{if(r>1.2)return true;const g=r/RAD,la=vista.lat;if(b[3]<la-g||b[1]>la+g)return false;const m=Math.max(Math.abs(la-g),Math.abs(la+g));if(m>84)return true;const w=g/Math.cos(m*RAD),c=(b[0]+b[2])/2,d=Math.abs(((c-vista.lon+540)%360+360)%360-180);return d<w+(b[2]-b[0])/2};
function disegna(t){R=base()*vista.zoom;gl.viewport(0,0,cv.width,cv.height);const v=[Math.sin(vista.lon*RAD),Math.cos(vista.lon*RAD),Math.sin(vista.lat*RAD),Math.cos(vista.lat*RAD)];
 let sx=0;if(scossa){const k=(t-scossa)/420;if(k>1)scossa=0;else sx=Math.sin(k*34)*7*(1-k)}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TEX,1,gl.RGBA,gl.UNSIGNED_BYTE,colori);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texR);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texB);gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 let O=[0,0,0],Wv=[0,0],K=[0,0,0];if(onda){const k=Math.max(0,(t-onda.t)/1100);if(k>=1)onda=null;else{const q=proietta(onda.p.lon,onda.p.lat);O=[(q.x-ox)/R,(oy-q.y)/R,q.z];Wv=[Math.max(0,(1-(1-k)**2.4))*(Math.min(W,H)*.75)*onda.f/R,(1-k)**1.5*.85];K=onda.c}}
 const usa=k=>{const{p,u}=PR[k];gl.useProgram(p);gl.uniform2f(u.uC,ox*dpr+sx*dpr,(H-oy)*dpr);gl.uniform1f(u.uR,R*dpr);gl.uniform4f(u.uV,...v);if(u.uG&&k!='alto')gl.uniform1f(u.uG,grigio);if(u.uZ)gl.uniform1f(u.uZ,Math.max(0,Math.min(1,2.6-vista.zoom)));if(u.uS)gl.uniform2f(u.uS,W*dpr,H*dpr);if(u.uD)gl.uniform1f(u.uD,dpr);if(u.uH)gl.uniform1f(u.uH,0);
  if(u.uO){gl.uniform3f(u.uO,...O);gl.uniform2f(u.uW,...Wv);gl.uniform3f(u.uK,...K)}return u};
 const diag=Math.max(Math.hypot(ox,oy),Math.hypot(W-ox,oy),Math.hypot(ox,H-oy),Math.hypot(W-ox,H-oy))/R,ang=diag>=.93?9:Math.asin(diag),g=alta&&R>560?alta:bassa;
 const facce=g=>{gl.bindVertexArray(g.vT);for(const x of g.gruppi)if(taglia(x.box,ang))gl.drawElements(gl.TRIANGLES,x.count,gl.UNSIGNED_INT,x.start*4)};
 const tratti=g=>{gl.bindVertexArray(g.vL);const a=gl.getAttribLocation(PR.linea.p,'s'),b=gl.getAttribLocation(PR.linea.p,'t');for(const c of g.celle)if(taglia(c.box,ang)){gl.bindBuffer(gl.ARRAY_BUFFER,g.bS);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,c.start*16);gl.bindBuffer(gl.ARRAY_BUFFER,g.bT);gl.vertexAttribPointer(b,1,gl.FLOAT,false,0,c.start*4);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c.count)}};
 usa('mare');gl.bindVertexArray(vuoto);gl.drawArrays(gl.TRIANGLES,0,3);
 // schiuma: due anelli chiari attorno alle coste, che respirano piano
 {const u=usa('linea'),b=Math.sin(t/900)*1.6;for(const[w,c]of[[31+b*1.4,[.16,.62,.78]],[17-b,[.80,.95,.97]]]){gl.uniform4f(u.uL,...c.map((x,i)=>x*(1-grigio*[.34,.28,.26][i])),1);gl.uniform1f(u.uW1,w);tratti(g)}}
 let u=usa('terra');gl.uniform1f(u.uP,.5+.5*Math.sin(t/420));gl.uniform1i(u.uT,0);gl.uniform1i(u.uM,1);gl.uniform1f(u.uE,rilievo*Math.min(2,1.1+R/900)*Math.max(.45,1-R/14000));facce(g);
 if(acque){usa('lago');gl.bindVertexArray(acque.vT);gl.drawElements(gl.TRIANGLES,acque.nI,gl.UNSIGNED_INT,0)}
 u=usa('linea');gl.uniform4f(u.uL,0,0,0,0);if(acque)tratti(acque);tratti(g);
 usa('cornice');gl.bindVertexArray(vuoto);gl.drawArrays(gl.TRIANGLES,0,3);
 if(su3){const s=su3;s.h+=(s.meta-s.h)*.13;s.f+=(s.fm-s.f)*.07;const a=Math.min(24,10+misura(s.p)*RAD*R*.07)*s.h*dpr,b=s.p.box,k=Math.cos(s.p.lat*RAD),S=Math.max(b[3]-b[1],(b[2]-b[0])*k*.75)*RAD||1;
  u=usa('alto');gl.uniform4f(u.uB,(b[0]+b[2])/2*RAD,(b[1]+b[3])/2*RAD,k*.75/S,1/S);gl.uniform1i(u.uG,2);gl.uniform1f(u.uP,(t-s.vita)/1000);gl.uniform1f(u.uF,s.f);const c=s.c.map(x=>x/255),K1=gl.getAttribLocation(PR.alto.p,'k'),N1=gl.getAttribLocation(PR.alto.p,'n');
  const bordo=(q,w,c)=>{const u=usa('linea');gl.uniform4f(u.uL,...c,1);gl.uniform1f(u.uW1,w);gl.uniform1f(u.uH,q||.001);gl.bindVertexArray(s.vL);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.nS)},CH=[.045,.075,.15],BI=[1,.98,.92];
  const cima=()=>{gl.bindVertexArray(s.vA);gl.vertexAttrib1f(K1,0);gl.vertexAttrib1f(N1,1);gl.drawElements(gl.TRIANGLES,s.gr.count,gl.UNSIGNED_INT,s.gr.start*4)};
  gl.uniform1f(u.uQ,0);gl.uniform4f(u.uT4,...CH,.42);gl.uniform1f(u.uH,-a*.5);cima();
  // contorno bianco da adesivo, poi china
  bordo(0,9.4,CH);bordo(a,9.4,CH);bordo(0,6.4,BI);bordo(a,6.4,BI);u=usa('alto');gl.uniform1f(u.uH,0);
  gl.uniform1f(u.uQ,1);gl.uniform4f(u.uT4,...c,1);gl.uniform1f(u.uA,a);gl.bindVertexArray(s.vW);gl.drawArrays(gl.TRIANGLES,0,s.nW);
  gl.uniform1f(u.uQ,2);gl.uniform1f(u.uH,a);cima();
  bordo(a,3,CH);s.alto=a/dpr}
 segni(t)}
const CHINA='#0c1428';
// nuvole e aereo di carta: solo nella pagina iniziale
let nuvole=false,nube=null;const CIELO=[[-30,38,1],[10,-24,.8],[62,14,1.05],[112,46,.8],[150,-12,1],[-150,22,.85],[-98,-34,.9],[-72,54,.75]],scia=[];
export function cielo(b){nuvole=b;scia.length=0;sporco=true}
function disegnaNube(){const c=document.createElement('canvas');c.width=360;c.height=220;const x=c.getContext('2d'),B=[[78,128,42],[136,92,56],[208,84,64],[276,122,48],[176,132,50]],giro=(d,r,f,dy=0)=>{x.fillStyle=f;x.beginPath();for(const[a,b,q]of B){x.moveTo(a+q,b+dy);x.arc(a,b+dy,Math.max(1,q+r),0,7)}x.rect(78,120+dy,198,48+r);x.fill()};giro(0,7,CHINA);giro(0,0,'#b9cbdc');x.save();x.beginPath();for(const[a,b,q]of B){x.moveTo(a+q,b);x.arc(a,b,q,0,7)}x.rect(78,120,198,48);x.clip();giro(0,-3,'#fff',-15);x.restore();return c}
function volano(t){nube??=disegnaNube();for(const[lo,la,k]of CIELO){const q=proietta(lo+t/420%360,la);if(q.z<.1)continue;const w=R*.36*k*(.55+.45*q.z),x=ox+(q.x-ox)*1.05,y=oy+(q.y-oy)*1.05;cx.globalAlpha=Math.min(1,(q.z-.1)*7);cx.fillStyle='rgba(12,20,40,.2)';cx.beginPath();cx.ellipse(q.x+w*.05,q.y+w*.3,w*.36,w*.09,0,0,7);cx.fill();cx.drawImage(nube,x-w/2,y-w*.32,w,w*.611)}cx.globalAlpha=1;
 const dove=t=>[t/95%360,Math.sin(t/5200)*34+8],pos=dove(t);if(!scia.length||Math.abs(t-scia.at(-1).t)>110){scia.push({t,p:pos});if(scia.length>30)scia.shift()}
 cx.lineCap='round';for(const[c,l]of[[CHINA,5.5],['#fff',2.6]]){cx.strokeStyle=c;cx.lineWidth=l;for(let i=scia[0].t%220<110?0:1;i+1<scia.length;i+=2){const a=proietta(...scia[i].p),b=proietta(...scia[i+1].p);if(a.z<.12||b.z<.12)continue;const f=1.04;cx.beginPath();cx.moveTo(ox+(a.x-ox)*f,oy+(a.y-oy)*f);const m=.62;cx.lineTo(ox+(a.x+(b.x-a.x)*m-ox)*f,oy+(a.y+(b.y-a.y)*m-oy)*f);cx.stroke()}}
 const q=proietta(...pos),q2=proietta(...dove(t+60));if(q.z<.1)return;const s=R/300*(.7+.3*q.z);cx.save();cx.globalAlpha=Math.min(1,(q.z-.1)*7);cx.translate(ox+(q.x-ox)*1.04,oy+(q.y-oy)*1.04);cx.rotate(Math.atan2(q2.y-q.y,q2.x-q.x));cx.scale(s,s);cx.lineJoin='round';cx.lineWidth=3.4;cx.strokeStyle=CHINA;
 const fo=(c,P)=>{cx.fillStyle=c;cx.beginPath();P.forEach((p,i)=>i?cx.lineTo(...p):cx.moveTo(...p));cx.closePath();cx.stroke();cx.fill()};fo('#fff',[[24,0],[-16,-17],[-8,-2]]);fo('#ffd23f',[[24,0],[-16,17],[-8,2]]);fo('#ff8a3d',[[24,0],[-8,-2],[-13,5],[-8,2]]);cx.restore();cx.globalAlpha=1}
const stella=(x,y,r,n,a,k=.45)=>{cx.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r*k:r,b=a+i*Math.PI/n;cx.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}cx.closePath()};
function segni(t){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.lineJoin='round';const ev=new Map(evidenze.map(e=>[e.id,e]));
 for(const p of paesi.values()){if(!visibile(p))continue;const q=proietta(p.lon,p.lat);if(q.z<.05)continue;const e=ev.get(p.id);if(!e&&misura(p)*RAD*R>26)continue;
  const r=Math.min(5.5,2.4+vista.zoom*.5)+(e?2.5:0);cx.globalAlpha=Math.min(1,q.z*4);cx.fillStyle=e?e.c:grigio>.5?'#a9b6c4':fondo.get(p.id);cx.strokeStyle=CHINA;cx.lineWidth=2.2;cx.beginPath();cx.arc(q.x,q.y,r,0,7);cx.fill();cx.stroke();
  if(e||vista.zoom>2){cx.lineWidth=1.6;cx.setLineDash([3,3]);cx.beginPath();cx.arc(q.x,q.y,r+5,0,7);cx.stroke();cx.setLineDash([])}}
 cx.globalAlpha=1;if(nuvole&&vista.zoom<1.7)volano(t);
 // linee di forza attorno al paese toccato
 if(raggio){const k=Math.max(0,(t-raggio.t)/620),q=proietta(raggio.p.lon,raggio.p.lat);if(k>=1)raggio=null;else if(q.z>0){const m=Math.min(W,H)*.2*raggio.f,s0=Math.max(34,Math.min(m,misura(raggio.p)*RAD*R*.55)),e=1-(1-k)**3,n=18;for(let i=0;i<n;i++){const a=i/n*6.283+.17,l=(i%2?.6:1)*m,r0=s0+l*e,r1=s0+l*Math.min(1,e*.35+k*.75)*.98,w=(1-k)*(i%2?4:7);if(r0<=r1)continue;const X=Math.cos(a),Y=Math.sin(a);cx.fillStyle=i%2?raggio.c:'#fff8e4';cx.strokeStyle=CHINA;cx.lineWidth=2.4;cx.beginPath();cx.moveTo(q.x+X*r1,q.y+Y*r1);cx.lineTo(q.x+X*r0-Y*w,q.y+Y*r0+X*w);cx.lineTo(q.x+X*(r0+w*1.4),q.y+Y*(r0+w*1.4));cx.lineTo(q.x+X*r0+Y*w,q.y+Y*r0-X*w);cx.closePath();cx.stroke();cx.fill()}}}
 if(puntino){const p=paesi.get(puntino.id),q=proietta(p.lon,p.lat);if(su3&&su3.id==p.id)q.y-=su3.alto||0;if(q.z>.02){const k=Math.max(0,Math.min(1,(t-puntino.t)/480)),b=k<.7?(k/.7)**2:1-Math.sin((k-.7)/.3*Math.PI)*.09,y=q.y-(1-b)*170,sc=k<.7?1.12:1+Math.sin((k-.7)/.3*Math.PI)*-.16;
  cx.globalAlpha=Math.min(1,Math.max(0,k*4));cx.fillStyle='rgba(12,20,40,.35)';cx.beginPath();cx.ellipse(q.x,q.y+1,9*b,4*b,0,0,7);cx.fill();cx.save();cx.translate(q.x,y);cx.scale(2-sc,sc);const g=()=>{cx.beginPath();cx.moveTo(0,0);cx.bezierCurveTo(-4,-13,-17,-19,-17,-33);cx.arc(0,-33,17,Math.PI,0);cx.bezierCurveTo(17,-19,4,-13,0,0);cx.closePath()};
  g();cx.strokeStyle=CHINA;cx.lineWidth=6;cx.stroke();cx.fillStyle=puntino.c;cx.fill();cx.save();g();cx.clip();cx.fillStyle='rgba(12,20,40,.22)';cx.beginPath();cx.arc(7,-29,22,0,7);cx.arc(-5,-35,20,0,7,true);cx.fill('evenodd');cx.restore();
  cx.fillStyle=CHINA;cx.beginPath();cx.arc(0,-33,6.5,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.ellipse(-8.5,-41,2.4,4.6,.6,0,7);cx.fill();cx.restore();cx.globalAlpha=1}}
 for(const s of scintille){s.x+=s.u;s.y+=s.v;s.v+=.2;s.u*=.985;s.a+=s.w;s.m-=s.k;if(s.m<=0)continue;cx.globalAlpha=Math.min(1,s.m*3);cx.fillStyle=s.c;cx.strokeStyle=CHINA;cx.lineWidth=3;stella(s.x,s.y,s.r*2.1,s.r>4?5:4,s.a);cx.stroke();cx.fill()}
 cx.globalAlpha=1;scintille=scintille.filter(s=>s.m>0&&s.y<H+20)}
// la sagoma di un paese, disegnata da sola (per le domande "con questa forma")
export function sagoma(id,c,colore){const p=paesi.get(id),g=bassa,gr=g.gruppi.find(x=>x.n==p.n),[x0,y0,x1,y1]=p.box,mx=(x0+x1)/2,my=(y0+y1)/2,ar={IDN:3,PHL:1.6,NZL:1.6,JPN:1.3,MYS:2.6,DNK:2,GRC:1.1}[id]||(x1-x0>18?.62:.8),dx=Math.max(x1-x0,2)*ar,dy=Math.max(y1-y0,2)*ar,b=my*RAD,anelli=[];let A=[9,9,-9,-9];
 for(let r=gr.r0;r<gr.r1;r++){const v=[];let ok=true;for(let a=g.inizi[r];a<g.inizi[r+1];a+=2){let x=g.pts[a]-mx;if(x>180)x-=360;if(x<-180)x+=360;const y=g.pts[a+1]*RAD;if(a==g.inizi[r]&&(Math.abs(x)>dx||Math.abs(g.pts[a+1]-my)>dy)){ok=false;break}x*=RAD;v.push([Math.cos(y)*Math.sin(x),Math.cos(b)*Math.sin(y)-Math.sin(b)*Math.cos(y)*Math.cos(x)])}if(!ok)continue;anelli.push(v);for(const[x,y]of v)A=[Math.min(A[0],x),Math.min(A[1],y),Math.max(A[2],x),Math.max(A[3],y)]}
 const w=c.width,h=c.height,k=Math.min(w/(A[2]-A[0]),h/(A[3]-A[1]))*.86,q=c.getContext('2d');q.clearRect(0,0,w,h);const P=new Path2D;for(const v of anelli){v.forEach(([x,y],i)=>P[i?'lineTo':'moveTo'](w/2+(x-(A[0]+A[2])/2)*k,h/2-(y-(A[1]+A[3])/2)*k));P.closePath()}
 q.lineJoin='round';q.strokeStyle=CHINA;q.save();q.translate(0,h*.03);q.lineWidth=h*.035;q.stroke(P);q.fillStyle=CHINA;q.fill(P,'evenodd');q.restore();q.lineWidth=h*.035;q.stroke(P);q.fillStyle=colore;q.fill(P,'evenodd');q.save();q.clip(P,'evenodd');q.fillStyle='rgba(255,255,255,.4)';const s=h*.05;for(let i=0;i<w/s;i++)for(let j=0;j<h/s;j++){const f=.42-j*s/h*.7;if(f>0){q.beginPath();q.arc((i+(j%2)/2)*s,j*s,s*f,0,7);q.fill()}}q.restore()}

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
