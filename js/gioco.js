// Fuori Rotta: regole, schermate e salvataggi.
import{PAESI,DOMANDE}from'../dati/paesi.js?v=2';
import*as G from'./globo.js?v=2';
const $=i=>document.getElementById(i),B=document.body;
const LIV=[['Comune',40,'#62b6ff','🔵'],['Insolito',55,'#3ddc97','🟢'],['Raro',70,'#ffd23f','🟡'],['Rarissimo',85,'#ff8a3d','🟠'],['Introvabile',100,'#c98bff','🟣']];
const NO='#6c7aa3',SCELTA='#f4f1e6',SECONDI=60,INIZIO=Date.UTC(2026,11,25),LARGO=matchMedia('(orientation:landscape),(min-width:1050px)');
const P=Object.fromEntries(PAESI.map(p=>[p.id,p])),DQ=Object.fromEntries(DOMANDE.map(q=>[q.id,q]));
const num=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
const con=p=>p.a?p.a+(p.a.endsWith("'")?'':' ')+p.n:p.n;
const maiu=s=>s[0].toUpperCase()+s.slice(1);

// --- memoria del telefono ---
const leggi=k=>{try{return JSON.parse(localStorage.getItem('fuorirotta-'+k))}catch{return null}};
const scrivi=(k,v)=>{try{localStorage.setItem('fuorirotta-'+k,JSON.stringify(v))}catch{}};

// --- domande del giorno: uguali per tutti, si cambia a mezzanotte ora italiana ---
const oggi=()=>{const[a,m,g]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);return Math.max(1,Math.round((Date.UTC(a,m-1,g)-INIZIO)/864e5)+1)};
const caso=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mescola=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TIPI=[0,1,2,3,4,5,6,7];
const gruppo=s=>DOMANDE.filter(q=>q.s==s).map(q=>q.id);
// ogni gruppo gira tutto prima di ripetersi
// cinque tipi di domanda diversi, scelti tra otto
export const delGiorno=n=>mescola(mescola(TIPI,caso(n*104729)).slice(0,5).map(s=>{const g=gruppo(s),k=n-1;return mescola(g,caso(s*1000+77+Math.floor(k/g.length)))[k%g.length]}),caso(n*7919));
const aCaso=()=>mescola(TIPI,Math.random).slice(0,5).map(s=>{const g=gruppo(s);return g[Math.floor(Math.random()*g.length)]});

// --- partita ---
let g=null,scelto=null,esito=false,orologio=0,turno=0;
const voto=(q,id)=>{const k=id?q.ok.indexOf(id):-1;return k<0?null:q.liv[k]};
const totale=r=>r.reduce((a,x)=>a+(x.l==null?0:LIV[x.l][1]),0);
const salva=()=>{if(g.giorno)scrivi('oggi',g)};
function vista(v){B.dataset.vista=v;G.ruotaDaSolo(v=='home');requestAnimationFrame(centra)}
function centra(){const v=B.dataset.vista,w=innerWidth,h=innerHeight;let r;
 if(v=='gioco'){const s=$('scheda').getBoundingClientRect(),e=$('esito').getBoundingClientRect(),b=$(B.dataset.fase=='giro'?'giro':'barra').getBoundingClientRect(),pieno=B.dataset.fase=='esito';
  if(LARGO.matches)r={x:s.right,y:0,w:w-s.right,h:pieno?h:b.top};else{const y=s.bottom,f=pieno?e.top:b.top;r={x:0,y,w,h:Math.max(140,f-y)}}}
 else if(v=='fine'){const f=$('finale').getBoundingClientRect();r=LARGO.matches?{x:f.right,y:0,w:w-f.right,h}:{x:0,y:0,w,h:Math.max(150,f.top)}}
 else r=LARGO.matches?{x:w*.4,y:-h*.06,w:w*.62,h:h*1.12}:{x:-w*.08,y:0,w:w*1.16,h:Math.max(160,$('home').getBoundingClientRect().top+h*.03)};
 G.zona(r)}
addEventListener('globo-misura',centra);

function home(){turno++;fermo();g=null;esito=false;B.dataset.fase='';G.pulisci();G.segna(null);G.verso(12,28,1,900);
 const s=leggi('oggi'),n=oggi(),mia=s&&s.giorno==n,st=leggi('storia')||{};
 $('b-oggi').textContent=!mia?'Sfida di oggi':s.fatta?'Rivedi il risultato':'Continua la sfida';
 $('home-nota').textContent=mia&&s.fatta?`Oggi hai fatto ${totale(s.r)} punti su 500. Nuova sfida a mezzanotte.`:mia?'Attenzione: il tempo della domanda aperta non si è fermato.':`Sfida n. ${n}: cinque domande, un minuto e un solo tentativo per ognuna. Da 40 a 100 punti, secondo quanto è insolito il paese.${st.serie>1&&st.ultimo>=n-1?` Giochi da ${st.serie} giorni di fila.`:''}`;
 vista('home')}
function inizia(giorno){if(giorno){const s=leggi('oggi');if(s&&s.giorno==giorno&&s.q.every(i=>DQ[i])){g=s;if(g.fatta)return fine();return domanda()}}
 g={giorno,q:giorno?delGiorno(giorno):aCaso(),r:[],t0:null};domanda()}
function tappe(){$('tappe').innerHTML=g.q.map((_,i)=>{const x=g.r[i];return`<li class="${i==g.r.length-(esito?1:0)?'ora':''}" style="${x?`background:${x.l==null?NO:LIV[x.l][2]}`:''}"></li>`}).join('');$('punti').textContent=totale(g.r)}
function dipingi(){G.pulisci();g.r.forEach(x=>{if(x.p)G.colora(x.p,x.l==null?NO:LIV[x.l][2],.6)})}
function domanda(){turno++;const q=DQ[g.q[g.r.length]];esito=false;scelto=null;B.dataset.fase='domanda';$('domanda').textContent=q.t+'.';$('nota').textContent=q.n;
 dipingi();G.segna(null);barra();tappe();$('tempo').hidden=!g.giorno;vista('gioco');G.verso(G.vista.lon,Math.max(-30,Math.min(40,G.vista.lat)),1,700);
 if(g.giorno){g.t0??=Date.now();salva();fermo();orologio=setInterval(batti,200);batti()}}
const fermo=()=>{clearInterval(orologio);orologio=0};
function batti(){const m=Math.max(0,SECONDI-(Date.now()-g.t0)/1000),t=$('tempo');t.style.setProperty('--q',m/SECONDI*100+'%');t.lastElementChild.textContent=Math.ceil(m);t.classList.toggle('poco',m<=10);if(m<=0)conferma(true)}
function barra(){const e=$('scelto');e.textContent=scelto?P[scelto].n:'Tocca un paese';e.classList.toggle('vuota',!scelto);$('b-conferma').disabled=!scelto}
G.alTocco(id=>{if(B.dataset.vista!='gioco'||esito)return;if(!id)return;
 if(id=='_')return avviso('Questo territorio non è in gioco');
 if(g.r.some(x=>x.p==id))return avviso(`${maiu(con(P[id]))}: già usato in questa partita`);
 dipingi();scelto=id;G.alza(id,SCELTA);G.segna(id,SCELTA);G.lancia(id,'#9fdcff');navigator.vibrate?.(12);const e=$('scelto');barra();e.classList.remove('salta');void e.offsetWidth;e.classList.add('salta')});
let ta=0;function avviso(t){const a=$('avviso');a.textContent=t;a.classList.add('su');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('su'),2200)}

function conferma(scaduto=false){if(esito||(!scelto&&!scaduto))return;fermo();const q=DQ[g.q[g.r.length]],l=voto(q,scelto),p=scelto&&P[scelto];
 g.r.push({p:scelto,l});g.t0=null;esito=true;if(g.r.length==g.q.length){g.fatta=true;if(g.giorno)serie()}salva();
 
 if(!p)return scopri(q,l,p);
 const mio=++turno;B.dataset.fase='giro';centra();G.vola(p.id,900);giro(l,mio,()=>scopri(q,l,p))}

// --- la roulette della rarità ---
const FUORI=['Fuori rotta',0,'#8b97bb'],TESSERE=[...LIV,FUORI];let salta=false;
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

function scopri(q,l,p){const mio=++turno,c=l==null?NO:LIV[l][2];
 // le altre risposte buone si accendono a cascata, dalle più note alle più rare
 G.pulisci();if(p){G.alza(p.id,l==null?'#8b97bb':c);G.segna(p.id,l==null?'#8b97bb':c);
  if(l==null)G.affonda();else{G.bandiera(`bandiere/${p.f}.svg`);G.lancia(p.id,c,1+l*.25);setTimeout(()=>{if(mio==turno)G.scoppia(p.id,[c,'#f4f1e6',c],24+l*26)},80);if(l==4)setTimeout(()=>{if(mio==turno){G.lancia(p.id,'#ffd23f',1.6);G.scoppia(p.id,LIV.map(x=>x[2]),110)}},420);if(l>=3)navigator.vibrate?.([40,50,90])}}else G.segna(null);
 const lenti=q.ok.filter(o=>o!=p?.id);lenti.forEach((o,i)=>setTimeout(()=>{if(mio==turno)G.colora(o,LIV[q.liv[q.ok.indexOf(o)]][2],.35)},500+i*Math.min(70,1100/lenti.length)));
 const testa=p?`<div class="chi"><img src="bandiere/${p.f}.svg" alt=""><div><h3>${p.n}</h3><span class="rarita">${l==null?'Fuori rotta: non va bene':LIV[l][0]}</span></div><span class="piu">0</span></div>
 <p class="curio">${p.u}</p><p class="dati">Capitale ${p.c}. ${num(tondo(p.p))} abitanti, ${p.m<10?num(p.m):num(Math.round(p.m))}\u00a0km².</p>`:`<div class="chi"><div><h3>Tempo scaduto</h3></div><span class="piu">0</span></div>`;
 const altre=q.ok.map((o,i)=>[o,q.liv[i]]).filter(x=>x[0]!=scelto).reverse();
 const e=$('esito');e.style.setProperty('--c',l==null?'#a9b5d6':c);
 e.innerHTML=testa+`<p class="altre">${l==null?'Andavano bene':'Andavano bene anche'}</p><ul class="elenco">${altre.map(([o,v])=>`<li><button data-p="${o}" style="--c:${LIV[v][2]}" title="${LIV[v][0]}">${P[o].n}</button></li>`).join('')}</ul><div class="piede"><button class="btn pieno" id="b-avanti">${g.fatta?'Vedi il risultato':'Prossima domanda'}</button></div>`;
 e.scrollTop=0;B.dataset.fase='esito';tappe();centra();if(p)G.vola(p.id,800);if(l!=null)conta(e.querySelector('.piu'),LIV[l][1],mio)}
function conta(e,n,mio){const t0=performance.now(),f=t=>{if(mio!=turno)return;const k=Math.max(0,Math.min(1,(t-t0)/700));e.textContent='+'+Math.round(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const tondo=n=>{const k=10**Math.max(0,Math.floor(Math.log10(n))-2);return Math.round(n/k)*k};
$('esito').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='b-avanti')return g.fatta?fine():domanda();G.vola(b.dataset.p,900);const q=DQ[g.q[g.r.length-1]];G.segna(b.dataset.p,LIV[q.liv[q.ok.indexOf(b.dataset.p)]][2]);avviso(P[b.dataset.p].n)});
function serie(){const s=leggi('storia')||{};if(s.ultimo==g.giorno)return;scrivi('storia',{serie:s.ultimo==g.giorno-1?(s.serie||0)+1:1,ultimo:g.giorno,record:Math.max(s.record||0,totale(g.r))})}

function fine(){turno++;fermo();esito=false;scelto=null;B.dataset.fase='';const t=totale(g.r);
 const giudizio=t>=425?'Rotta perfetta: vai dove non va nessuno.':t>=325?'Gran viaggio, con tappe che pochi conoscono.':t>=200?'Buon viaggio. Domani osa di più: i paesi insoliti valgono il doppio.':'Partenza in salita. Un giro in Allenamento e si riparte.';
 $('finale').innerHTML=`<p class="dati">${g.giorno?'Sfida n. '+g.giorno:'Allenamento'}</p><p class="totale">${t} <small>su 500</small></p><p class="giudizio">${giudizio}</p><ul class="riepilogo">${g.r.map((x,i)=>{const v=x.l==null?null:LIV[x.l];return`<li style="--c:${v?v[2]:'#8b97bb'}"><b>${x.p?P[x.p].n:'Tempo scaduto'}</b><em>${v?v[1]:0}</em><span>${maiu(DQ[g.q[i]].t)}</span></li>`}).join('')}</ul>
 <div class="tasti piede">${g.giorno?'<button class="btn pieno" id="b-condividi">Condividi</button>':'<button class="btn pieno" id="b-ancora">Gioca ancora</button>'}<button class="btn vuoto" id="b-home">Torna all'inizio</button></div>`;
 dipingi();G.segna(null);const m=[...g.r].filter(x=>x.p&&x.l!=null).sort((a,b)=>b.l-a.l)[0];const p=m&&G.centro(m.p);G.verso(p?p.lon:12,p?p.lat*.6:20,1,1200);vista('fine');G.ruotaDaSolo(true)}
export const testo=()=>`Fuori Rotta, sfida n. ${g.giorno}\n${g.r.map(x=>x.l==null?'⚫':LIV[x.l][3]).join('')} ${totale(g.r)}/500\n${location.origin+location.pathname}`;
$('finale').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='b-home')return home();if(b.id=='b-ancora')return inizia(0);
 const t=testo();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t})}catch{}return}
 try{await navigator.clipboard.writeText(t);avviso('Risultato copiato: incollalo su WhatsApp')}catch{avviso('Copia non riuscita su questo browser')}});
$('b-oggi').onclick=()=>inizia(oggi());$('b-allena').onclick=()=>inizia(0);$('b-esci').onclick=home;$('b-conferma').onclick=()=>conferma();addEventListener('keydown',e=>{if(e.key=='Enter'&&B.dataset.fase=='domanda'&&e.target==B)conferma()});
$('z-piu').onclick=()=>G.ingrandisci(1.7);$('z-meno').onclick=()=>G.ingrandisci(1/1.7);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&B.dataset.vista=='home')home()});

try{const m=await(await fetch('dati/mondo.json?v=2')).json();G.prepara(m,PAESI.map(p=>p.id));home()}
catch(e){console.error(e);B.dataset.vista='home';$('home-nota').textContent=e.message=='webgl'?'Questo browser non riesce a disegnare il mappamondo. Prova con Chrome o Safari aggiornati.':'Il mappamondo non si è caricato. Controlla la connessione e ricarica la pagina.';$('b-oggi').disabled=$('b-allena').disabled=true}
