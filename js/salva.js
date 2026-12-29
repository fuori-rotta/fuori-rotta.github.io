// I salvataggi da portare altrove: un file con tutto il viaggio, da mandare o conservare, e il suo ritorno. Anche l'app: installazione e gioco senza internet.
// gioco.js passa in C quello che serve. Il file arriva da fuori: si ricostruisce pezzo per pezzo e si tiene solo cio' che il gioco riconosce.
const ha=Object.hasOwn,intero=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const TOCCO=matchMedia('(pointer:coarse)');export const APPLE=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
export const APP=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;

// --- riquadro con una domanda e uno o due tasti ---
// fermo: toccando fuori non si chiude, bisogna scegliere un tasto
export function chiedi(titolo,html,tasti,fermo){document.getElementById('riparti')?.remove();const d=document.createElement('div');d.id='riparti';d.setAttribute('role','dialog');d.setAttribute('aria-label',titolo);if(fermo)d.dataset.fermo=1;
 d.innerHTML=`<div class="scheda"><h2>${titolo}</h2>${html}<div class="tasti">${tasti.map(([t],i)=>`<button class="btn ${i?'vuoto':'pieno'}" data-r="${i}">${t}</button>`).join('')}</div></div>`;
 d.onclick=e=>{const b=e.target.closest('[data-r]');if(!b&&(fermo||e.target!=d))return;d.remove();if(b)tasti[b.dataset.r][1]?.()};document.body.append(d);const s=d.querySelector(fermo?'.scheda':'.btn');if(fermo)s.tabIndex=-1;s.focus({preventScroll:true})}

// --- salva ---
export function pacco(C){const partite={},v=C.registra();for(const n in v)for(const lv in v[n]){const s=C.leggi(`partita-${lv}-${n}`);if(s?.fatta)partite[lv+'-'+n]=s}
 return{gioco:'fuori-rotta',formato:1,viaggio:v,partite,serie:Object.fromEntries(Object.keys(C.LV).map(l=>[l,C.leggi('storia-'+l)])),trofei:C.leggi('trofei')||{},visti:C.leggi('visti')||[]}}
export async function salva(C,poi){const g=new Date,nome=`Fuori-Rotta-viaggio-${g.getDate()}-${g.getMonth()+1}-${g.getFullYear()}.txt`,
 f=new File([`Il mio viaggio di Fuori Rotta. Per riprenderlo su un altro telefono o computer: apri ${location.origin+location.pathname} poi "Il mio viaggio", "Riprendi un viaggio", e scegli questo file.\n\n`+JSON.stringify(pacco(C))],nome,{type:'text/plain'});
 if(TOCCO.matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name=='AbortError')return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
 chiedi('Viaggio salvato',`<p>Il file <b>${nome}</b> è tra i file scaricati. Mandalo dove vuoi, per esempio con WhatsApp o per mail: sull'altro dispositivo apri Il mio viaggio e premi <b>Riprendi un viaggio</b>.</p>`,[['Ho capito',poi]])}

// --- riprendi ---
export function leggiPacco(C,testo){const i=testo.indexOf('{'),d=JSON.parse(testo.slice(i));if(i<0||d?.gioco!='fuori-rotta'||d.formato!==1||!d.viaggio||typeof d.viaggio!='object')throw Error('file');
 const v={},partite={},oggi=C.oggi();
 for(const n of Object.keys(d.viaggio))if(/^[1-9]\d{0,4}$/.test(n)&&+n<=oggi)for(const lv in C.LV){const p=d.viaggio[n]?.[lv];if(!intero(p,0,500))continue;(v[n]??={})[lv]=p;
  const s=d.partite?.[lv+'-'+n];if(s&&Array.isArray(s.q)&&Array.isArray(s.r)&&s.q.length&&s.q.length==s.r.length&&s.q.every(q=>typeof q=='string'&&ha(C.DQ,q))){
   const r=s.r.map(x=>{const y={p:ha(C.P,x?.p)?x.p:null,l:intero(x?.l,0,4)?x.l:null};if(!y.p)y.l=null;if(y.p&&ha(C.T,x.t))y.t=x.t;return y});
   if(C.totale(r)===p)partite[lv+'-'+n]={giorno:+n,lv,...(s.recupero===true?{recupero:true}:{}),q:[...s.q],r,t0:null,fatta:true}}}
 const serie={};for(const lv in C.LV){const s=d.serie?.[lv];if(intero(s?.ultimo,1,oggi)&&intero(s.serie,1,s.ultimo))serie[lv]={serie:s.serie,ultimo:s.ultimo,record:intero(s.record,0,500)?s.record:0}}
 return{v,partite,serie,visti:Array.isArray(d.visti)?d.visti.filter(x=>typeof x=='string'&&x.length<80).slice(-2e4):[]}}
// i giorni gia' giocati qui restano come sono; si aggiungono solo quelli che mancano. Rifarlo con lo stesso file non cambia niente
export const nuovi=(C,d)=>{const v=C.registra();return Object.keys(d.v).flatMap(n=>Object.keys(d.v[n]).filter(lv=>v[n]?.[lv]==null).map(lv=>[n,lv]))};
export function unisci(C,d){const l=nuovi(C,d),v=C.registra(),t=C.leggi('trofei')||{},sc=(k,x)=>{C.scrivi(k,x);if(JSON.stringify(C.leggi(k))!=JSON.stringify(x))throw Error('memoria')};
 for(const[n,lv]of l){const s=d.partite[lv+'-'+n];if(s){sc(`partita-${lv}-${n}`,s);for(const id of C.vinti(s))t[id]=(t[id]||0)+1}else localStorage.removeItem(`fuorirotta-partita-${lv}-${n}`)}
 for(const[n,lv]of l)(v[n]??={})[lv]=d.v[n][lv];
 sc('viaggio',v);sc('trofei',t); // il viaggio per ultimo: se la memoria e' piena si puo' riprovare senza contare niente due volte
 for(const lv in C.LV){const gg=Object.keys(v).map(Number).filter(n=>v[n][lv]!=null);if(!gg.length)continue;
  // giorni di fila: quelli giocati nel loro giorno, contati sulle partite unite
  const veri=new Set(gg.filter(n=>{const s=C.leggi(`partita-${lv}-${n}`);return s?.fatta&&!s.recupero})),u=Math.max(0,...veri);let k=0;while(veri.has(u-k))k++;
  const m=[C.leggi('storia-'+lv),d.serie[lv],k&&{serie:k,ultimo:u}].filter(Boolean).sort((a,b)=>b.ultimo-a.ultimo||b.serie-a.serie)[0];if(m)C.scrivi('storia-'+lv,{serie:m.serie,ultimo:m.ultimo,record:Math.max(...gg.map(n=>v[n][lv]))})}
 const qui=C.leggi('visti')||[],s=new Set(qui);C.scrivi('visti',[...d.visti.filter(x=>!s.has(x)),...qui]);C.scrivi('guida',1);return l.length}
// il viaggio del file prende il posto di quello che c'e' qui (richiesta di Massimo, v62). Le partite lasciate a meta' restano, se quel giorno nel file non c'e'. Se qualcosa va storto si rimette tutto com'era
const MIEI=/^fuorirotta-((partita|oggi|storia)-.+|viaggio|trofei|visti)$/;
export function sostituisci(C,d){const mie=()=>Object.keys(localStorage).filter(k=>MIEI.test(k)),prima=mie().map(k=>[k,localStorage.getItem(k)]),v=C.registra();
 const via=k=>{const m=/partita-(\w)-(\d+)$/.exec(k);return!m||v[m[2]]?.[m[1]]!=null||d.v[m[2]]?.[m[1]]!=null||C.leggi(k.slice(11))?.fatta};
 try{for(const[k]of prima)if(via(k))localStorage.removeItem(k);return unisci(C,d)}catch(e){for(const k of mie())localStorage.removeItem(k);for(const[k,x]of prima)localStorage.setItem(k,x);throw e}}
export function riprendi(C,fatto){const i=document.createElement('input');i.type='file';if(APPLE)i.accept='.txt,text/plain';i.hidden=true;document.body.append(i);
 i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;let d;try{if(f.size>3e7)throw 0;d=leggiPacco(C,await f.text())}catch{return chiedi('Non è un viaggio',`<p>Questo file non è un viaggio di Fuori Rotta. Cerca quello che si chiama <b>Fuori-Rotta-viaggio</b>, con la data in fondo.</p>`,[['Scegli un altro file',()=>riprendi(C,fatto)],['Annulla']])}
  const v=C.registra(),n=Object.values(d.v).flatMap(Object.values),k=nuovi(C,d).length,mie=Object.keys(v).flatMap(g=>Object.keys(v[g]).map(lv=>[g,lv])),qui=mie.length,persi=mie.filter(([g,lv])=>d.v[g]?.[lv]==null).length,sp=x=>x==1?'1 spedizione':x+' spedizioni';
  if(!n.length)return chiedi('Viaggio vuoto','<p>In questo file non c\'è ancora nessuna spedizione.</p>',[['Va bene']]);
  if(!k&&!persi&&mie.every(([g,lv])=>d.v[g][lv]===v[g][lv]))return chiedi('Hai già tutto','<p>Il viaggio di questo file è uguale a quello che c\'è su questo dispositivo.</p>',[['Va bene']]);
  const prova=(f,dico)=>()=>{try{fatto(dico(f(C,d)))}catch{chiedi('Memoria piena','<p>Il browser non ha più spazio per salvare. Libera un po\' di memoria e riprova: non hai perso niente.</p>',[['Ho capito']])}},
   cambia=prova(sostituisci,m=>`Fatto: ora qui c'è il viaggio del file, ${sp(m)}`),aggiungi=prova(unisci,m=>m==1?'Fatto: 1 spedizione aggiunta':`Fatto: ${m} spedizioni aggiunte`),
   file=`<p>Nel file ${n.length==1?'c\'è':'ci sono'} <b>${sp(n.length)}</b>: ${Object.keys(C.LV).map(l=>[l,Object.values(d.v).map(x=>x[l]).filter(p=>p!=null)]).filter(x=>x[1].length).map(([l,p])=>`${C.LV[l][0]} a <b>${C.distanza(p)}</b> dalla Terra`).join(', ')}.</p>`;
  if(!qui)return chiedi('Riprendo questo viaggio?',file,[['Riprendi',aggiungi],['Annulla']]);
  // qui c'e' gia' un viaggio: si sceglie. Se si perde qualcosa si chiede una seconda volta
  const sicuro=()=>persi?chiedi('Sicuro?',`<p><b>${sp(persi)}</b> di questo dispositivo non ${persi==1?'è':'sono'} nel file: ${persi==1?'sparirà':'spariranno'} per sempre.</p>`,[['Sì, sostituisci',cambia],['Annulla']]):cambia();
  chiedi('Quale viaggio tengo?',file+`<p>Su questo dispositivo ${qui==1?'c\'è':'ci sono'} già <b>${sp(qui)}</b>.</p><p><b>Sostituisci</b>: ${qui==1?'la cancello':'le cancello'} e metto il viaggio del file.${k?`<br><b>Unisci</b>: ${qui==1?'la tengo':'le tengo'} e aggiungo ${k==1?'quella che manca':`le ${k} che mancano`}.`:''}</p>`,[['Sostituisci',sicuro],...(k?[['Unisci',aggiungi]]:[]),['Annulla']])};
 i.oncancel=()=>i.remove();i.click()}

// --- l'app ---
let invito=null,aperto=null;const ANDROID=!APPLE&&/Android/i.test(navigator.userAgent),ora=()=>document.querySelector('#riparti[data-invito]');
// Chrome lascia installare solo dopo mezzo minuto e un tocco: il tasto si mostra subito, e se serve si aspetta (attendi)
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invito=e;const r=ora();if(!r||r.dataset.invito!='attesa')return;navigator.userActivation?.isActive?premuto(aperto):invita(aperto,true)});addEventListener('appinstalled',()=>{invito=null;tutto();if(ora())installato(aperto)});
export const siInstalla=()=>!APP&&(!!invito||APPLE||ANDROID);
export function installa(C){if(!APPLE&&(invito||TASTO))return premuto();
 if(APPLE)return blocca(C);chiedi('Metti il gioco sulla schermata Home',passi(),[['Ho capito']])}
// iPhone e iPad: nessun sito puo' installarsi da solo, si possono solo mostrare i tasti da premere.
// L'icona sulla Home puo' avere salvataggi suoi, e Safari cancella quelli dei siti che non si aprono da una settimana: meglio cominciare subito da li'
const giocato=C=>Object.keys(C.registra()).length>0,SEGNO=p=>`<svg class="segno" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,CONDIVIDI=SEGNO('<path d="M8.500 9H6v11.500h12V9h-2.500M12 15V3M8.200 6.600L12 2.800l3.800 3.800"/>'),PUNTINI=SEGNO('<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3.200"/>'),PIU=SEGNO('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>');
// dentro Instagram, Facebook e simili il tasto per la schermata Home non c'e'
const DENTRO=/; wv\)|FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat|LinkedInApp/i.test(navigator.userAgent);
const passi=(fine='')=>ANDROID?passiAndroid():`<ol class="passi">${DENTRO?`<li><span>Premi i tre puntini ${PUNTINI} e scegli <b>Apri in Safari</b> (o <b>Apri nel browser</b>)</span></li>`:''}<li><span>Premi <b>Condividi</b> ${CONDIVIDI}<small>Non lo vedi? È dentro i tre puntini ${PUNTINI}</small></span></li><li><span>Scorri e premi <b>Aggiungi alla schermata Home</b> ${PIU}<small>Non c'è? Apri questa pagina con Safari</small></span></li><li><span>Premi <b>Aggiungi</b>, poi apri il gioco dalla sua icona <img src="apple-touch-icon.png" alt="" width="180" height="180"></span></li>${fine}</ol>`;
const TRE=SEGNO('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3.200"/>'),RIGHE=SEGNO('<path d="M5 7h14M5 12h14M5 17h14"/>');
const passiAndroid=()=>{const S=/SamsungBrowser/.test(navigator.userAgent);return`<ol class="passi">${DENTRO?`<li><span>Premi i tre puntini ${TRE} e scegli <b>Apri nel browser</b> (o <b>Apri in Chrome</b>)</span></li>`:''}<li><span>${S?`Premi le <b>tre righe</b> ${RIGHE}, in basso a destra`:`Premi i <b>tre puntini</b> ${TRE} del browser<small>Di solito in alto a destra</small>`}</span></li><li><span>${S?'Premi <b>Aggiungi pagina a</b>, poi <b>Schermata Home</b>':'Premi <b>Aggiungi a schermata Home</b><small>Oppure <b>Installa app</b></small>'}</span></li><li><span>Premi <b>${S?'Aggiungi':'Installa'}</b>, poi apri il gioco dalla sua icona <img src="apple-touch-icon.png" alt="" width="180" height="180"></span></li></ol>`};
const installato=poi=>{chiedi('Installazione avviata','<p>Tra qualche secondo trovi l\'icona di <b>Fuori Rotta</b> sul telefono, insieme alle altre app. Apri il gioco da lì.</p>',[['Gioca qui lo stesso',poi]],true);document.querySelector('#riparti .btn').className='btn vuoto'};
// il gioco e' gia' installato e si e' aperto il link nel browser: niente invito (solo Chrome sa dirlo)
const gia=async()=>{try{return(await Promise.race([navigator.getInstalledRelatedApps?.(),new Promise(r=>setTimeout(r,500))]))?.length>0}catch{return false}};
// all'apertura: iPhone nel browser si ferma qui (blocca); su Android chi e' nuovo vede l'invito e poi il giro guidato; chi ha gia' giocato nel browser lo vede una volta sola
export async function accogli(C,nuovo,guida){if(APPLE&&!APP)return blocca(C);if(APP||!ANDROID||await gia())return nuovo&&guida();if(nuovo)return invita(guida);if(!giocato(C)||C.leggi('casa'))return;C.scrivi('casa',1);invita()}
// alla fine del giro guidato il tasto che installa di solito e' pronto: si propone una volta sola
export function proponi(C){if(!ANDROID||APP||!invito||C.leggi('casa'))return;C.scrivi('casa',1);invita()}
// la prima volta, prima del giro guidato
// i browser che sanno installare con un tasto (dentro Instagram e simili no: li' restano i passi a mano)
const TASTO=ANDROID&&!DENTRO&&'onbeforeinstallprompt'in window;let pazienza=0;
async function premuto(poi){aperto=poi;const e=invito;if(!e)return attendi(poi);invito=null;document.getElementById('riparti')?.remove();
 try{await e.prompt();if((await e.userChoice).outcome=='accepted')return installato(poi)}catch{}poi?.()}
function attendi(poi){chiedi('Preparo l\'installazione','<p>Ci vuole al massimo mezzo minuto. Resta su questa pagina: appena è pronto, ti basta un tocco.</p><i class="attesa"></i>',[['Gioca qui lo stesso',poi]],true);const r=document.getElementById('riparti');r.dataset.invito='attesa';r.querySelector('.btn').className='btn vuoto';
 clearTimeout(pazienza);pazienza=setTimeout(()=>{if(r.isConnected)invita(poi,false,true)},40000)}
// pronto: dopo l'attesa; amano: il tasto non e' arrivato, si mostrano i passi
export function invita(poi,pronto,amano){aperto=poi;const segna=()=>document.getElementById('riparti').dataset.invito=1;
 if(ANDROID&&!amano&&(invito||TASTO)){chiedi(pronto?'Tutto pronto!':'Installa il gioco','<p>Avrà la sua icona sul telefono, a schermo intero e <b>anche senza internet</b>. È gratis e ci vogliono pochi secondi.</p>',[['Installa',()=>premuto(poi)],['Gioca qui lo stesso',poi]],true);return segna()}
 chiedi('Metti il gioco sulla schermata Home',`<p>Così lo ritrovi subito, a schermo intero e <b>anche senza internet</b>.</p>${passi()}`,[['Gioca qui lo stesso',poi]],true);document.querySelector('#riparti .btn').className='btn vuoto';segna()}
// iPhone e iPad nel browser: non si gioca, solo dall'icona (deciso da Massimo: l'invito che si poteva saltare non lo leggeva nessuno).
// Chi ha gia' giocato qui salva prima il viaggio, poi lo riprende dall'icona. Il riquadro si rimette subito a ogni tocco: sotto non si arriva mai
export function blocca(C){const mio=giocato(C),fatto=()=>{C.scrivi('portato',1);blocca(C)},via=async()=>{blocca(C);if(await salva(C,fatto)===true)fatto()},icona='<p>L\'hai già messo? Chiudi questa pagina e apri il gioco dalla sua icona.</p>';
 if(mio&&!C.leggi('portato'))chiedi('Prima salva il tuo viaggio',`<p>Da adesso su iPhone si gioca <b>dalla schermata Home</b>: così non perdi più i tuoi progressi.</p><p>Premi il tasto qui sotto. Si apre un elenco: scegli <b>Salva su File</b>.</p>`,[['Salva il viaggio',via]],true);
 else{chiedi('Per giocare, mettilo sulla schermata Home',passi(mio?'<li><span>Lì premi <b>Ho già un viaggio</b> e scegli il file salvato</span></li>':'')+icona,mio?[['Salva di nuovo il viaggio',via]]:[],true);if(mio)document.querySelector('#riparti .btn').className='btn vuoto'}
 document.getElementById('riparti').dataset.blocco=1}
// il resto dei file per giocare senza internet: con calma, quando il gioco e' gia' aperto da un po' (su iPhone all'apertura era un peso in piu')
let attesa=0;const tutto=()=>{if(window.LIEVE)return;clearTimeout(attesa);attesa=setTimeout(()=>navigator.serviceWorker?.ready.then(r=>{window.PASSO?.('scarico');r.active?.postMessage('tutto')}),20000)};
// si attiva online; in locale solo con ?app, altrimenti durante le prove si vedrebbero i file vecchi
export function avviaApp(libero){if(APP)navigator.storage?.persist?.().catch(()=>{});if(window.LIEVE>1||!('serviceWorker'in navigator)||/^(localhost|127\.)/.test(location.hostname)&&!new URLSearchParams(location.search).has('app'))return;
 const c=navigator.serviceWorker;let prima=!!c.controller,nuova=false,r=null;c.addEventListener('controllerchange',()=>{nuova=prima;prima=true;if(APP)tutto()});
 c.register('sw.js',{updateViaCache:'none'}).then(x=>{r=x;if(APP)tutto()},e=>console.warn(e));
 // versione nuova: si passa a quella tornando sul gioco, e solo se si e' nella pagina iniziale
 document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(nuova&&libero())location.reload();else setTimeout(()=>{if(!document.hidden)r?.update().catch(()=>{})},4000)})}
