// Confini precisi dei cinque microstati europei (da OpenStreetMap, licenza ODbL) dentro strumenti/mappa/dettaglio.json e mondo.json. Dopo: node strumenti/mappa.mjs
// Uso: node strumenti/piccoli.cjs   (legge strumenti/fonti/osm/<codice>.json e costa.json; si puo' rilanciare)
const fs=require('fs'),path=require('path'),O=path.join(__dirname,'fonti/osm'),leggi=f=>JSON.parse(fs.readFileSync(path.join(O,f)));
const K=Math.cos(44*Math.PI/180),dist=(a,b)=>Math.hypot((a[0]-b[0])*K,a[1]-b[1]),area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return s};
function sfoltisci(l,e){if(l.length<3)return l;const a=l[0],b=l.at(-1),dx=(b[0]-a[0])*K,dy=b[1]-a[1],n=Math.hypot(dx,dy);let m=0,k=0;for(let i=1;i<l.length-1;i++){const x=(l[i][0]-a[0])*K,y=l[i][1]-a[1],d=n?Math.abs(x*dy-y*dx)/n:Math.hypot(x,y);if(d>m){m=d;k=i}}return m<e?[a,b]:[...sfoltisci(l.slice(0,k+1),e).slice(0,-1),...sfoltisci(l.slice(k),e)]}
const dentro=(p,r)=>{let i=false;for(let a=0,b=r.length-1;a<r.length;b=a++){const[x,y]=r[a],[u,v]=r[b];if((y>p[1])!=(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)i=!i}return i};
const vicino=(p,r)=>r.reduce((m,q,i)=>dist(p,q)<dist(p,r[m])?i:m,0),anello=id=>{const g=leggi(id+'.json')[0].geojson,r=g.coordinates[0];return r.slice(0,-1)};
const giro=(r,a,b)=>{const o=[];for(let i=a;;i=(i+1)%r.length){o.push(r[i]);if(i==b)return o}};
// Monaco: il confine ufficiale comprende il mare, quindi la parte sul mare si prende dalla linea di costa
function monaco(){const r=anello('MCO'),V=leggi('costa.json').elements.map(w=>w.geometry.map(p=>[p.lon,p.lat]));let c=V.shift();for(let ok=true;ok;){ok=false;for(let i=0;i<V.length;i++){const v=V[i];if(dist(v[0],c.at(-1))<1e-7)c=[...c,...v.slice(1)];else if(dist(v.at(-1),c[0])<1e-7)c=[...v.slice(0,-1),...c];else continue;V.splice(i,1);ok=true;break}}
 let s=-1,e=-1;c.forEach((p,i)=>{if(dentro(p,r)){if(s<0)s=i;e=i}});const mare=c.slice(s,e+1),i=vicino(mare[0],r),j=vicino(mare.at(-1),r),A=giro(r,i,j),B=giro(r,j,i).reverse(),nord=l=>l.reduce((m,p)=>m+p[1],0)/l.length,terra=nord(A)>nord(B)?A:B;console.log('Monaco: costa',c.length,'dentro',mare.length,'terra',terra.length);mare[0]=terra[0];mare[mare.length-1]=terra.at(-1);return{terra,mare}}
for(const f of['dettaglio','mondo']){const F=path.join(__dirname,'mappa',f+'.json'),t=JSON.parse(fs.readFileSync(F)),{scale:s,translate:T}=t.transform,geo=k=>{let x=0,y=0;return t.arcs[k].map(p=>[(x+=p[0])*s[0]+T[0],(y+=p[1])*s[1]+T[1]])};
 const scrivi=(k,l)=>{let x=0,y=0;t.arcs[k]=l.map(p=>{const u=Math.round((p[0]-T[0])/s[0]*50)/50,v=Math.round((p[1]-T[1])/s[1]*50)/50,d=[+(u-x).toFixed(2),+(v-y).toFixed(2)];x=u;y=v;return d})};
 const e=.00006; // circa 7 metri
 for(const id of['VAT','SMR','MCO','LIE','AND']){const g=t.objects.mondo.geometries.find(g=>(g.id??g.properties.id)==id),L=g.arcs[0].map(i=>i<0?~i:i);
  if(L.length==1){const v=geo(L[0]),r=anello(id);if(area(r)*area(v)<0)r.reverse();const m=r.length>>1;scrivi(L[0],[...sfoltisci(r.slice(0,m+1),e).slice(0,-1),...sfoltisci([...r.slice(m),r[0]],e)]);console.log(f,id,t.arcs[L[0]].length);continue}
  const[a,b]=L,va=geo(a),J=[va[0],va.at(-1)];let na,nb,tutto;
  if(id=='MCO'){const{terra,mare}=monaco();na=terra;nb=mare;tutto=[...terra,...[...mare].reverse()];if(dist(na[0],J[0])>dist(na.at(-1),J[0])){na=[...na].reverse();nb=[...nb].reverse()}}
  else{const r=anello(id);tutto=r;const i=vicino(J[0],r),j=vicino(J[1],r),P=giro(r,i,j),Q=giro(r,j,i).reverse(),sc=l=>va.reduce((m,p)=>m+dist(p,l[vicino(p,l)]),0);[na,nb]=sc(P)<sc(Q)?[P,Q]:[Q,P]}
  const vb=geo(b),stesso=dist(vb[0],J[0])<=dist(vb.at(-1),J[0]),nuovi=[na[0],na.at(-1)];
  // le linee degli altri paesi che arrivano negli stessi punti si spostano sul confine nuovo
  t.arcs.forEach((_,k)=>{if(k==a||k==b)return;let l=null;for(const q of[0,1])for(const cap of[0,1]){const w=l||geo(k),p=cap?w.at(-1):w[0];if(dist(p,J[q])<1e-6){l=cap?[...w].reverse():w;l[0]=nuovi[q];while(l.length>2&&(dentro(l[1],tutto)||dist(l[1],nuovi[q])<dist(J[q],nuovi[q])))l.splice(1,1);if(cap)l.reverse()}}if(l){scrivi(k,l);console.log('  linea vicina',k,'spostata di metri',J.map((j,i)=>Math.round(dist(j,nuovi[i])*111000)).join(' '))}});
  scrivi(a,sfoltisci(na,e));scrivi(b,sfoltisci(stesso?nb:[...nb].reverse(),e));console.log(f,id,t.arcs[a].length,t.arcs[b].length)}
 fs.writeFileSync(F,JSON.stringify(t));console.log(f,(fs.statSync(F).size/1e6).toFixed(2),'MB')}
