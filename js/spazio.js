// Il volo del giorno: i punti della sfida decidono fin dove arriva il razzo. Ogni giorno si riparte dalla Terra.
import*as Volo from'./volo.js?v=104';
import{SISTEMA,CIELO}from'../dati/tappe.js?v=104';
import{RACCONTI,TIPI}from'../dati/racconti.js?v=104';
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
// i primi gradini sono gli stessi dei decolli: una sola risposta Comune = aerei, Insolito = Stazione, Introvabile = Luna
const AEREI={id:'aerei',n:'Aeroplani',s:'gli aeroplani',a:'tra gli aeroplani',d:10,t:'Gli aerei di linea volano qui, sopra quasi tutte le nuvole.'};
export const TAPPE=Object.entries({rampa:0,aerei:40,iss:55,luna:100,marte:130,asteroidi:175,giove:220,saturno:270,urano:340,nettuno:420,plutone:500}).map(([id,p])=>({...id=='aerei'?AEREI:posto1(id),p}));
// il decollo dal paese scelto: ogni rarita' ha il suo posto dove il razzo si ferma. lancio: {l, voci, mondo, inquadra}
export const FERMATE=[[AEREI.n,AEREI.a,'10 km',AEREI.t,'volo/aereo'],['Stazione Spaziale','alla Stazione Spaziale','400 km',POSTI.iss[4],'astri/iss'],
 ['Telescopio Hubble','al telescopio Hubble','500 km','Fotografa galassie lontanissime dal 1990, senza l\'aria a sfocare le immagini.','volo/hubble'],['Satelliti','tra i satelliti','36.000 km','Ce ne sono migliaia, uno diverso dall\'altro: guardano il meteo, ci mandano la tv, guidano i navigatori. Quelli a 36.000 km girano insieme alla Terra.','volo/satellite'],['Luna','sulla Luna','384.400 km',POSTI.luna[4],'astri/luna']];
const SERBATOIO=/[?&]serbatoio/.test(location.search);
// il viaggio totale. Fino a Voyager 1 sono km veri sommati (q = km percorsi per arrivarci).
// Poi ogni PASSO punti si raggiunge la tappa dopo, in ordine di distanza: con 300 punti al giorno, una al giorno per circa 6 anni.
// Sette rotte: ognuna va dalle stelle vicine alle galassie piu' lontane, poi si torna sulla Terra e si riparte in un'altra direzione (altrimenti le galassie arriverebbero dopo anni di sole stelle)
// Le tappe nuove stanno in dati/tappe.js (astri veri, da strumenti/cielo.py); r = immagine
// il nome del file di un astro disegnato: uguale a sigla in strumenti/astri.cjs
const SUO=/^(s-|p-|nana|pulsar$|magnetar$|quasar$|centro$|prima$|resto$)/,sigla=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\+/g,'p').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const PASSO=300,tutte=(()=>{const v=(l,k)=>l.map(([n,a,d,r,t,v],i)=>({id:k+i,v:v||0,n,a,d:k=='c'?d*AL:d,t,k:SUO.test(r)?r:'',r:/^\d+$/.test(r)?'cielo/'+r:SUO.test(r)?'mondi/'+sigla(n):'astri/'+r}));
 const vicine=!SERBATOIO?[]:[2,3].map(i=>{const[n,a,,t,r]=FERMATE[i];return{id:['hubble','satellite'][i-2],n,s:i==2?'il telescopio Hubble':'i satelliti',a,d:i==2?500:36000,t,r,noto:1}});
 return[...vicine,...Object.keys(POSTI).map(id=>({...posto1(id),r:'astri/'+(id=='rampa'?'terra':id),noto:1})),...v(SISTEMA,'s'),...v(CIELO,'c')].sort((a,b)=>(a.v||0)-(b.v||0)||a.d-b.d)})();
const casa=v=>({id:'casa'+v,n:'Terra',a:'sulla Terra',d:0,r:'astri/terra',noto:1,v,t:`Di nuovo a casa, ma solo per un attimo: comincia la rotta numero ${v+1}, verso un'altra parte del cielo.`});
export const LUNGO=tutte.flatMap((t,i)=>[...i&&(t.v||0)>(tutte[i-1].v||0)?[casa(t.v)]:[],t]).map(t=>({...t,q:t.d}));
// distanza tra due tappe: in proporzione, tranne partendo o tornando sulla Terra
const tra=(A,Z,f)=>A.d>1e10&&Z.d>A.d?A.d*(Z.d/A.d)**f:A.d+(Z.d-A.d)*f;
export const CURVATURA=LUNGO.findIndex(t=>t.id=='voyager');
// --- la scheda di una tappa raggiunta: che tipo di astro e' (dal disegno, o dalla frase per le foto) ---
const DISEGNI={'s-rossa':'rossa','s-bruna':'bruna','s-gigante':'gigante',nana:'nana',neutroni:'neutroni',centro:'buco',pulsar:'pulsar',magnetar:'magnetar',nanagal:'nanagal',resto:'resto',quasar:'quasar',croce:'quasar',prima:'prima',radio:'galassia',pleiadi:'aperto',orione:'nebulosa'},
 FOTO=[[/^Un ammasso di stelle|^Due famiglie/,'aperto'],[/^Una palla di|palla: è/,'globulare'],[/nebulosa planetaria/,'planetaria'],[/^Un ammasso con/,'ammgal'],[/a spirale/,'spirale'],[/ellittica/,'ellittica'],[/forma di lente/,'lente'],[/forma irregolare/,'irregolare']],
 NOMI={Iadi:'aperto',Presepe:'aperto','Ammasso di Ercole':'globulare','Nebulosa Elica':'planetaria','Nebulosa Anello':'planetaria','Nebulosa Farfalla':'planetaria','Nebulosa Velo':'resto','Nebulosa del Granchio':'resto','Pilastri della Creazione':'nebulosa','Quintetto di Stephan':'','Oggetto di Hoag':'galassia','HD 209458 b':'caldo','WASP-12b':'caldo','Centaurus A':'galassia'};
function tipo(t){if(!/^c\d/.test(t.id)&&!['pleiadi','orione'].includes(t.id))return'';if(t.n in NOMI)return NOMI[t.n];const k=t.r.split('/')[0],r=t.k||t.r.slice(6);
 if(k!='cielo')return DISEGNI[r]||(/^s-/.test(r)?/gigante/.test(t.t)?'gigante':'stella':/^p-/.test(r)?/due soli/.test(t.t)?'due':'pianeta':'');
 return FOTO.find(x=>x[0].test(t.t))?.[1]??(/^Nebulosa/.test(t.n)?'nebulosa':/^Ammasso/.test(t.n)?'ammgal':/^(Galassi|Girandola|M\d|NGC|IC|Grande Nube|Piccola Nube)/.test(t.n)?'galassia':'')}
const interi=v=>v>=1e6?scala(v,'',2).replace(/ di $/,''):cifre(v,v<10?1:2),durata=s=>{const[u,uno,tanti]=UNITA.find(u=>s>=u[0]*.95)||UNITA[4],n=interi(s/u);return n+(/milion|miliard/.test(n)?' di ':' ')+(n=='1'?uno:tanti)};
// tutto quello che serve a disegnare la scheda della tappa i di LUNGO. I numeri si calcolano dalla distanza; oltre 500 milioni di anni luce la luce ci ha messo meno degli anni luce (lo spazio si allarga), quindi si tace
export function scheda(i){const t=LUNGO[i],k=tipo(t),T=!RACCONTI[t.n]&&TIPI[k],n=T?LUNGO.slice(0,i).filter(x=>tipo(x)==k&&!RACCONTI[x.n]).length:0,al=t.d/AL,vicino=t.d<1e12,righe=[['Dalla Terra',vicino?scala(t.d,'km',2):misura(t.d,2)]];
 if(vicino)righe.push(['La luce ci mette',t.d<C_LUCE?'meno di un secondo':durata(t.d/C_LUCE)],['Un aereo ci metterebbe',durata(t.d/900*3600)]);
 else if(al>=1&&al<5e8){if(k&&k!='buco'||t.id=='proxima'||t.id=='andromeda')righe.push(['La luce che ci arriva è partita',al<1500?'intorno al '+(new Date().getFullYear()-Math.round(al)):interi(al)+(al>=1e6?' di':'')+' anni fa']);righe.push(['Voyager 1 ci metterebbe',durata(t.d/17)])}
 return{t,racconto:RACCONTI[t.n]||'',tipo:T?[T[0],T[1][n%T[1].length]]:null,righe}}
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
// il viaggio totale: elenco dei punteggi di tutti i giorni, in ordine
export const viaggio=punti=>{const V=LUNGO[CURVATURA].q;let q=0,c=0;for(const p of punti){const s=strada(p);if(q>=V)c+=p;else if(q+s<V)q+=s;else{c=p*(q+s-V)/s;q=V}}
 const lungo=q>=V,i=lungo?Math.min(LUNGO.length-1,CURVATURA+Math.floor(c/PASSO)):LUNGO.findLastIndex((x,k)=>k<=CURVATURA&&q>=x.q),A=LUNGO[i],Z=LUNGO[i+1],f=!Z?0:lungo?c/PASSO%1:(q-A.q)/(Z.q-A.q),d=!Z?A.d:lungo?tra(A,Z,f):q;return{i,f,q,A,Z,distanza:misura(d,3),manca:Z?misura(Math.abs(Z.d-d)):''}};

// --- disegni, tutti in china e tinte piatte come il mappamondo ---
const C='#0c1428',st=(x,y,r,f,n=4,k=.4)=>{let d='';for(let i=0;i<n*2;i++){const q=i%2?r*k:r,a=i*Math.PI/n-Math.PI/2;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return`<path d="${d}Z" fill="${f}"/>`};
const palla=(c,dentro='')=>`<circle cx="50" cy="50" r="36" fill="${c}" stroke="none"/><g stroke="none">${dentro}<path d="M62 16A36 36 0 1 1 27 78A47 47 0 0 0 62 16Z" fill="${C}" opacity=".26"/><ellipse cx="35" cy="30" rx="8" ry="4.5" fill="#fff" opacity=".75" transform="rotate(-38 35 30)"/></g><circle cx="50" cy="50" r="36" fill="none"/>`;
const RAZZO=`<path d="M38 66L24 82L26 60ZM62 66L76 82L74 60Z" fill="#ee6123"/><path d="M50 8C66 22 68 48 62 72H38C32 48 34 22 50 8Z" fill="#fff"/><path d="M50 8C57 14 61 22 63 31H37C39 22 43 14 50 8Z" fill="#ee6123"/><path d="M56 34C60 50 60 62 57 72H62C68 48 66 40 63.5 33Z" fill="${C}" opacity=".2" stroke="none"/><circle cx="50" cy="44" r="8" fill="#6cc6ea"/>`;
const DISI={razzo:RAZZO,terra_:palla('#1d86bd','<path d="M24 30C36 18 48 24 46 36S34 52 28 62C20 54 16 42 24 30ZM56 42C66 32 82 40 84 52S70 78 60 72S48 52 56 42Z" fill="#7cc05a"/>'),pieno:`<path d="M50 6L88 20V48C88 72 70 88 50 95C30 88 12 72 12 48V20Z" fill="#46b96a"/><path d="M30 50L45 65L72 34" fill="none" stroke="${C}" stroke-width="16"/><path d="M30 50L45 65L72 34" fill="none" stroke="#fff" stroke-width="8"/>`,raro:`<path d="M26 16H74L94 42L50 92L6 42Z" fill="#a58bff"/><path d="M6 42H94M34 42L50 92L66 42L50 16Z" fill="#d3c6ff"/>`,scala:[['#4db4ff',74],['#3ddc84',60],['#ffd23f',46],['#ff8a3d',32],['#a58bff',16]].map(([c,y],i)=>`<path d="M${8+i*17} ${y}H${25+i*17}V90H${8+i*17}Z" fill="${c}"/>`).join(''),giro:palla('#1d7fb0','<path d="M30 26C44 20 50 32 44 42S26 48 20 42ZM56 44C70 38 82 48 78 60S60 74 56 62Z" fill="#6fa84a"/>')+`<path d="M4 64C24 90 88 66 94 26" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 6"/>`};
const disegno=d=>`<svg viewBox="-4 -4 108 108" fill="none" stroke="${C}" stroke-width="4" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// le 24 tappe principali stanno in una sola immagine piccola, le altre hanno la loro
const FOGLIO=['terra',...Object.keys(POSTI).slice(1)];
// --g = quanto e' grande rispetto agli altri (taglia in volo.js); lo usano gli elenchi, non le medaglie
export const misurata=(r,k)=>{const g=Volo.taglia(r,k);return g?`--g:${g.toFixed(3)};`:''};
export const icona=id=>{if(id=='aerei')return'<i class="ritratto" style="--g:.32;background:url(img/volo/aereo.webp?v=104) center/contain no-repeat"></i>';const k=FOGLIO.indexOf(/^rampa|^casa/.test(id)?'terra':id);if(k>=0&&!/^(lente|proxima|kuiper)$/.test(id))return`<i class="ritratto" style="${misurata(FOGLIO[k])}background-position:${k%6*20}% ${(k/6|0)*100/3}%"></i>`;const t=/^([sc]\d|lente$|proxima$|kuiper$)/.test(id)&&tutte.find(t=>t.id==id);return t?`<i class="ritratto${t.r[0]=='c'?' luce':''}" style="${misurata(t.r,t.k)}background:url(img/${t.r}.webp?v=104) center/100%"></i>`:disegno(DISI[id])};

// --- il volo: la scena e' in volo.js, qui si dice solo da dove a dove ---
const cielo=()=>document.getElementById('volo'),scritta=km=>x=>misura(km(x),3);
export const ferma=()=>Volo.ferma(cielo());
const VICINO=['rampa','iss','hubble','satellite','luna'].map((id,i)=>({id,n:FERMATE[i][0]}));
export const decolla=(area,arrivato,lancio)=>Volo.vola({V:cielo(),tappe:VICINO,da:0,fine:lancio.l||0,testo:()=>'',area,arrivato,lancio});
// il viaggio finale: un volo solo e continuo, dalla Terra fino ai punti della giornata
export const riassunto=(punti,area,arrivato)=>{const x=posto(punti);return Volo.vola({V:cielo(),tappe:TAPPE,da:0,fine:x,testo:scritta(km),durata:Math.min(8000,2600+x*650),area,arrivato})};
// viaggio unico (in prova): un volo solo, da dove si era arrivati fino a dove portano i punti di oggi
export function riparti(prima,dopo,area,arrivato){const a=viaggio(prima),b=viaggio(dopo),s=Math.max(0,a.i-2);let T=LUNGO.slice(s,b.i+3);if(b.i-a.i>9)T=T.filter((t,k)=>t.noto||k<=a.i-s||k>=b.i-s-2);
 const da=T.indexOf(a.A)+a.f,fine=T.indexOf(b.A)+b.f,durata=Math.max(4200,Math.min(11000,2600+(fine-da)*720));Volo.vola({V:cielo(),tappe:T,da,fine,testo:x=>{const i=Math.min(T.length-1,Math.floor(x)),A=T[i],Z=T[i+1],f=x-i;return misura(!Z?A.d:tra(A,Z,f),3)},durata,area,arrivato});return durata}
// l'obiettivo del giorno: la prima tappa che oggi chiede almeno 110 punti (con una tappa ogni 300 punti: tra 110 e 410). p = punti che servono
export function obiettivo(prima){const i0=viaggio([...prima,105]).i;for(let p=110;p<=500;p+=5){const w=viaggio([...prima,p]);if(w.i>i0&&w.A.d)return{p,t:w.A}}return null}
export const preparaViaggio=(prima,dopo)=>{const a=viaggio(prima),b=viaggio(dopo);return Volo.prepara(LUNGO.slice(Math.max(0,a.i-1),b.i+3).slice(-14).map(t=>t.id))};
export const preparaVicino=()=>Volo.prepara(['iss','hubble','satellite','luna']);
// area(): rettangolo libero dove la scena si sistema quando compare la scheda
// riaprendo un risultato il razzo e' gia' fermo alla tappa raggiunta
export function sosta(punti,area){const x=posto(punti);return Volo.vola({V:cielo(),tappe:TAPPE,da:x,fine:x,testo:scritta(km),subito:true,area,arrivato(){}})}
// tutto il viaggio della rotta di adesso, dalla Terra fino a dove si e' arrivati. Le tappe sono centinaia: se ne scelgono una ventina, le piu' note, piu' le ultime e la prossima
function scelte(i){const L=[],s=LUNGO.findLastIndex((t,k)=>k<=i&&!t.d)+1,k0=Math.max(s,i-5),n=Math.min(17,k0-s);for(let k=0;k<n;k++){const a=s+Math.floor(k*(k0-s)/n),b=Math.max(a+1,s+Math.floor((k+1)*(k0-s)/n)),g=LUNGO.slice(a,b);L.push(g.find(t=>t.noto)||g.find(t=>t.r[0]=='c')||g[0])}return[LUNGO[s-1],...L,...LUNGO.slice(k0,i+3)]}
export function rivivi(punti,area,arrivato){const w=viaggio(punti),T=scelte(w.i),fine=T.indexOf(w.A)+w.f;return Volo.vola({V:cielo(),tappe:T,da:0,fine,testo:x=>{const i=Math.min(T.length-1,Math.floor(x)),A=T[i],Z=T[i+1],f=x-i;return misura(!Z?A.d:tra(A,Z,f),3)},durata:Math.max(3000,Math.min(20000,2200+fine*850)),area,arrivato})}
// le immagini delle prossime tappe si scaricano mentre si pensa alla risposta
export const prepara=punti=>Volo.prepara(TAPPE.slice(Math.max(1,tappa(punti)),tappa(punti)+4).map(t=>t.id));
export const preparaTutto=punti=>Volo.prepara(scelte(viaggio(punti).i));
