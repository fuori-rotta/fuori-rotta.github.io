// Fuori Rotta: regole, schermate e salvataggi.
import{PAESI,DOMANDE}from'../dati/paesi.js?v=4';
import{TERRITORI}from'../dati/territori.js?v=4';
import*as G from'./globo.js?v=4';
const $=i=>document.getElementById(i),B=document.body;
const LIV=[['Comune',40,'#4db4ff','🔵'],['Insolito',55,'#3ddc84','🟢'],['Raro',70,'#ffd23f','🟡'],['Rarissimo',85,'#ff8a3d','🟠'],['Introvabile',100,'#c583ff','🟣']];
const NO='#7a7398',USATO='#8f88b5',SCELTA='#fff3d6',INIZIO=Date.UTC(2026,11,25),LARGO=matchMedia('(orientation:landscape),(min-width:1050px)');
// livelli: nome, età, secondi per domanda
const LV={b:['Bambini','6-10 anni',120],r:['Ragazzi','11-15 anni',75],a:['Adulti','dai 16 anni',60]};
const FAM=[['Vicini di casa','#ffa94d'],['In giro per il mondo','#3ddc97'],['Gioco di parole','#ff9ad6'],['Capitali','#6cc3ff'],['Numeri','#ffd23f'],['Natura','#8ee05a'],['Bandiere','#ff7b7b'],['Club esclusivi','#c3a0ff'],['A tavola','#ffb02e'],['Musica','#ff7cc6'],['Film e serie','#a995ff'],['Giochi','#46dccb'],['Sport','#6bdc62'],['Animali','#ffcf4f'],['Posti da foto','#5ccaff'],['Lampi di genio','#ffe14d'],['Feste e tradizioni','#ff8a93'],['Cose strane','#cf9aff'],['Bandiera misteriosa','#ff7b7b'],['Forma misteriosa','#46dccb'],['Capitali','#6cc3ff'],['Trovalo','#8ee05a'],['Indovina chi','#ffcf4f']];
const INTRO=['Trova un paese','Trova il paese','Sai trovare','Di quale paese parliamo?'];
const SUD=new Set('ARG BOL BRA CHL COL ECU GUY PER PRY SUR URY VEN'.split(' ')),zonaDi=p=>p.k!='America'?p.k:SUD.has(p.id)?'America del Sud':'America del Nord';
const dove=p=>p.k!='America'?p.k:SUD.has(p.id)?'Sud America':p.m<40000&&p.id!='SLV'&&p.id!='BLZ'?'mezzo ai Caraibi':'Nord o Centro America';
const P=Object.fromEntries(PAESI.map(p=>[p.id,p])),DQ=Object.fromEntries(DOMANDE.map(q=>[q.id,q]));
const T=Object.fromEntries(TERRITORI.map(t=>[t.id,t]));
const num=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
const con=p=>p.a?p.a+(p.a.endsWith("'")?'':' ')+p.n:p.n;
const di=p=>({il:'del ',lo:'dello ',la:'della ',"l'":"dell'",i:'dei ',gli:'degli ',le:'delle '}[p.a]||'di ')+p.n;
const maiu=s=>s[0].toUpperCase()+s.slice(1);

// --- memoria del telefono ---
const leggi=k=>{try{return JSON.parse(localStorage.getItem('fuorirotta-'+k))}catch{return null}};
const scrivi=(k,v)=>{try{localStorage.setItem('fuorirotta-'+k,JSON.stringify(v))}catch{}};

// --- domande del giorno: uguali per tutti, si cambia a mezzanotte ora italiana ---
const oggi=()=>{const[a,m,g]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);return Math.max(1,Math.round((Date.UTC(a,m-1,g)-INIZIO)/864e5)+1)};
const caso=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// cinque caselle: due pop, una da guardare, una da indovinare, una classica
const CASELLE=[[8,9,10,11,12],[13,14,15,16,17],[18,19],[20,21,22],[0,1,2,3,4,5,6,7]];
const gruppo=(lv,k)=>gruppo[lv+k]??=DOMANDE.filter(q=>q.l.includes(lv)&&CASELLE[k].includes(q.s)).map(q=>q.id);
const unico=i=>DQ[i].ok.length<3;
// ogni casella gira tutte le sue domande prima di ripeterne una; mai due risposte uguali nello stesso giorno
const compila=(lv,pesca,r)=>{const viste=new Set,q=[];for(const k of[4,0,1,2,3]){let t=0,i;do i=pesca(gruppo(lv,k),k,t++);while(t<40&&unico(i)&&DQ[i].ok.some(o=>viste.has(o)));if(unico(i))DQ[i].ok.forEach(o=>viste.add(o));q.push(i)}return mescola(q,r)};
export const delGiorno=(n,lv)=>{const z=lv.charCodeAt(0)*131;return compila(lv,(g,k,t)=>{const x=n-1+t*17;return mescola(g,caso(k*1000+z+Math.floor(x/g.length)))[x%g.length]},caso(n*7919+z))};
const aCaso=lv=>compila(lv,g=>g[Math.floor(Math.random()*g.length)],Math.random);
let livello=LV[leggi('livello')]?leggi('livello'):'r';

// --- partita ---
let g=null,scelto=null,posto=null,esito=false,orologio=0,turno=0;
const voto=(q,id)=>{const k=id?q.ok.indexOf(id):-1;return k<0?null:q.liv[k]};
const totale=r=>r.reduce((a,x)=>a+(x.l==null?0:LIV[x.l][1]),0);
const massimo=()=>g.q.reduce((a,i)=>a+LIV[Math.max(...DQ[i].liv)][1],0);
const salva=()=>{if(g.giorno)scrivi('oggi-'+g.lv,g)};
const punto=t=>/[.?!]$/.test(t)?t:t+'.';
function vista(v){B.dataset.vista=v;G.ruotaDaSolo(v=='home'&&!B.dataset.scopri);G.cielo(v=='home');requestAnimationFrame(centra)}
function centra(){const v=B.dataset.vista,w=innerWidth,h=innerHeight;let r;
 if(v=='gioco'){const s=$('scheda').getBoundingClientRect(),e=$('esito').getBoundingClientRect(),b=$(B.dataset.fase=='giro'?'giro':'barra').getBoundingClientRect(),pieno=B.dataset.fase=='esito';
  if(LARGO.matches)r={x:s.right,y:0,w:w-s.right,h:pieno?h:b.top};else{const y=s.bottom,f=pieno?e.top:b.top;r={x:0,y,w,h:Math.max(140,f-y)}}}
 else if(v=='fine'){const f=$('finale').getBoundingClientRect();r=LARGO.matches?{x:f.right,y:0,w:w-f.right,h}:{x:0,y:0,w,h:Math.max(150,f.top)}}
 else{const c=$(B.dataset.scopri?'paese':'pannello').getBoundingClientRect(),t=$('logo').getBoundingClientRect();r=LARGO.matches?{x:c.right,y:-h*.02,w:w-c.right,h:h*1.04}:B.dataset.scopri?{x:0,y:h*.02,w,h:Math.max(150,c.top-h*.03)}:{x:-w*.04,y:t.bottom-h*.035,w:w*1.08,h:Math.max(150,c.top-t.bottom+h*.075)}}
 const d=$('dritta');if(v=='home'&&!LARGO.matches)d.style.top=$('pannello').getBoundingClientRect().top-d.offsetHeight-14+'px';else d.style.top='';
 G.zona(r)}
addEventListener('globo-misura',centra);

function home(){turno++;fermo();g=null;esito=false;B.dataset.fase='';chiudiPaese();G.spegni(false);G.pulisci();G.segna(null);G.verso(12,28,1,900);pannello();vista('home')}
function pannello(){const s=leggi('oggi-'+livello),n=oggi(),mia=s&&s.giorno==n,st=leggi('storia-'+livello)||{};
 for(const b of $('livelli').children)b.setAttribute('aria-pressed',b.dataset.l==livello);
 $('b-oggi').textContent=!mia?'Sfida di oggi':s.fatta?'Rivedi il risultato':'Continua la sfida';
 $('home-nota').textContent=mia&&s.fatta?`Oggi hai fatto ${totale(s.r)} punti. Nuova sfida a mezzanotte, oppure prova un altro livello.`:mia?'Attenzione: il tempo della domanda aperta non si è fermato.':`Sfida n. ${n}: cinque domande, un solo tentativo e ${LV[livello][2]} secondi per ognuna.${st.serie>1&&st.ultimo>=n-1?` Giochi da ${st.serie} giorni di fila.`:''}`}
$('livelli').innerHTML=Object.entries(LV).map(([k,[n,e]])=>`<button data-l="${k}"><b>${n}</b><span>${e}</span></button>`).join('');
$('livelli').onclick=e=>{const b=e.target.closest('button');if(!b)return;livello=b.dataset.l;scrivi('livello',livello);pannello();centra()};

// --- il mappamondo da esplorare: si tocca un paese e lui si racconta ---
let storie=null;
async function apriPaese(id){const t=T[id],p=t||P[id],mio=++turno;B.dataset.scopri=id;scrivi('dritta',1);$('dritta').hidden=true;G.ruotaDaSolo(false);G.pulisci();G.alza(id,'#fff3d6');G.segna(null);G.lancia(id,FAM[p.n.length%23][1]);G.bandiera(`bandiere/${p.f}.svg`);navigator.vibrate?.(12);
 const e=$('paese');e.innerHTML=`<button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="chi"><img src="bandiere/${p.f}.svg" alt="Bandiera"><div><h3>${p.n}</h3><span class="rarita">${t?'Territorio '+di(P[t.s]):zonaDi(p)}</span></div></div>
 <dl>${p.c?`<div><dt>${t?'Capoluogo':'Capitale'}</dt><dd>${p.c}</dd></div>`:''}${p.p?`<div><dt>Abitanti</dt><dd>${num(tondo(p.p))}</dd></div>`:''}<div><dt>Superficie</dt><dd>${superficie(p)}</dd></div></dl>${t?`<h4>Che posto è</h4><p>${t.u}</p><p class="dati">Non è uno Stato: nel gioco vale come ${con(P[t.s])}.</p>`:`<h4>La sua storia</h4><p class="storia"></p><h4>Lo sapevi?</h4><p>${p.u}</p>`}`;
 e.scrollTop=0;e.classList.remove('entra');void e.offsetWidth;e.classList.add('entra');centra();G.vola(id,900);
 if(t)return;
 try{storie??=(await import('../dati/storie.js?v=4')).STORIE;if(mio==turno)e.querySelector('.storia').textContent=storie[id]}catch{if(mio==turno)e.querySelector('.storia').textContent='La storia non si è caricata: controlla la connessione.'}
 if(mio==turno)centra()}
function chiudiPaese(){delete B.dataset.scopri;$('paese').innerHTML=''}
$('paese').addEventListener('click',e=>{if(e.target.closest('.chiudi'))home()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&B.dataset.scopri)home()});

function inizia(giorno,lv=livello){chiudiPaese();if(giorno){const s=leggi('oggi-'+lv);if(s&&s.giorno==giorno&&s.q.every(i=>DQ[i])){g=s;if(g.fatta)return fine();return domanda()}}
 g={giorno,lv,q:giorno?delGiorno(giorno,lv):aCaso(lv),r:[],t0:null};domanda()}
function tappe(){$('tappe').innerHTML=g.q.map((_,i)=>{const x=g.r[i];return`<li class="${i==g.r.length-(esito?1:0)?'ora':''}" style="${x?`background:${x.l==null?NO:LIV[x.l][2]}`:''}"></li>`}).join('');$('punti').textContent=totale(g.r)}
function dipingi(fine){G.pulisci();g.r.forEach(x=>{if(x.p)G.colora(x.p,!fine?USATO:x.l==null?NO:LIV[x.l][2],fine?.6:.05)})}
function domanda(){turno++;const q=DQ[g.q[g.r.length]];esito=false;scelto=posto=null;B.dataset.fase='domanda';G.spegni(false);const[fn,fc]=FAM[q.s],s=$('scheda');s.style.setProperty('--f',fc);$('famiglia').textContent=fn;$('intro').textContent=INTRO[q.i||0];$('domanda').textContent=punto(q.t);
 const aiuto=g.lv=='b'&&unico(q.id)?` Aiutino: cerca in ${dove(P[q.ok[0]])}.`:'';$('nota').textContent=(q.n+aiuto).trim();
 const fi=$('figura');fi.innerHTML='';fi.hidden=!q.v;if(q.s==18)fi.innerHTML=`<img src="bandiere/${q.v}.svg" alt="Bandiera da indovinare">`;if(q.s==19){const c=document.createElement('canvas');c.width=640;c.height=400;fi.append(c);G.sagoma(q.v,c,fc)}
 s.classList.remove('entra');void s.offsetWidth;s.classList.add('entra');
 dipingi();G.segna(null);barra();tappe();$('tempo').hidden=!g.giorno;vista('gioco');G.verso(G.vista.lon,Math.max(-30,Math.min(40,G.vista.lat)),1,700);
 if(g.giorno){g.t0??=Date.now();salva();fermo();orologio=setInterval(batti,200);batti()}}
const fermo=()=>{clearInterval(orologio);orologio=0};
function batti(){const T=LV[g.lv][2],m=Math.max(0,T-(Date.now()-g.t0)/1000),t=$('tempo');t.style.setProperty('--q',m/T*100+'%');t.lastElementChild.textContent=Math.ceil(m);t.classList.toggle('poco',m<=10);if(m<=0)conferma(true)}
function barra(){const e=$('scelto');e.textContent=scelto?(T[posto]?`${P[scelto].n} (${T[posto].n})`:P[scelto].n):'Tocca un paese';e.classList.toggle('vuota',!scelto);$('b-conferma').disabled=!scelto}
G.alTocco(id=>{const v=B.dataset.vista;if(!id||esito||(v!='gioco'&&v!='home')||(v=='gioco'&&B.dataset.fase!='domanda'))return;
 if(id=='_')return avviso('Qui non c\'è uno Stato da scegliere');
 if(v=='home')return id!=B.dataset.scopri&&apriPaese(id);
 const t=T[id],forma=id;if(t)id=t.s; // un territorio vale come il suo paese
 if(!unico(g.q[g.r.length])&&g.r.some(x=>x.p==id))return avviso(`${maiu(con(P[id]))}: già usato in questa partita`);
 dipingi();scelto=id;posto=forma;G.alza(forma,SCELTA);G.segna(forma,SCELTA);G.lancia(forma,'#ffd23f');if(t)avviso(`${t.n}: vale come ${con(P[id])}`);navigator.vibrate?.(12);const e=$('scelto');barra();e.classList.remove('salta');void e.offsetWidth;e.classList.add('salta')});
let ta=0;function avviso(t){const a=$('avviso');a.textContent=t;a.classList.add('su');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('su'),2200)}

function conferma(scaduto=false){if(esito||(!scelto&&!scaduto))return;fermo();const q=DQ[g.q[g.r.length]],l=voto(q,scelto),p=scelto&&P[scelto];
 g.r.push({p:scelto,l});g.t0=null;esito=true;if(g.r.length==g.q.length){g.fatta=true;if(g.giorno)serie()}salva();
 
 if(!p)return scopri(q,l,p);
 const mio=++turno;B.dataset.fase='giro';centra();G.vola(posto,900);giro(l,mio,()=>scopri(q,l,p))}

// --- la roulette della rarità ---
const FUORI=['Fuori rotta',0,'#a79fc4'],TESSERE=[...LIV,FUORI];let salta=false;
$('giro').addEventListener('click',()=>salta=true);
function giro(l,mio,finito){salta=false;let chiuso=false;const fatto=()=>{if(!chiuso&&mio==turno){chiuso=true;finito()}};
 setTimeout(fatto,6000); // sicurezza: se l'animazione si inceppa il risultato esce lo stesso
 const fine=l==null?5:l,n=38,v=[];
 for(let i=0;i<n+4;i++){let k;do k=Math.floor(Math.random()*6);while(k===v.at(-1)||(i==n-1&&k==fine));v.push(k)}
 v[n]=fine;v[n+1]=fine==4?5:4; // accanto a quella giusta c'è sempre la più ambita: un po' di brivido
 const nastro=$('nastro'),G0=$('giro');G0.classList.remove('fermo');nastro.innerHTML=v.map(k=>`<div class="tessera" style="--c:${TESSERE[k][2]}"><b>${TESSERE[k][0]}</b><span>${TESSERE[k][1]}</span></div>`).join('');
 const passo=nastro.children[1].offsetLeft-nastro.children[0].offsetLeft,meta=nastro.children[0].offsetWidth/2,scarto=(Math.random()-.5)*passo*.62,arrivo=n*passo+scarto,parte=2*passo;let t0=performance.now(),prima=-1;
 const D=3600,quadro=t=>{if(mio!=turno)return;let k=Math.max(0,Math.min(1,(t-t0)/D));if(salta&&k<.86){t0=t-D*.86;k=.86;salta=false}
  const e=1-(1-k)**3.6,x=parte+(arrivo-parte)*e,i=Math.round(x/passo);nastro.style.transform=`translateX(${-x-meta}px)`;
  if(i!=prima){prima=i;const c=TESSERE[v[i]][2];G.tinta(c,.16);G0.style.setProperty('--ora',c);if(k>.5)navigator.vibrate?.(8)}
  if(k<1)return requestAnimationFrame(quadro);
  nastro.style.transition='transform .28s';nastro.style.transform=`translateX(${-n*passo-meta}px)`;nastro.children[n].classList.add('vinta');G0.classList.add('fermo');
  setTimeout(()=>{nastro.style.transition='';fatto()},950)};
 requestAnimationFrame(quadro)}

function scopri(q,l,p){const mio=++turno,c=l==null?NO:LIV[l][2];$('domanda').textContent=q.i?riga(q):'Un paese '+q.t;
 // le altre risposte buone si accendono a cascata, dalle più note alle più rare
 G.pulisci();G.spegni(true);if(p){G.alza(p.id,l==null?'#a79fc4':c);G.segna(p.id,l==null?'#a79fc4':c);
  if(l==null)G.affonda();else{G.bandiera(`bandiere/${p.f}.svg`);G.lancia(p.id,c,1+l*.25);setTimeout(()=>{if(mio==turno)G.scoppia(p.id,[c,'#fff8e4',c],24+l*26)},80);if(l==4)setTimeout(()=>{if(mio==turno){G.lancia(p.id,'#ffd23f',1.6);G.scoppia(p.id,LIV.map(x=>x[2]),110)}},420);if(l>=3)navigator.vibrate?.([40,50,90])}}else G.segna(null);
 if(l==null&&unico(q.id))setTimeout(()=>{if(mio==turno){G.vola(q.ok[0],1100);G.lancia(q.ok[0],'#ffd23f')}},1500);
 const lenti=q.ok.filter(o=>o!=p?.id);lenti.forEach((o,i)=>setTimeout(()=>{if(mio==turno)G.colora(o,LIV[q.liv[q.ok.indexOf(o)]][2],.35)},500+i*Math.min(70,1100/lenti.length)));
 const testa=p?`<div class="chi"><img src="bandiere/${p.f}.svg" alt=""><div><h3>${p.n}</h3><span class="rarita">${l==null?'Fuori rotta':LIV[l][0]}</span></div><span class="piu">0</span></div>
 <p class="curio">${p.u}</p><p class="dati">Capitale ${p.c}. ${num(tondo(p.p))} abitanti, ${superficie(p)}.</p>`:`<div class="chi"><div><h3>Tempo scaduto</h3></div><span class="piu">0</span></div>`;
 const altre=q.ok.map((o,i)=>[o,q.liv[i]]).filter(x=>x[0]!=scelto).reverse();
 const e=$('esito');e.style.setProperty('--c',l==null?'#c9c2df':c);
 e.innerHTML=testa+(altre.length?`<p class="altre">${unico(q.id)?'La risposta era':l==null?'Andavano bene':'Andavano bene anche'}</p><ul class="elenco">${altre.map(([o,v])=>`<li><button data-p="${o}" style="--c:${LIV[v][2]}" title="${LIV[v][0]}">${P[o].n}</button></li>`).join('')}</ul>`:'')+`<div class="piede"><button class="btn pieno" id="b-avanti">${g.fatta?'Vedi il risultato':'Prossima domanda'}</button></div>`;
 e.scrollTop=0;B.dataset.fase='esito';tappe();centra();if(p)G.vola(p.id,800);if(l!=null)conta(e.querySelector('.piu'),LIV[l][1],mio)}
function conta(e,n,mio){const t0=performance.now(),f=t=>{if(mio!=turno)return;const k=Math.max(0,Math.min(1,(t-t0)/700));e.textContent='+'+Math.round(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const superficie=p=>num(p.m<10?p.m:Math.round(p.m))+'\u00a0km²';
const tondo=n=>{const k=10**Math.max(0,Math.floor(Math.log10(n))-2);return Math.round(n/k)*k};
$('esito').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='b-avanti')return g.fatta?fine():domanda();G.vola(b.dataset.p,900);const q=DQ[g.q[g.r.length-1]];G.segna(b.dataset.p,LIV[q.liv[q.ok.indexOf(b.dataset.p)]][2]);avviso(P[b.dataset.p].n)});
function serie(){const s=leggi('storia-'+g.lv)||{};if(s.ultimo==g.giorno)return;scrivi('storia-'+g.lv,{serie:s.ultimo==g.giorno-1?(s.serie||0)+1:1,ultimo:g.giorno,record:Math.max(s.record||0,totale(g.r))})}

const riga=q=>q.s==18?'La bandiera misteriosa':q.s==19?'La forma misteriosa':q.i==1?'Il paese '+q.t:q.i==2?'Trovare '+q.t.slice(0,-1):q.i==3?q.t:maiu(q.t);
function fine(){turno++;fermo();esito=false;scelto=null;B.dataset.fase='';const t=totale(g.r),mx=massimo(),k=t/mx;
 const giudizio=k>=.85?'Rotta perfetta: vai dove non va nessuno.':k>=.65?'Gran viaggio, con tappe che pochi conoscono.':k>=.4?'Buon viaggio. La prossima volta osa di più: i paesi insoliti valgono il doppio.':'Partenza in salita. Un giro in Allenamento e si riparte.';
 $('finale').innerHTML=`<p class="dati">${g.giorno?'Sfida n. '+g.giorno:'Allenamento'}, livello ${LV[g.lv][0]}</p><p class="totale">${t} <small>su ${mx}</small></p><p class="giudizio">${giudizio}</p><ul class="riepilogo">${g.r.map((x,i)=>{const v=x.l==null?null:LIV[x.l];return`<li style="--c:${v?v[2]:'#a79fc4'}"><b>${x.p?P[x.p].n:'Tempo scaduto'}</b><em>${v?v[1]:0}</em><span>${riga(DQ[g.q[i]])}</span></li>`}).join('')}</ul>
 <div class="tasti piede">${g.giorno?'<button class="btn pieno" id="b-condividi">Condividi</button>':'<button class="btn pieno" id="b-ancora">Gioca ancora</button>'}<button class="btn vuoto" id="b-home">Torna all'inizio</button></div>`;
 G.spegni(true);dipingi(1);G.segna(null);const m=[...g.r].filter(x=>x.p&&x.l!=null).sort((a,b)=>b.l-a.l)[0];const p=m&&G.centro(m.p);G.verso(p?p.lon:12,p?p.lat*.6:20,1,1200);vista('fine');G.ruotaDaSolo(true)}
export const testo=()=>`Fuori Rotta, sfida n. ${g.giorno} (${LV[g.lv][0]})\n${g.r.map(x=>x.l==null?'⚫':LIV[x.l][3]).join('')} ${totale(g.r)}/${massimo()}\n${location.origin+location.pathname}`;
$('finale').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='b-home')return home();if(b.id=='b-ancora')return inizia(0,g.lv);
 const t=testo();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t})}catch{}return}
 try{await navigator.clipboard.writeText(t);avviso('Risultato copiato: incollalo su WhatsApp')}catch{avviso('Copia non riuscita su questo browser')}});
$('b-oggi').onclick=()=>inizia(oggi());$('b-allena').onclick=()=>inizia(0);$('b-esci').onclick=home;$('b-conferma').onclick=()=>conferma();addEventListener('keydown',e=>{if(e.key=='Enter'&&B.dataset.fase=='domanda'&&e.target==B)conferma()});
$('z-piu').onclick=()=>G.ingrandisci(1.7);$('z-meno').onclick=()=>G.ingrandisci(1/1.7);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&B.dataset.vista=='home'&&!B.dataset.scopri)pannello()});

try{const m=await(await fetch('dati/mondo.json?v=4')).json();G.prepara(m,[...PAESI,...TERRITORI].map(p=>p.id),i=>T[i]?{f:T[i].z,t:1}:{f:zonaDi(P[i]),v:P[i].v});$('dritta').hidden=!!leggi('dritta');home()}
catch(e){console.error(e);B.dataset.vista='home';$('home-nota').textContent=e.message=='webgl'?'Questo browser non riesce a disegnare il mappamondo. Prova con Chrome o Safari aggiornati.':'Il mappamondo non si è caricato. Controlla la connessione e ricarica la pagina.';$('b-oggi').disabled=$('b-allena').disabled=true}
