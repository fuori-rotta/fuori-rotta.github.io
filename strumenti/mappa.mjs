// Prepara la mappa per il gioco: da strumenti/mappa/*.json (confini) a dati/*.map (triangoli, contorni e linee gia' pronti).
// Da rilanciare se cambiano i confini, i paesi o i territori: node strumenti/mappa.mjs
// Le forme si tagliano in quadretti di 2,5 gradi: cosi' seguono la curva del globo con pochissimi triangoli e il telefono non deve calcolare niente
// (prima lo faceva all'apertura: 746 mila triangoli e quasi mezzo giga di memoria, e su iPhone la pagina veniva chiusa).
import fs from'fs';import earcut from'./mappa/earcut.js';import{leggi}from'../js/geometria.js';
import{PAESI}from'../dati/paesi.js';import{TERRITORI}from'../dati/territori.js';
const RAD=Math.PI/180,QUI=new URL('.',import.meta.url),LATO=2.5,SCARTO=.0012347,FINE=8;// SCARTO: le linee dei quadretti non cadono mai su un punto vero
const ordine=['_',...[...PAESI,...TERRITORI].map(p=>p.id)];
const riga=k=>k*LATO+SCARTO,quale=v=>Math.floor((v-SCARTO)/LATO);
// un tratto con in mezzo i punti in cui attraversa i bordi dei quadretti. Punto = [x,y,asse,riga] se sta su un bordo
function spezza(a,b){const t=[];for(const s of[0,1]){const p=quale(a[s]),q=quale(b[s]);for(let k=Math.min(p,q)+1;k<=Math.max(p,q);k++){const f=(riga(k)-a[s])/(b[s]-a[s]),z=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,s,k];z[s]=riga(k);t.push([f,z])}}return t.sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return s/2};
const dentro=(p,r)=>{let o=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])o=!o}return o};
// divide un insieme di anelli (contorno e buchi insieme) lungo una linea; torna le due parti
function dividi(anelli,s,k){const m=riga(k),o=1-s,parti=[[],[]],pezzi=[[],[]],zeri=[];
 for(const r of anelli){const v=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];v.push(a);if((a[s]-m)*(b[s]-m)<0){const f=(m-a[s])/(b[s]-a[s]),z=[0,0,s,k];z[s]=m;z[o]=a[s^1]+(b[o]-a[o])*f;v.push(z)}}
  const z=v.map((p,i)=>p[s]==m?i:-1).filter(i=>i>=0);if(!z.length){parti[v[0][s]>m?1:0].push(v);continue}
  z.forEach((i,n)=>{const f=z[(n+1)%z.length],c=[v[i]];for(let q=(i+1)%v.length;;q=(q+1)%v.length){c.push(v[q]);if(q==f)break}pezzi[c[1][s]>m?1:0].push(c);zeri.push(v[i])})}
 if(!zeri.length)return parti;zeri.sort((a,b)=>a[o]-b[o]);if(zeri.length%2)throw Error('attraversamenti dispari');const socio=new Map();for(let i=0;i<zeri.length;i+=2){socio.set(zeri[i],zeri[i+1]);socio.set(zeri[i+1],zeri[i])}
 for(const w of[0,1]){const da=new Map(pezzi[w].map(c=>[c[0],c]));while(da.size){const primo=da.values().next().value,r=[];let c=primo;do{if(!c)throw Error('anello aperto');da.delete(c[0]);r.push(...c);c=c.at(-1)&&(socio.get(c.at(-1))==primo[0]?primo:da.get(socio.get(c.at(-1))))}while(c!=primo);parti[w].push(r)}}
 return parti}
function quadretti(anelli,esce){if(!anelli.length)return;let b=[1e9,1e9,-1e9,-1e9];for(const r of anelli)for(const p of r)b=[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])];
 // i punti sul bordo appartengono al quadretto da cui si arriva: si guarda poco piu' dentro
 const e=1e-9,q=[0,1].map(s=>[quale(b[s]+e),quale(b[s+2]-e)]),l=q.map(([x,y])=>y-x),s=l[0]>=l[1]?0:1;if(l[s]<1)return esce(anelli);const k=q[s][0]+Math.ceil(l[s]/2),[u,v]=dividi(anelli,s,k);quadretti(u,esce);quadretti(v,esce)}
function varint(o,n){n=n<0?-n*2-1:n*2;while(n>127){o.push(n%128+128);n=Math.floor(n/128)}o.push(n)}
function prepara(nome){const topo=JSON.parse(fs.readFileSync(new URL('mappa/'+nome+'.json',QUI))),acqua=nome=='acque',{scale:[kx,ky],translate:[tx,ty]}=topo.transform;
 const X=v=>Math.round((v-tx)/kx*FINE),Y=v=>Math.round((v-ty)/ky*FINE);
 const veri=topo.arcs.map(a=>{let x=0,y=0;return a.map(p=>[(x+=p[0])*kx+tx,(y+=p[1])*ky+ty])}),archi=veri.map(a=>a.flatMap((p,i)=>i?[...spezza(a[i-1],p),p]:[p])),uso=new Uint8Array(archi.length),rango=new Float32Array(archi.length);
 const anello=(l,A,conta)=>{const r=[];for(const i of l){const k=i<0?~i:i;if(conta)uso[k]++;const a=i<0?[...A[k]].reverse():A[k];for(let j=r.length?1:0;j<a.length;j++)r.push(a[j])}r.pop();return r};
 const pos=[],idx=[],giri=[],gruppi=[];let nv=0,scarti=0;
 for(const g of topo.objects[acqua?'laghi':'mondo'].geometries){if(!g.arcs)continue;const n=acqua?g.properties.r:ordine.indexOf(g.id??g.properties.id);if(n<0)continue;
  const start=idx.length,r0=giri.length,v0=nv,num=new Map(),box=[999,99,-999,-99];let mig=null,ma=-1;
  const punto=p=>{const x=X(p[0]),y=Y(p[1]),c=x+','+y;let i=num.get(c);if(i===undefined){num.set(c,i=nv++);pos.push(x,y)}return i};
  for(const arcs of g.type=='Polygon'?[g.arcs]:g.arcs){const p=arcs.map(l=>anello(l,archi,true));if(acqua)for(const l of arcs)for(const i of l)rango[i<0?~i:i]=20+n;
   const r=anello(arcs[0],veri);let x0=999,x1=-999,y0=99,y1=-99,s=0,ax=0,ay=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const[x,y]=r[i],[u,v]=r[j],k=u*y-x*v;s+=k;ax+=(x+u)*k;ay+=(y+v)*k;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   box[0]=Math.min(box[0],x0);box[1]=Math.min(box[1],y0);box[2]=Math.max(box[2],x1);box[3]=Math.max(box[3],y1);
   const a=Math.abs(s)*Math.cos((y0+y1)/2*RAD);if(a>ma){ma=a;const ok=Math.abs(s)>1e-3;mig={lon:ok?ax/3/s:(x0+x1)/2,lat:ok?ay/3/s:(y0+y1)/2,box:[x0,y0,x1,y1]}}
   if(!acqua)for(const r of p)giri.push(r.map(punto));
   const segno=Math.sign(area(p[0])),atteso=Math.abs(area(p[0]))-p.slice(1).reduce((t,r)=>t+Math.abs(area(r)),0);let fatto=0;
   const riempi=(c)=>{const f=[],b=[];for(const r of c){if(f.length)b.push(f.length/2);for(const q of r)f.push(q[0],q[1])}const t=earcut(f,b);for(let i=0;i<t.length;i+=3){const[A,B,C]=[t[i],t[i+1],t[i+2]],w=Math.abs((f[2*B]-f[2*A])*(f[2*C+1]-f[2*A+1])-(f[2*C]-f[2*A])*(f[2*B+1]-f[2*A+1]))/2;fatto+=w;const v=[A,B,C].map(i=>punto([f[2*i],f[2*i+1]]));if(v[0]!=v[1]&&v[1]!=v[2]&&v[2]!=v[0])idx.push(...v)}};
   const dritti=p.map((r,i)=>Math.sign(area(r))==(i?-segno:segno)?r:[...r].reverse());
   quadretti(dritti,c=>{const fuori=c.filter(r=>Math.sign(area(r))==segno),buchi=c.filter(r=>Math.sign(area(r))==-segno);const con=fuori.map(r=>[r]);for(const h of buchi){const x=con.find(q=>dentro([(h[0][0]+h[1][0])/2,(h[0][1]+h[1][1])/2],q[0]))||con[0];if(x)x.push(h)}con.forEach(riempi)});
   if(Math.abs(fatto-atteso)>Math.max(1e-6,atteso*1e-4)){scarti++;console.log('  area diversa',nome,ordine[n]||n,atteso.toFixed(5),fatto.toFixed(5))}}
  gruppi.push({n,start,count:idx.length-start,r0,r1:giri.length,v:nv-v0,box,centro:mig})}
 if(acqua)for(const g of topo.objects.fiumi.geometries)if(g.arcs)for(const l of g.type=='LineString'?[g.arcs]:g.arcs)for(const i of l){const k=i<0?~i:i;uso[k]=1;rango[k]=2+g.properties.r}
 // linee raggruppate a riquadri di 20 gradi: da vicino si disegnano solo quelli visibili
 const celle=new Map();archi.forEach((a,i)=>{if(!uso[i])return;const t=acqua?rango[i]:uso[i]>1?0:1;let catena=null,u=null;for(let j=1;j<a.length;j++){const p=a[j-1],q=a[j];if((Math.abs(p[0])>179.98&&Math.abs(q[0])>179.98)||(p[1]<-89.5&&q[1]<-89.5)){catena=null;continue}
  const c=Math.floor((p[0]+180)/20)*100+Math.floor((p[1]+90)/20);let e=celle.get(c);if(!e)celle.set(c,e={b:[999,99,-999,-99],n:0,l:[]});if(!catena||u!=c){catena={t,p:[p]};e.l.push(catena);u=c}catena.p.push(q);e.n++;
  for(const z of[p,q])e.b=[Math.min(e.b[0],z[0]),Math.min(e.b[1],z[1]),Math.max(e.b[2],z[0]),Math.max(e.b[3],z[1])]}});
 // file: lunghezza della testa, testa in JSON, poi numeri a differenze (pochi byte l'uno)
 const o=[];let px=0,py=0;const xy=(x,y)=>{varint(o,x-px);varint(o,y-py);px=x;py=y};for(let i=0;i<pos.length;i+=2)xy(pos[i],pos[i+1]);
 let u=0;for(const i of idx){varint(o,i-u);u=i}u=-1;for(const r of giri){varint(o,r.length);for(const i of r){varint(o,i-u-1);u=i}}
 let ns=0;const lista=[];for(const e of celle.values()){lista.push({box:e.b,start:ns,count:e.n});ns+=e.n;varint(o,e.l.length);for(const c of e.l){varint(o,c.t);varint(o,c.p.length);for(const p of c.p)xy(X(p[0]),Y(p[1]))}}
 const corto=(k,v)=>typeof v=='number'?+v.toFixed(6):v,testa=Buffer.from(JSON.stringify({acqua,kx:0,ky:0,tx:0,ty:0,nv,ni:idx.length,ng:giri.length,np:giri.reduce((t,r)=>t+r.length,0),ns,gruppi:acqua?gruppi.map(g=>({n:g.n,v:g.v})):gruppi,celle:lista},corto).replace('"kx":0,"ky":0,"tx":0,"ty":0',`"kx":${kx/FINE},"ky":${ky/FINE},"tx":${tx},"ty":${ty}`)),l=Buffer.alloc(4);l.writeUInt32LE(testa.length);
 const d=Buffer.concat([l,testa,Buffer.from(o)]);fs.writeFileSync(new URL('../dati/'+nome+'.map',QUI),d);const g=leggi(d.buffer.slice(d.byteOffset,d.byteOffset+d.length));
 console.log(nome,'| triangoli',idx.length/3,'| punti',nv,'| linee',ns,'|',Math.round(d.length/1024),'KB | aree diverse',scarti,'| riletto',g.idx.length==idx.length&&g.seg.length==ns*4)}
for(const n of process.argv[2]?[process.argv[2]]:['mondo','dettaglio','acque'])prepara(n);
