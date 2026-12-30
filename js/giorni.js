// Quali domande escono in ogni giorno: uguali per tutti, si cambia a mezzanotte ora italiana. Usato dalla pagina e da strumenti/congela.cjs.
import{DOMANDE}from'../dati/paesi.js?v=101';
import*as VE from'../dati/passate.js?v=101';
export const INIZIO=Date.UTC(2026,11,25);
export const oggi=()=>{const[a,m,g]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);return Math.max(1,Math.round((Date.UTC(a,m-1,g)-INIZIO)/864e5)+1)};
const caso=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const{PASSATE}=VE;
// tutte le domande, comprese quelle delle spedizioni gia' uscite che oggi non si pescano piu'
export const TUTTE=Object.fromEntries([...DOMANDE,...(VE.VECCHIE||[])].map(q=>[q.id,q]));
const CINQUE=[18,19,20,21,22,23,25],SCOLASTICHE=/^((come|popo|mena|piup|piua|clett|nord|sud|p5|p510|p1|p20|p40|medio|vuoto|c1|c5|linspa|lineng|linfra|linara|colgiallo|colblu|colnero|colverde|iniS|capB|lin)-|(lat41|lat40e|vuoto|a1k|p1|p02|p005)$)/;
// vecchie domande che ora hanno la gemella tra le curiose: restano solo nelle spedizioni
// e il volo del 29/12/2026: la sua rotta vera e' troppo lontana da quella che ci si immagina
const GEMELLE=/^cur-(vo-dubai-vladivostok|li-mostri)$|(LEONIINLIBERTA|TIGRIINLIBERTA|GIRAFFEINLIBERTA|RENNEOCARIBU|PINGUINIINLIBERTA|VINTOLEUROVISION|IMPEROROMANO)[A-Z]{3}$/;
// Le spedizioni (dal 29/12/2026): cinque domande quasi tutte con tante risposte giuste, circa sette curiose ogni tre di geografia.
// Un giorno su quattro una lascia il posto a una a cinque righe (bandiere, forme, indizi).
// Il mucchio gira tutto prima di ripetersi; in fondo ci sono le domande piu' scolastiche e quelle gia' uscite nei giorni fissati (PASSATE).
// voli, distanze, paralleli, frontiere e giochi con le lettere stanno nel mucchio della geografia, per non riempire le giornate
const DIGEO=/^cur-(vo|di|tr|pa|me|fr|zo|ci|pw|cw|le)-/;
// domande in prova: si trovano solo nell'Allenamento, finche' Massimo non le approva. Con l'indirizzo ?nuove l'Allenamento pesca solo queste.
// Ora non ce n'e' nessuna: per metterne, scrivere qui i loro codici, per esempio /^cur-(vs-colombo|cs-bond)$/
const PROVA=/^$/,prove=lv=>DOMANDE.filter(q=>PROVA.test(q.id)&&q.l.includes(lv));
const curiose=lv=>DOMANDE.filter(q=>q.c&&!DIGEO.test(q.id)&&!PROVA.test(q.id)&&!GEMELLE.test(q.id)&&q.l.includes(lv)),geografia=lv=>DOMANDE.filter(q=>!q.r&&(!q.c||DIGEO.test(q.id))&&q.l.includes(lv)&&q.ok.length>7&&!SCOLASTICHE.test(q.id)&&!GEMELLE.test(q.id)),scuola=lv=>DOMANDE.filter(q=>!q.r&&!q.c&&q.l.includes(lv)&&q.ok.length>7&&SCOLASTICHE.test(q.id)&&!GEMELLE.test(q.id)),righe=lv=>DOMANDE.filter(q=>q.r&&q.l.includes(lv)&&CINQUE.includes(q.s));
const memo={},ultimo=lv=>memo['u'+lv]??=Math.max(0,...Object.keys(PASSATE[lv]||{}).map(Number));
// un giro intero: i mucchi si mescolano in proporzione, poi si sistemano a cinque a cinque con argomenti diversi finche' si puo'
const giro=(lv,nome)=>memo[lv+nome]??=(()=>{const usate=new Set(Object.values(PASSATE[lv]||{}).flat()),r=caso(lv.charCodeAt(0)*131+nome.charCodeAt(0)*7919),m=f=>mescola(f(lv).filter(q=>!usate.has(q.id)),r);
 if(nome=='r')return[...m(righe),...righe(lv).filter(q=>usate.has(q.id))].map(q=>q.id);
 const passo=a=>a.map((q,i)=>[q,(i+.5)/a.length]),tipo=q=>q.c?q.id.split('-')[1]:'g',a=[...[...passo(m(curiose)),...passo(m(geografia))].sort((x,y)=>x[1]-y[1]).map(x=>x[0]),...m(scuola),...[...curiose(lv),...geografia(lv)].filter(q=>usate.has(q.id))];
 // finestra corta: si cerca tra le prossime trenta, cosi' le scolastiche restano in fondo
 const o=[];while(a.length){const g=o.slice(-4),ok=k=>a.slice(0,30).findIndex(q=>k(q)&&!g.some(x=>tipo(x)==tipo(q)&&tipo(q).length==2));let i=ok(q=>!g.some(x=>x.s==q.s));if(i<0)i=ok(q=>g.filter(x=>x.s==q.s).length<2);o.push(a.splice(i<0?0:i,1)[0])}return o.map(q=>q.id)})();
const presa=(lv,nome,i)=>{const g=giro(lv,nome);return g[i%g.length]};
export const delGiorno=(n,lv)=>{const f=PASSATE[lv]?.[n];if(f?.every(i=>TUTTE[i]))return[...f];
 const x=Math.max(0,n-ultimo(lv)-1),q=Math.floor(x/4),r=x%4==3,da=5*x-q,v=[0,1,2,3].map(j=>presa(lv,'m',da+j));v.push(r?presa(lv,'r',q):presa(lv,'m',da+4));
 return mescola([...new Set(v)],caso(n*7919+lv.charCodeAt(0)*131))};

// --- Allenamento: niente torna finche' ci sono cose nuove ---
// Le domande a cinque righe si compongono al momento, una riga per rarita', con gli indizi mai visti (o visti da piu' tempo).
// "visti" e' l'elenco di quello che si e' gia' visto, dal piu' vecchio al piu' recente.
const sigla=t=>{let a=5381,b=52711;for(const c of t){a=(a*33^c.codePointAt(0))>>>0;b=(b*31+c.codePointAt(0))>>>0}return(a.toString(36)+b.toString(36)).slice(0,9)};
export const chiavi=q=>q.r?q.r.map(x=>sigla((q.s>17&&q.s<22?q.s:'')+x[1])):[sigla(q.id)];
const scorta=lv=>scorta[lv]??=(()=>{const F={};for(const q of DOMANDE)if(q.l.includes(lv)){const f=F[q.s]??={t:q.t,n:q.n,intere:[],righe:[{},{},{},{},{}]};if(!q.r)f.intere.push(q);else{f.t=q.t;f.n=q.n;for(const x of q.r){const o=x[0].split(' ');f.righe[q.liv[q.ok.indexOf(o[0])]][x[1]]=x}}}return F})();
export function aCaso(lv,visti=[],nuove=false){nuove=nuove&&prove(lv).length>4;const eta=new Map(visti.map((k,i)=>[k,i])),da=k=>eta.get(k)??-1,F=scorta(lv),usate=[],C=(a)=>a[Math.floor(Math.random()*a.length)];let ora=visti.length;
 const nuova=q=>da(chiavi(q)[0])<0,riga=(s,x)=>da(sigla((s>17&&s<22?s:'')+x[1]));
 // di una lista prende a caso tra le cose mai viste; se sono finite, tra quelle viste da piu' tempo
 const pesca=(a,e)=>{const m=a.map(x=>[x,e(x)]),n=m.filter(x=>x[1]<0);return(n.length?C(n):C(m.sort((x,y)=>x[1]-y[1]).slice(0,Math.ceil(m.length/4))))[0]};
 const componi=s=>{const f=F[s],r=[];for(const k of[0,1,2,3,4]){const L=Object.values(f.righe[k]).filter(x=>!x[0].split(' ').some(o=>r.some(y=>y[0].split(' ').includes(o))));if(!L.length)return null;r.push(pesca(L,x=>riga(s,x)))}
  const ok=[],liv=[];r.forEach((x,k)=>x[0].split(' ').forEach(o=>{ok.push(o);liv.push(k)}));return{id:'a'+s+lv+sigla(r.map(x=>x[1]).join()),s,t:f.t,n:f.n,ok,liv,l:lv,r:mescola(r,Math.random)}};
 // Quasi tutte hanno tante risposte giuste (richiesta di Massimo): tre curiose e due di geografia.
 // Solo ogni tanto (una partita su quattro) una delle due di geografia lascia il posto a una a cinque righe.
 const CU=nuove?prove(lv):[...curiose(lv),...prove(lv)],GE=geografia(lv),out=[],fam=new Set,cinque=Math.random()<.25;
 const vedi=q=>{for(const k of chiavi(q))eta.set(k,ora++);out.push(q);fam.add(q.s)};
 const tra=L=>{const a=L.filter(q=>!out.includes(q)),b=a.filter(q=>!fam.has(q.s)&&nuova(q));return pesca(b.length?b:a,q=>da(chiavi(q)[0]))};
 if(nuove){for(let k=0;k<5;k++)vedi(tra(CU));return mescola(out,Math.random)}
 for(let k=0;k<3;k++)vedi(tra(CU));vedi(tra(GE));
 let q=null;if(cinque)for(let p=0;!q&&p<20;p++){const s=C(CINQUE);if(F[s])q=componi(s)}vedi(q||tra(GE));
 return mescola(out,Math.random)}
