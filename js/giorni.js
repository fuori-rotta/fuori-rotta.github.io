// Quali domande escono in ogni giorno: uguali per tutti, si cambia a mezzanotte ora italiana. Usato dalla pagina e da strumenti/congela.cjs.
import{DOMANDE}from'../dati/paesi.js?v=25';
import*as VE from'../dati/passate.js?v=25';
export const INIZIO=Date.UTC(2026,11,25);
export const oggi=()=>{const[a,m,g]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);return Math.max(1,Math.round((Date.UTC(a,m-1,g)-INIZIO)/864e5)+1)};
const caso=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// cinque caselle: due pop, una da guardare o indovinare, due classiche
const{PASSATE}=VE;
// tutte le domande, comprese quelle delle spedizioni gia' uscite che oggi non si pescano piu'
export const TUTTE=Object.fromEntries([...DOMANDE,...(VE.VECCHIE||[])].map(q=>[q.id,q]));
const CASELLE=[[8,9,10,11,12,24],[13,14,15,16,17,23,25],[18,19,20,21,22],[0,1,2,3],[4,5,6,7]];
const gruppo=(lv,k)=>gruppo[lv+k]??=DOMANDE.filter(q=>q.l.includes(lv)&&CASELLE[k].includes(q.s)).map(q=>q.id);
// ogni casella gira tutte le sue domande prima di ripeterne una
const compila=(lv,pesca,r)=>mescola([0,1,2,3,4].map(k=>pesca(gruppo(lv,k),k)),r);
export const delGiorno=(n,lv)=>{const f=PASSATE[lv]?.[n];if(f?.every(i=>TUTTE[i]))return[...f];const z=lv.charCodeAt(0)*131;return compila(lv,(g,k)=>{const x=n-1;return mescola(g,caso(k*1000+z+Math.floor(x/g.length)))[x%g.length]},caso(n*7919+z))};

// --- Allenamento: niente torna finche' ci sono cose nuove ---
// Le domande a cinque righe si compongono al momento, una riga per rarita', con gli indizi mai visti (o visti da piu' tempo).
// "visti" e' l'elenco di quello che si e' gia' visto, dal piu' vecchio al piu' recente.
const sigla=t=>{let a=5381,b=52711;for(const c of t){a=(a*33^c.codePointAt(0))>>>0;b=(b*31+c.codePointAt(0))>>>0}return(a.toString(36)+b.toString(36)).slice(0,9)};
export const chiavi=q=>q.r?q.r.map(x=>sigla((q.s>17&&q.s<22?q.s:'')+x[1])):[sigla(q.id)];
const scorta=lv=>scorta[lv]??=(()=>{const F={};for(const q of DOMANDE)if(q.l.includes(lv)){const f=F[q.s]??={t:q.t,n:q.n,intere:[],righe:[{},{},{},{},{}]};if(!q.r)f.intere.push(q);else{f.t=q.t;f.n=q.n;for(const x of q.r){const o=x[0].split(' ');f.righe[q.liv[q.ok.indexOf(o[0])]][x[1]]=x}}}return F})();
export function aCaso(lv,visti=[]){const eta=new Map(visti.map((k,i)=>[k,i])),da=k=>eta.get(k)??-1,F=scorta(lv),usate=[],C=(a)=>a[Math.floor(Math.random()*a.length)];let ora=visti.length;
 const nuova=q=>da(chiavi(q)[0])<0,riga=(s,x)=>da(sigla((s>17&&s<22?s:'')+x[1]));
 // di una lista prende a caso tra le cose mai viste; se sono finite, tra quelle viste da piu' tempo
 const pesca=(a,e)=>{const m=a.map(x=>[x,e(x)]),n=m.filter(x=>x[1]<0);return(n.length?C(n):C(m.sort((x,y)=>x[1]-y[1]).slice(0,Math.ceil(m.length/4))))[0]};
 const componi=s=>{const f=F[s],r=[];for(const k of[0,1,2,3,4]){const L=Object.values(f.righe[k]).filter(x=>!x[0].split(' ').some(o=>r.some(y=>y[0].split(' ').includes(o))));if(!L.length)return null;r.push(pesca(L,x=>riga(s,x)))}
  const ok=[],liv=[];r.forEach((x,k)=>x[0].split(' ').forEach(o=>{ok.push(o);liv.push(k)}));return{id:'a'+s+lv+sigla(r.map(x=>x[1]).join()),s,t:f.t,n:f.n,ok,liv,l:lv,r:mescola(r,Math.random)}};
 return mescola(CASELLE.map(c=>{const S=c.filter(s=>F[s]);
  // una famiglia esce tanto piu' spesso quante piu' cose nuove ha ancora
  const peso=S.map(s=>{const f=F[s],i=f.intere.filter(nuova).length,g=Math.min(...f.righe.map(b=>Object.values(b).filter(x=>riga(s,x)<0).length));return{s,i,g:s==23?Math.min(g,6):g}}),tot=peso.reduce((a,x)=>a+x.i+x.g,0);
  let q=null;for(let prove=0;!q&&prove<20;prove++){let p,n;if(tot){let d=Math.random()*tot;p=peso.find(x=>(d-=x.i+x.g)<0)||peso[0];n=Math.random()*(p.i+p.g)<p.i}else{p=C(peso);const f=F[p.s];n=f.intere.length&&(!Object.keys(f.righe[0]).length||Math.random()<.2)}
   q=n?pesca(F[p.s].intere,x=>da(chiavi(x)[0])):componi(p.s)}
  for(const k of chiavi(q))eta.set(k,ora++);return q}),Math.random)}
