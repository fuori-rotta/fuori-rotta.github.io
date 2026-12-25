// Mappamondo in WebGL2, senza librerie esterne (solo earcut per riempire le forme).
import earcut from './earcut.js';
const RAD=Math.PI/180,TEX=256,ZMAX=90;
const cv=document.getElementById('globo'),sg=document.getElementById('segni'),cx=sg.getContext('2d');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
export const vista={lon:12,lat:25,zoom:1};
let W=1,H=1,dpr=1,area={x:0,y:0,w:1,h:1},R=1,ox=0,oy=0,sporco=true,gira=false,volo=null,inerzia=null;
const paesi=new Map(),colori=new Uint8Array(TEX*4);let ordine=[];
let puntino=null,evidenze=[],suTocco=()=>{};
// isole e stati minuscoli: hanno un pallino da toccare. Quelli attaccati ad altri paesi solo da vicino.
const ATTACCATI=new Set(['SMR','MCO','LIE','AND','SGP','LUX']);
const ARCIP=new Set(['KIR','FSM','MHL','TUV','NRU','PLW','MDV','SYC','TON','WSM','COM','MUS','STP','CPV','VUT','SLB','FJI','BHS','TTO','BRN','CYP']);

const PROIEZ=`uniform vec2 uC;uniform float uR;uniform vec2 uS;uniform vec4 uV;// sinLon cosLon sinLat cosLat
vec3 ruota(vec2 g){float a=g.x,b=g.y,cb=cos(b);vec3 p=vec3(cb*sin(a),sin(b),cb*cos(a));
float x=p.x*uV.y-p.z*uV.x,z=p.x*uV.x+p.z*uV.y;return vec3(x,p.y*uV.w-z*uV.z,p.y*uV.z+z*uV.w);}
vec4 schermo(vec3 q){vec2 s=(uC+q.xy*uR)/uS*2.-1.;return vec4(s,0.,1.);}`;
const SH={
mare:[`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;uniform vec2 uC;uniform float uR,uD;uniform vec4 uV;out vec4 o;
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
m+=vec3(.2,.5,1.)*pow(1.-z,3.)*.55;c=mix(c,m,bordo);}
o=vec4(c,1.);}`],
terra:[`#version 300 es
precision highp float;in vec2 g;in float n;uniform sampler2D uT;${PROIEZ}flat out vec4 vc;out vec3 q;
void main(){q=ruota(g);vc=texelFetch(uT,ivec2(int(n),0),0);gl_Position=schermo(q);}`,`#version 300 es
precision highp float;flat in vec4 vc;in vec3 q;out vec4 o;uniform float uP;
void main(){if(q.z<0.)discard;float lu=clamp(dot(q,normalize(vec3(-.45,.6,.75))),0.,1.);
vec3 c=vc.rgb*mix(.5+.62*lu,1.,vc.a*.75);c+=vc.rgb*vc.a*uP*.22;c+=vec3(.2,.45,.95)*pow(1.-q.z,3.)*.3;o=vec4(c,1.);}`],
linea:[`#version 300 es
precision highp float;in vec2 c;in vec4 s;in float t;uniform float uD;${PROIEZ}out float z;flat out float k;
void main(){vec3 a=ruota(s.xy),b=ruota(s.zw);vec2 d=(b.xy-a.xy)*uR;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);
float w=(t>.5?1.35:.95)*uD*.5*clamp(uR/uD/260.,.55,1.);vec3 q=mix(a,b,c.x);z=q.z;k=t;vec2 p=uC+q.xy*uR+(vec2(-d.y,d.x)*c.y+d*(c.x*2.-1.)*.5)*w;
gl_Position=vec4(p/uS*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;in float z;flat in float k;out vec4 o;
void main(){if(z<0.)discard;o=k>.5?vec4(.66,.88,1.,.8*smoothstep(0.,.35,z)):vec4(.02,.07,.2,.75);}`]};
const PR={},VAO={};let nTri=0,nLin=0,tex;
function compila([v,f]){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
function attr(p,n,dati,num,div=0){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,dati,gl.STATIC_DRAW);const l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,num,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,div)}

export function prepara(topo,ids){
 if(!gl)throw Error('webgl');
 const{scale:[kx,ky],translate:[tx,ty]}=topo.transform;
 const archi=topo.arcs.map(a=>{let x=0,y=0;return a.map(p=>[(x+=p[0])*kx+tx,(y+=p[1])*ky+ty])});
 const uso=new Uint8Array(archi.length);
 const anello=l=>{const r=[];for(const i of l){const k=i<0?~i:i;uso[k]++;const a=i<0?[...archi[k]].reverse():archi[k];for(let j=r.length?1:0;j<a.length;j++)r.push(a[j])}r.pop();return r};
 const pos=[],num=[],idx=[];ordine=['_',...ids];
 for(const g of topo.objects.mondo.geometries){const id=g.id??g.properties.id,n=ordine.indexOf(id);if(n<0)continue;
  const poli=(g.type=='Polygon'?[g.arcs]:g.arcs).map(p=>p.map(anello));let mig=null,ma=-1;
  for(const p of poli){const f=[],b=[];for(const r of p){if(f.length)b.push(f.length/2);for(const q of r)f.push(q[0],q[1])}
   let x0=999,x1=-999,y0=99,y1=-99,s=0,ax=0,ay=0;const r=p[0];for(let i=0,j=r.length-1;i<r.length;j=i++){const[x,y]=r[i],[u,v]=r[j],k=u*y-x*v;s+=k;ax+=(x+u)*k;ay+=(y+v)*k;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   const a=Math.abs(s)*Math.cos((y0+y1)/2*RAD);if(a>ma){ma=a;mig={lon:s?ax/3/s:x0,lat:s?ay/3/s:y0,box:[x0,y0,x1,y1]}}
   const base=pos.length/2;for(let i=0;i<f.length;i+=2){pos.push(f[i],f[i+1]);num.push(n)}
   const t=earcut(f,b),pila=[];for(let i=0;i<t.length;i+=3)pila.push([t[i]+base,t[i+1]+base,t[i+2]+base]);
   const medi=new Map(),L=(a,b)=>(pos[a*2]-pos[b*2])**2+(pos[a*2+1]-pos[b*2+1])**2;
   // i triangoli grandi si dividono, così seguono la curva del globo
   while(pila.length){const[a,b,c]=pila.pop(),l=[L(a,b),L(b,c),L(c,a)],m=Math.max(...l);if(m<16){idx.push(a,b,c);continue}
    const[p1,p2,p3]=m==l[0]?[a,b,c]:m==l[1]?[b,c,a]:[c,a,b];const ch=p1<p2?p1*1e7+p2:p2*1e7+p1;let k=medi.get(ch);
    if(k===undefined){k=pos.length/2;pos.push((pos[p1*2]+pos[p2*2])/2,(pos[p1*2+1]+pos[p2*2+1])/2);num.push(n);medi.set(ch,k)}pila.push([p1,k,p3],[k,p2,p3])}}
  paesi.set(id,{id,n,poli,...mig})}
 const seg=[],tipo=[];archi.forEach((a,i)=>{if(!uso[i])return;for(let j=1;j<a.length;j++){const[x,y]=a[j-1],[u,v]=a[j];if((Math.abs(x)>179.98&&Math.abs(u)>179.98)||(y<-89.5&&v<-89.5))continue;
  const k=Math.ceil(Math.hypot(u-x,v-y)/4);for(let q=0;q<k;q++){seg.push(x+(u-x)*q/k,y+(v-y)*q/k,x+(u-x)*(q+1)/k,y+(v-y)*(q+1)/k);tipo.push(uso[i]>1?0:1)}}});
 for(const k in SH)PR[k]=compila(SH[k]);
 const rad=a=>Float32Array.from(a,v=>v*RAD);
 const vao=k=>{VAO[k]=gl.createVertexArray();gl.bindVertexArray(VAO[k])};
 vao('mare');attr(PR.mare,'p',new Float32Array([-1,-1,3,-1,-1,3]),2);
 vao('terra');attr(PR.terra,'g',rad(pos),2);attr(PR.terra,'n',new Float32Array(num),1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);nTri=idx.length;
 vao('linea');attr(PR.linea,'c',new Float32Array([0,-1,1,-1,0,1,1,1]),2);attr(PR.linea,'s',rad(seg),4,1);attr(PR.linea,'t',new Float32Array(tipo),1,1);nLin=tipo.length;
 gl.bindVertexArray(null);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,TEX,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 // chi non è disegnato (troppo piccolo per la mappa) avrebbe bisogno di un punto
 const persi=ids.filter(i=>!paesi.has(i));if(persi.length)console.warn('senza forma',persi);
 // pallino: per gli arcipelaghi e per chi occupa meno di un grado
 // se il centro cade fuori dal paese (forme strette o a mezzaluna) si cerca il punto più interno
 for(const p of paesi.values()){if(p.id=='_'||misura(p)<.95||ARCIP.has(p.id))continue;const q=p.poli.find(q=>q[0].some(v=>v[0]==p.box[0])&&q[0].some(v=>v[1]==p.box[3]));if(!q||(p.id!='ITA'&&p.id!='MYS'&&dentro([p.lon,p.lat],q[0])))continue;
  const[x0,y0,x1,y1]=p.box,k=Math.cos(p.lat*RAD);let m=-1;for(let i=1;i<30;i++)for(let j=1;j<30;j++){const g=[x0+(x1-x0)*i/30,y0+(y1-y0)*j/30];if(!dentro(g,q[0]))continue;let d=1e9;for(const r of q)for(const v of r)d=Math.min(d,((v[0]-g[0])*k)**2+(v[1]-g[1])**2);if(d>m){m=d;p.lon=g[0];p.lat=g[1]}}}
 for(const p of paesi.values())p.punto=p.id!="_"&&(ARCIP.has(p.id)||misura(p)<.95);
 pulisci();misuraSchermo();new ResizeObserver(misuraSchermo).observe(document.body);requestAnimationFrame(ciclo)}
function misura(p){const b=p.box;return Math.max((b[2]-b[0])*Math.cos(p.lat*RAD),b[3]-b[1])}

const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function pulisci(){ordine.forEach((id,n)=>{const v=(n*37%11)/10;colori.set(n?[34+v*22,112+v*34,158+v*30,0]:[58,78,112,0],n*4)});evidenze=[];sporco=true}
export function colora(id,c,luce=1){const p=paesi.get(id);if(!p)return;colori.set([...hex(c),luce*255],p.n*4);evidenze=evidenze.filter(e=>e.id!=id);evidenze.push({id,c,luce});sporco=true}
export function segna(id,c){puntino=id?{id,c,t:performance.now()}:null;sporco=true}
export function ruotaDaSolo(b){gira=b;sporco=true}
export function alTocco(f){suTocco=f}
export function zona(r){area=r;aggiornaCentro();sporco=true}
export function vola(id,ms=1100){const p=paesi.get(id);if(!p)return;const m=Math.max(misura(p),.05);verso(p.lon,p.lat,Math.min(p.punto?16:7,Math.max(1.15,34/m)),ms)}
export function verso(lon,lat,zoom,ms=1100){const d=((lon-vista.lon+540)%360+360)%360-180;volo={t:performance.now(),ms,a:{...vista},d,lat,zoom};inerzia=null;sporco=true}
function misuraSchermo(){dpr=Math.min(devicePixelRatio||1,2.5);W=innerWidth;H=innerHeight;for(const c of[cv,sg]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}aggiornaCentro();sporco=true;dispatchEvent(new Event('globo-misura'))}
function aggiornaCentro(){ox=area.x+area.w/2;oy=area.y+area.h/2}
const base=()=>Math.min(area.w,area.h)*.47;
function proietta(lon,lat){const a=(lon-vista.lon)*RAD,b=lat*RAD,c=vista.lat*RAD,k=Math.cos(b)*Math.cos(a);return{x:ox+R*Math.cos(b)*Math.sin(a),y:oy-R*(Math.sin(b)*Math.cos(c)-k*Math.sin(c)),z:Math.sin(b)*Math.sin(c)+k*Math.cos(c)}}
function inverti(x,y){const u=(x-ox)/R,v=(oy-y)/R,r=u*u+v*v;if(r>1)return null;const z=Math.sqrt(1-r),c=vista.lat*RAD,yy=v*Math.cos(c)+z*Math.sin(c),zz=z*Math.cos(c)-v*Math.sin(c);let l=vista.lon+Math.atan2(u,zz)/RAD;return[((l+540)%360+360)%360-180,Math.asin(Math.max(-1,Math.min(1,yy)))/RAD]}
const dentro=(p,r)=>{let i=false;for(let a=0,b=r.length-1;a<r.length;b=a++){const[x,y]=r[a],[u,v]=r[b];if((y>p[1])!=(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)i=!i}return i};
const visibile=p=>p.punto&&(!ATTACCATI.has(p.id)||vista.zoom>3);
export function trova(x,y){const g=inverti(x,y);if(!g)return null;let t=null;
 for(const p of paesi.values())if(p.poli.some(q=>dentro(g,q[0])&&!q.slice(1).some(b=>dentro(g,b)))){t=p.id;if(p.punto)return t}
 let m=null,md=t&&t!='_'?11:26;for(const p of paesi.values())if(visibile(p)){const q=proietta(p.lon,p.lat);if(q.z<.02)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<md){md=d;m=p.id}}
 return m||t}
export const centro=id=>paesi.get(id);
export const posizione=id=>{const p=paesi.get(id);return p&&proietta(p.lon,p.lat)};

function ciclo(t){requestAnimationFrame(ciclo);
 if(volo){const k=Math.min(1,(t-volo.t)/volo.ms),e=k<0?0:k<.5?4*k*k*k:1-(-2*k+2)**3/2,a=volo.a;vista.lon=a.lon+volo.d*e;vista.lat=a.lat+(volo.lat-a.lat)*e;
  const alto=Math.min(1,Math.hypot(volo.d,volo.lat-a.lat)/70)*Math.log(Math.max(1,Math.min(a.zoom,volo.zoom)));vista.zoom=Math.exp(Math.log(a.zoom)+(Math.log(volo.zoom)-Math.log(a.zoom))*e-alto*Math.sin(Math.PI*e)*.8);if(k>=1)volo=null;sporco=true}
 else if(inerzia){vista.lon-=inerzia.x;vista.lat=lim(vista.lat+inerzia.y);inerzia.x*=.94;inerzia.y*=.94;if(Math.hypot(inerzia.x,inerzia.y)*R*RAD<.15)inerzia=null;sporco=true}
 if(gira&&!volo&&!dita.size){vista.lon+=.055;sporco=true}
 const vivo=puntino||evidenze.some(e=>e.luce>=1);if(!sporco&&!vivo)return;sporco=false;
 if(vista.lon>180)vista.lon-=360;if(vista.lon<-180)vista.lon+=360;disegna(t)}
const lim=v=>Math.max(-85,Math.min(85,v));
function disegna(t){R=base()*vista.zoom;gl.viewport(0,0,cv.width,cv.height);const v=[Math.sin(vista.lon*RAD),Math.cos(vista.lon*RAD),Math.sin(vista.lat*RAD),Math.cos(vista.lat*RAD)];
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TEX,1,gl.RGBA,gl.UNSIGNED_BYTE,colori);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 for(const k of['mare','terra','linea']){const{p,u}=PR[k];gl.useProgram(p);gl.bindVertexArray(VAO[k]);gl.uniform2f(u.uC,ox*dpr,(H-oy)*dpr);gl.uniform1f(u.uR,R*dpr);gl.uniform4f(u.uV,...v);
  if(u.uS)gl.uniform2f(u.uS,W*dpr,H*dpr);if(u.uD)gl.uniform1f(u.uD,dpr);if(u.uP)gl.uniform1f(u.uP,.5+.5*Math.sin(t/420));if(u.uT)gl.uniform1i(u.uT,0);
  if(k=='mare')gl.drawArrays(gl.TRIANGLES,0,3);else if(k=='terra')gl.drawElements(gl.TRIANGLES,nTri,gl.UNSIGNED_INT,0);else gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nLin)}
 segni(t)}
function segni(t){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);const ev=new Map(evidenze.map(e=>[e.id,e]));
 for(const p of paesi.values()){if(!visibile(p))continue;const q=proietta(p.lon,p.lat);if(q.z<.05)continue;const e=ev.get(p.id);if(!e&&misura(p)*RAD*R>26)continue;
  const r=Math.min(5,1.9+vista.zoom*.45)+(e?2:0);cx.globalAlpha=Math.min(1,q.z*3);cx.fillStyle=e?e.c:'#a9dcff';cx.beginPath();cx.arc(q.x,q.y,r,0,7);cx.fill();
  if(e||vista.zoom>2){cx.lineWidth=1.3;cx.strokeStyle=cx.fillStyle;cx.globalAlpha*=.55;cx.beginPath();cx.arc(q.x,q.y,r+4,0,7);cx.stroke()}}
 cx.globalAlpha=1;
 if(puntino){const p=paesi.get(puntino.id),q=proietta(p.lon,p.lat);if(q.z>.02){const k=Math.min(1,(t-puntino.t)/480),b=k<.7?(k/.7)**2:1-Math.sin((k-.7)/.3*Math.PI)*.09,y=q.y-(1-b)*170;
  if(k>=.7){const o=((t-puntino.t-330)%1700)/1700;cx.strokeStyle=puntino.c;cx.lineWidth=2.5;cx.globalAlpha=(1-o)*.8;cx.beginPath();cx.ellipse(q.x,q.y,6+o*34,(6+o*34)*.55,0,0,7);cx.stroke()}
  cx.globalAlpha=Math.min(1,Math.max(0,k*4));cx.fillStyle=puntino.c;cx.strokeStyle='#0a1533';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(q.x,y);cx.bezierCurveTo(q.x-4,y-13,q.x-15,y-18,q.x-15,y-30);cx.arc(q.x,y-30,15,Math.PI,0);cx.bezierCurveTo(q.x+15,y-18,q.x+4,y-13,q.x,y);cx.stroke();cx.fill();
  cx.fillStyle='#0a1533';cx.beginPath();cx.arc(q.x,y-30,5.5,0,7);cx.fill();cx.globalAlpha=1}}}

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
