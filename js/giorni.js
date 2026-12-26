// Quali domande escono in ogni giorno: uguali per tutti, si cambia a mezzanotte ora italiana. Usato dalla pagina e da strumenti/congela.cjs.
import{DOMANDE}from'../dati/paesi.js?v=18';
import{PASSATE}from'../dati/passate.js?v=18';
export const INIZIO=Date.UTC(2026,11,25);
export const oggi=()=>{const[a,m,g]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);return Math.max(1,Math.round((Date.UTC(a,m-1,g)-INIZIO)/864e5)+1)};
const caso=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// cinque caselle: due pop, una da guardare o indovinare, due classiche
const CASELLE=[[8,9,10,11,12],[13,14,15,16,17,23],[18,19,20,21,22],[0,1,2,3],[4,5,6,7]],esiste=new Set(DOMANDE.map(q=>q.id));
const gruppo=(lv,k)=>gruppo[lv+k]??=DOMANDE.filter(q=>q.l.includes(lv)&&CASELLE[k].includes(q.s)).map(q=>q.id);
// ogni casella gira tutte le sue domande prima di ripeterne una
const compila=(lv,pesca,r)=>mescola([0,1,2,3,4].map(k=>pesca(gruppo(lv,k),k)),r);
export const delGiorno=(n,lv)=>{const f=PASSATE[lv]?.[n];if(f?.every(i=>esiste.has(i)))return[...f];const z=lv.charCodeAt(0)*131;return compila(lv,(g,k)=>{const x=n-1;return mescola(g,caso(k*1000+z+Math.floor(x/g.length)))[x%g.length]},caso(n*7919+z))};
export const aCaso=lv=>compila(lv,g=>g[Math.floor(Math.random()*g.length)],Math.random);
