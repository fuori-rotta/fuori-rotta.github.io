// Fuori Rotta: regole, schermate e salvataggi.
import{PAESI}from'../dati/paesi.js?v=104';
import{TERRITORI}from'../dati/territori.js?v=104';
import{VOLI}from'../dati/voli.js?v=104';
import{FOTO,DI}from'../dati/animali.js?v=104';
import{perche,ripete,giusta,percheTerritorio}from'./perche.js?v=104';
import{INIZIO,oggi,delGiorno,aCaso,chiavi,TUTTE}from'./giorni.js?v=104';
import*as V from'./spazio.js?v=104';
import*as S from'./suoni.js?v=104';
import*as G from'./globo.js?v=104';
import*as FE from'./festa.js?v=104';
import*as GU from'./guida.js?v=104';
import*as SA from'./salva.js?v=104';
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
// un territorio conta da solo o come il suo paese; un paese conta anche insieme ai suoi territori (vedi giusta in perche.js)
const voto=(q,id,t)=>giusta(q,id,T[t]?t:null).l;
// chi ha risposto davvero: il territorio, se vale da solo, altrimenti il paese
const autore=(q,x)=>x.t&&T[x.t]&&q&&giusta(q,x.p,x.t).m=='t'?T[x.t]:P[x.p];
const totale=r=>r.reduce((a,x)=>a+(x.l==null?0:LIV[x.l][1]),0);
const MASSIMO=500;
// ogni spedizione resta salvata, con le risposte: una voce per giorno e livello
const partita=(n,lv)=>{const s=leggi(`partita-${lv}-${n}`);return s&&s.q?.length&&s.q.every(i=>DQ[i])?s:null};
const salva=()=>{if(g.giorno)scrivi(`partita-${g.lv}-${g.giorno}`,g)};
// salvataggi delle versioni vecchie, che tenevano solo l'ultimo giorno
for(const lv in LV){const s=leggi('oggi-'+lv);if(s?.giorno&&!leggi(`partita-${lv}-${s.giorno}`))scrivi(`partita-${lv}-${s.giorno}`,s)}
const punto=t=>/[.?!]$/.test(t)?t:t+'.';
// i riquadri si riportano in cima DOPO averli mostrati: da nascosti il browser ignora scrollTop
function vista(v){B.dataset.vista=v;G.ruotaDaSolo(v=='home'&&!B.dataset.scopri||v=='paesi'&&!mioPaese&&!mioCont);requestAnimationFrame(centra)}
// sul telefono dritto il mondo si sistema subito come se la domanda fosse gia' ridotta: cosi' non si sposta sotto il dito
function misuraScheda(){const s=$('scheda');if(LARGO.matches||B.dataset.fase!='domanda')return s.getBoundingClientRect();const c=s.classList.contains('corta');s.classList.add('corta');const r={bottom:$('gioco').getBoundingClientRect().top+s.offsetHeight};s.classList.toggle('corta',c);return r}
function riduci(si){if(B.dataset.fase!='domanda')return;$('scheda').classList.toggle('corta',si);$('b-piega').setAttribute('aria-label',si?'Rileggi la domanda':'Riduci la domanda')}
$('scheda').addEventListener('click',e=>{if(!LARGO.matches&&!e.target.closest('#b-esci,#foto'))riduci(!$('scheda').classList.contains('corta'))});
$('globo').addEventListener('pointerdown',()=>riduci(true));
function centra(){const v=B.dataset.vista,w=innerWidth,h=innerHeight;let r;if(B.dataset.fase=='scoppio')return G.zona(FE.zona());
 if(v=='gioco'){const s=misuraScheda(),e=$('esito').getBoundingClientRect(),b=$('barra').getBoundingClientRect(),pieno=B.dataset.fase=='esito';
  if(LARGO.matches)r={x:s.right,y:0,w:w-s.right,h:pieno?h:b.top};else{const y=s.bottom,f=pieno?e.top:b.top;r={x:0,y,w,h:Math.max(140,f-y)}}}
 else if(v=='fine'||v=='paesi'){const f=$(v=='fine'?'finale':'raccolta').getBoundingClientRect();r=LARGO.matches?{x:f.right,y:0,w:w-f.right,h}:{x:0,y:0,w,h:Math.max(150,f.top)}}
 else{const c=$(B.dataset.scopri?'paese':'pannello').getBoundingClientRect(),t=$('logo').getBoundingClientRect();r=LARGO.matches?{x:c.right,y:-h*.02,w:w-c.right,h:h*1.04}:B.dataset.scopri?{x:0,y:h*.02,w,h:Math.max(150,c.top-h*.03)}:{x:-w*.04,y:t.bottom-h*.035,w:w*1.08,h:Math.max(150,c.top-t.bottom+h*.075)}}
 const d=$('dritta');if(v=='home'&&!LARGO.matches)d.style.top=$('pannello').getBoundingClientRect().top-d.offsetHeight-14+'px';else d.style.top='';
 G.zona(r)}
addEventListener('globo-misura',centra);

let mia_vista=false; // chi ha ingrandito da solo, chiudendo la scheda resta dov'era
function home(resta=false){turno++;fermo();V.ferma();g=null;esito=false;B.dataset.fase='';chiudiPaese();G.spegni(false);G.pulisci();G.segna(null);if(!resta)G.verso(12,28,1,900);pannello();vista('home')}
let delGiornoScritto=0;function pannello(){const n=delGiornoScritto=oggi(),s=partita(n,livello),mia=!!s,st=leggi('storia-'+livello)||{};
 for(const b of $('livelli').children)b.setAttribute('aria-pressed',b.dataset.l==livello);
 $('b-oggi').innerHTML=!mia?'Spedizione<br> di oggi':s.fatta?'Rivedi oggi':'Continua';
 $('home-nota').textContent=mia&&s.fatta?`Oggi ${racconta(totale(s.r),OGGI)}, con ${totale(s.r)} punti. A mezzanotte parte la prossima spedizione.`:mia?(s.t0?'Attenzione: il tempo della domanda aperta non si è fermato.':`Sei alla domanda ${s.r.length+1} di 5: il razzo ti aspetta.`):`Spedizione n. ${n}: cinque domande, ${LV[livello][2]} secondi per ognuna.${st.serie>1&&st.ultimo>=n-1?` Giochi da ${st.serie} giorni di fila.`:''}`;
 const tot=tutti(registra(),livello);$('b-viaggio').innerHTML=`${RAZZETTO}<span><b>Il mio viaggio</b>${tot.some(p=>p)?V.viaggio(tot).distanza:'Distanza e trofei'}</span>`;
 const m=mancanti(livello);$('b-calendario').innerHTML=`${CALE}<span><b>Calendario</b>${m?m+' da recuperare':'I giorni passati'}</span>`}
const OGGI=['sei rimasto','sei arrivato','hai superato'],racconta=(p,v)=>{const[k,x]=V.esito(p);return v[k]+' '+x};
$('livelli').innerHTML=Object.entries(LV).map(([k,[n,e]])=>`<button data-l="${k}"><b>${n}</b><span>${e}</span></button>`).join('');
$('livelli').onclick=e=>{const b=e.target.closest('button');if(!b)return;scegliLivello(b.dataset.l)};

// --- il mappamondo da esplorare: si tocca un paese e lui si racconta ---
let storie=null;
async function apriPaese(id){const t=T[id],p=t||P[id],mio=++turno;if(!B.dataset.scopri)mia_vista=G.vista.zoom>1.5;B.dataset.scopri=id;scrivi('dritta',1);$('dritta').hidden=true;G.ruotaDaSolo(false);G.pulisci();G.alza(id,'#fff3d6');G.segna(null);G.lancia(id,FAM[p.n.length%23][1]);G.bandiera(`bandiere/${p.f}.svg`);navigator.vibrate?.(12);
 const e=$('paese');e.innerHTML=`<button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="chi"><img src="bandiere/${p.f}.svg" alt="Bandiera"><div><h3>${p.n}</h3><span class="rarita">${t?'Territorio '+di(P[t.s]):zonaDi(p)}</span></div></div>
 <dl>${p.c?`<div><dt>${t?'Capoluogo':'Capitale'}</dt><dd>${p.c}</dd></div>`:''}${p.p?`<div><dt>Abitanti</dt><dd>${num(tondo(p.p))}</dd></div>`:''}<div><dt>Superficie</dt><dd>${superficie(p)}</dd></div></dl>${t?`<h4>Che posto è</h4><p>${t.u}</p><p class="dati">Non è uno Stato: in partita conta da solo e anche come ${con(P[t.s])}.</p>`:`<h4>La sua storia</h4><p class="storia"></p><h4>Lo sapevi?</h4><p>${p.u}</p>`}`;
 e.scrollTop=0;e.classList.remove('entra');void e.offsetWidth;e.classList.add('entra');centra();G.vola(id,900,{vicino:2500,quieto:true});
 if(t)return;
 try{storie??=(await import('../dati/storie.js?v=104')).STORIE;if(mio==turno)e.querySelector('.storia').textContent=storie[id]}catch{if(mio==turno)e.querySelector('.storia').textContent='La storia non si è caricata: controlla la connessione.'}
 if(mio==turno)centra()}
function chiudiPaese(){delete B.dataset.scopri;$('paese').innerHTML=''}
$('paese').addEventListener('click',e=>{if(e.target.closest('.chiudi'))home(mia_vista)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&B.dataset.scopri)home(mia_vista)});

// quello che si e' gia' visto, anche nelle spedizioni: l'Allenamento lo lascia per ultimo
const allena=lv=>aCaso(lv,leggi('visti')||[],new URLSearchParams(location.search).has('nuove')).map(q=>{DQ[q.id]=q;return q.id});
const segnaVisti=q=>{const k=chiavi(q),s=new Set(k);scrivi('visti',[...(leggi('visti')||[]).filter(x=>!s.has(x)),...k])};
function inizia(giorno,lv=livello,cal=false){chiudiPaese();daCal=cal;visto=null;if(giorno){const s=partita(giorno,lv);if(s){g=s;return g.fatta?fine():domanda()}
  // spedizione fatta con una versione vecchia: ci sono i punti ma non le risposte
  const p=registra()[giorno]?.[lv];if(p!=null){g={giorno,lv,q:delGiorno(giorno,lv),r:[],fatta:true,punti:p};g.r=g.q.map(()=>({p:null,l:null,persa:true}));return fine()}}
 g={giorno,lv,...(giorno&&giorno<oggi()?{recupero:true}:{}),q:giorno?delGiorno(giorno,lv):allena(lv),r:[],t0:null};domanda()}
// la foto dell'animale (strumenti/animali.py): tonda accanto alla domanda, intera quando si tocca. Il nome della specie si dice solo dopo la risposta: "leone marino della California" sarebbe un suggerimento
const bestia=q=>{const a=DI[q.id];if(!a)return'';const[n,w,h,c]=FOTO[a];return`<button class="bestia" data-a="${a}" style="--r:${w/h}" aria-label="Ingrandisci la foto"><img src="img/animali/${a}.webp?v=104" width="${w}" height="${h}" alt="${n}" onerror="this.parentNode.hidden=true"><span><b>${n}</b></span></button>`};
function ingrandisci(a){const[n,w,h,c]=FOTO[a],l=$('lente');l.innerHTML=`<figure style="--r:${w/h}"><img src="img/animali/${a}.webp?v=104" alt="${esito?n:'L\'animale della domanda'}" style="background-image:url(img/animali/${a}-t.webp?v=104)"><figcaption>${esito?`<b>${n}</b>`:''}Foto: ${c.replace(/</g,'&lt;')}</figcaption></figure><button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;l.hidden=false}
const rimpicciolisci=()=>{$('lente').hidden=true;$('lente').innerHTML=''};
$('lente').addEventListener('click',rimpicciolisci);$('foto').addEventListener('click',()=>ingrandisci($('foto').dataset.a));
function tappe(){$('tappe').innerHTML=g.q.map((_,i)=>{const x=g.r[i];return`<li class="${i==(visto??g.r.length-(esito?1:0))?'ora':''}" style="${x?`background:${x.l==null?NO:LIV[x.l][2]}`:''}"></li>`}).join('');$('punti').textContent=g.punti??totale(g.r);if(SERB){const n=visto??g.r.length-(esito?1:0);$('tappe').innerHTML=`<li class="quale">${n+1} di ${g.q.length}</li><li class="pieno-di">${FE.serbatoio(fasce(g.r),'piccolo',meta())}</li>`}}
function domanda(){turno++;rimpicciolisci();V.ferma();const q=DQ[g.q[g.r.length]];esito=false;scelto=posto=null;B.dataset.fase='domanda';segnaVisti(q);G.spegni(false);const s=$('scheda');intesta(q);riduci(false);
 s.classList.remove('entra');void s.offsetWidth;s.classList.add('entra');
 G.pulisci();G.segna(null);barra();tappe();$('tempo').hidden=!g.giorno;vista('gioco');window.PASSO?.('domanda');V.prepara(totale(g.r));V.preparaVicino();G.verso(G.vista.lon,Math.max(-30,Math.min(40,G.vista.lat)),1,700);
 if(g.giorno){g.t0??=Date.now();salva();fermo();orologio=setInterval(batti,200);batti()}}
function intesta(q){const[fn,fc]=FAM[q.s],s=$('scheda');s.style.setProperty('--f',fc);$('famiglia').textContent=fn;$('intro').textContent=q.r?'Scegline una: più è difficile, più vale.':'';$('intro').hidden=!q.r;// la domanda e' una frase sola, tutta nello stesso stile
 $('domanda').textContent=q.r?q.t:'Trova un paese '+punto(q.t);
 $('nota').textContent=q.n;
 const an=DI[q.id],fo=$('foto');fo.hidden=!an;fo.innerHTML=an?`<img src="img/animali/${an}-t.webp?v=104" alt="" onerror="this.parentNode.hidden=true">`:'';fo.dataset.a=an||'';
 const fi=$('figura');fi.hidden=!q.r;fi.className='figura '+(q.s==18?'bandierine':q.s==19?'forme':'righe');fi.innerHTML='';
 for(const[o,t]of q.r||[]){if(q.s==19){const c=document.createElement('canvas');c.width=360;c.height=240;fi.append(c);G.sagoma(o,c,fc)}else if(q.s==18){const i=new Image;i.src=`bandiere/${t}.svg`;i.alt='Bandiera da indovinare';fi.append(i)}else{const d=document.createElement('p');d.textContent=t;fi.append(d)}}
 s.classList.toggle('classica',!q.r);fi.classList.toggle('lunghe',(q.r||[]).reduce((a,x)=>a+x[1].length,0)>105)}
const fermo=()=>{clearInterval(orologio);orologio=0};
function batti(){const T=LV[g.lv][2],m=Math.max(0,T-(Date.now()-g.t0)/1000),t=$('tempo');t.style.setProperty('--q',m/T*100+'%');t.lastElementChild.textContent=Math.ceil(m);t.classList.toggle('poco',m<=10);if(m<=10&&m>0&&Math.ceil(m)!=batti.u)S.secondo(batti.u=Math.ceil(m));if(m<=0)conferma(true)}
function barra(){const e=$('scelto');e.textContent=scelto?(T[posto]?`${T[posto].n} (${P[scelto].n})`:P[scelto].n):'Tocca un paese';e.classList.toggle('vuota',!scelto);$('b-conferma').disabled=!scelto}
G.alTocco(id=>{const v=B.dataset.vista;if(v=='paesi'){if(id&&id!='_'&&P[T[id]?.s||id])S.scegli(),scheda(T[id]?.s||id);return}if(v=='gioco'&&B.dataset.fase=='esito'){if(id&&id!='_')guarda(id,false);return}if(!id||esito||(v!='gioco'&&v!='home')||(v=='gioco'&&B.dataset.fase!='domanda'))return;
 if(id=='_')return avviso('Qui non c\'è uno Stato da scegliere');
 if(v=='home'){if(id!=B.dataset.scopri){S.scegli();apriPaese(id)}return}
 const t=T[id],forma=id;if(t)id=t.s; // un territorio conta da solo e come il suo paese
 S.scegli();G.pulisci();scelto=id;posto=forma;G.alza(forma,SCELTA);G.segna(forma,SCELTA);G.lancia(forma,'#ffd23f');if(t)avviso(`${t.n}: vale anche come ${con(P[id])}`);navigator.vibrate?.(12);const e=$('scelto');barra();e.classList.remove('salta');void e.offsetWidth;e.classList.add('salta');GU.succede('scelto')});
let ta=0;function avviso(t){const a=$('avviso');a.textContent=t;a.classList.add('su');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('su'),2200)}

function conferma(scaduto=false){if(esito||(!scelto&&!scaduto))return;fermo();GU.succede('conferma');const q=DQ[g.q[g.r.length]],l=voto(q,scelto,posto),p=scelto&&P[scelto];
 g.r.push({p:scelto,l,...(T[posto]?{t:posto}:{})});g.t0=null;esito=true;if(g.r.length==g.q.length){g.fatta=true;if(g.giorno)serie()}salva();if(g.fatta&&g.giorno)registra(g);
 
 // prima il razzo, poi la spiegazione
 S.conferma();if(SERB)return dopoConferma(q,l);tragitto(l,posto||scelto||'ITA',[...LIV,[p?'Fuori rotta':'Tempo scaduto',0,'#c3ccd8']])}

// --- viaggio unico, in prova con ?serbatoio: niente volo dopo ogni risposta, i punti riempiono il serbatoio e si parte una volta sola alla fine ---
const SERB=new URLSearchParams(location.search).has('serbatoio');let festeggiato=false;
const fasce=r=>r.map(x=>({punti:x.l==null?0:LIV[x.l][1],c:x.l==null?NO:LIV[x.l][2]}));
function spettacolo(l,id,r,altri,poi){turno++;B.dataset.fase='scoppio';G.segna(null);const p=id&&(T[id]||P[id]);FE.festa({l,id:id||'ITA',nome:p?p.n:'Tempo scaduto',titolo:l==null?'Fuori rotta':LIV[l][0],punti:l==null?0:LIV[l][1],c:l==null?'#c3ccd8':LIV[l][2],bandiera:p&&l!=null?`bandiere/${p.f}.svg`:'',r:fasce(r),altri,meta:meta(),poi})}
// l'obiettivo di oggi: una tacca sul serbatoio
let metaDi=null;const meta=()=>{if(metaDi?.g!==g||!metaDi)metaDi={g,m:V.obiettivo(tutti(registra(),g?.lv||livello))};return metaDi.m};
function dopoConferma(q,l){const x=g.r.at(-1),id=x.t||x.p;spettacolo(l,id,g.r.slice(0,-1),l==null?[]:q.ok.filter(o=>o!=x.p).map(o=>[o,LIV[q.liv[q.ok.indexOf(o)]][2]]),()=>{festeggiato=l!=null;scopri(q,l,x.p&&P[x.p]);festeggiato=false})}
// l'unico volo: da dove si era arrivati, con i punti di oggi
function partenza(daCapo){turno++;visto=null;esito=false;scelto=null;const mio=turno,oggiP=totale(g.r),ieri=daCapo?[]:tutti(registra(),g.lv),a=V.viaggio(ieri),w=V.viaggio([...ieri,oggiP]),mt=V.obiettivo(ieri),nuove=V.LUNGO.slice(a.i+1,w.i+1).filter(t=>t.d);
 $('finale').innerHTML=`<p class="dati">Prova del viaggio unico, ${LV[g.lv][0]}</p><div class="traguardo"><span class="medaglia"><i class="ritratto" style="background:url(img/${w.A.r}.webp?v=104) center/contain no-repeat"></i></span><div><p>${oggiP?w.f?'Il tuo razzo ha superato':'Il tuo razzo è arrivato':'Serbatoio vuoto: il razzo è rimasto'}</p><h3>${oggiP?w.f?w.A.s||w.A.n:w.A.a:w.A.a}</h3></div></div>
 ${FE.serbatoio(fasce(g.r),'riassunto',mt)}${mt?`<p class="meta${oggiP>=mt.p?' presa':''}">${oggiP>=mt.p?`Obiettivo raggiunto: <b>${mt.t.n}</b>`:`Ti mancavano ${mt.p-oggiP} punti per arrivare ${mt.t.a}.`}</p>`:''}<p class="strada"><b>${oggiP} <small>su ${MASSIMO}</small></b><span>${w.distanza}<small>dalla Terra</small></span></p>
 <p class="giudizio">${w.A.t}${w.Z?` <strong>Prossima tappa: ${w.Z.n}${w.manca?`, tra ${w.manca}`:''}.</strong>`:''}</p>${nuove.length?`<h4>${nuove.length==1?'Tappa nuova':`${nuove.length} tappe nuove`}</h4><p class="nota">${nuove.slice(-8).map(t=>t.n).join(', ')}</p>`:''}
 <h4>Domande e risposte</h4><ul class="riepilogo">${g.r.map((x,i)=>{const v=x.l==null?null:LIV[x.l],q=DQ[g.q[i]];return`<li><button data-i="${i}" style="--c:${v?v[2]:'#9fabbb'}"><b>${x.p?autore(q,x).n:'Tempo scaduto'}</b><em>${v?v[1]:0}</em><span>${riga(q,x)}</span><small>La migliore: ${migliore(q)}</small></button></li>`}).join('')}</ul>
 <div class="tasti piede"><button class="btn pieno" id="b-ancora">Gioca ancora</button><button class="btn vuoto" id="b-capo">${daCapo?'Dal mio punto':'Dal primo giorno'}</button></div>`;
 G.pulisci();G.segna(null);vista('fine');$('finale').scrollTop=0;if(!oggiP){B.dataset.fase='';V.riparti(ieri,ieri,libera,()=>{});return}
 B.dataset.fase='volo';const ms=V.riparti(ieri,[...ieri,oggiP],libera,()=>{if(mio!=turno)return;B.dataset.fase='';$('scorta')?.remove()});
 $('scorta')?.remove();const s=document.createElement('div');s.id='scorta';s.innerHTML=FE.serbatoio(fasce(g.r));B.append(s);const via=()=>{if(mio!=turno)return s.remove();if(!$('volo').querySelector('canvas'))return requestAnimationFrame(via);s.style.setProperty('--ms',ms+'ms');void s.offsetWidth;s.classList.add('scende')};requestAnimationFrame(via)}
const ind=()=>visto??g.r.length-1;
function rivedi(i){turno++;V.ferma();visto=i;esito=true;const q=DQ[g.q[i]],x=g.r[i];scelto=x.p;posto=x.t||x.p;intesta(q);$('tempo').hidden=true;vista('gioco');if(!x.p){const m=G.centro(q.ok[q.liv.indexOf(Math.max(...q.liv))]);G.verso(m.lon,m.lat*.8,1.5,700)}scopri(q,x.l,x.p&&P[x.p])}
// il riquadro di un paese: bandiera, rarita', punti, spiegazione. pp = paese, terr = territorio toccato, modo = come vale (vedi giusta)
function carta(q,pp,terr,l,modo,punti){const p=modo=='t'?terr:pp,pq=modo!='p'?percheTerritorio(q,pp.id,terr?.id,modo):(!terr?'':l==null?`Non andavano bene né ${con(terr)} né ${con(p)}. `:`${maiu(con(terr))} ${terr.a=='le'?'valgono':'vale'} anche come ${con(p)}. `)+perche(q,p.id).t;
 return`<div class="chi"><img src="bandiere/${p.f}.svg" alt=""><div><h3>${p.n}</h3><span class="rarita">${l==null?'Fuori rotta':LIV[l][0]}</span></div><span class="piu">${punti?'+'+punti:0}</span></div>
 <div class="perche"><b>Perché</b><p>${pq}</p></div>${q.s==22&&l!=null||ripete(p.u,pq)?'':`<p class="curio">${p.u}</p>`}<p class="dati">${modo=='t'?`Vale anche come ${con(pp)}. ${p.c?`Capoluogo ${p.c}. `:''}`:`Capitale ${p.c}. `}${p.p?num(tondo(p.p))+' abitanti':'Nessun abitante stabile'}, ${superficie(p)}.</p>`}
// dopo la risposta: toccando un altro paese giusto (sul mondo o nell'elenco) si legge la sua spiegazione al posto della propria
function guarda(id,vola=true){const q=DQ[g.q[ind()]],terr=T[id],pp=P[terr?.s||id];if(!pp)return;if(id==posto)return torna();const{l,m}=giusta(q,pp.id,terr?.id);if(l==null)return avviso(`${(terr||pp).n}: qui non andava bene`);
 S.scegli();const c=LIV[l][2],a=$('altra');a.style.setProperty('--c',c);a.innerHTML=carta(q,pp,terr,l,m,LIV[l][1])+`<button class="ancora" id="b-mia">${scelto?`Torna alla tua risposta: ${(T[posto]||P[scelto]).n}`:'Chiudi'}</button>`;a.hidden=false;$('mia').hidden=true;$('esito').scrollTop=0;sfuma();luce=[id,c];G.colora(id,chiara(c),.6);G.segna(id,c);if(vola)G.vola(id,900)}
// il paese che si sta leggendo e' piu' chiaro degli altri
const chiara=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.42+255*.58).toString(16).padStart(2,'0')).join('');
let luce=null;const sfuma=()=>{if(luce)G.colora(...luce,.35);luce=null};
function torna(){const a=$('altra');if(!a||a.hidden)return false;a.hidden=true;$('mia').hidden=false;sfuma();$('esito').scrollTop=0;const l=g.r[ind()].l;G.segna(scelto?posto:null,l==null?'#9fabbb':LIV[l][2]);return true}
function scopri(q,l,p){const calma=visto!=null,x=g.r[ind()];if(!calma&&!festeggiato)S.risposta(l!=null);$('scheda').classList.remove('corta');const mio=++turno,c=l==null?NO:LIV[l][2],terr=p&&T[posto],modo=p?giusta(q,p.id,terr?.id).m:'p',pp=p;if(p&&modo=='t')p=terr;$('domanda').textContent=q.r?(l==null?q.t:riga(q,x)):'Un paese '+q.t;
 // le altre risposte buone si accendono a cascata, dalle più note alle più rare
 luce=null;G.pulisci();G.spegni(true);if(p){G.alza(p.id,l==null?'#9fabbb':c);G.segna(p.id,l==null?'#9fabbb':c);
  if(l==null){if(!calma)G.affonda()}else if(calma)G.bandiera(`bandiere/${p.f}.svg`);else if(festeggiato)G.bandiera(`bandiere/${p.f}.svg`);else{G.bandiera(`bandiere/${p.f}.svg`);G.lancia(p.id,c,1+l*.25);setTimeout(()=>{if(mio==turno)G.scoppia(p.id,[c,'#fff8e4',c],24+l*26)},80);if(l==4)setTimeout(()=>{if(mio==turno){G.lancia(p.id,'#ffd23f',1.6);G.scoppia(p.id,LIV.map(x=>x[2]),110)}},420);if(l>=3)navigator.vibrate?.([40,50,90])}}else G.segna(null);
 const lenti=q.ok.filter(o=>o!=p?.id);lenti.forEach((o,i)=>setTimeout(()=>{if(mio==turno)G.colora(o,LIV[q.liv[q.ok.indexOf(o)]][2],.35)},500+i*Math.min(70,1100/lenti.length)));
 const testa=p?carta(q,pp,terr,l,modo,0):`<div class="chi"><div><h3>${x.persa?'Le risposte giuste':'Tempo scaduto'}</h3></div>${x.persa?'':'<span class="piu">0</span>'}</div>`;
 const altre=q.ok.map((o,i)=>[o,q.liv[i]]).filter(x=>x[0]!=scelto).reverse();
 const e=$('esito');e.style.setProperty('--c',l==null?'#c3ccd8':c);
 e.innerHTML=`<div id="mia">${testa}</div><div id="altra" hidden></div>${bestia(q)}`+(altre.length?`<p class="altre">${l==null?'Andavano bene':'Andavano bene anche'}</p><p class="nota tocca-altre">Dalla più preziosa. Toccale qui o sul mondo.</p><ul class="elenco">${altre.map(([o,v])=>`<li><button data-p="${o}" style="--c:${LIV[v][2]}" title="${LIV[v][0]}"><span>${P[o].n}${voce(q,o)?`<small>${voce(q,o)}</small>`:''}</span></button></li>`).join('')}</ul>`:'')+`<div class="piede"><button class="btn pieno" id="b-avanti">${calma?(visto<g.q.length-1?'Domanda dopo':'Torna al riepilogo'):g.fatta?(g.r.some(x=>x.l!=null)?SERB?'Accendi i motori':'Parti per il viaggio finale':'Vedi il risultato'):'Prossima domanda'}</button></div>`;
 B.dataset.fase='esito';e.scrollTop=0;tappe();B.toggleAttribute('data-volo',!!VOLI[q.id]);centra();if(VOLI[q.id])G.rottaAerea(VOLI[q.id]);else if(p)G.vola(p.id,800);if(l!=null){if(calma)e.querySelector('.piu').textContent='+'+LIV[l][1];else conta(e.querySelector('.piu'),LIV[l][1],mio)}GU.succede('esito')}
function conta(e,n,mio){const t0=performance.now(),f=t=>{if(mio!=turno)return;const k=Math.max(0,Math.min(1,(t-t0)/700));e.textContent='+'+Math.round(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const superficie=p=>num(p.m<10?p.m:Math.round(p.m))+'\u00a0km²';
const tondo=n=>{const k=10**Math.max(0,Math.floor(Math.log10(n))-2);return Math.round(n/k)*k};
$('esito').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='b-avanti')return visto!=null?(visto<g.q.length-1?rivedi(visto+1):SERB?partenza():fine()):g.fatta?SERB?partenza():fine(true):domanda();if(b.id=='b-mia')return torna();if(b.dataset.a)return ingrandisci(b.dataset.a);guarda(b.dataset.p)});
function serie(){const s=leggi('storia-'+g.lv)||{};if(!g.recupero&&!(s.ultimo>=g.giorno))scrivi('storia-'+g.lv,{serie:s.ultimo==g.giorno-1?(s.serie||0)+1:1,ultimo:g.giorno,record:Math.max(s.record||0,totale(g.r))});
 const t=leggi('trofei')||{};for(const id of vinti())t[id]=(t[id]||0)+1;scrivi('trofei',t)}
const imprese=(s=g)=>{const r=s.r.map((x,i)=>{const a=x.p&&autore(DQ[s.q[i]],x);return{l:x.l,k:a&&(a.k||a.z.split(' ')[0])}});return V.IMPRESE.filter(i=>i.ok(r))};
const vinti=s=>imprese(s).map(i=>i.id);

const voce=(q,o)=>q.r&&q.s!=18&&q.s!=19&&q.s!=21?q.r.find(x=>x[0].includes(o))?.[1]||'':'';
const riga=(q,x)=>!q.r?maiu(q.t):x.l==null?FAM[q.s][0]:q.s==18?'La sua bandiera':q.s==19?'La sua forma':q.s==20?'Capitale: '+voce(q,x.p):q.s==21?'Trovato sul mappamondo':q.s==22?voce(q,x.p):'Il paese '+voce(q,x.p);
// quanto ha aggiunto la giornata al viaggio totale, e se ha fatto raggiungere una tappa nuova
function totaleViaggio(t){const v=registra(),w=V.viaggio(tutti(v,g.lv)),altri=tutti(v,g.lv);altri.splice(altri.indexOf(t),1);const nuova=w.i&&V.viaggio(altri).i<w.i;return`<div class="insieme">${V.icona(nuova?w.A.id:'razzo')}<p>${nuova?`<b>Nuova tappa del viaggio: ${w.A.n}</b>`:`<b>Il tuo viaggio, ${LV[g.lv][0]}</b>`}In tutto sei a ${w.distanza} dalla Terra.</p></div>`}
const quando=()=>g.giorno==oggi()?'Oggi':'Il '+data(g.giorno,{day:'numeric',month:'long'});
// la risposta che valeva di piu'
const migliore=q=>{const m=Math.max(...q.liv),v=q.ok.filter((_,i)=>q.liv[i]==m).map(o=>P[o].n);return`${v.slice(0,2).join(', ')}${v.length>3?` e altri ${v.length-2}`:v.length>2?' e un altro':''} (${LIV[m][1]})`};
// tappe raggiunte per la prima volta in un giorno solo, rispetto alle altre spedizioni dello stesso livello
function conquiste(t){const v=registra();let max=0;for(const n in v)if(n!=g.giorno)max=Math.max(max,v[n][g.lv]??0);
 const c=V.TAPPE.filter(x=>x.p>max&&x.p<=t);return c.length?`<ul class="conquiste">${c.map(x=>`<li class="nuovo">${V.icona(x.id)}<span><b>${x.n}</b></span></li>`).join('')}</ul>`:''}
// --- il decollo dopo ogni risposta: il razzo parte dal paese scelto e si ferma piu' in alto quanto piu' la risposta e' rara; poi si vede la spiegazione. Nell'Allenamento vola uguale, ma non conta niente ---
function tragitto(l,id,voci){turno++;const mio=turno,t=totale(g.r),mondo=G.regia(id),f=V.FERMATE[l];
 $('finale').innerHTML=`<p class="dati">${g.giorno?'Risposta':g.guida?'Domanda di prova':'Allenamento, risposta'} ${g.guida?'':`${g.r.length} di ${g.q.length}`}</p><div class="traguardo"><span class="medaglia">${f?`<i class="ritratto" style="background:url(img/${f[4]}.webp?v=104) center/contain no-repeat"></i>`:V.icona('rampa')}</span><div><p>${f?'Il razzo è arrivato':'Il razzo è rimasto a terra'}</p><h3>${f?f[1]:g.r.at(-1).p?(T[id]||P[id]).n:'Tempo scaduto'}</h3></div></div>
 <p class="strada"><b>${f?'+'+LIV[l][1]:0} <small>punti</small></b><span>${f?f[2]+' da terra':'0 km'}<small>${t} punti in tutto</small></span></p>
 <p class="giudizio">${f?f[3]:g.fatta?'':'Con la prossima risposta giusta si parte.'}</p><div class="tasti piede"><button class="btn pieno" id="b-dopo">Vedi la risposta</button></div>`;
 G.pulisci();G.segna(null);G.alza(id,SCELTA);vista('fine');$('finale').scrollTop=0;B.dataset.fase='volo';
 V.decolla(libera,()=>{if(mio==turno){B.dataset.fase='';if(f)navigator.vibrate?.([20,30,40]);GU.succede('arrivo')}},{l,voci,mondo,inquadra:G.inquadra})}
// tutto il viaggio rivisto dalla Terra fino a oggi
function rivivi(){const punti=tutti(registra(),livello),w=V.viaggio(punti),giorni=punti.filter(p=>p).length;$('viaggio').hidden=true;turno++;const mio=turno;
 $('finale').innerHTML=`<p class="dati">Il mio viaggio, ${LV[livello][0]}</p><div class="traguardo"><span class="medaglia">${V.icona(w.A.id)}</span><div><p>${w.f?'Il tuo razzo ha superato':'Il tuo razzo è arrivato'}</p><h3>${w.f?w.A.s||w.A.n:w.A.a}</h3></div></div>
 <p class="strada"><b>${w.i} <small>${w.i==1?'tappa':'tappe'}</small></b><span>${w.distanza} dalla Terra<small>${giorni==1?'con 1 spedizione':`con ${giorni} spedizioni`}</small></span></p><p class="giudizio">${w.A.t}${w.Z?` <strong>Prossima tappa: ${w.Z.n}.</strong>`:''}</p>
 <div class="tasti piede"><button class="btn pieno" id="b-chiudi-volo">Il mio viaggio</button><button class="btn vuoto" id="b-rivivi">Rivedi</button></div>`;
 G.pulisci();G.segna(null);vista('fine');$('finale').scrollTop=0;B.dataset.fase='volo';V.rivivi(punti,libera,()=>{if(mio==turno)B.dataset.fase=''})}
function fine(parte){turno++;visto=null;fermo();esito=false;scelto=null;B.dataset.fase='';const t=g.punti??totale(g.r),k=t/MASSIMO,n=V.tappa(t),T1=V.TAPPE[n],T2=V.TAPPE[n+1],im=imprese(),[es,dove]=V.esito(t);
 const giudizio=k>=.85?'Rotta perfetta: vai dove non va nessuno.':k>=.65?'Gran viaggio, con tappe che pochi conoscono.':k>=.4?'Buon viaggio. La prossima volta osa di più: i paesi insoliti valgono il doppio.':'Partenza in salita. Un altro giro e si riparte.';
 const righe=`<ul class="riepilogo">${g.r.map((x,i)=>{const v=x.l==null?null:LIV[x.l];const q=DQ[g.q[i]];return`<li><button data-i="${i}" style="--c:${v?v[2]:'#9fabbb'}"><b>${x.persa?'Risposta non salvata':x.p?autore(q,x).n:'Tempo scaduto'}</b><em>${x.persa?'':v?v[1]:0}</em><span>${riga(q,x)}</span><small>${x.l==4?'Hai dato la risposta migliore':'La migliore: '+migliore(q)}</small></button></li>`}).join('')}</ul>`,
 capo=`<div class="traguardo"><span class="medaglia">${V.icona(T1.id)}</span><div><p>${g.giorno?quando()+' '+OGGI[es]:maiu(OGGI[es])}</p><h3>${dove}</h3></div></div>
 <p class="strada"><b>${t} <small>su ${MASSIMO}</small></b><span>${n?`${V.distanza(t)}${V.chilometri(t)==V.distanza(t)?'':`<small>${V.chilometri(t)}</small>`}`:'0 km'}</span></p>`,
 strada=g.giorno?`<p class="giudizio">${T1.t}${T2?` <strong>Ti mancavano ${T2.p-t} punti per arrivare ${T2.a}.</strong>`:''}</p>${parte?(c=>c&&`<h4>Trofei nuovi</h4>${c}`)(conquiste(t)):''}${totaleViaggio(t)}
 ${parte?paesiNuovi():''}${im.length?`<h4>Imprese</h4><ul class="imprese">${im.map(i=>`<li>${V.icona(i.id)}<span><b>${i.n}</b>${i.t}</span></li>`).join('')}</ul>`:''}`:'',
 domande=`<h4>Domande e risposte</h4><p class="nota">Toccane una per vedere tutte le risposte giuste sul mondo.</p>${righe}`,
 // appena finita: prima il traguardo e il viaggio. Riaprendola: prima le domande
 testa=!g.giorno?`${capo}<p class="giudizio">${giudizio}</p><p class="nota">Era una prova: punti e tappe non entrano nel tuo viaggio.</p>${domande}`:capo+(parte?strada+domande:domande+strada);
 $('finale').innerHTML=`<p class="dati">${g.giorno?`Spedizione n. ${g.giorno}, ${data(g.giorno,{day:'numeric',month:'long',year:'numeric'})}`:'Allenamento'}, ${LV[g.lv][0]}</p>${testa}
 <div class="tasti piede">${g.punti!=null?'':g.giorno?'<button class="btn pieno" id="b-condividi">Condividi</button>':'<button class="btn pieno" id="b-ancora">Gioca ancora</button>'}<button class="btn vuoto" id="b-home">${daCal?'Al calendario':"Torna all'inizio"}</button></div>`;
 G.segna(null);
 // appena finita: il viaggio della giornata, un volo solo. Riaprendola il razzo e' gia' fermo alla tappa raggiunta
 G.pulisci();vista('fine');$('finale').scrollTop=0;if(parte&&t){const mio=turno;B.dataset.fase='volo';V.riassunto(t,libera,()=>{if(mio!=turno)return;B.dataset.fase='';if($('finale').querySelector('.conquiste .nuovo'))S.trofeo()})}else V.sosta(t,libera)}
// parte di schermo lasciata libera dalla scheda finale
const libera=()=>{const f=$('fine').getBoundingClientRect(),c=$('finale').getBoundingClientRect(),w=innerWidth,h=innerHeight;return LARGO.matches?{x:f.right,y:0,w:w-f.right,h}:{x:0,y:0,w,h:Math.max(140,c.height?c.top:f.top)}};
export const testo=()=>{const t=totale(g.r);return`Fuori Rotta, spedizione n. ${g.giorno} (${LV[g.lv][0]})\n${g.r.map(x=>x.l==null?'⚫':LIV[x.l][3]).join('')} ${t}/${MASSIMO}\n🚀 ${g.giorno==oggi()?'Oggi':'Quel giorno'} ${racconta(t,['sono rimasto','sono arrivato','ho superato'])}${V.tappa(t)?': '+V.distanza(t)+' dalla Terra':''}\n${location.origin+location.pathname}`};
// --- il mio viaggio: distanza totale, giorni e trofei. Uno per livello ---
// punti di ogni giorno e livello, per sempre: {giorno:{livello:punti}}. Riscriverli non li raddoppia
function registra(p){const v=leggi('viaggio')||{};if(p?.fatta&&p.giorno&&v[p.giorno]?.[p.lv]==null){(v[p.giorno]??={})[p.lv]=totale(p.r);scrivi('viaggio',v)}return v}
for(const lv in LV)registra(leggi('oggi-'+lv));
// una volta sola: le risposte con un territorio segnate sbagliate prima della v32 (Curaçao...) si correggono, punti compresi
if(!leggi('territori')){const v=leggi('viaggio')||{};for(const c of Object.keys(localStorage)){const m=/^fuorirotta-partita-([bra])-(\d+)$/.exec(c),s=m&&leggi(`partita-${m[1]}-${m[2]}`);if(!Array.isArray(s?.r))continue;let n=0;s.r.forEach((x,j)=>{const q=DQ[s.q[j]];if(q&&x.p&&x.l==null&&!x.persa){const l=voto(q,x.p,x.t);if(l!=null){x.l=l;n++}}});if(n){scrivi(`partita-${m[1]}-${m[2]}`,s);if(s.fatta&&v[m[2]]?.[m[1]]!=null){v[m[2]][m[1]]=totale(s.r);scrivi('viaggio',v)}}}scrivi('territori',1)}
// ogni livello ha il suo viaggio: i punti dei suoi giorni, in ordine
const tutti=(v,lv)=>Object.values(v).map(x=>x[lv]).filter(p=>p!=null);
const scegliLivello=l=>{livello=l;scrivi('livello',l);pannello();centra()};
// quante volte e' riuscita ogni impresa in un livello, contate sulle partite salvate
const contaImprese=lv=>{const t={};for(const n in registra()){const s=partita(n,lv);if(s?.fatta)for(const id of vinti(s))t[id]=(t[id]||0)+1}return t};
const data=(n,o)=>new Intl.DateTimeFormat('it-IT',{timeZone:'UTC',...o}).format(INIZIO+(n-1)*864e5);
let foglio='giorni',mostrati=30,premiati=24;
// la finestra sullo spazio: a sinistra l'ultima tappa raggiunta, in fondo la prossima, il razzo nel punto esatto della strada. Immagini di strumenti/ritratti.cjs
const RITRATTO=(t,c)=>`<img class="${c} ${t.r[0]=='c'?'luce':t.k||t.r.slice(6)}" style="${V.misurata(t.r,t.k)}" src="img/${t.r}.webp?v=104" alt="">`,
 CIELO=(()=>{let k=77;const c=()=>(k=k*16807%2147483647)/2147483647;return Array.from({length:90},()=>{const g=c();return`<circle cx="${(c()*100).toFixed(1)}%" cy="${(c()*100).toFixed(1)}%" r="${(.4+g*g*1.1).toFixed(2)}" fill="${c()>.8?'#ffe3b8':'#d5e6ff'}" opacity="${(.25+g*.6).toFixed(2)}"/>`}).join('')})();
const tratta=({A,Z,distanza,manca})=>`<div class="tratta"><div class="spazio" aria-hidden="true"><svg class="cielo">${CIELO}</svg>${RITRATTO(A,'da')}<svg class="via"><path class="resto"/><path class="fatta"/></svg>${Z?`${RITRATTO(Z,'a')}<b class="verso">${Z.n}</b>`:''}<i class="navetta"><u></u><img src="img/volo/razzo.webp?v=104" alt=""></i></div>
 <p class="quanto${distanza.length>16?' lunga':''}">Sei a <b>${distanza}</b> dalla Terra</p>${Z?`<p class="manca-a">${/^1 /.test(manca)?'Manca':'Mancano'} <b>${manca}</b> per arrivare ${Z.a}</p>`:''}</div>`;
// la curva si calcola sulla misura vera del riquadro
let viaggioOra=null;
function rotta(w){viaggioOra=w;const s=$('viaggio').querySelector('.spazio'),W=s.clientWidth,H=s.clientHeight;if(!W)return;const Q=x=>s.querySelector(x),c=x=>{const e=Q(x);return e&&[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2,e.offsetWidth/2]},a=c('.da'),z=c('.a')||[W*1.05,H*.3,0],
  x0=a[0]+a[2]*.80,y0=a[1]+a[2]*.10,x1=z[0]-z[2]*.92,y1=z[1]+z[2]*.12,mx=x0+(x1-x0)*.55,my=Math.max(y0,y1)+H*.10;
 const P=t=>[(1-t)**2*x0+2*t*(1-t)*mx+t*t*x1,(1-t)**2*y0+2*t*(1-t)*my+t*t*y1],t=w.Z?.13+w.f*.72:.5,q=P(t),v=P(t+.01),n=Q('.navetta');
 Q('.resto').setAttribute('d',`M${P(t)}Q${mx+(x1-mx)*t} ${my+(y1-my)*t} ${x1} ${y1}`);Q('.fatta').setAttribute('d',`M${x0} ${y0}Q${x0+(mx-x0)*t} ${y0+(my-y0)*t} ${q}`);
 n.style.left=q[0]+'px';n.style.top=q[1]+'px';n.style.rotate=Math.atan2(v[1]-q[1],v[0]-q[0])*180/Math.PI+90+'deg';if(!w.Z)Q('.resto').removeAttribute('d');}
addEventListener('resize',()=>{if(!$('viaggio').hidden&&viaggioOra)rotta(viaggioOra)});
function apriViaggio(){const lv=livello,v=registra(),t=contaImprese(lv),punti=tutti(v,lv),w=V.viaggio(punti),giorni=Object.keys(v).map(Number).filter(n=>v[n][lv]!=null).sort((a,b)=>b-a),{A,Z}=w,luce=w.i>=V.CURVATURA;
 const volte=k=>punti.filter(p=>V.tappa(p)>=k).length,premio=(x,si,no)=>[x,si,no],GR=[['In un giorno',V.TAPPE.slice(1).map((x,i)=>premio(x,volte(i+1),`${x.p} punti in un giorno`))],['Nel viaggio totale',[...Z&&Z.d?[premio({id:'',n:'La prossima'},0,'tutta da scoprire')]:[],...V.LUNGO.slice(1,w.i+1).filter(x=>x.d).reverse().map(x=>premio(x,true))]],['Imprese',V.IMPRESE.map(x=>premio(x,t[x.id]||0,x.t))]],P1=GR.flatMap(x=>x[1]);
 let mese='';const elenco=giorni.slice(0,mostrati).map(n=>{const m=data(n,{month:'long',year:'numeric'}),testa=m==mese?'':`<h4>${maiu(m)}</h4>`;mese=m;
  return testa+(()=>{const p=v[n][lv],k=V.tappa(p);return`<button class="giorno" data-n="${n}" data-l="${lv}"><time>${data(n,{weekday:'short'})}<b>${data(n,{day:'numeric'})}</b></time>${V.icona(V.TAPPE[k].id)}<p><b>${V.TAPPE[k].n}</b>${k?V.distanza(p):'Ancora sulla Terra'}</p><em>${p}</em></button>`})()}).join('');
 $('viaggio').innerHTML=`<div class="scheda"><button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Il mio viaggio</h2>
 <div class="livelli">${Object.entries(LV).map(([k,[x]])=>`<button data-l="${k}" aria-pressed="${k==lv}"><b>${x}</b></button>`).join('')}</div>
 ${tratta(w)}${w.i?'<button class="btn pieno guarda" data-f="volo">Guarda il viaggio</button>':''}
 <div class="due"><button class="mio-viaggio vai-paesi" data-f="paesi">${MONDINO}<span><b>I miei paesi</b>${Object.keys(raccolta(lv)).length} su ${PAESI.length} trovati</span></button>
 <button class="mio-viaggio vai-paesi" data-f="guida"><svg class="dritto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.500"/><path d="M9.300 9.500a2.800 2.800 0 1 1 4.100 2.500c-1 .5-1.400 1.100-1.400 2.100M12 17v.01"/></svg><span><b>Come si gioca</b>Rivedi il giro guidato</span></button></div>
 <div class="due sempre">${Object.keys(v).length?`<button class="mio-viaggio vai-paesi" data-f="salva">${LINEA('<path d="M16 20V4M10 9.500L16 3.500L22 9.500M9 14H5.500V28H26.500V14H23"/>')}<span><b>Salva il viaggio</b>Tutti e tre i livelli, in un file</span></button>`:''}<button class="mio-viaggio vai-paesi" data-f="riprendi">${LINEA('<path d="M16 4V20M10 14.500L16 20.500L22 14.500M5.500 20V28H26.500V20"/>')}<span><b>Riprendi un viaggio</b>Da un file salvato</span></button>
 ${SA.siInstalla()?`<button class="mio-viaggio vai-paesi installa" data-f="installa">${LINEA('<rect x="9" y="3" width="14" height="26" rx="3"/><path d="M16 9V18M12.500 15L16 18.500L19.500 15M14.500 25H17.500"/>')}<span><b>Installa il gioco</b>Con la sua icona, anche senza internet</span></button>`:''}</div>
 ${w.i?`<p class="nota"><b>${A.n}.</b> ${A.t}</p>`:''}<p class="nota">${!Z?'Hai attraversato tutto l\'universo osservabile.':luce?'Da Voyager 1 in poi le distanze sono enormi: ogni 300 punti arrivi alla tappa dopo, sempre più lontano.':'La strada di tutti i giorni si somma.'}${A.d>6e9?'':' Un\'ora luce è la strada che la luce fa in un\'ora: circa un miliardo di km.'}</p>
 <div class="fogli"><button data-f="giorni" aria-pressed="${foglio=='giorni'}">Giorno per giorno</button><button data-f="trofei" aria-pressed="${foglio=='trofei'}">Trofei: ${P1.filter(x=>x[1]).length}</button></div>
 ${foglio=='giorni'?(giorni.length?elenco+(giorni.length>mostrati?'<button class="ancora" data-f="ancora">Mostra i giorni prima</button>':''):'<p class="vuoto-viaggio">Il razzo è ancora sulla Terra. Gioca la spedizione di oggi per partire.</p>'):GR.map(([n,l])=>`<h4>${n}</h4>${n!='Imprese'&&l.some(x=>x[1])&&n!='In un giorno'?'<p class="tocca-tappa">Tocca un posto per scoprire dove sei arrivato.</p>':''}<ul>${l.slice(0,l.length>40?premiati:99).map(([x,si,no])=>{const c=`${x.id?V.icona(x.id):'<i class="ritratto ignoto">?</i>'}<b>${x.n}</b><span>${si?(si>1?`${si} volte`:si===true?'raggiunta':'vinto'):no}</span>`;return`<li class="${si?'':'manca'}">${si&&n!='Imprese'&&x.id!='aerei'?`<button data-t="${x.id}">${c}</button>`:c}</li>`}).join('')}</ul>${l.length>Math.max(40,premiati)?'<button class="ancora" data-f="premi">Mostra le tappe prima</button>':''}`).join('')}<p class="autore">Another madness by<svg class="firma" viewBox="-90 -275 1432 326" role="img" aria-label="MaxStar"><use href="#maxstar"/></svg></p></div>`;$('viaggio').hidden=false;rotta(w);V.preparaTutto(punti)}
// --- la scheda di una tappa raggiunta: sta sopra "Il mio viaggio", che sotto resta fermo dov'era ---
function apriTappa(id,verso){const v=registra(),lv=livello,giorni=Object.keys(v).map(Number).filter(n=>v[n][lv]!=null).sort((a,b)=>a-b),punti=giorni.map(n=>v[n][lv]),fin=V.viaggio(punti).i,i=V.LUNGO.findIndex(x=>x.id==id);if(i<1||i>fin)return;
 // il giorno in cui ci si e' arrivati: il primo che basta (cresce sempre, quindi si cerca a meta')
 let a=0,b=punti.length-1;while(a<b){const m=a+b>>1;if(V.viaggio(punti.slice(0,m+1)).i>=i)b=m;else a=m+1}
 const{t,racconto,tipo,righe}=V.scheda(i),altra=p=>{for(let k=i+p;k>0&&k<=fin;k+=p)if(V.LUNGO[k].d)return V.LUNGO[k]},P0=altra(-1),P1=altra(1),fr=(x,c,n,d)=>`<button class="tondo ${c}" ${x?`data-t="${x.id}" aria-label="${n}: ${x.n}"`:`disabled aria-label="${n}"`}><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;
 $('tappa').innerHTML=`<div class="scheda${verso?' cambia':''}"><button class="tondo chiudi" aria-label="Chiudi"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
 <div class="veduta" aria-hidden="true"><svg class="cielo">${CIELO}</svg>${RITRATTO(t,'astro')}</div>
 <div class="dice"><h2>${t.n}</h2><p class="arrivo">Ci sei arrivato con la spedizione del ${data(giorni[a],{day:'numeric',month:'long',year:'numeric'})}</p>
 <p>${t.t}</p>${racconto?`<p>${racconto}</p>`:''}${tipo?`<div class="cose"><b>${tipo[0]}</b><p>${tipo[1]}</p></div>`:''}
 <dl>${righe.map(([k,x])=>`<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl></div>
 <nav>${fr(P0,'prima','La tappa prima','M15 5l-7 7 7 7')}<span>${P0?P0.n:''}</span><span>${P1?P1.n:''}</span>${fr(P1,'dopo','La tappa dopo','M9 5l7 7-7 7')}</nav></div>`;
 $('tappa').hidden=false;$('tappa').firstChild.scrollTop=0;($('tappa').querySelector(verso&&`.${verso}:not([disabled])`||'.chiudi')||$('tappa').querySelector('.chiudi')).focus({preventScroll:true});if(!verso)daTappa=id}
let daTappa=null;const chiudiTappa=()=>{$('tappa').hidden=true;$('tappa').innerHTML='';$('viaggio').querySelector(`[data-t="${daTappa}"]`)?.focus({preventScroll:true})};
$('tappa').onclick=e=>{if(e.target.id=='tappa'||e.target.closest('.chiudi'))return chiudiTappa();const t=e.target.closest('[data-t]');if(t)apriTappa(t.dataset.t,t.classList.contains('prima')?'prima':'dopo')};
$('viaggio').onclick=e=>{if(e.target.id=='viaggio'||e.target.closest('.chiudi'))return $('viaggio').hidden=true;const tp=e.target.closest('[data-t]');if(tp)return apriTappa(tp.dataset.t);const d=e.target.closest('[data-n]');if(d){$('viaggio').hidden=true;return inizia(+d.dataset.n,d.dataset.l)}const l=e.target.closest('[data-l]')?.dataset.l;if(l){mostrati=30;premiati=24;scegliLivello(l);return apriViaggio()}const f=e.target.closest('[data-f]')?.dataset.f;if(!f)return;if(f=='volo')return rivivi();if(f=='paesi')return apriPaesi();if(f=='guida'){$('viaggio').hidden=true;return guida()}if(f=='salva')return SA.salva(CS);if(f=='riprendi')return riprendo();if(f=='installa')return SA.installa(CS);const y=$('viaggio').firstChild.scrollTop;if(f=='ancora')mostrati+=30;else if(f=='premi')premiati+=48;else foglio=f;apriViaggio();$('viaggio').firstChild.scrollTop=y};
addEventListener('keydown',e=>{if(e.key=='Escape')if($('riparti')){if(!$('riparti').dataset.fermo)$('riparti').remove()}else if(!$('tappa').hidden)chiudiTappa();else if(B.dataset.vista=='paesi')indietro();else $('viaggio').hidden=$('calendario').hidden=true});$('b-viaggio').onclick=()=>{foglio='giorni';mostrati=30;premiati=24;apriViaggio()};
// --- i miei paesi: tutti quelli indovinati nelle spedizioni (l'Allenamento non conta), presi dalle partite salvate. Ogni livello ha i suoi ---
// {paese:{l: rarita' migliore, v:[{n: giorno, lv, q: domanda, l, t}]}}
function raccolta(lv){const R={};try{for(let i=0;i<localStorage.length;i++){const m=/^fuorirotta-partita-([bra])-(\d+)$/.exec(localStorage.key(i)),s=m?.[1]==lv&&leggi(`partita-${m[1]}-${m[2]}`);if(m?.[1]!=lv||!Array.isArray(s?.r))continue;s.r.forEach((x,j)=>{if(!P[x.p]||!LIV[x.l])return;const o=R[x.p]??={l:-1,v:[]};o.l=Math.max(o.l,x.l);o.v.push({n:+m[2],lv:m[1],q:s.q[j],l:x.l,x})})}}catch{}
 for(const k in R)R[k].v.sort((a,b)=>b.n-a.n);return R}
const CS={leggi,scrivi,LV,DQ,P,T,totale,oggi,registra,vinti,distanza:p=>V.viaggio(p).distanza};
let mioPaese=null,mioCont=null,daFine=false,mie={},lvPaesi='r';
const CONT={Africa:[18,3,1.5],America:[-84,8,1.15],Asia:[92,30,1.5],Europa:[16,53,2.5],Oceania:[152,-22,1.6]},MONDINO=`<svg class="dritto" viewBox="0 0 32 32" fill="none" stroke="#a5e4ff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="M4 16H28M16 4C8.500 11 8.500 21 16 28C23.500 21 23.500 11 16 4"/><circle cx="21.500" cy="11" r="2.600" fill="#ffc565" stroke="#ffc565"/></svg>`,
 INDIETRO='<button class="tondo chiudi" aria-label="Indietro"><svg viewBox="0 0 24 24"><path d="M14.500 5l-7 7 7 7"/></svg></button>',anello=(k,t)=>`<i class="anello${k>=1?' pieno-a':''}" style="--k:${Math.min(1,k)*360}deg">${k>=1?'<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>':t}</i>`;
function dipingi(){G.pulisci();G.segna(null);for(const k in mie)G.colora(k,LIV[mie[k].l][2],.35)}
function apriPaesi(fine=false){turno++;V.ferma();daFine=fine;lvPaesi=fine?g.lv:livello;mie=raccolta(lvPaesi);$('viaggio').hidden=true;chiudiPaese();esito=false;scelto=null;B.dataset.fase='';G.spegni(true);elencoPaesi();G.verso(14,18,1,900)}
function pagina(html){const r=$('raccolta');r.innerHTML=html;vista('paesi');r.scrollTop=0}
function elencoPaesi(){mioPaese=mioCont=null;dipingi();const n=Object.keys(mie).length,tot=PAESI.length,per=Object.keys(CONT).map(k=>{const t=PAESI.filter(p=>p.k==k);return{k,t:t.length,n:t.filter(p=>mie[p.id]).length,i:t.some(p=>mie[p.id]?.l==4)}}),su=per.reduce((a,c)=>c.n/c.t>a.n/a.t?c:a);
 const mete=[...[10,50,100,tot].map(x=>[x==tot?'Tutto il mondo':`Primi ${x} paesi`,n,x]),['Un paese in ogni continente',per.filter(c=>c.n).length,5],['Un continente completo'+(su.n?`: ${su.k}`:''),su.n,su.t],['Un Introvabile in ogni continente',per.filter(c=>c.i).length,5]];
 pagina(`<h2>I miei paesi</h2>${INDIETRO.replace('Indietro','Chiudi').replace('M14.500 5l-7 7 7 7','M6 6l12 12M18 6L6 18')}
 <p class="quanti"><b>${n}</b> su ${tot}<span>${LV[lvPaesi][0]}. ${n?'Tocca un paese per vedere quando lo hai trovato':'Ogni risposta giusta delle spedizioni accende un paese'}</span></p><div class="riga-k"><i style="width:${n/tot*100}%"></i></div>
 <ul class="colori">${LIV.map((l,i)=>`<li style="--c:${l[2]}"><b>${Object.values(mie).filter(m=>m.l==i).length}</b>${l[0]}</li>`).join('')}</ul>
 <h4>Continenti</h4>${per.map(c=>`<button class="cont" data-k="${c.k}"><b>${c.k}</b><em>${c.n} su ${c.t}</em><span class="riga-k"><i style="width:${c.n/c.t*100}%"></i></span></button>`).join('')}
 <h4>Obiettivi</h4><ul class="mete">${mete.map(([t,a,b])=>`<li>${anello(a/b,'')}<b>${t}</b><em>${a>=b?'Fatto':`${a} su ${b}`}</em></li>`).join('')}</ul>`)}
function continente(k){mioPaese=null;mioCont=k;dipingi();const t=PAESI.filter(p=>p.k==k).sort((a,b)=>a.n.localeCompare(b.n,'it')),si=t.filter(p=>mie[p.id]),no=t.filter(p=>!mie[p.id]);G.verso(...CONT[k],900);
 pagina(`<h2>${k}</h2>${INDIETRO}<p class="quanti"><b>${si.length}</b> su ${t.length}</p><div class="riga-k"><i style="width:${si.length/t.length*100}%"></i></div>${si.length?`<h4>Trovati</h4><ul class="elenco">${si.map(p=>`<li><button data-p="${p.id}" style="--c:${LIV[mie[p.id].l][2]}"><span>${p.n}</span></button></li>`).join('')}</ul>`:''}${no.length?`<h4>Da trovare</h4><ul class="elenco spenti">${no.map(p=>`<li><button data-p="${p.id}" style="--c:#74808f"><span>${p.n}</span></button></li>`).join('')}</ul>`:'<p class="giudizio">Continente completo!</p>'}`)}
function scheda(id){const p=P[id],m=mie[id];mioPaese=id;dipingi();const c=m?LIV[m.l][2]:'#c3ccd8';G.alza(id,c);G.segna(id,c);G.vola(id,900);const punti=m?m.v.reduce((a,x)=>a+LIV[x.l][1],0):0;
 pagina(`${INDIETRO}<div class="chi" style="--c:${c}"><img src="bandiere/${p.f}.svg" alt=""><div><h3>${p.n}</h3><span class="rarita">${m?LIV[m.l][0]:'Da trovare'}</span></div></div>
 ${m?`<p class="quanti"><b>${m.v.length}</b> ${m.v.length==1?'volta':'volte'}<span>${punti} punti in tutto</span></p>${m.v.slice(0,60).map(x=>{const q=DQ[x.q];return`<button class="volta" data-n="${x.n}" data-l="${x.lv}" style="--c:${LIV[x.l][2]}"><em>+${LIV[x.l][1]}</em><b>${data(x.n,{day:'numeric',month:'long',year:'numeric'})}</b><span>${q?(autore(q,x.x)!=P[id]?autore(q,x.x).n+'. ':'')+riga(q,x.x):'Domanda non salvata'}</span><small>${LIV[x.l][0]}</small></button>`}).join('')}`:`<p class="giudizio">Non l'hai ancora trovato in nessuna spedizione ${LV[lvPaesi][0]}.</p>`}<p class="dati">${p.k}. Capitale ${p.c}.</p>`)}
function indietro(){if(mioPaese){const k=mioCont;mioPaese=null;return k?continente(k):elencoPaesi()}if(mioCont)return elencoPaesi();if(daFine)return fine(true);home();apriViaggio()}
$('raccolta').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.chiudi'))return indietro();if(b.dataset.k)return continente(b.dataset.k);if(b.dataset.p)return scheda(b.dataset.p);if(b.dataset.n)return inizia(+b.dataset.n,b.dataset.l)});
// a fine spedizione: i paesi trovati oggi per la prima volta
function paesiNuovi(){const R=raccolta(g.lv),v=Object.keys(R).filter(k=>R[k].v.every(x=>x.n==g.giorno)),n=Object.keys(R).length;return`<h4>I miei paesi</h4><p class="nota">${v.length?`${v.length==1?'Nuovo':'Nuovi'}: <b>${v.map(k=>P[k].n).join(', ')}</b>. `:'Oggi nessun paese nuovo. '}In tutto ${n} su ${PAESI.length}.</p><button class="ancora" id="b-paesi">Guardali sul mondo</button>`}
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
$('calendario').onclick=e=>{if(e.target.id=='calendario'||e.target.closest('.chiudi'))return $('calendario').hidden=true;const b=e.target.closest('button');if(!b)return;if(b.dataset.m){mese+=+b.dataset.m;return disegnaMese()}if(b.dataset.l){scegliLivello(b.dataset.l);return disegnaMese()}g0=+b.dataset.n;$('calendario').hidden=true;inizia(g0,livello,true)};
$('b-calendario').onclick=()=>apriCalendario();
$('finale').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)return rivedi(+b.dataset.i);if(b.id=='b-paesi')return apriPaesi(true);if(b.id=='b-dopo'){V.ferma();vista('gioco');const x=g.r.at(-1);return scopri(DQ[g.q[g.r.length-1]],x.l,x.p&&P[x.p])}if(b.id=='b-rivivi')return rivivi();if(b.id=='b-chiudi-volo'){home();return apriViaggio()}if(b.id=='b-home'){const c=daCal;home();if(c)apriCalendario(g0);return}if(b.id=='b-capo')return partenza(b.textContent.includes('primo'));if(b.id=='b-ancora')return inizia(0,g.lv);
 const t=testo();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t})}catch{}return}
 try{await navigator.clipboard.writeText(t);avviso('Risultato copiato: incollalo su WhatsApp')}catch{avviso('Copia non riuscita su questo browser')}});
$('b-oggi').onclick=()=>inizia(oggi());$('b-allena').onclick=()=>inizia(0);$('b-esci').onclick=()=>visto!=null?fine():home();$('b-conferma').onclick=()=>conferma();addEventListener('keydown',e=>{if(e.key=='Enter'&&B.dataset.fase=='domanda'&&e.target==B)conferma()});
$('z-piu').onclick=()=>{riduci(true);G.ingrandisci(2)};$('z-meno').onclick=()=>{riduci(true);G.ingrandisci(.5)};
// --- i suoni: un pulsante solo, valido per tutto il gioco ---
function altoparlante(){const s=S.attivo(),b=$('b-suono');b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Spegni i suoni':'Accendi i suoni')}
$('b-suono').onclick=()=>{const s=S.cambia();altoparlante();avviso(s?'Suoni accesi':'Suoni spenti')};altoparlante();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&b.id!='b-suono'&&b.id!='b-conferma')b.matches('.chiudi,#b-esci,#b-home')?S.chiudi():S.tasto()},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&B.dataset.vista=='home'&&!B.dataset.scopri&&oggi()!=delGiornoScritto)pannello()});

// --- il giro guidato (guida.js): parte da solo la prima volta, poi con il punto di domanda ---
const riprendo=()=>SA.riprendi(CS,m=>{const v=registra(),n=l=>tutti(v,l).length;if(!n(livello))scegliLivello(Object.keys(LV).sort((a,b)=>n(b)-n(a))[0]);pannello();apriViaggio();avviso(m)});
const guida=()=>GU.avvia({app:SA.APP,casaApple:SA.APP&&SA.APPLE,riprendi:riprendo,casa:()=>home(),prova(){chiudiPaese();daCal=false;visto=null;g={giorno:0,guida:true,lv:livello,q:['conf-ITA'],r:[],t0:null};domanda()},avvicina(){riduci(true);G.verso(11,45,innerHeight<520?6:LARGO.matches?3:4,900)},scelto:()=>con(P[scelto]),punti:()=>totale(g.r),rarita:()=>LIV,finita(){scrivi('guida',1);if(g?.guida)home();SA.proponi(CS)}});

const nuovo=()=>{if(leggi('guida')||Object.keys(leggi('viaggio')||{}).length)return false;try{return!Object.keys(localStorage).some(k=>k.startsWith('fuorirotta-partita-'))}catch{return false}};

// --- indirizzo con ?riparti: toglie le prove fatte il 25 e il 26 dicembre 2026 (spedizioni 1 e 2) su questo telefono o computer ---
// ripeterlo non fa danni: i giorni dopo, il livello e i suoni restano come sono
const PROVE=[1,2];
function togliProve(){const v=leggi('viaggio')||{},t={};for(const n of PROVE){delete v[n];for(const lv in LV)localStorage.removeItem(`fuorirotta-partita-${lv}-${n}`)}scrivi('viaggio',v);
 for(const lv in LV){if(PROVE.includes(leggi('oggi-'+lv)?.giorno))localStorage.removeItem('fuorirotta-oggi-'+lv);
  // la serie e i trofei si rifanno dalle spedizioni rimaste
  const s=leggi('storia-'+lv);if(s){const r=Object.keys(v).filter(n=>v[n][lv]!=null).map(n=>v[n][lv]);if(!r.length)localStorage.removeItem('fuorirotta-storia-'+lv);else scrivi('storia-'+lv,{...s,serie:Math.min(s.serie||0,r.length),record:Math.max(...r)})}
  for(const n in v){const x=partita(n,lv);if(x?.fatta){const r=x.r.map(y=>({l:y.l,k:y.p&&P[y.p].k}));for(const i of V.IMPRESE)if(i.ok(r))t[i.id]=(t[i.id]||0)+1}}}
 scrivi('trofei',t)}
function chiediProve(){const d=document.createElement('div');d.id='riparti';d.setAttribute('role','dialog');d.setAttribute('aria-label','Azzera le prove');const via=()=>{history.replaceState(null,'',location.pathname);d.remove()};
 d.innerHTML=`<div class="scheda"><h2>Azzero le prove?</h2><p>Tolgo da questo dispositivo le spedizioni del 25 e del 26 dicembre, in tutti e tre i livelli, con i loro punti e trofei. Poi le potrai rigiocare.</p><div class="tasti"><button class="btn pieno" data-r="si">Azzera</button><button class="btn vuoto" data-r="no">Lascia tutto</button></div></div>`;
 d.onclick=e=>{const r=e.target.closest('[data-r]')?.dataset.r;if(!r)return;if(r=='si'){togliProve();pannello();avviso('Fatto: le prove sono state tolte')}via()};B.append(d)}

// --- il tasto indietro del telefono: chiude quello che e' aperto e torna alla pagina iniziale; da li' esce dal gioco ---
const dentro=()=>!!$('riparti')||GU.attiva()||!$('viaggio').hidden||!$('calendario').hidden||!!B.dataset.scopri||!['home','carico'].includes(B.dataset.vista);
let torno=false;const allinea=()=>{const d=dentro();if(d&&!history.state?.d)history.pushState({d:1},'');else if(!d&&history.state?.d){torno=true;history.back()}};
function unPasso(){if(!$('lente').hidden)return rimpicciolisci();const d=$('riparti');if(d)return d.dataset.blocco?0:d.dataset.fermo?d.querySelector('.btn:last-child').click():d.remove();if(GU.attiva())return document.querySelector('#guida .salta,#guida .btn')?.click();if(!$('tappa').hidden)return chiudiTappa();if(!$('viaggio').hidden)return $('viaggio').hidden=true;if(!$('calendario').hidden)return $('calendario').hidden=true;
 const v=B.dataset.vista;if(v=='paesi')return indietro();if(v=='gioco'&&B.dataset.fase=='esito'&&torna())return;if(v=='gioco'&&visto!=null)return fine();if(v=='fine'&&$('b-home'))return $('b-home').click();if(v=='home')return home(mia_vista);home()}
addEventListener('popstate',()=>{if(torno)torno=false;else if(dentro())unPasso();setTimeout(allinea,60)});
for(const e of['click','keyup'])document.addEventListener(e,()=>setTimeout(allinea,80));

SA.avviaApp(()=>!dentro());
try{const m=await(await fetch('dati/mondo.map?v=104')).arrayBuffer();window.PASSO?.('mappa');G.prepara(m,[...PAESI,...TERRITORI].map(p=>p.id));$('dritta').hidden=!!leggi('dritta');home();window.PASSO?.('casa');if(new URLSearchParams(location.search).has('riparti'))chiediProve();else if(new URLSearchParams(location.search).has('serbatoio'))import('./prova.js?v=104').then(m=>m.prova({meta,gioca:()=>inizia(0),mostra:(l,id,r,altri,poi)=>{esito=true;vista('gioco');spettacolo(l,id,r,altri,poi)},LIV}));else SA.accogli(CS,nuovo(),guida);setTimeout(allinea,60)}
catch(e){console.error(e);B.dataset.vista='home';$('home-nota').textContent=e.message=='webgl'?'Questo browser non riesce a disegnare il mappamondo. Prova con Chrome o Safari aggiornati.':'Il mappamondo non si è caricato. Controlla la connessione e ricarica la pagina.';$('b-oggi').disabled=$('b-allena').disabled=true}
// Versione in piccolo nella pagina iniziale: letta dal file davvero in funzione, non scritta a mano
document.getElementById('versione').textContent='v'+(new URL(import.meta.url).searchParams.get('v')||'?')+(window.LIEVE?` leggera ${window.LIEVE} (${window.GUAIO})`:'');
