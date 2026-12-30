// Il giro guidato: una domanda di prova vera (senza tempo e senza punti), poi i pulsanti della pagina iniziale.
// gioco.js passa i comandi (C) e avvisa con succede('scelto' | 'conferma' | 'esito').
const $=i=>document.getElementById(i),B=document.body,TOCCO=matchMedia('(pointer:coarse)');
let C=null,n=-1,box=null,fretta=0,ultima='';
// d: cosa illuminare; ok: cosa si puo' toccare oltre al fumetto; aspetta: si va avanti facendo, non premendo; prima: da fare all'inizio del passo
const PASSI=[
 {t:'Prima volta qui?',x:()=>'Ti mostro come si gioca: facciamo insieme una domanda di prova, senza tempo e senza punti. Ci vuole un minuto.'+(C.casaApple?'<button class="gia" data-g="riprendi">Ho già un viaggio</button>':''),si:'Cominciamo',prima:()=>C.casa()},
 {t:'La domanda',d:'scheda',x:()=>'Quasi sempre le risposte giuste sono tante: a te ne basta <b>una</b>.',prima:()=>C.prova()},
 {t:'Tocca un paese',ok:'#globo,#zoom,#scheda',aspetta:'scelto',basso:true,x:()=>TOCCO.matches?'Gira il mondo con un dito e ingrandisci con due. Poi tocca un paese che <b>confina con l\'Italia</b>.':'Trascina il mondo con il mouse e ingrandisci con la rotella. Poi clicca un paese che <b>confina con l\'Italia</b>.',prima:()=>C.avvicina()},
 {t:'Conferma',d:'barra',ok:'#globo,#zoom,#scheda,#b-conferma',aspetta:'conferma',chiaro:true,x:()=>`Hai scelto <b>${C.scelto()}</b>. Se cambi idea tocca un altro paese, altrimenti premi Conferma. Hai un tentativo solo.`},
 {volo:true,aspetta:'esito'},
 {t:'Più è raro, più vale',d:'scheda',x:()=>`${C.punti()?'Risposta giusta!':'Stavolta è andata male: capita.'} Più il paese è insolito, più punti vale:<span class="scala">${C.rarita().map(([a,b,c])=>`<i style="--c:${c}">${a} <b>${b}</b></i>`).join('')}</span>I punti riempiono il <b>serbatoio</b> del tuo razzo: è la barra in alto.`},
 {t:'Perché',d:'esito',ok:'#esito .elenco,#esito .ancora,#globo',scorri:'#esito',x:()=>'Qui leggi il motivo, anche quando sbagli. Sul mondo si accendono tutte le altre risposte giuste: <b>toccale</b> per scoprire perché.'},
 {t:'Chi gioca?',d:'livelli',x:()=>'Scegli il livello. Ognuno ha le sue domande e il suo tempo.',prima:()=>C.casa()},
 {t:'La spedizione di oggi',d:'b-oggi',x:()=>'Cinque domande al giorno, uguali per tutti e <b>con il tempo che scorre</b>. Alla fine il razzo parte con i punti del serbatoio, e il giorno dopo riparte da dove era arrivato. La tacca sul serbatoio è l\'<b>obiettivo del giorno</b>.'},
 {t:'Allenamento',d:'b-allena',x:()=>'Giochi quanto vuoi e senza tempo. I punti però non contano.'},
 {t:'I giorni passati e il tuo viaggio',d:'coppia',x:()=>'Nel <b>Calendario</b> recuperi le spedizioni che hai saltato. In <b>Il mio viaggio</b> trovi la strada fatta, i trofei e i paesi che hai indovinato. Bambini, Ragazzi e Adulti hanno ognuno il suo.'},
 {t:'Porta il viaggio con te',d:'b-viaggio',x:()=>`In <b>Il mio viaggio</b> puoi salvare tutto in un file e riprenderlo su un altro telefono o computer.${C.app?'':' Da lì puoi anche <b>installare il gioco</b>: avrà la sua icona e funzionerà senza internet.'}`},
 {t:'Un mondo da esplorare',x:()=>'Anche da questa pagina puoi toccare un paese: ti racconta la sua storia e una curiosità.'},
 {t:'Tutto qui!',d:'b-viaggio',x:()=>'Se vuoi rivedere questo giro, apri <b>Il mio viaggio</b> e premi <b>Come si gioca</b>. Buon viaggio!',si:'Ho capito'}];
export const attiva=()=>n>=0;
export function avvia(comandi){C=comandi;if(!box){box=document.createElement('div');box.id='guida';box.innerHTML='<div class="luce"></div><div class="fumetto" role="dialog" aria-live="polite" aria-labelledby="guida-t"></div>';B.append(box);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;if(b.dataset.g=='riprendi'){chiudi();return C.riprendi()}b.dataset.g=='salta'?chiudi():vai(n+1)})}
 vai(0)}
function vai(k){if(k>=PASSI.length)return chiudi();n=k;const p=PASSI[k],f=box.lastElementChild;p.prima?.();box.hidden=!!p.volo;B.dataset.guida=k;if(p.volo)return;
 f.innerHTML=`<h3 id="guida-t">${p.t}</h3><p>${p.x()}</p><div class="riga-g"><button class="salta" data-g="salta">${k==PASSI.length-1?'':k?'Esci dal giro':'Salta'}</button>${p.aspetta?'':`<button class="btn vuoto" data-g="avanti">${p.si||'Avanti'}</button>`}</div><i class="quanto" style="width:${k/(PASSI.length-1)*100}%"></i>`;
 if(k==PASSI.length-1)f.querySelector('.salta').remove();
 f.classList.remove('entra');void f.offsetWidth;f.classList.add('entra');ultima='';posa();clearInterval(fretta);fretta=setInterval(posa,120);f.querySelector('.btn')?.focus({preventScroll:true})}
function chiudi(){n=-1;clearInterval(fretta);box.hidden=true;delete B.dataset.guida;C.finita()}
export function succede(c){if(n<0)return;const p=PASSI[n];if(c=='scelto'&&PASSI[n].aspetta=='conferma')return vai(n);if(p.aspetta==c)vai(n+1)}
// la luce segue l'elemento; il fumetto va dove c'e' posto senza coprirlo
function posa(){if(n<0||box.hidden)return;const p=PASSI[n],l=box.firstElementChild,f=box.lastElementChild,W=innerWidth,H=innerHeight,m=10,fw=f.offsetWidth,fh=f.offsetHeight,e=p.d&&$(p.d),r=e?.getBoundingClientRect(),firma=[n,W,H,fw,fh,r&&[r.x,r.y,r.width,r.height].map(Math.round)].join();if(firma==ultima)return;ultima=firma;
 l.className='luce'+(e?'':' niente')+(p.basso?' via':'')+(p.chiaro?' chiara':'');
 const lim=(v,a,b)=>Math.max(a,Math.min(b,v));let x=(W-fw)/2,y=(H-fh)/2;
 if(e){const g=6;Object.assign(l.style,{left:r.left-g+'px',top:r.top-g+'px',width:r.width+g*2+'px',height:r.height+g*2+'px',borderRadius:`calc(${getComputedStyle(e).borderTopLeftRadius} + ${g}px)`});
  const cx=lim(r.left+r.width/2-fw/2,m,W-fw-m),cy=lim(r.top+r.height/2-fh/2,m,H-fh-m),d=16;
  [x,y]=r.right+d+fw+m<=W?[r.right+d,cy]:r.top-d-fh>=m?[cx,r.top-d-fh]:r.bottom+d+fh+m<=H?[cx,r.bottom+d]:r.left-d-fw>=m?[r.left-d-fw,cy]:[cx,r.top>H-r.bottom?m:H-fh-m]}
 // mentre si sceglie sul mondo: a schermo largo sotto la domanda, sul telefono dritto sopra la barra
 if(p.basso||p.chiaro){const b=$('barra').getBoundingClientRect(),s=$('scheda').getBoundingClientRect();[x,y]=s.right<W*.7?[s.left,lim(s.bottom+16,m,H-fh-m)]:[b.left,b.top-fh-(p.chiaro?18:12)]}
 f.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`}
// durante il giro si tocca solo quello che serve al passo
const ferma=e=>{if(n<0||box.hidden)return;const p=PASSI[n],t=e.target;if(box.contains(t)||p.ok&&t.closest?.(p.ok)||p.scorri&&e.type!='click'&&t.closest?.(p.scorri))return;e.stopPropagation();if(e.type=='click')e.preventDefault()};
for(const t of['click','pointerdown','wheel'])addEventListener(t,ferma,{capture:true,passive:t=='wheel'});
addEventListener('keydown',e=>{if(n<0)return;if(e.key=='Escape'){e.stopPropagation();chiudi()}else if(e.key=='Enter'&&!box.contains(e.target)&&PASSI[n].aspetta!='conferma')e.stopPropagation()},true);
addEventListener('resize',()=>{ultima=''});
