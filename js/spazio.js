// Il volo del giorno: i punti della sfida decidono fin dove arriva il razzo. Ogni giorno si riparte dalla Terra.
const AL=9.461e12; // un anno luce in km
// punti che servono, nome, "sei arrivato...", distanza dalla Terra in km (per i pianeti: la più breve possibile), che posto è
export const TAPPE=[
[0,'Rampa di lancio','sulla rampa di lancio',0,'Il razzo è pronto, ma oggi non si parte. Domani si riprova.'],
[40,'Stazione Spaziale','alla Stazione Spaziale',400,'Gira intorno alla Terra ogni 90 minuti: chi ci vive vede 16 albe al giorno.'],
[80,'Luna','sulla Luna',384400,'Dodici persone ci hanno camminato, tutte tra il 1969 e il 1972.'],
[120,'Marte','su Marte',5.5e7,'Ha il vulcano più alto del sistema solare: l\'Olympus Mons, alto più del doppio dell\'Everest.'],
[160,'Giove','su Giove',5.9e8,'È il pianeta più grande: la sua Grande Macchia Rossa è una tempesta più larga della Terra.'],
[200,'Saturno','su Saturno',1.2e9,'I suoi anelli sono fatti quasi tutti di pezzi di ghiaccio.'],
[240,'Nettuno','su Nettuno',4.3e9,'È il pianeta più lontano dal Sole: per fare un giro ci mette 165 anni.'],
[280,'Voyager 1','fino a Voyager 1',2.6e10,'È l\'oggetto costruito dall\'uomo più lontano di tutti. Partì nel 1977 e porta un disco d\'oro con suoni della Terra.'],
[320,'Proxima Centauri','a Proxima Centauri',4.2*AL,'È la stella più vicina dopo il Sole. La sua luce impiega più di quattro anni ad arrivare.'],
[360,'Pleiadi','alle Pleiadi',440*AL,'Un gruppo di stelle giovani che si vede a occhio nudo nelle notti d\'inverno.'],
[400,'Nebulosa di Orione','alla Nebulosa di Orione',1340*AL,'Una nuvola di gas dove stanno nascendo stelle nuove.'],
[440,'Centro della Via Lattea','al centro della Via Lattea',26000*AL,'Qui c\'è un buco nero che pesa circa quattro milioni di volte il Sole.'],
[470,'Andromeda','ad Andromeda',2.5e6*AL,'La grande galassia più vicina: è la cosa più lontana che si vede a occhio nudo.'],
[500,'Confine dell\'universo','al confine dell\'universo osservabile',4.6e10*AL,'Più in là la luce non ha ancora fatto in tempo ad arrivare. Oltre non si va: 500 su 500.']
].map(([p,n,a,d,t],i)=>({id:'t'+i,p,n,a,d,t}));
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
const misura=(v,s=2)=>v>=.1*AL?scala(v/AL,'anni luce',s):scala(v,'km',s);
export const distanza=p=>misura(TAPPE[tappa(p)].d);

// il viaggio lungo: i punti di tutti i giorni sommati. Stesse tappe, ma ci vuole circa un anno per arrivare in fondo
export const LUNGO=[0,100,300,1000,2500,4500,7500,11000,16000,24000,34000,48000,70000,110000];
export const viaggio=p=>{const i=LUNGO.findLastIndex(x=>p>=x),n=LUNGO[i+1],f=n?(p-LUNGO[i])/(n-LUNGO[i]):0;return{i,f,manca:n?n-p:0,distanza:misura(km(i+f),3)}};

// --- disegni, tutti in china e tinte piatte come il mappamondo ---
const C='#0c1428',st=(x,y,r,f,n=4,k=.4)=>{let d='';for(let i=0;i<n*2;i++){const q=i%2?r*k:r,a=i*Math.PI/n-Math.PI/2;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return`<path d="${d}Z" fill="${f}"/>`};
const palla=(c,dentro='')=>`<circle cx="50" cy="50" r="36" fill="${c}" stroke="none"/><g stroke="none">${dentro}<path d="M62 16A36 36 0 1 1 27 78A47 47 0 0 0 62 16Z" fill="${C}" opacity=".26"/><ellipse cx="35" cy="30" rx="8" ry="4.5" fill="#fff" opacity=".75" transform="rotate(-38 35 30)"/></g><circle cx="50" cy="50" r="36" fill="none"/>`;
const RAZZO=`<path d="M38 66L24 82L26 60ZM62 66L76 82L74 60Z" fill="#ee6123"/><path d="M50 8C66 22 68 48 62 72H38C32 48 34 22 50 8Z" fill="#fff"/><path d="M50 8C57 14 61 22 63 31H37C39 22 43 14 50 8Z" fill="#ee6123"/><path d="M56 34C60 50 60 62 57 72H62C68 48 66 40 63.5 33Z" fill="${C}" opacity=".2" stroke="none"/><circle cx="50" cy="44" r="8" fill="#6cc6ea"/>`;
const DIS=[
RAZZO,
`<path d="M8 32H32V68H8ZM68 32H92V68H68Z" fill="#3f86d8"/><path d="M20 32V68M80 32V68M8 50H92" /><path d="M38 28H62V72H38Z" fill="#e9eef3"/><path d="M42 14H58V28H42ZM42 72H58V86H42Z" fill="#ffc83d"/><circle cx="50" cy="50" r="6" fill="#6cc6ea"/>`,
palla('#d5dbe2','<g fill="#a9b4c0"><circle cx="40" cy="48" r="8"/><circle cx="62" cy="36" r="5"/><circle cx="56" cy="66" r="6"/><circle cx="32" cy="66" r="3.5"/></g>'),
palla('#dc5f35','<path d="M22 46C34 40 40 52 54 46S72 40 82 46L80 58C66 54 58 64 44 58S28 60 18 58Z" fill="#a93f22"/><path d="M36 17C44 13 56 13 64 17C58 23 42 23 36 17Z" fill="#fff"/>'),
palla('#f0c78c','<g stroke-width="7" fill="none"><path d="M20 36H80" stroke="#c98148"/><path d="M15 50H85" stroke="#e8a765"/><path d="M19 65H81" stroke="#b96b3b"/></g><ellipse cx="62" cy="59" rx="10" ry="6" fill="#d14a28"/>'),
`<path d="M6 62C-2 46 98 22 96 40" fill="none" stroke="${C}" stroke-width="12"/><path d="M6 62C-2 46 98 22 96 40" fill="none" stroke="#e2b765" stroke-width="5"/><circle cx="50" cy="50" r="27" fill="#f3d48b"/><g fill="none" stroke="#d9a950" stroke-width="5"><path d="M28 42H72M26 57H74"/></g><path d="M59 25A27 27 0 1 1 33 71A36 36 0 0 0 59 25Z" fill="${C}" opacity=".24" stroke="none"/><circle cx="50" cy="50" r="27" fill="none"/><path d="M6 62C12 78 98 54 96 40" fill="none" stroke="${C}" stroke-width="12"/><path d="M6 62C12 78 98 54 96 40" fill="none" stroke="#f0cf86" stroke-width="5"/>`,
palla('#3b7fe0','<g fill="none" stroke="#8fc3ff" stroke-width="4" stroke-linecap="round"><path d="M28 40H50M58 46H74M24 60H42"/></g><ellipse cx="56" cy="62" rx="9" ry="5" fill="#2355ad"/>'),
`<path d="M50 58L88 84M50 58L16 86M50 52V92" fill="none" stroke-width="11"/><path d="M50 58L88 84M50 58L16 86M50 52V91" fill="none" stroke="#c3ccd8" stroke-width="4"/><path d="M36 54H64V70H36Z" fill="#ffc83d"/><path d="M14 30C22 58 78 58 86 30Z" fill="#fff"/><ellipse cx="50" cy="30" rx="36" ry="10" fill="#c3ccd8"/><path d="M50 30V12" fill="none"/><circle cx="50" cy="11" r="4" fill="#ee6123"/>`,
st(50,50,46,'#ffc83d',12,.74)+`<circle cx="50" cy="50" r="27" fill="#ee6123"/><path d="M36 42C42 34 52 32 58 36" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
st(30,34,20,'#fff')+st(66,24,14,'#a9dcf5')+st(60,54,22,'#a9dcf5')+st(28,70,13,'#fff')+st(82,72,14,'#fff')+st(48,86,9,'#ffc83d')+st(84,44,8,'#ffc83d'),
`<path d="M18 62C4 48 18 30 32 34C36 14 62 12 68 28C86 24 98 44 86 56C94 72 76 86 62 78C52 92 26 88 28 74C20 74 14 70 18 62Z" fill="#2fa183"/><path d="M34 60C26 50 38 40 46 44C52 32 70 38 68 50C76 58 66 70 56 64C48 72 36 70 34 60Z" fill="#f2a92f" stroke="none"/>`+st(50,52,10,'#fff')+st(72,40,6,'#fff')+st(34,44,5,'#fff'),
`<circle cx="50" cy="50" r="42" fill="#173a66"/><g fill="none" stroke-linecap="round"><path d="M50 50C66 40 84 52 74 70S36 88 22 68M50 50C34 60 16 48 26 30S64 12 78 32" stroke="#9fd3f0" stroke-width="8"/></g><circle cx="50" cy="50" r="14" fill="#ffc83d"/><circle cx="50" cy="50" r="6" fill="${C}"/>`,
`<g transform="rotate(-28 50 50)"><ellipse cx="50" cy="50" rx="46" ry="19" fill="#5b8fd0"/><ellipse cx="50" cy="50" rx="31" ry="11" fill="#b9dcf5" stroke="none"/><ellipse cx="50" cy="50" rx="13" ry="8" fill="#ffc83d"/></g>`+st(22,22,9,'#fff')+st(82,82,8,'#fff'),
`<circle cx="50" cy="50" r="43" fill="#ffc83d"/><circle cx="50" cy="50" r="33" fill="#ee6123"/><circle cx="50" cy="50" r="23" fill="#173a66"/>`+st(50,50,17,'#fff')+st(50,12,6,'#fff')+st(50,88,6,'#fff')+st(12,50,6,'#fff')+st(88,50,6,'#fff')];
const DISI={razzo:RAZZO,terra:palla('#1d86bd','<path d="M24 30C36 18 48 24 46 36S34 52 28 62C20 54 16 42 24 30ZM56 42C66 32 82 40 84 52S70 78 60 72S48 52 56 42Z" fill="#7cc05a"/>'),pieno:`<path d="M50 6L88 20V48C88 72 70 88 50 95C30 88 12 72 12 48V20Z" fill="#46b96a"/><path d="M30 50L45 65L72 34" fill="none" stroke="${C}" stroke-width="16"/><path d="M30 50L45 65L72 34" fill="none" stroke="#fff" stroke-width="8"/>`,raro:`<path d="M26 16H74L94 42L50 92L6 42Z" fill="#a58bff"/><path d="M6 42H94M34 42L50 92L66 42L50 16Z" fill="#d3c6ff"/>`,scala:[['#4db4ff',74],['#3ddc84',60],['#ffd23f',46],['#ff8a3d',32],['#a58bff',16]].map(([c,y],i)=>`<path d="M${8+i*17} ${y}H${25+i*17}V90H${8+i*17}Z" fill="${c}"/>`).join(''),giro:palla('#1d7fb0','<path d="M30 26C44 20 50 32 44 42S26 48 20 42ZM56 44C70 38 82 48 78 60S60 74 56 62Z" fill="#6fa84a"/>')+`<path d="M4 64C24 90 88 66 94 26" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 6"/>`};
const disegno=d=>`<svg viewBox="-4 -4 108 108" fill="none" stroke="${C}" stroke-width="4" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icona=id=>disegno(DISI[id]||DIS[+id.slice(1)]);

// --- il volo ---
let volo=0;
export function ferma(){volo++;document.getElementById('volo').hidden=true}
// area(): rettangolo libero dove il razzo deve fermarsi quando compare la scheda
export function parti(punti,subito,area,arrivato){const mio=++volo,V=document.getElementById('volo'),n=tappa(punti),fine=n||Math.min(.3,posto(punti));V.hidden=false;
 V.innerHTML=`<div class="stelle a"></div><div class="stelle b"></div><div class="rotta">${TAPPE.map((t,i)=>`<div class="sosta ${i%2?'dx':'sx'}" style="--i:${i}">${i?disegno(DIS[i]):'<i class="terra"></i>'}<b>${i?t.n:'Terra'}</b></div>`).join('')}</div><div class="razzo"><i class="fiamma"></i>${disegno(RAZZO)}</div><p class="contakm"></p><p class="salta-volo">Tocca per saltare</p>`;
 const[A,Bs]=V.querySelectorAll('.stelle'),R=V.querySelector('.rotta'),Z=V.querySelector('.razzo'),K=V.querySelector('.contakm'),S=[...V.querySelectorAll('.sosta')],D=1500+fine*430;let t0=performance.now(),fatte=-1,k=subito?1:0,chiuso=false,m=subito?1:0;V.classList.toggle('arrivato',!!subito);
 V.onclick=()=>{t0=-1e9};
 const mischia=(a,b,f)=>a.map((v,i)=>Math.round(v+(b[i]-v)*f)),CIELI=[[46,132,190],[16,52,98],[11,30,58],[9,18,38],[7,12,28],[12,30,44]];
 const quadro=t=>{if(mio!=volo)return;k=Math.max(k,Math.min(1,(t-t0)/D));const e=k<.5?2*k*k:1-(-2*k+2)**2/2,x=fine*e,W=innerWidth,H=innerHeight,passo=S[1].offsetHeight*1.75;
  if(k>=1&&!chiuso){chiuso=true;V.classList.add('arrivato');arrivato()}
  if(chiuso)m=Math.min(1,m+.045);const q=m*m*(3-2*m),r=area(),fx=W/2+(r.x+r.w/2-W/2)*q,fy=H*.55+(r.y+r.h*.52-H*.55)*q;
  R.style.transform=`translate(${fx}px,${fy+x*passo}px)`;R.style.setProperty('--passo',passo+'px');const rem=parseFloat(getComputedStyle(document.documentElement).fontSize),lato=Math.min(W*.28,(W<1050?11:14)*rem);R.style.setProperty('--lato',lato+(Math.min(lato,r.w/2-4.7*rem)-lato)*q+'px');Z.style.transform=`translate(${fx}px,${fy}px)`;
  A.style.transform=`translateY(${x*60%460}px)`;Bs.style.transform=`translateY(${x*150%340}px)`;const c=x/(TAPPE.length-1)*(CIELI.length-1)*1.6,j=Math.min(CIELI.length-2,Math.floor(c));V.style.backgroundColor=`rgb(${mischia(CIELI[j],CIELI[j+1],Math.min(1,c-j))})`;A.style.opacity=Bs.style.opacity=Math.min(1,x*1.4);
  K.textContent=misura(km(x));const f=Math.floor(x+.001);if(f>fatte){for(let i=Math.max(0,fatte+1);i<=f;i++)S[i].classList.add('fatta');fatte=f;if(f&&!subito&&k<1)navigator.vibrate?.(10)}
  if(k>=1&&m>=1&&V.dataset.w==W+'x'+H)return setTimeout(()=>requestAnimationFrame(quadro),400);V.dataset.w=W+'x'+H;requestAnimationFrame(quadro)};
 S[n].classList.add('meta');requestAnimationFrame(quadro)}
