// Legge la mappa gia' pronta (dati/*.map, fatta da strumenti/mappa.mjs): triangoli, contorni e linee per la scheda grafica. Usato dalla pagina e dal lavoratore in sottofondo.
const RAD=Math.PI/180;
export function leggi(b){const l=new DataView(b).getUint32(0,true),B=new Uint8Array(b),h=JSON.parse(new TextDecoder().decode(B.subarray(4,4+l))),{kx,ky,tx,ty}=h;let i=4+l,x=0,y=0,j=0;
 const n=()=>{let v=0,m=1,c;do{c=B[i++];v+=(c&127)*m;m*=128}while(c>127);return v%2?-(v+1)/2:v/2};
 // i conti in doppia precisione, poi si arrotonda una volta sola
 const pos=new Float32Array(h.nv*2),gradi=h.acqua?null:new Float32Array(h.nv*2);for(j=0;j<pos.length;j+=2){x+=n();y+=n();const a=x*kx+tx,c=y*ky+ty;pos[j]=a*RAD;pos[j+1]=c*RAD;if(gradi){gradi[j]=a;gradi[j+1]=c}}
 const num=new Float32Array(h.nv);j=0;for(const g of h.gruppi){num.fill(g.n,j,j+g.v);j+=g.v}
 const idx=new Uint32Array(h.ni);let u=0;for(j=0;j<h.ni;j++)idx[j]=u+=n();
 const pts=new Float32Array(h.np*2),inizi=new Uint32Array(h.ng+1);u=-1;let q=0;for(let r=0;r<h.ng;r++){for(let k=n();k--;){u+=n()+1;pts[q++]=gradi[u*2];pts[q++]=gradi[u*2+1]}inizi[r+1]=q}
 const seg=new Float32Array(h.ns*4),tipo=new Float32Array(h.ns);let s=0;for(let c=0;c<h.celle.length;c++)for(let m=n();m--;){const t=n();let k=n(),a=0,o=0;for(let p=0;p<k;p++){x+=n();y+=n();const e=(x*kx+tx)*RAD,f=(y*ky+ty)*RAD;if(p){const w=s*4;seg[w]=a;seg[w+1]=o;seg[w+2]=e;seg[w+3]=f;tipo[s++]=t}a=e;o=f}}
 return{acqua:h.acqua,pos,num,idx,pts,inizi,gruppi:h.gruppi,seg,tipo,celle:h.celle}}
