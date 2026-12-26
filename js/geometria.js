// Da confini compressi (topojson) a triangoli e linee per la scheda grafica. Usato dalla pagina e dal lavoratore in sottofondo.
import earcut from'./earcut.js?v=47';
const RAD=Math.PI/180;
// in quante parti dividere un tratto lungo: come i triangoli (sempre a meta'), cosi' linee e colori combaciano anche da vicino
export const pezzi=(x,y,u,v)=>{let k=1,l=Math.hypot(u-x,v-y);while(l>=4){l/=2;k*=2}return k};
export function costruisci(topo,ordine){
 const{scale:[kx,ky],translate:[tx,ty]}=topo.transform,acqua=!ordine;
 // numeri in fila (x,y,x,y...) e non coppie: su iPhone le coppie portavano la pagina oltre 1 GB. topo.arcs si svuota man mano: topo non si puo' riusare
 const archi=topo.arcs.map((a,i)=>{let x=0,y=0,j=0;const r=new Float64Array(a.length*2);for(const p of a){r[j++]=(x+=p[0])*kx+tx;r[j++]=(y+=p[1])*ky+ty}topo.arcs[i]=null;return r}),uso=new Uint8Array(archi.length),rango=new Float32Array(archi.length);
 const anello=l=>{const r=[];for(const i of l){const k=i<0?~i:i;uso[k]++;const a=archi[k],m=a.length;for(let j=r.length?2:0;j<m;j+=2){const q=i<0?m-2-j:j;r.push(a[q],a[q+1])}}r.length-=2;return r};
 const pos=[],num=[],idx=[],pts=[],inizi=[0],gruppi=[];
 for(const g of topo.objects[acqua?'laghi':'mondo'].geometries){if(!g.arcs)continue;const n=acqua?g.properties.r:ordine.indexOf(g.id??g.properties.id);if(n<0)continue;
  const start=idx.length,r0=inizi.length-1,box=[999,99,-999,-99];let mig=null,ma=-1;
  for(const arcs of g.type=='Polygon'?[g.arcs]:g.arcs){const p=arcs.map(anello);if(acqua)for(const l of arcs)for(const i of l)rango[i<0?~i:i]=20+n;
   const f=[],b=[];for(const r of p){if(f.length)b.push(f.length/2);for(const q of r){f.push(q);if(!acqua)pts.push(q)}if(!acqua)inizi.push(pts.length)}
   let x0=999,x1=-999,y0=99,y1=-99,s=0,ax=0,ay=0;const r=p[0];for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const x=r[i],y=r[i+1],u=r[j],v=r[j+1],k=u*y-x*v;s+=k;ax+=(x+u)*k;ay+=(y+v)*k;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   box[0]=Math.min(box[0],x0);box[1]=Math.min(box[1],y0);box[2]=Math.max(box[2],x1);box[3]=Math.max(box[3],y1);
   const a=Math.abs(s)*Math.cos((y0+y1)/2*RAD);if(a>ma){ma=a;const ok=Math.abs(s)>1e-3;mig={lon:ok?ax/3/s:(x0+x1)/2,lat:ok?ay/3/s:(y0+y1)/2,box:[x0,y0,x1,y1]}}
   const base=pos.length/2;for(let i=0;i<f.length;i+=2){pos.push(f[i],f[i+1]);num.push(n)}
   const t=earcut(f,b),pila=[];for(let i=0;i<t.length;i+=3)pila.push(t[i]+base,t[i+1]+base,t[i+2]+base);
   const medi=new Map(),L=(a,b)=>(pos[a*2]-pos[b*2])**2+(pos[a*2+1]-pos[b*2+1])**2;
   // i triangoli grandi si dividono, così seguono la curva del globo
   while(pila.length){const c=pila.pop(),b=pila.pop(),a=pila.pop(),l=[L(a,b),L(b,c),L(c,a)],m=Math.max(...l);if(m<16){idx.push(a,b,c);continue}
    const[p1,p2,p3]=m==l[0]?[a,b,c]:m==l[1]?[b,c,a]:[c,a,b];const ch=p1<p2?p1*1e7+p2:p2*1e7+p1;let k=medi.get(ch);
    if(k===undefined){k=pos.length/2;pos.push((pos[p1*2]+pos[p2*2])/2,(pos[p1*2+1]+pos[p2*2+1])/2);num.push(n);medi.set(ch,k)}pila.push(p1,k,p3,k,p2,p3)}}
  gruppi.push({n,start,count:idx.length-start,r0,r1:inizi.length-1,box,centro:mig})}
 if(acqua)for(const g of topo.objects.fiumi.geometries)if(g.arcs)for(const l of g.type=='LineString'?[g.arcs]:g.arcs)for(const i of l){const k=i<0?~i:i;uso[k]=1;rango[k]=2+g.properties.r}
 // linee raggruppate a riquadri di 20 gradi: da vicino si disegnano solo quelli visibili
 const celle=new Map();archi.forEach((a,i)=>{if(!uso[i])return;const t=acqua?rango[i]:uso[i]>1?0:1;for(let j=2;j<a.length;j+=2){const x=a[j-2],y=a[j-1],u=a[j],v=a[j+1];if((Math.abs(x)>179.98&&Math.abs(u)>179.98)||(y<-89.5&&v<-89.5))continue;
  const k=pezzi(x,y,u,v);for(let q=0;q<k;q++){const p=[x+(u-x)*q/k,y+(v-y)*q/k,x+(u-x)*(q+1)/k,y+(v-y)*(q+1)/k],c=Math.floor((p[0]+180)/20)*100+Math.floor((p[1]+90)/20);let e=celle.get(c);if(!e)celle.set(c,e={s:[],t:[],b:[999,99,-999,-99]});e.s.push(p[0]*RAD,p[1]*RAD,p[2]*RAD,p[3]*RAD);e.t.push(t);
   e.b[0]=Math.min(e.b[0],p[0],p[2]);e.b[1]=Math.min(e.b[1],p[1],p[3]);e.b[2]=Math.max(e.b[2],p[0],p[2]);e.b[3]=Math.max(e.b[3],p[1],p[3])}}});
 let n=0;for(const e of celle.values())n+=e.t.length;const seg=new Float32Array(n*4),tipo=new Float32Array(n),lista=[];n=0;for(const e of celle.values()){seg.set(e.s,n*4);tipo.set(e.t,n);lista.push({box:e.b,start:n,count:e.t.length});n+=e.t.length}
 return{acqua,pos:Float32Array.from(pos,v=>v*RAD),num:new Float32Array(num),idx:new Uint32Array(idx),pts:new Float32Array(pts),inizi:new Uint32Array(inizi),gruppi,seg,tipo,celle:lista}}
