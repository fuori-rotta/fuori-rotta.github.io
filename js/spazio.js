// Il volo del giorno: i punti della sfida decidono fin dove arriva il razzo. Ogni giorno si riparte dalla Terra.
const AL=9.461e12; // un anno luce in km
// tutte le tappe: nome, "hai superato...", "sei arrivato...", distanza dalla Terra in km (per i pianeti: circa la più breve possibile), che posto è
const POSTI={
rampa:['Rampa di lancio','','sulla rampa di lancio',0,'Il razzo è pronto, ma oggi non si parte. Domani si riprova.'],
iss:['Stazione Spaziale','la Stazione Spaziale','alla Stazione Spaziale',400,'Gira intorno alla Terra ogni 90 minuti: chi ci vive vede 16 albe al giorno.'],
luna:['Luna','la Luna','sulla Luna',384400,'Dodici persone ci hanno camminato, tutte tra il 1969 e il 1972.'],
marte:['Marte','Marte','su Marte',5.5e7,'Ha il vulcano più alto del sistema solare: l\'Olympus Mons, alto più del doppio dell\'Everest.'],
asteroidi:['Cintura degli asteroidi','la cintura degli asteroidi','alla cintura degli asteroidi',2.6e8,'Nei film sono ammassati. In realtà tra un asteroide e l\'altro c\'è tantissimo vuoto.'],
giove:['Giove','Giove','su Giove',5.9e8,'È il pianeta più grande: la sua Grande Macchia Rossa è una tempesta più larga della Terra.'],
saturno:['Saturno','Saturno','su Saturno',1.2e9,'I suoi anelli sono fatti quasi tutti di pezzi di ghiaccio.'],
urano:['Urano','Urano','su Urano',2.6e9,'Gira coricato su un fianco: ai suoi poli il giorno dura 42 anni, e poi la notte altrettanto.'],
nettuno:['Nettuno','Nettuno','su Nettuno',4.3e9,'È il pianeta più lontano dal Sole: per fare un giro ci mette 165 anni.'],
plutone:['Plutone','Plutone','su Plutone',5.9e9,'Dal 2006 è un pianeta nano, e ha una grande macchia chiara a forma di cuore.'],
kuiper:['Cintura di Kuiper','la cintura di Kuiper','nel cuore della cintura di Kuiper',6.7e9,'Un anello enorme di mondi ghiacciati oltre Nettuno. Anche Plutone ne fa parte.'],
eris:['Eris','Eris','su Eris',1.46e10,'Un pianeta nano grande quasi come Plutone. La sua scoperta è costata a Plutone il posto tra i pianeti.'],
eliopausa:['Confine del vento solare','il confine del vento solare','al confine del vento solare',1.8e10,'Fin qui soffia il vento del Sole. Si chiama eliopausa: da qui comincia lo spazio tra le stelle.'],
voyager:['Voyager 1','Voyager 1','fino a Voyager 1',2.59e10,'L\'oggetto umano più lontano di tutti, partito nel 1977. A novembre 2026 è arrivato a un giorno luce da noi.'],
lente:['Lente del Sole','la lente del Sole','alla lente del Sole',8.2e10,'Qui la gravità del Sole fa da lente d\'ingrandimento: un telescopio vedrebbe i pianeti di altre stelle.'],
sedna:['Sedna','Sedna','al punto più lontano di Sedna',1.4e11,'Un piccolo mondo rosso. Per un solo giro intorno al Sole ci mette circa 11.400 anni.'],
oort:['Nube di Oort','l\'inizio della nube di Oort','alla nube di Oort',3e11,'Da qui si pensa che arrivino molte comete. Nessuna sonda ci è mai arrivata.'],
fuori:['Fuori dal sistema solare','il bordo del sistema solare','al bordo del sistema solare',1.5e13,'La nube di Oort è finita. Il Sole ormai è una stella come le altre.'],
proxima:['Proxima Centauri','Proxima Centauri','a Proxima Centauri',4.2*AL,'È la stella più vicina dopo il Sole. La sua luce impiega più di quattro anni ad arrivare.'],
pleiadi:['Pleiadi','le Pleiadi','alle Pleiadi',440*AL,'Un gruppo di stelle giovani che si vede a occhio nudo nelle notti d\'inverno.'],
orione:['Nebulosa di Orione','la Nebulosa di Orione','alla Nebulosa di Orione',1340*AL,'Una nuvola di gas dove stanno nascendo stelle nuove.'],
centro:['Centro della Via Lattea','il centro della Via Lattea','al centro della Via Lattea',26000*AL,'Qui c\'è un buco nero che pesa circa quattro milioni di volte il Sole.'],
andromeda:['Andromeda','Andromeda','ad Andromeda',2.5e6*AL,'La grande galassia più vicina: è la cosa più lontana che si vede a occhio nudo.'],
confine:['Confine dell\'universo','','al confine dell\'universo osservabile',4.6e10*AL,'Più in là la luce non ha ancora fatto in tempo ad arrivare. Oltre non si va.']};
const posto1=id=>{const[n,s,a,d,t]=POSTI[id];return{id,n,s,a,d,t}};
// il giorno: con quanti punti si arriva a ogni tappa
export const TAPPE=Object.entries({rampa:0,iss:40,luna:80,marte:130,asteroidi:175,giove:220,saturno:270,urano:340,nettuno:420,plutone:500}).map(([id,p])=>({...posto1(id),p}));
// il viaggio totale: q = km percorsi in tutto per arrivarci. Fino alla nube di Oort sono km veri;
// poi si accende il motore a curvatura, altrimenti per la stella più vicina servirebbero più di 50 anni di partite
const OORT=POSTI.oort[3],GIORNATA=2e9;
export const LUNGO=[...Object.keys(POSTI).slice(0,17).map(id=>({...posto1(id),q:POSTI[id][3]})),...Object.entries({fuori:8,proxima:20,pleiadi:45,orione:80,centro:130,andromeda:200,confine:300}).map(([id,g])=>({...posto1(id),q:OORT+g*GIORNATA}))];
export const CURVATURA=16;
// imprese della giornata: r = risposte, con il continente del paese
export const IMPRESE=[
{id:'pieno',n:'Cinque su cinque',t:'Tutte le risposte giuste',ok:r=>r.length==5&&r.every(x=>x.l!=null)},
{id:'raro',n:'Colpo raro',t:'Almeno una risposta Introvabile',ok:r=>r.some(x=>x.l==4)},
{id:'scala',n:'Scala completa',t:'Cinque risposte di cinque rarità diverse',ok:r=>new Set(r.filter(x=>x.l!=null).map(x=>x.l)).size==5},
{id:'giro',n:'Giramondo',t:'Risposte giuste in almeno quattro continenti',ok:r=>new Set(r.filter(x=>x.l!=null).map(x=>x.k)).size>=4}];
export const tappa=p=>TAPPE.findLastIndex(t=>p>=t.p);
// posizione sul percorso: 5,5 = a metà strada tra la quinta e la sesta tappa
const posto=p=>{const i=tappa(p),n=TAPPE[i+1];return n?i+(p-TAPPE[i].p)/(n.p-TAPPE[i].p):i};
const km=x=>{const i=Math.floor(x),a=TAPPE[i].d,b=TAPPE[i+1]?.d,f=x-i;return!b?a:!a?b*f:a*(b/a)**f};
const cifre=(v,s)=>Number(v.toPrecision(s)).toLocaleString('it-IT',{useGrouping:'always',maximumFractionDigits:s-1});
const scala=(v,u,s)=>{const[k,uno,tanti]=v>=1e9?[1e9,' miliardo di ',' miliardi di ']:v>=1e6?[1e6,' milione di ',' milioni di ']:[1,' ',' '],c=cifre(v/k,s);return c+(c=='1'?uno:tanti)+u};
// le distanze si dicono in tempo della luce: secondi, minuti, ore, giorni, anni
const C_LUCE=299792.458,UNITA=[[31557600,'anno','anni'],[86400,'giorno','giorni'],[3600,'ora','ore'],[60,'minuto','minuti'],[1,'secondo','secondi']];
const misura=(v,s=2)=>{let t=v/C_LUCE;if(t<1)return scala(v,'km',s);const k=UNITA.findIndex(u=>Number((t/u[0]).toPrecision(s))>=1),[q,uno,tanti]=UNITA[k],n=t/q,c=cifre(n,s);return n>=1e6?scala(n,tanti+' luce',s):c+' '+(c=='1'?uno:tanti)+' luce'};
const strada=p=>tappa(p)?km(posto(p)):0;
export const distanza=p=>misura(strada(p),3),chilometri=p=>scala(strada(p),'km',2);
// come è andata oggi: 0 rimasto sulla rampa, 1 arrivato giusto sulla tappa, 2 superata
export const esito=p=>{const T=TAPPE[tappa(p)];return!T.p?[0,T.a]:p==T.p?[1,T.a]:[2,T.s]};
// il viaggio totale: elenco dei punteggi di tutti i giorni
export const viaggio=punti=>{const q=punti.reduce((a,p)=>a+strada(p),0),i=LUNGO.findLastIndex(x=>q>=x.q),A=LUNGO[i],Z=LUNGO[i+1],f=Z?(q-A.q)/(Z.q-A.q):0,d=!Z?A.d:i<CURVATURA?q:A.d*(Z.d/A.d)**f;return{i,f,q,A,Z,distanza:misura(d,3),manca:Z?misura(Z.d-d):''}};

// --- disegni, tutti in china e tinte piatte come il mappamondo ---
const C='#0c1428',st=(x,y,r,f,n=4,k=.4)=>{let d='';for(let i=0;i<n*2;i++){const q=i%2?r*k:r,a=i*Math.PI/n-Math.PI/2;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return`<path d="${d}Z" fill="${f}"/>`};
const palla=(c,dentro='')=>`<circle cx="50" cy="50" r="36" fill="${c}" stroke="none"/><g stroke="none">${dentro}<path d="M62 16A36 36 0 1 1 27 78A47 47 0 0 0 62 16Z" fill="${C}" opacity=".26"/><ellipse cx="35" cy="30" rx="8" ry="4.5" fill="#fff" opacity=".75" transform="rotate(-38 35 30)"/></g><circle cx="50" cy="50" r="36" fill="none"/>`;
const RAZZO=`<path d="M38 66L24 82L26 60ZM62 66L76 82L74 60Z" fill="#ee6123"/><path d="M50 8C66 22 68 48 62 72H38C32 48 34 22 50 8Z" fill="#fff"/><path d="M50 8C57 14 61 22 63 31H37C39 22 43 14 50 8Z" fill="#ee6123"/><path d="M56 34C60 50 60 62 57 72H62C68 48 66 40 63.5 33Z" fill="${C}" opacity=".2" stroke="none"/><circle cx="50" cy="44" r="8" fill="#6cc6ea"/>`;
const DIS={
rampa:RAZZO,
iss:`<path d="M8 32H32V68H8ZM68 32H92V68H68Z" fill="#3f86d8"/><path d="M20 32V68M80 32V68M8 50H92" /><path d="M38 28H62V72H38Z" fill="#e9eef3"/><path d="M42 14H58V28H42ZM42 72H58V86H42Z" fill="#ffc83d"/><circle cx="50" cy="50" r="6" fill="#6cc6ea"/>`,
luna:palla('#d5dbe2','<g fill="#a9b4c0"><circle cx="40" cy="48" r="8"/><circle cx="62" cy="36" r="5"/><circle cx="56" cy="66" r="6"/><circle cx="32" cy="66" r="3.5"/></g>'),
marte:palla('#dc5f35','<path d="M22 46C34 40 40 52 54 46S72 40 82 46L80 58C66 54 58 64 44 58S28 60 18 58Z" fill="#a93f22"/><path d="M36 17C44 13 56 13 64 17C58 23 42 23 36 17Z" fill="#fff"/>'),
giove:palla('#f0c78c','<g stroke-width="7" fill="none"><path d="M20 36H80" stroke="#c98148"/><path d="M15 50H85" stroke="#e8a765"/><path d="M19 65H81" stroke="#b96b3b"/></g><ellipse cx="62" cy="59" rx="10" ry="6" fill="#d14a28"/>'),
saturno:`<path d="M6 62C-2 46 98 22 96 40" fill="none" stroke="${C}" stroke-width="12"/><path d="M6 62C-2 46 98 22 96 40" fill="none" stroke="#e2b765" stroke-width="5"/><circle cx="50" cy="50" r="27" fill="#f3d48b"/><g fill="none" stroke="#d9a950" stroke-width="5"><path d="M28 42H72M26 57H74"/></g><path d="M59 25A27 27 0 1 1 33 71A36 36 0 0 0 59 25Z" fill="${C}" opacity=".24" stroke="none"/><circle cx="50" cy="50" r="27" fill="none"/><path d="M6 62C12 78 98 54 96 40" fill="none" stroke="${C}" stroke-width="12"/><path d="M6 62C12 78 98 54 96 40" fill="none" stroke="#f0cf86" stroke-width="5"/>`,
nettuno:palla('#3b7fe0','<g fill="none" stroke="#8fc3ff" stroke-width="4" stroke-linecap="round"><path d="M28 40H50M58 46H74M24 60H42"/></g><ellipse cx="56" cy="62" rx="9" ry="5" fill="#2355ad"/>'),
voyager:`<path d="M50 58L88 84M50 58L16 86M50 52V92" fill="none" stroke-width="11"/><path d="M50 58L88 84M50 58L16 86M50 52V91" fill="none" stroke="#c3ccd8" stroke-width="4"/><path d="M36 54H64V70H36Z" fill="#ffc83d"/><path d="M14 30C22 58 78 58 86 30Z" fill="#fff"/><ellipse cx="50" cy="30" rx="36" ry="10" fill="#c3ccd8"/><path d="M50 30V12" fill="none"/><circle cx="50" cy="11" r="4" fill="#ee6123"/>`,
proxima:st(50,50,46,'#ffc83d',12,.74)+`<circle cx="50" cy="50" r="27" fill="#ee6123"/><path d="M36 42C42 34 52 32 58 36" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
pleiadi:st(30,34,20,'#fff')+st(66,24,14,'#a9dcf5')+st(60,54,22,'#a9dcf5')+st(28,70,13,'#fff')+st(82,72,14,'#fff')+st(48,86,9,'#ffc83d')+st(84,44,8,'#ffc83d'),
orione:`<path d="M18 62C4 48 18 30 32 34C36 14 62 12 68 28C86 24 98 44 86 56C94 72 76 86 62 78C52 92 26 88 28 74C20 74 14 70 18 62Z" fill="#2fa183"/><path d="M34 60C26 50 38 40 46 44C52 32 70 38 68 50C76 58 66 70 56 64C48 72 36 70 34 60Z" fill="#f2a92f" stroke="none"/>`+st(50,52,10,'#fff')+st(72,40,6,'#fff')+st(34,44,5,'#fff'),
centro:`<circle cx="50" cy="50" r="42" fill="#173a66"/><g fill="none" stroke-linecap="round"><path d="M50 50C66 40 84 52 74 70S36 88 22 68M50 50C34 60 16 48 26 30S64 12 78 32" stroke="#9fd3f0" stroke-width="8"/></g><circle cx="50" cy="50" r="14" fill="#ffc83d"/><circle cx="50" cy="50" r="6" fill="${C}"/>`,
andromeda:`<g transform="rotate(-28 50 50)"><ellipse cx="50" cy="50" rx="46" ry="19" fill="#5b8fd0"/><ellipse cx="50" cy="50" rx="31" ry="11" fill="#b9dcf5" stroke="none"/><ellipse cx="50" cy="50" rx="13" ry="8" fill="#ffc83d"/></g>`+st(22,22,9,'#fff')+st(82,82,8,'#fff'),
confine:`<circle cx="50" cy="50" r="43" fill="#ffc83d"/><circle cx="50" cy="50" r="33" fill="#ee6123"/><circle cx="50" cy="50" r="23" fill="#173a66"/>`+st(50,50,17,'#fff')+st(50,12,6,'#fff')+st(50,88,6,'#fff')+st(12,50,6,'#fff')+st(88,50,6,'#fff'),
asteroidi:`<path d="M10 54L18 36L38 32L50 46L46 66L26 72Z" fill="#b89b78"/><path d="M54 24L70 12L88 22L86 40L66 44Z" fill="#9c8262"/><path d="M58 66L74 56L92 68L86 86L66 88Z" fill="#c9ad88"/><g fill="${C}" opacity=".3" stroke="none"><circle cx="28" cy="48" r="5"/><circle cx="37" cy="60" r="3.5"/><circle cx="73" cy="28" r="4.5"/><circle cx="76" cy="73" r="5"/></g><circle cx="30" cy="18" r="4" fill="#c9ad88"/><circle cx="44" cy="86" r="4.5" fill="#9c8262"/>`,
urano:`<ellipse cx="50" cy="50" rx="13" ry="47" fill="none" stroke="${C}" stroke-width="9" transform="rotate(14 50 50)"/><ellipse cx="50" cy="50" rx="13" ry="47" fill="none" stroke="#e4f6f7" stroke-width="3" transform="rotate(14 50 50)"/><circle cx="50" cy="50" r="30" fill="#8fdde0" stroke="none"/><path d="M60 22A30 30 0 1 1 31 73A40 40 0 0 0 60 22Z" fill="${C}" opacity=".22" stroke="none"/><ellipse cx="38" cy="34" rx="7" ry="4" fill="#fff" opacity=".8" stroke="none" transform="rotate(-38 38 34)"/><circle cx="50" cy="50" r="30" fill="none"/>`,
plutone:palla('#d8b48c','<path d="M52 78C34 66 32 50 42 46C48 44 52 48 53 52C56 46 64 44 69 49C76 57 66 70 52 78Z" fill="#fbeedb"/><path d="M16 42C24 38 30 44 28 52S18 60 15 54Z" fill="#8a5a3c"/>'),
kuiper:`<ellipse cx="50" cy="50" rx="44" ry="25" fill="none" stroke="#7fb4d8" stroke-width="3" stroke-dasharray="3 8"/><circle cx="50" cy="50" r="10" fill="#ffc83d"/>`+[[8,44,7],[24,28,6],[48,24,8],[74,30,6],[92,46,8],[80,68,7],[54,76,9],[26,70,7]].map(([x,y,r],i)=>`<path d="M${x-r} ${y}L${x-r*.3} ${y-r}L${x+r} ${y-r*.4}L${x+r*.6} ${y+r*.9}L${x-r*.5} ${y+r*.8}Z" fill="${i%2?'#cfe6f4':'#9cc4de'}"/>`).join(''),
eris:palla('#e9edf2','<g fill="#c3ccd8"><circle cx="60" cy="40" r="7"/><circle cx="38" cy="58" r="9"/><circle cx="62" cy="66" r="4"/></g>')+`<circle cx="90" cy="16" r="7" fill="#9fabbb"/>`,
eliopausa:`<path d="M8 50C8 22 34 8 62 12C86 16 96 34 96 50S86 84 62 88C34 92 8 78 8 50Z" fill="#2a5fa8"/><path d="M20 50C20 32 38 22 58 25C74 28 80 38 80 50S74 72 58 75C38 78 20 68 20 50Z" fill="#5fa3dd" stroke="none"/><circle cx="44" cy="50" r="12" fill="#ffc83d"/><path d="M62 38L70 34M64 50H74M62 62L70 66" stroke="#fff" stroke-linecap="round"/>`,
lente:`<path d="M14 22L92 50L14 78" fill="none" stroke="${C}" stroke-width="10"/><path d="M14 22L92 50L14 78" fill="none" stroke="#ffe9a8" stroke-width="4"/><circle cx="32" cy="50" r="22" fill="#ffc83d"/><path d="M20 42C24 34 32 32 38 34" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`+st(88,50,11,'#fff'),
sedna:palla('#b5442c','<g fill="#8c2f1d"><circle cx="40" cy="52" r="8"/><circle cx="62" cy="62" r="6"/><circle cx="58" cy="34" r="5"/></g>'),
oort:`<circle cx="50" cy="50" r="44" fill="#1c3f70"/><g stroke="none">`+Array.from({length:34},(_,i)=>{const a=i*2.4,r=24+(i*7%17);return`<circle cx="${(50+Math.cos(a)*r).toFixed(1)}" cy="${(50+Math.sin(a)*r).toFixed(1)}" r="${2+i%3*.7}" fill="${i%4?'#cfe6f4':'#8fc3ff'}"/>`}).join('')+`</g><circle cx="50" cy="50" r="8" fill="#ffc83d"/>`,
fuori:`<path d="M6 94C6 52 36 16 78 8" fill="none" stroke="${C}" stroke-width="11"/><path d="M6 94C6 52 36 16 78 8" fill="none" stroke="#8fc3ff" stroke-width="5" stroke-dasharray="9 7"/><circle cx="20" cy="84" r="10" fill="#ffc83d"/>`+st(70,46,20,'#fff')+st(46,72,11,'#a9dcf5')+st(86,80,12,'#fff'),
};
const DISI={razzo:RAZZO,terra:palla('#1d86bd','<path d="M24 30C36 18 48 24 46 36S34 52 28 62C20 54 16 42 24 30ZM56 42C66 32 82 40 84 52S70 78 60 72S48 52 56 42Z" fill="#7cc05a"/>'),pieno:`<path d="M50 6L88 20V48C88 72 70 88 50 95C30 88 12 72 12 48V20Z" fill="#46b96a"/><path d="M30 50L45 65L72 34" fill="none" stroke="${C}" stroke-width="16"/><path d="M30 50L45 65L72 34" fill="none" stroke="#fff" stroke-width="8"/>`,raro:`<path d="M26 16H74L94 42L50 92L6 42Z" fill="#a58bff"/><path d="M6 42H94M34 42L50 92L66 42L50 16Z" fill="#d3c6ff"/>`,scala:[['#4db4ff',74],['#3ddc84',60],['#ffd23f',46],['#ff8a3d',32],['#a58bff',16]].map(([c,y],i)=>`<path d="M${8+i*17} ${y}H${25+i*17}V90H${8+i*17}Z" fill="${c}"/>`).join(''),giro:palla('#1d7fb0','<path d="M30 26C44 20 50 32 44 42S26 48 20 42ZM56 44C70 38 82 48 78 60S60 74 56 62Z" fill="#6fa84a"/>')+`<path d="M4 64C24 90 88 66 94 26" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 6"/>`};
const disegno=d=>`<svg viewBox="-4 -4 108 108" fill="none" stroke="${C}" stroke-width="4" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icona=id=>disegno(DISI[id]||DIS[id]);

// --- il volo ---
let volo=0;
export function ferma(){volo++;document.getElementById('volo').hidden=true}
// area(): rettangolo libero dove il razzo deve fermarsi quando compare la scheda
// il volo del giorno. da: punti che aveva gia' (il razzo riparte da li'). Riaprendo un risultato (subito) si ferma appena dopo la tappa
export function parti(punti,subito,area,arrivato,da=0){const x=posto(punti),n=tappa(punti);vola({T:TAPPE,fine:subito?n+Math.min(.26,x-n):x,da:subito?0:posto(da),km,D:1400+Math.abs(x-posto(da))*(da?700:450),subito,area,arrivato})}
// tutto il viaggio, dalla Terra fino a dove si e' arrivati sommando i giorni
export function rivivi(punti,area,arrivato){const w=viaggio(punti);vola({T:LUNGO,fine:w.i+w.f,da:0,km:x=>{const i=Math.min(LUNGO.length-1,Math.floor(x)),A=LUNGO[i],Z=LUNGO[i+1],f=x-i;return!Z?A.d:i<CURVATURA?A.q+(Z.q-A.q)*f:A.d*(Z.d/A.d)**f},D:Math.min(17000,2000+(w.i+w.f)*750),area,arrivato})}
function vola({T,fine,da,km,D,subito,area,arrivato}){const mio=++volo,V=document.getElementById('volo'),fermo=!subito&&fine==da;if(fermo)D=1500;V.hidden=false;
 V.innerHTML=`<div class="stelle a"></div><div class="stelle b"></div><div class="rotta" style="--n:${T.length+3}">${T.map((t,i)=>`<div class="sosta ${i%2?'dx':'sx'}" style="--i:${i}">${i?disegno(DIS[t.id]):'<i class="terra"></i>'}<b>${i?t.n:'Terra'}</b></div>`).join('')}</div><div class="razzo"><i class="fiamma"></i>${disegno(RAZZO)}</div><p class="contakm"></p><p class="salta-volo">Tocca per saltare</p>`;
 const[A,Bs]=V.querySelectorAll('.stelle'),R=V.querySelector('.rotta'),Z=V.querySelector('.razzo'),K=V.querySelector('.contakm'),S=[...V.querySelectorAll('.sosta')];let t0=performance.now(),fatte=Math.floor(da+.001),k=subito?1:0,chiuso=false,m=subito?1:0;V.classList.toggle('arrivato',!!subito);V.classList.toggle('guasto',fermo);
 V.onclick=()=>{t0=-1e9};
 const mischia=(a,b,f)=>a.map((v,i)=>Math.round(v+(b[i]-v)*f)),CIELI=[[46,132,190],[16,52,98],[11,30,58],[9,18,38],[7,12,28],[12,30,44]];
 const quadro=t=>{if(mio!=volo)return;k=Math.max(k,Math.min(1,(t-t0)/D));const e=k<.5?2*k*k:1-(-2*k+2)**2/2,x=da+(fine-da)*e,W=innerWidth,H=innerHeight,passo=S[1].offsetHeight*1.75;
  if(k>=1&&!chiuso){chiuso=true;V.classList.add('arrivato');arrivato()}
  if(chiuso)m=Math.min(1,m+.045);const q=m*m*(3-2*m),r=area(),fx=W/2+(r.x+r.w/2-W/2)*q,fy=H*.55+(r.y+r.h*.52-H*.55)*q;
  R.style.transform=`translate(${fx}px,${fy+x*passo}px)`;R.style.setProperty('--passo',passo+'px');const rem=parseFloat(getComputedStyle(document.documentElement).fontSize),lato=Math.min(W*.28,(W<1050?11:14)*rem);R.style.setProperty('--lato',lato+(Math.min(lato,r.w/2-4.7*rem)-lato)*q+'px');Z.style.transform=`translate(${fx}px,${fy}px)`;
  A.style.transform=`translateY(${x*60%460}px)`;Bs.style.transform=`translateY(${x*150%340}px)`;const c=Math.min(x,TAPPE.length)/(TAPPE.length-1)*(CIELI.length-1)*1.6,j=Math.min(CIELI.length-2,Math.floor(c));V.style.backgroundColor=`rgb(${mischia(CIELI[j],CIELI[j+1],Math.min(1,c-j))})`;A.style.opacity=Bs.style.opacity=Math.min(1,x*1.4);
  K.textContent=misura(km(x),3);const f=Math.floor(x+.001);if(f>fatte){for(let i=Math.max(0,fatte+1);i<=f;i++)S[i].classList.add('fatta');fatte=f;if(f&&!subito&&k<1)navigator.vibrate?.(10)}
  if(k>=1&&m>=1&&V.dataset.w==W+'x'+H)return setTimeout(()=>requestAnimationFrame(quadro),400);V.dataset.w=W+'x'+H;requestAnimationFrame(quadro)};
 requestAnimationFrame(quadro)}
