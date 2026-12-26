// Fuori Rotta: regole, schermate e salvataggi.
import{PAESI}from'../dati/paesi.js?v=24';
import{TERRITORI}from'../dati/territori.js?v=24';
import{perche,ripete}from'./perche.js?v=24';
import{INIZIO,oggi,delGiorno,aCaso,chiavi,TUTTE}from'./giorni.js?v=24';
import*as V from'./spazio.js?v=24';
import*as S from'./suoni.js?v=24';
import*as G from'./globo.js?v=24';
const $=i=>document.getElementById(i),B=document.body;
const LIV=[['Comune',40,'#4db4ff','🔵'],['Insolito',55,'#3ddc84','🟢'],['Raro',70,'#ffd23f','🟡'],['Rarissimo',85,'#ff8a3d','🟠'],['Introvabile',100,'#a58bff','🟣']];
const NO='#74808f',SCELTA='#ff7a29',LARGO=matchMedia('(orientation:landscape),(min-width:1050px)');
// livelli: nome, età, secondi per domanda
const LV={b:['Bambini','6-10 anni',120],r:['Ragazzi','11-15 anni',75],a:['Adulti','dai 16 anni',60]};
const FAM=[['Vicini di casa','#ffa94d'],['In giro per il mondo','#3ddc97'],['Gioco di parole','#8fd0c0'],['Capitali','#6cc3ff'],['Numeri','#ffd23f'],['Natura','#8ee05a'],['Bandiere','#ff8659'],['Club esclusivi','#9db4ff'],['A tavola','#ffb02e'],['Musica','#f2b84b'],['Film e serie','#86a8ff'],['Giochi','#46dccb'],['Sport','#6bdc62'],['Animali','#ffcf4f'],['Posti da foto','#5ccaff'],['Lampi di genio','#ffe14d'],['Feste e tradizioni','#ff9a5c'],['Cose strane','#7fd6c8'],['Bandiera misteriosa','#ff8659'],['Forma misteriosa','#46dccb'],['Capitali','#6cc3ff'],['Trovalo','#8ee05a'],['Indovina chi','#ffcf4f'],['Un po\' di tutto','#ffa94d'],['Parole dal mondo','#8fd0c0'],['Storie e leggende','#f2b84b']];
const SUD=new Set('ARG BOL BRA CHL COL ECU GUY PER PRY SUR URY VEN'.split(' ')),zonaDi=p=>p.k!='America'?p.k:SUD.has(p.id)?'America del Sud':'America del Nord';
const P=Object.fromEntries(PAESI.map(p=>[p.id,p])),DQ={...TUTTE};
const T=Object.fromEntries(TERRITORI.map(t=>[t.id,t]));
const num=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
const con=p=>p.a?p.a+(p.a.endsWith("'")?'':' ')+p.n:p.n;
const di=p=>({il:'del ',lo:'dello ',la:'della ',"l'":"dell'",i:'dei ',gli:'degli ',le:'delle '}[p.a]||'di ')+p.n;
const maiu=s=>s[0].toUpperCase()+s.slice(1);

// --- memoria del telefono ---
const leggi=k=>{try{return JSON.parse(localStorage.getItem('fuorirotta-'+k))}catch{return null}};
const scrivi=(k,v)=>{try{localStorage.setItem('fuorirotta-'+k,JSON.stringify(v))}catch{}};

let livello=LV[leggi('livello')]?leggi('livello'):'r';

// --- partita ---
let visto=null,daCal=false; // visto: domanda che si sta riguardando; daCal: si torna al calendario
let g=null,scelto=null,posto=null,esito=false,orologio=0,turno=0;
const voto=(q,id)=>{const k=id?q.ok.indexOf(id):-1;return k<0?null:q.liv[k]};
const totale=r=>r.reduce((a,x)=>a+(x.l==null?0:LIV[x.l][1]),0);
const MASSIMO=500;
// ogni spedizione resta salvata, con le risposte: una voce per giorno e livello
const partita=(n,lv)=>{const s=leggi(`partita-${lv}-${n}`);return s&&s.q?.length&&s.q.every(i=>DQ[i])?s:null};
const salva=()=>{if(g.giorno)scrivi(`partita-${g.lv}-${g.giorno}`,g)};
// salvataggi delle versioni vecchie, che tenevano solo l'ultimo giorno
for(const lv in LV){const s=leggi('oggi-'+lv);if(s?.giorno&&!leggi(`partita-${lv}-${s.giorno}`))scrivi(`partita-${lv}-${s.giorno}`,s)}
const punto=t=>/[.?!]$/.test(t)?t:t+'.';
function vista(v){B.dataset.vista=v;G.ruotaDaSolo(v=='home'&&!B.dataset.scopri);requestAnimationFrame(centra)}
// sul telefono dritto il mondo si sistema subito come se la domanda fosse gia' ridotta: cosi' non si sposta sotto il dito
function misuraScheda(){const s=$('scheda');if(LARGO.matches||B.dataset.fase!='domanda')return s.getBoundingClientRect();const c=s.classList.contains('corta');s.classList.add('corta');const r={bottom:$('gioco').getBoundingClientRect().top+s.offsetHeight};s.classList.toggle('corta',c);return r}
function riduci(si){if(B.dataset.fase!='domanda')return;$('scheda').classList.toggle('corta',si);$('b-piega').setAttribute('aria-label',si?'Rileggi la domanda':'Riduci la domanda')}
$('scheda').addEventListener('click',e=>{if(!LARGO.matches&&!e.target.closest('#b-esci'))riduci(!$('scheda').classList.contains('corta'))});
$('globo').addEventListener('pointerdown',()=>riduci(true));
function centra(){const v=B.dataset.vista,w=innerWidth,h=innerHeight;let r;
 if(v=='gioco'){const s=misuraScheda(),e=$('esito').getBoundingClientRect(),b=$(B.dataset.fase=='giro'?'giro':'barra').getBoundingClientRect(),pieno=B.dataset.fase=='esito';
  if(LARGO.matches)r={x:s.right,y:0,w:w-s.right,h:pieno?h:b.top};else{const y=s.bottom,f=pieno?e.top:b.top;r={x:0,y,w,h:Math.max(140,f-y)}}}
 else if(v=='fine'){const f=$('finale').getBoundingClientRect();r=LARGO.matches?{x:f.right,y:0,w:w-f.right,h}:{x:0,y:0,w,h:Math.max(150,f.top)}}
 else{const c=$(B.dataset.scopri?'paese':'pannello').getBoundingClientRect(),t=$('logo').getBoundingClientRect();r=LARGO.matches?{x:c.right,y:-h*.02,w:w-c.right,h:h*1.04}:B.dataset.scopri?{x:0,y:h*.02,w,h:Math.max(150,c.top-h*.03)}:{x:-w*.04,y:t.bottom-h*.035,w:w*1.08,h:Math.max(150,c.top-t.bottom+h*.075)}}
 const d=$('dritta');if(v=='home'&&!LARGO.matches)d.style.top=$('pannello').getBoundingClientRect().top-d.offsetHeight-14+'px';else d.style.top='';
 G.zona(r)}
addEventListener('globo-misura',centra);

let mia_vista=false; // chi ha ingrandito da solo, chiudendo la scheda resta dov'era
function home(resta=false){turno++;fermo();V.ferma();g=null;esito=false;B.dataset.fase='';chiudiPaese();G.spegni(false);G.pulisci();G.segna(null);if(!resta)G.verso(12,28,1,900);pannello();vista('home')}
function pannello(){const n=oggi(),s=partita(n,livello),mia=!!s,st=leggi('storia-'+livello)||{};
 for(const b of $('livelli').children)b.setAttribute('aria-pressed',b.dataset.l==livello);
 $('b-oggi').innerHTML=!mia?'Spedizione<br> di oggi':s.fatta?'Rivedi oggi':'Continua';
 $('home-nota').textContent=mia&&s.fatta?`Oggi ${racconta(totale(s.r),OGGI)}, con ${totale(s.r)} punti. A mezzanotte parte la prossima spedizione.`:mia?(s.t0?'Attenzione: il tempo della domanda aperta non si è fermato.':`Sei alla domanda ${s.r.length+1} di 5: il razzo ti aspetta.`):`Spedizione n. ${n}: cinque domande, ${LV[livello][2]} secondi per ognuna.${st.serie>1&&st.ultimo>=n-1?` Giochi da ${st.serie} giorni di fila.`:''}`;
 const tot=tutti(registra());$('b-viaggio').innerHTML=`${RAZZETTO}<span><b>Il mio viaggio</b>${tot.some(p=>p)?V.viaggio(tot).distanza:'Distanza e trofei'}</span>`;
 const m=mancanti(livello);$('b-calendario').innerHTML=`${CALE}<span><b>Calendario</b>${m?m+' da recuperare':'I giorni passati'}</span>`}
const OGGI=['sei rimasto','sei arrivato','hai superato'],racconta=(p,v)=>{const[k,x]=V.esito(p);return v[k]+' '+x};
$('livelli').innerHTML=Object.entries(LV).map(([k,[n,e]])=>`<button data-l="${k}"><b>${n}</b><span>${e}</span></button>`).join('');
$('livelli').onclick=e=>{const b=e.target.closest('button');if(!b)return;livello=b.dataset.l;scrivi('livello',livello);pannello();centra()};

// --- il mappamondo da esplorare: si tocca un paese e lui si racconta ---
let storie=null;
async function apriPaese(id){const t=T[id],p=t||P[id],mio=++turno;if(!B.dataset.scopri)mia_vista=G.vista.zoom>1.5;B.dataset.scopri=id;scrivi('dritta',1);$('dritta').hidden=true;G.ruotaDaSolo(false);G.pulisci();G.alza(id,'#fff3d6');G.segna(null);G.lancia(id,FAM[p.n.length%23][1]);G.bandiera(`bandiere/${p.f}.svg`);navigator.vibrate?.(12);
 const e=$('paese');e.innerHTML=`<button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="chi"><img src="bandiere/${p.f}.svg" alt="Bandiera"><div><h3>${p.n}</h3><span class="rarita">${t?'Territorio '+di(P[t.s]):zonaDi(p)}</span></div></div>
 <dl>${p.c?`<div><dt>${t?'Capoluogo':'Capitale'}</dt><dd>${p.c}</dd></div>`:''}${p.p?`<div><dt>Abitanti</dt><dd>${num(tondo(p.p))}</dd></div>`:''}<div><dt>Superficie</dt><dd>${superficie(p)}</dd></div></dl>${t?`<h4>Che posto è</h4><p>${t.u}</p><p class="dati">Non è uno Stato: nel gioco vale come ${con(P[t.s])}.</p>`:`<h4>La sua storia</h4><p class="storia"></p><h4>Lo sapevi?</h4><p>${p.u}</p>`}`;
 e.scrollTop=0;e.classList.remove('entra');void e.offsetWidth;e.classList.add('entra');centra();G.vola(id,900,{vicino:2500,quieto:true});
 if(t)return;
 try{storie??=(await import('../dati/storie.js?v=24')).STORIE;if(mio==turno)e.querySelector('.storia').textContent=storie[id]}catch{if(mio==turno)e.querySelector('.storia').textContent='La storia non si è caricata: controlla la connessione.'}
 if(mio==turno)centra()}
function chiudiPaese(){delete B.dataset.scopri;$('paese').innerHTML=''}
$('paese').addEventListener('click',e=>{if(e.target.closest('.chiudi'))home(mia_vista)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&B.dataset.scopri)home(mia_vista)});

// quello che si e' gia' visto, anche nelle spedizioni: l'Allenamento lo lascia per ultimo
const allena=lv=>aCaso(lv,leggi('visti')||[]).map(q=>{DQ[q.id]=q;return q.id});
const segnaVisti=q=>{const k=chiavi(q),s=new Set(k);scrivi('visti',[...(leggi('visti')||[]).filter(x=>!s.has(x)),...k])};
function inizia(giorno,lv=livello,cal=false){chiudiPaese();daCal=cal;visto=null;if(giorno){const s=partita(giorno,lv);if(s){g=s;return g.fatta?fine():domanda()}
  // spedizione fatta con una versione vecchia: ci sono i punti ma non le risposte
  const p=registra()[giorno]?.[lv];if(p!=null){g={giorno,lv,q:delGiorno(giorno,lv),r:[],fatta:true,punti:p};g.r=g.q.map(()=>({p:null,l:null,persa:true}));return fine()}}
 g={giorno,lv,...(giorno&&giorno<oggi()?{recupero:true}:{}),q:giorno?delGiorno(giorno,lv):allena(lv),r:[],t0:null};domanda()}
function tappe(){$('tappe').innerHTML=g.q.map((_,i)=>{const x=g.r[i];return`<li class="${i==(visto??g.r.length-(esito?1:0))?'ora':''}" style="${x?`background:${x.l==null?NO:LIV[x.l][2]}`:''}"></li>`}).join('');$('punti').textContent=g.punti??totale(g.r)}
function domanda(){turno++;V.ferma();const q=DQ[g.q[g.r.length]];esito=false;scelto=posto=null;B.dataset.fase='domanda';segnaVisti(q);G.spegni(false);const s=$('scheda');intesta(q);riduci(false);
 s.classList.remove('entra');void s.offsetWidth;s.classList.add('entra');
 G.pulisci();G.segna(null);barra();tappe();$('tempo').hidden=!g.giorno;vista('gioco');V.prepara(totale(g.r));G.verso(G.vista.lon,Math.max(-30,Math.min(40,G.vista.lat)),1,700);
 if(g.giorno){g.t0??=Date.now();salva();fermo();orologio=setInterval(batti,200);batti()}}
function intesta(q){const[fn,fc]=FAM[q.s],s=$('scheda');s.style.setProperty('--f',fc);$('famiglia').textContent=fn;$('intro').textContent=q.r?'Scegline una: più è difficile, più vale.':'Trova un paese';$('domanda').textContent=q.r?q.t:punto(q.t);
 $('nota').textContent=q.n;
 const fi=$('figura');fi.hidden=!q.r;fi.className='figura '+(q.s==18?'bandierine':q.s==19?'forme':'righe');fi.innerHTML='';
 for(const[o,t]of q.r||[]){if(q.s==19){const c=document.createElement('canvas');c.width=360;c.height=240;fi.append(c);G.sagoma(o,c,fc)}else if(q.s==18){const i=new Image;i.src=`bandiere/${t}.svg`;i.alt='Bandiera da indovinare';fi.append(i)}else{const d=document.createElement('p');d.textContent=t;fi.append(d)}}
 s.classList.toggle('classica',!q.r);fi.classList.toggle('lunghe',(q.r||[]).reduce((a,x)=>a+x[1].length,0)>105)}
const fermo=()=>{clearInterval(orologio);orologio=0};
function batti(){const T=LV[g.lv][2],m=Math.max(0,T-(Date.now()-g.t0)/1000),t=$('tempo');t.style.setProperty('--q',m/T*100+'%');t.lastElementChild.textContent=Math.ceil(m);t.classList.toggle('poco',m<=10);if(m<=10&&m>0&&Math.ceil(m)!=batti.u)S.secondo(batti.u=Math.ceil(m));if(m<=0)conferma(true)}
function barra(){const e=$('scelto');e.textContent=scelto?(T[posto]?`${P[scelto].n} (${T[posto].n})`:P[scelto].n):'Tocca un paese';e.classList.toggle('vuota',!scelto);$('b-conferma').disabled=!scelto}
G.alTocco(id=>{const v=B.dataset.vista;if(!id||esito||(v!='gioco'&&v!='home')||(v=='gioco'&&B.dataset.fase!='domanda'))return;
 if(id=='_')return avviso('Qui non c\'è uno Stato da scegliere');
 if(v=='home'){if(id!=B.dataset.scopri){S.scegli();apriPaese(id)}return}
 const t=T[id],forma=id;if(t)id=t.s; // un territorio vale come il suo paese
 S.scegli();G.pulisci();scelto=id;posto=forma;G.alza(forma,SCELTA);G.segna(forma,SCELTA);G.lancia(forma,'#ffd23f');if(t)avviso(`${t.n}: vale come ${con(P[id])}`);navigator.vibrate?.(12);const e=$('scelto');barra();e.classList.remove('salta');void e.offsetWidth;e.classList.add('salta')});
let ta=0;function avviso(t){const a=$('avviso');a.textContent=t;a.classList.add('su');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('su'),2200)}

function conferma(scaduto=false){if(esito||(!scelto&&!scaduto))return;fermo();const q=DQ[g.q[g.r.length]],l=voto(q,scelto),p=scelto&&P[scelto];
 g.r.push({p:scelto,l,...(T[posto]?{t:posto}:{})});g.t0=null;esito=true;if(g.r.length==g.q.length){g.fatta=true;if(g.giorno)serie()}salva();if(g.fatta&&g.giorno)registra(g);
 
 // prima il razzo, poi la spiegazione
 if(!p){S.rarita(null);return tragitto()}
 S.conferma();
 const mio=++turno;B.dataset.fase='giro';centra();G.vola(posto,900);giro(l,mio,tragitto)}

// --- la roulette della rarità ---
const FUORI=['Fuori rotta',0,'#9fabbb'],TESSERE=[...LIV,FUORI];let salta=false;new Image().src='img/anello.webp?v=24';
$('giro').addEventListener('click',()=>salta=true);
function giro(l,mio,finito){salta=false;let chiuso=false;const fatto=()=>{if(!chiuso&&mio==turno){chiuso=true;finito()}};
 setTimeout(fatto,6000); // sicurezza: se l'animazione si inceppa il risultato esce lo stesso
 const fine=l==null?5:l,n=38,v=[];
 for(let i=0;i<n+4;i++){let k;do k=Math.floor(Math.random()*6);while(k===v.at(-1)||(i==n-1&&k==fine));v.push(k)}
 v[n]=fine;v[n+1]=fine==4?5:4; // accanto a quella giusta c'è sempre la più ambita: un po' di brivido
 const nastro=$('nastro'),G0=$('giro');G0.classList.remove('fermo');nastro.innerHTML=v.map(k=>`<div class="tessera" style="--c:${TESSERE[k][2]}"><b>${TESSERE[k][0]}</b><span data-n="${TESSERE[k][1]}"></span></div>`).join('');
 const[r0,r1]=[0,1].map(i=>nastro.children[i].getBoundingClientRect()),passo=r1.left-r0.left,meta=r0.width/2,scarto=(Math.random()-.5)*passo*.62,arrivo=n*passo+scarto,parte=2*passo;let t0=performance.now(),prima=-1;
 const D=3600,quadro=t=>{if(mio!=turno)return;let k=Math.max(0,Math.min(1,(t-t0)/D));if(salta&&k<.86){t0=t-D*.86;k=.86;salta=false}
  const e=1-(1-k)**3.6,x=parte+(arrivo-parte)*e,i=Math.round(x/passo);nastro.style.transform=`translateX(${-x-meta}px)`;
  if(i!=prima){prima=i;const c=TESSERE[v[i]][2];G.tinta(c,.16);if(k<1)S.scatto(k);G0.style.setProperty('--ora',c);if(k>.5)navigator.vibrate?.(8)}
  if(k<1)return requestAnimationFrame(quadro);
  nastro.style.transition='transform .28s';nastro.style.transform=`translateX(${-n*passo-meta}px)`;nastro.children[n].classList.add('vinta');G0.classList.add('fermo');S.rarita(l);
  setTimeout(()=>{nastro.style.transition='';fatto()},950)};
 requestAnimationFrame(quadro)}

const ind=()=>visto??g.r.length-1;
function rivedi(i){turno++;V.ferma();visto=i;esito=true;const q=DQ[g.q[i]],x=g.r[i];scelto=x.p;posto=x.t||x.p;intesta(q);$('tempo').hidden=true;vista('gioco');if(!x.p){const m=G.centro(q.ok[q.liv.indexOf(Math.max(...q.liv))]);G.verso(m.lon,m.lat*.8,1.5,700)}scopri(q,x.l,x.p&&P[x.p])}
function scopri(q,l,p){const calma=visto!=null,x=g.r[ind()];if(!calma)S.risposta(l!=null);$('scheda').classList.remove('corta');const mio=++turno,c=l==null?NO:LIV[l][2];$('domanda').textContent=q.r?(l==null?q.t:riga(q,x)):'Un paese '+q.t;
 // le altre risposte buone si accendono a cascata, dalle più note alle più rare
 G.pulisci();G.spegni(true);if(p){G.alza(p.id,l==null?'#9fabbb':c);G.segna(p.id,l==null?'#9fabbb':c);
  if(l==null){if(!calma)G.affonda()}else if(calma)G.bandiera(`bandiere/${p.f}.svg`);else{G.bandiera(`bandiere/${p.f}.svg`);G.lancia(p.id,c,1+l*.25);setTimeout(()=>{if(mio==turno)G.scoppia(p.id,[c,'#fff8e4',c],24+l*26)},80);if(l==4)setTimeout(()=>{if(mio==turno){G.lancia(p.id,'#ffd23f',1.6);G.scoppia(p.id,LIV.map(x=>x[2]),110)}},420);if(l>=3)navigator.vibrate?.([40,50,90])}}else G.segna(null);
 const lenti=q.ok.filter(o=>o!=p?.id);lenti.forEach((o,i)=>setTimeout(()=>{if(mio==turno)G.colora(o,LIV[q.liv[q.ok.indexOf(o)]][2],.35)},500+i*Math.min(70,1100/lenti.length)));
 const pq=p?perche(q,p.id).t:'';
 const testa=p?`<div class="chi"><img src="bandiere/${p.f}.svg" alt=""><div><h3>${p.n}</h3><span class="rarita">${l==null?'Fuori rotta':LIV[l][0]}</span></div><span class="piu">0</span></div>
 <div class="perche"><b>Perché</b><p>${T[posto]?`${T[posto].n}: vale come ${con(p)}. `:''}${pq}</p></div>${q.s==22&&l!=null||ripete(p.u,pq)?'':`<p class="curio">${p.u}</p>`}<p class="dati">Capitale ${p.c}. ${num(tondo(p.p))} abitanti, ${superficie(p)}.</p>`:`<div class="chi"><div><h3>${x.persa?'Le risposte giuste':'Tempo scaduto'}</h3></div>${x.persa?'':'<span class="piu">0</span>'}</div>`;
 const altre=q.ok.map((o,i)=>[o,q.liv[i]]).filter(x=>x[0]!=scelto).reverse();
 const e=$('esito');e.style.setProperty('--c',l==null?'#c3ccd8':c);
 e.innerHTML=testa+(altre.length?`<p class="altre">${l==null?'Andavano bene':'Andavano bene anche'}, dalla più preziosa</p><ul class="elenco">${altre.map(([o,v])=>`<li><button data-p="${o}" style="--c:${LIV[v][2]}" title="${LIV[v][0]}"><span>${P[o].n}${voce(q,o)?`<small>${voce(q,o)}</small>`:''}</span></button></li>`).join('')}</ul>`:'')+`<div class="piede"><button class="btn pieno" id="b-avanti">${calma?(visto<g.q.length-1?'Domanda dopo':'Torna al riepilogo'):g.fatta?'Vedi il risultato':'Prossima domanda'}</button></div>`;
 e.scrollTop=0;B.dataset.fase='esito';tappe();centra();if(p)G.vola(p.id,800);if(l!=null){if(calma)e.querySelector('.piu').textContent='+'+LIV[l][1];else conta(e.querySelector('.piu'),LIV[l][1],mio)}}
function conta(e,n,mio){const t0=performance.now(),f=t=>{if(mio!=turno)return;const k=Math.max(0,Math.min(1,(t-t0)/700));e.textContent='+'+Math.round(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const superficie=p=>num(p.m<10?p.m:Math.round(p.m))+'\u00a0km²';
const tondo=n=>{const k=10**Math.max(0,Math.floor(Math.log10(n))-2);return Math.round(n/k)*k};
$('esito').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='b-avanti')return visto!=null?(visto<g.q.length-1?rivedi(visto+1):fine()):g.fatta?fine(true):domanda();G.vola(b.dataset.p,900);const q=DQ[g.q[ind()]];G.segna(b.dataset.p,LIV[q.liv[q.ok.indexOf(b.dataset.p)]][2]);avviso(P[b.dataset.p].n)});
function serie(){const s=leggi('storia-'+g.lv)||{};if(!g.recupero&&!(s.ultimo>=g.giorno))scrivi('storia-'+g.lv,{serie:s.ultimo==g.giorno-1?(s.serie||0)+1:1,ultimo:g.giorno,record:Math.max(s.record||0,totale(g.r))});
 const t=leggi('trofei')||{};for(const id of vinti())t[id]=(t[id]||0)+1;scrivi('trofei',t)}
const imprese=()=>{const r=g.r.map(x=>({l:x.l,k:x.p&&P[x.p].k}));return V.IMPRESE.filter(i=>i.ok(r))};
const vinti=()=>imprese().map(i=>i.id);

const voce=(q,o)=>q.r&&q.s!=18&&q.s!=19&&q.s!=21?q.r.find(x=>x[0].includes(o))?.[1]||'':'';
const riga=(q,x)=>!q.r?maiu(q.t):x.l==null?FAM[q.s][0]:q.s==18?'La sua bandiera':q.s==19?'La sua forma':q.s==20?'Capitale: '+voce(q,x.p):q.s==21?'Trovato sul mappamondo':q.s==22?voce(q,x.p):'Il paese '+voce(q,x.p);
// quanto ha aggiunto la giornata al viaggio totale, e se ha fatto raggiungere una tappa nuova
function totaleViaggio(t){const v=registra(),w=V.viaggio(tutti(v)),altri=tutti(v);altri.splice(altri.indexOf(t),1);const nuova=w.i&&V.viaggio(altri).i<w.i;return`<div class="insieme">${V.icona(nuova?w.A.id:'razzo')}<p>${nuova?`<b>Nuova tappa del viaggio: ${w.A.n}</b>`:'<b>Il tuo viaggio</b>'}In tutto sei a ${w.distanza} dalla Terra.</p></div>`}
const quando=()=>g.giorno==oggi()?'Oggi':'Il '+data(g.giorno,{day:'numeric',month:'long'});
// la risposta che valeva di piu'
const migliore=q=>{const m=Math.max(...q.liv),v=q.ok.filter((_,i)=>q.liv[i]==m).map(o=>P[o].n);return`${v.slice(0,2).join(', ')}${v.length>3?` e altri ${v.length-2}`:v.length>2?' e un altro':''} (${LIV[m][1]})`};
// --- il razzo dopo ogni roulette: riparte da dove era e avanza dei punti presi, poi si vede la risposta. Nell'Allenamento vola uguale, ma non conta niente ---
// tappe superate tra due punteggi, segnando quelle mai raggiunte in nessun'altra spedizione
function conquiste(da,t,solo){const v=registra();let max=0;for(const n in v)for(const l in v[n])if(n!=g.giorno||l!=g.lv)max=Math.max(max,v[n][l]);
 if(!g.giorno)max=MASSIMO;
 const c=V.TAPPE.filter(x=>x.p>da&&x.p<=t&&(!solo||x.p>max));return c.length?`<ul class="conquiste">${c.map(x=>`<li class="${x.p>max?'nuovo':''}">${V.icona(x.id)}<span><b>${x.n}</b>${solo?'':x.p>max?'Trofeo nuovo!':x.p==t?'Raggiunta':'Superata'}</span></li>`).join('')}</ul>`:''}
function tragitto(){turno++;const mio=turno,t=totale(g.r),da=totale(g.r.slice(0,-1)),su=t>da,n=V.tappa(t),T1=V.TAPPE[n],T2=V.TAPPE[n+1],[es,dove]=V.esito(t);
 $('finale').innerHTML=`<p class="dati">${g.giorno?'Risposta':'Allenamento, risposta'} ${g.r.length} di ${g.q.length}</p><div class="traguardo"><span class="medaglia">${V.icona(T1.id)}</span><div><p>${su?['','Il razzo è arrivato','Il razzo ha superato'][es]:['Il razzo è ancora','Il razzo resta fermo','Il razzo resta fermo, poco oltre'][es]}</p><h3>${dove}</h3></div></div>
 <p class="strada"><b>${su?'+'+(t-da):0} <small>punti</small></b><span>${n?V.distanza(t):'0 km'}<small>${t} punti in tutto</small></span></p>${conquiste(da,t)}
 <p class="giudizio">${su||g.fatta?'':t?'Con la prossima risposta giusta riparte da qui. ':'Con la prossima risposta giusta si parte. '}${T2?`${g.fatta?'Mancavano':'Mancano'} <strong>${T2.p-t} punti</strong> per arrivare ${T2.a}.`:''}</p><div class="tasti piede"><button class="btn pieno" id="b-dopo">Vedi la risposta</button></div>`;
 G.pulisci();G.segna(null);$('finale').scrollTop=0;vista('fine');B.dataset.fase='volo';V.parti(t,false,libera,()=>{if(mio==turno){B.dataset.fase='';if(su)navigator.vibrate?.([20,30,40]);if($('finale').querySelector('.conquiste .nuovo'))S.trofeo()}},da)}
// tutto il viaggio rivisto dalla Terra fino a oggi
function rivivi(){const punti=tutti(registra()),w=V.viaggio(punti),giorni=punti.filter(p=>p).length;$('viaggio').hidden=true;turno++;const mio=turno;
 $('finale').innerHTML=`<div class="traguardo"><span class="medaglia">${V.icona(w.A.id)}</span><div><p>${w.f?'Il tuo razzo ha superato':'Il tuo razzo è arrivato'}</p><h3>${w.f?w.A.s||w.A.n:w.A.a}</h3></div></div>
 <p class="strada"><b>${w.i} <small>${w.i==1?'tappa':'tappe'}</small></b><span>${w.distanza} dalla Terra<small>${giorni==1?'con 1 spedizione':`con ${giorni} spedizioni`}</small></span></p><p class="giudizio">${w.A.t}${w.Z?` <strong>Prossima tappa: ${w.Z.n}.</strong>`:''}</p>
 <div class="tasti piede"><button class="btn pieno" id="b-chiudi-volo">Il mio viaggio</button><button class="btn vuoto" id="b-rivivi">Rivedi</button></div>`;
 G.pulisci();G.segna(null);$('finale').scrollTop=0;vista('fine');B.dataset.fase='volo';V.rivivi(punti,libera,()=>{if(mio==turno)B.dataset.fase=''})}
function fine(parte){turno++;visto=null;fermo();esito=false;scelto=null;B.dataset.fase='';const t=g.punti??totale(g.r),k=t/MASSIMO,n=V.tappa(t),T1=V.TAPPE[n],T2=V.TAPPE[n+1],im=imprese(),[es,dove]=V.esito(t);
 const giudizio=k>=.85?'Rotta perfetta: vai dove non va nessuno.':k>=.65?'Gran viaggio, con tappe che pochi conoscono.':k>=.4?'Buon viaggio. La prossima volta osa di più: i paesi insoliti valgono il doppio.':'Partenza in salita. Un altro giro e si riparte.';
 const righe=`<ul class="riepilogo">${g.r.map((x,i)=>{const v=x.l==null?null:LIV[x.l];const q=DQ[g.q[i]];return`<li><button data-i="${i}" style="--c:${v?v[2]:'#9fabbb'}"><b>${x.persa?'Risposta non salvata':x.p?P[x.p].n:'Tempo scaduto'}</b><em>${x.persa?'':v?v[1]:0}</em><span>${riga(q,x)}</span><small>${x.l==4?'Hai dato la risposta migliore':'La migliore: '+migliore(q)}</small></button></li>`}).join('')}</ul>`,
 capo=`<div class="traguardo"><span class="medaglia">${V.icona(T1.id)}</span><div><p>${g.giorno?quando()+' '+OGGI[es]:maiu(OGGI[es])}</p><h3>${dove}</h3></div></div>
 <p class="strada"><b>${t} <small>su ${MASSIMO}</small></b><span>${n?`${V.distanza(t)}<small>${V.chilometri(t)}</small>`:'0 km'}</span></p>`,
 strada=g.giorno?`<p class="giudizio">${T1.t}${T2?` <strong>Ti mancavano ${T2.p-t} punti per arrivare ${T2.a}.</strong>`:''}</p>${parte?(c=>c&&`<h4>Trofei nuovi</h4>${c}`)(conquiste(0,t,true)):''}${totaleViaggio(t)}
 ${im.length?`<h4>Imprese</h4><ul class="imprese">${im.map(i=>`<li>${V.icona(i.id)}<span><b>${i.n}</b>${i.t}</span></li>`).join('')}</ul>`:''}`:'',
 domande=`<h4>Domande e risposte</h4><p class="nota">Toccane una per vedere tutte le risposte giuste sul mondo.</p>${righe}`,
 // appena finita: prima il traguardo e il viaggio. Riaprendola: prima le domande
 testa=!g.giorno?`${capo}<p class="giudizio">${giudizio}</p><p class="nota">Era una prova: punti e tappe non entrano nel tuo viaggio.</p>${domande}`:capo+(parte?strada+domande:domande+strada);
 $('finale').innerHTML=`<p class="dati">${g.giorno?`Spedizione n. ${g.giorno}, ${data(g.giorno,{day:'numeric',month:'long',year:'numeric'})}`:'Allenamento'}, ${LV[g.lv][0]}</p>${testa}
 <div class="tasti piede">${g.punti!=null?'':g.giorno?'<button class="btn pieno" id="b-condividi">Condividi</button>':'<button class="btn pieno" id="b-ancora">Gioca ancora</button>'}<button class="btn vuoto" id="b-home">${daCal?'Al calendario':"Torna all'inizio"}</button></div>`;
 G.segna(null);$('finale').scrollTop=0;
 // l'ultimo tratto si e' gia' visto dopo la roulette: qui il razzo e' fermo alla tappa raggiunta
 G.pulisci();vista('fine');V.parti(t,true,libera,()=>{})}
// parte di schermo lasciata libera dalla scheda finale
const libera=()=>{const f=$('fine').getBoundingClientRect(),c=$('finale').getBoundingClientRect(),w=innerWidth,h=innerHeight;return LARGO.matches?{x:f.right,y:0,w:w-f.right,h}:{x:0,y:0,w,h:Math.max(140,c.height?c.top:f.top)}};
export const testo=()=>{const t=totale(g.r);return`Fuori Rotta, spedizione n. ${g.giorno} (${LV[g.lv][0]})\n${g.r.map(x=>x.l==null?'⚫':LIV[x.l][3]).join('')} ${t}/${MASSIMO}\n🚀 ${g.giorno==oggi()?'Oggi':'Quel giorno'} ${racconta(t,['sono rimasto','sono arrivato','ho superato'])}${V.tappa(t)?': '+V.distanza(t)+' dalla Terra':''}\n${location.origin+location.pathname}`};
// --- il mio viaggio: distanza totale, giorni e trofei ---
// punti di ogni giorno e livello, per sempre: {giorno:{livello:punti}}. Riscriverli non li raddoppia
function registra(p){const v=leggi('viaggio')||{};if(p?.fatta&&p.giorno&&v[p.giorno]?.[p.lv]==null){(v[p.giorno]??={})[p.lv]=totale(p.r);scrivi('viaggio',v)}return v}
for(const lv in LV)registra(leggi('oggi-'+lv));
const tutti=v=>Object.values(v).flatMap(Object.values);
const data=(n,o)=>new Intl.DateTimeFormat('it-IT',{timeZone:'UTC',...o}).format(INIZIO+(n-1)*864e5);
let foglio='giorni',mostrati=30;
function apriViaggio(){V.preparaTutto();const v=registra(),t=leggi('trofei')||{},punti=tutti(v),w=V.viaggio(punti),giorni=Object.keys(v).map(Number).sort((a,b)=>b-a),{A,Z}=w,luce=w.i>=V.CURVATURA;
 const volte=k=>punti.filter(p=>V.tappa(p)>=k).length,premio=(x,si,no)=>[x,si,no],GR=[['In un giorno',V.TAPPE.slice(1).map((x,i)=>premio(x,volte(i+1),`${x.p} punti in un giorno`))],['Nel viaggio totale',V.LUNGO.slice(V.TAPPE.length).map((x,i)=>premio(x,w.i>=i+V.TAPPE.length,'da raggiungere'))],['Imprese',V.IMPRESE.map(x=>premio(x,t[x.id]||0,x.t))]],P1=GR.flatMap(x=>x[1]);
 let mese='';const elenco=giorni.slice(0,mostrati).map(n=>{const m=data(n,{month:'long',year:'numeric'}),testa=m==mese?'':`<h4>${maiu(m)}</h4>`;mese=m;
  return testa+Object.keys(LV).filter(l=>v[n][l]!=null).map(l=>{const p=v[n][l],k=V.tappa(p);return`<button class="giorno" data-n="${n}" data-l="${l}"><time>${data(n,{weekday:'short'})}<b>${data(n,{day:'numeric'})}</b></time>${V.icona(V.TAPPE[k].id)}<p><b>${V.TAPPE[k].n}</b>${k?V.distanza(p)+', ':''}${LV[l][0]}</p><em>${p}</em></button>`}).join('')}).join('');
 $('viaggio').innerHTML=`<div class="scheda"><button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Il mio viaggio</h2>
 <div class="tratta"><p>Sei a <b>${w.distanza}</b> dalla Terra</p><div class="percorso"><span>${V.icona(w.i?A.id:'terra')}<small>${w.i?A.n:'Terra'}</small></span><i><u style="left:${Z?8+w.f*84:50}%">${V.icona('razzo')}</u></i>${Z?`<span class="lontana">${V.icona(Z.id)}<small>${Z.n}</small></span>`:''}</div><ol aria-hidden="true">${V.LUNGO.map((_,i)=>`<li class="${i<=w.i?'presa':''}"></li>`).join('')}</ol></div>${w.i?'<button class="btn pieno guarda" data-f="volo">Guarda il viaggio</button>':''}
 ${w.i?`<p class="nota"><b>${A.n}.</b> ${A.t}</p>`:''}<p class="nota">${Z?`Ti mancano <b>${w.manca}</b> per arrivare ${Z.a}. ${luce?'Il <b>motore a curvatura</b> è acceso: ogni giornata ti porta molto più lontano.':'La strada di tutti i giorni si somma.'}`:'Hai attraversato tutto l\'universo osservabile.'}${w.i>9?'':' Un\'ora luce è la strada che la luce fa in un\'ora: circa un miliardo di km.'}</p>
 <div class="fogli"><button data-f="giorni" aria-pressed="${foglio=='giorni'}">Giorno per giorno</button><button data-f="trofei" aria-pressed="${foglio=='trofei'}">Trofei: ${P1.filter(x=>x[1]).length} su ${P1.length}</button></div>
 ${foglio=='giorni'?(giorni.length?elenco+(giorni.length>mostrati?'<button class="ancora" data-f="ancora">Mostra i giorni prima</button>':''):'<p class="vuoto-viaggio">Il razzo è ancora sulla Terra. Gioca la spedizione di oggi per partire.</p>'):GR.map(([n,l])=>`<h4>${n}</h4><ul>${l.map(([x,si,no])=>`<li class="${si?'':'manca'}">${V.icona(x.id)}<b>${x.n}</b><span>${si?(si>1?`${si} volte`:si===true?'raggiunta':'vinto'):no}</span></li>`).join('')}</ul>`).join('')}</div>`;$('viaggio').hidden=false}
$('viaggio').onclick=e=>{if(e.target.id=='viaggio'||e.target.closest('.chiudi'))return $('viaggio').hidden=true;const d=e.target.closest('[data-n]');if(d){$('viaggio').hidden=true;return inizia(+d.dataset.n,d.dataset.l)}const f=e.target.closest('[data-f]')?.dataset.f;if(!f)return;if(f=='volo')return rivivi();const y=$('viaggio').firstChild.scrollTop;if(f=='ancora')mostrati+=30;else foglio=f;apriViaggio();$('viaggio').firstChild.scrollTop=y};
addEventListener('keydown',e=>{if(e.key=='Escape')$('viaggio').hidden=$('calendario').hidden=true});$('b-viaggio').onclick=()=>{foglio='giorni';mostrati=30;apriViaggio()};
// --- il calendario: un mese alla volta, ogni giorno si gioca una volta sola ---
const LINEA=d=>`<svg class="dritto" viewBox="0 0 32 32" fill="none" stroke="#a5e4ff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
 CALE=LINEA('<path d="M4 7H28L26.5 11V24L28 28H4L5.5 24V11Z"/><path d="M5.5 13H26.500M11 4V9M21 4V9"/><path d="M11 20.500l3.500 3.300L21.500 16.500" stroke="#ffc565" stroke-width="2.200"/>'),
 RAZZETTO=LINEA('<g transform="rotate(42 16 16)"><path d="M16 2.500C20.500 6.500 21.500 14 19.800 21H12.200C10.500 14 11.500 6.500 16 2.500Z"/><circle cx="16" cy="11.500" r="2.300"/><path d="M11.300 15L7.500 20.500L8.200 24.500L12.200 21M20.700 15L24.500 20.500L23.800 24.500L19.800 21"/><path d="M14 24.500L16 30L18 24.500" stroke="#ffc565" stroke-width="2.200"/></g>');
const mancanti=lv=>{const v=registra();let m=0;for(let n=1;n<oggi();n++)if(v[n]?.[lv]==null)m++;return m};
let mese=0,g0=1; // mese: quanti mesi dopo l'inizio (dicembre 2026); g0: ultimo giorno aperto
const meseDi=n=>{const d=new Date(INIZIO+(n-1)*864e5);return(d.getUTCFullYear()-2026)*12+d.getUTCMonth()-11};
function apriCalendario(n=oggi()){mese=meseDi(n);disegnaMese()}
function disegnaMese(){const lv=livello,v=registra(),h=oggi(),ultimo=meseDi(h),primo=Date.UTC(2026,11+mese,1),giorni=new Date(Date.UTC(2026,12+mese,0)).getUTCDate(),vuoti=(new Date(primo).getUTCDay()+6)%7,n0=Math.round((primo-INIZIO)/864e5),fatte=h-Object.keys(v).filter(n=>v[n][lv]!=null&&n<=h).length;
 let c='';for(let d=1;d<=giorni;d++){const n=n0+d,p=v[n]?.[lv],nome=data(n,{weekday:'long',day:'numeric',month:'long'});if(n<1||n>h){c+=`<span class="fuori">${d}</span>`;continue}const s=p==null&&partita(n,lv),[cl,t,u]=p!=null?['fatta',p,p+' punti, rivedi']:s?['aperta','riprendi','da finire']:[n==h?'ora':'manca','gioca',n==h?'la spedizione di oggi':'da recuperare'];c+=`<button class="${cl}${n==h?' oggi':''}" data-n="${n}" aria-label="${nome}: ${u}"><b>${d}</b><small>${t}</small></button>`}
 $('calendario').innerHTML=`<div class="scheda"><button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Calendario</h2>
 <div class="livelli">${Object.entries(LV).map(([k,[x]])=>`<button data-l="${k}" aria-pressed="${k==lv}"><b>${x}</b></button>`).join('')}</div>
 <div class="mese"><button class="tondo" data-m="-1" aria-label="Mese prima" ${mese<=0?'disabled':''}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h3>${maiu(new Intl.DateTimeFormat('it-IT',{timeZone:'UTC',month:'long',year:'numeric'}).format(primo))}</h3><button class="tondo" data-m="1" aria-label="Mese dopo" ${mese>=ultimo?'disabled':''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
 <div class="griglia">${['L','M','M','G','V','S','D'].map(x=>`<i>${x}</i>`).join('')}${'<span></span>'.repeat(vuoti)}${c}</div>
 <p class="nota">${fatte?`${fatte==1?'Ti manca <b>1 spedizione</b>':`Ti mancano <b>${fatte} spedizioni</b>`}. Quelle passate si giocano una volta sola, con il tempo che scorre, e i punti si sommano al tuo viaggio.`:'Le hai fatte tutte. Tocca un giorno per rivedere le domande e le risposte giuste.'}</p></div>`;$('calendario').hidden=false}
$('calendario').onclick=e=>{if(e.target.id=='calendario'||e.target.closest('.chiudi'))return $('calendario').hidden=true;const b=e.target.closest('button');if(!b)return;if(b.dataset.m){mese+=+b.dataset.m;return disegnaMese()}if(b.dataset.l){livello=b.dataset.l;scrivi('livello',livello);pannello();centra();return disegnaMese()}g0=+b.dataset.n;$('calendario').hidden=true;inizia(g0,livello,true)};
$('b-calendario').onclick=()=>apriCalendario();
$('finale').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)return rivedi(+b.dataset.i);if(b.id=='b-dopo'){V.ferma();vista('gioco');const x=g.r.at(-1);return scopri(DQ[g.q[g.r.length-1]],x.l,x.p&&P[x.p])}if(b.id=='b-rivivi')return rivivi();if(b.id=='b-chiudi-volo'){home();return apriViaggio()}if(b.id=='b-home'){const c=daCal;home();if(c)apriCalendario(g0);return}if(b.id=='b-ancora')return inizia(0,g.lv);
 const t=testo();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t})}catch{}return}
 try{await navigator.clipboard.writeText(t);avviso('Risultato copiato: incollalo su WhatsApp')}catch{avviso('Copia non riuscita su questo browser')}});
$('b-oggi').onclick=()=>inizia(oggi());$('b-allena').onclick=()=>inizia(0);$('b-esci').onclick=()=>visto!=null?fine():home();$('b-conferma').onclick=()=>conferma();addEventListener('keydown',e=>{if(e.key=='Enter'&&B.dataset.fase=='domanda'&&e.target==B)conferma()});
$('z-piu').onclick=()=>{riduci(true);G.ingrandisci(2)};$('z-meno').onclick=()=>{riduci(true);G.ingrandisci(.5)};
// --- i suoni: un pulsante solo, valido per tutto il gioco ---
function altoparlante(){const s=S.attivo(),b=$('b-suono');b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Spegni i suoni':'Accendi i suoni')}
$('b-suono').onclick=()=>{const s=S.cambia();altoparlante();avviso(s?'Suoni accesi':'Suoni spenti')};altoparlante();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&b.id!='b-suono'&&b.id!='b-conferma')b.matches('.chiudi,#b-esci,#b-home')?S.chiudi():S.tasto()},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&B.dataset.vista=='home'&&!B.dataset.scopri)pannello()});

try{const m=await(await fetch('dati/mondo.json?v=24')).json();G.prepara(m,[...PAESI,...TERRITORI].map(p=>p.id));$('dritta').hidden=!!leggi('dritta');home()}
catch(e){console.error(e);B.dataset.vista='home';$('home-nota').textContent=e.message=='webgl'?'Questo browser non riesce a disegnare il mappamondo. Prova con Chrome o Safari aggiornati.':'Il mappamondo non si è caricato. Controlla la connessione e ricarica la pagina.';$('b-oggi').disabled=$('b-allena').disabled=true}
