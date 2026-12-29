// I suoni del gioco: tutti creati qui dal browser, nessun file da scaricare. Si accendono e si spengono con un solo pulsante.
// Il browser permette i suoni solo dopo il primo tocco: percio' tutto parte da sveglia().
const CHIAVE='fuorirotta-suono';let acceso=true;try{acceso=localStorage.getItem(CHIAVE)!='no'}catch{}
let A,U,V,E,R,fondo,mot;// contesto, uscita, rubinetto finale (sfuma quando si esce dal gioco), effetti asciutti, eco dello spazio, sottofondo, motore
export const attivo=()=>acceso;
// costruisce la catena; il contesto si puo' passare da fuori per le prove
export function monta(c,nudo){A=c;U=A.createGain();if(nudo)U.connect(A.destination);else{U.gain.value=2.1;V=A.createGain();const lim=A.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;U.connect(lim).connect(V).connect(A.destination)}E=A.createGain();E.connect(U);
 const n=A.sampleRate*2.6|0,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const v=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const q=i/n;y+=((Math.random()*2-1)-y)*(.55-.42*q);v[i]=y*(1-q)**3.2*Math.min(1,i/400)}}
 R=A.createConvolver();R.buffer=b;const g=A.createGain();g.gain.value=.55;R.connect(g).connect(U);fondo=mot=null}
let soffio;const rumore=()=>{if(soffio?.sampleRate==A.sampleRate)return soffio;const n=A.sampleRate*3|0,b=A.createBuffer(1,n,A.sampleRate),v=b.getChannelData(0);for(let i=0;i<n;i++)v[i]=Math.random()*2-1;return soffio=b};
const ora=()=>A.currentTime+.005,pronto=()=>acceso&&A&&(A.prova||A.state!='suspended')&&A.state!='closed';
// una nota morbida: tipo di onda, altezza, inizio, durata, forza, quanto eco, dove (-1 sinistra, 1 destra)
function nota(f,t,d,v,{tipo='sine',eco=.4,dove=0,fino=0,attacco=.006,taglio=0}={}){const o=A.createOscillator(),g=A.createGain(),p=A.createStereoPanner();o.type=tipo;o.frequency.setValueAtTime(f,t);if(fino)o.frequency.exponentialRampToValueAtTime(fino,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attacco);g.gain.exponentialRampToValueAtTime(.0001,t+d);p.pan.value=dove;let u=o;if(taglio){const l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=taglio;u=o.connect(l)}u.connect(g).connect(p);p.connect(E);if(eco){const e=A.createGain();e.gain.value=eco;p.connect(e).connect(R)}o.start(t);o.stop(t+d+.05);o.onended=()=>p.disconnect()}
// una campanella di vetro: la nota piu' due armonici che si spengono prima
const vetro=(f,t,v,d=1.1,dove=0)=>{nota(f,t,d,v,{eco:.7,dove});nota(f*2.004,t,d*.55,v*.28,{eco:.6,dove});nota(f*3.98,t,d*.22,v*.12,{eco:.5,dove})};
// un soffio che si sposta: da, picco, a = altezze del filtro
function vento(t,d,v,[a,b,c],{dove=0,verso=0,q=1.1,eco=.3,picco=.4}={}){const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner();s.buffer=rumore();s.loop=true;l.type='bandpass';l.Q.value=q;l.frequency.setValueAtTime(a,t);l.frequency.exponentialRampToValueAtTime(b,t+d*picco);l.frequency.exponentialRampToValueAtTime(c,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*picco);g.gain.exponentialRampToValueAtTime(.0001,t+d);p.pan.setValueAtTime(dove,t);p.pan.linearRampToValueAtTime(verso,t+d);s.connect(l).connect(g).connect(p).connect(E);const e=A.createGain();e.gain.value=eco;p.connect(e).connect(R);s.start(t,Math.random()*2);s.stop(t+d+.05);s.onended=()=>p.disconnect()}
const f=n=>440*2**((n-69)/12);// numero del tasto del pianoforte -> altezza
const SCALA=[62,64,66,69,71,74,76,78,81,83,86];// re maggiore senza le note che stonano

// --- sottofondo: due accordi lunghissimi che si danno il cambio e qualche stella che suona da lontano ---
const ACCORDI=[[50,57,64,66],[47,54,62,69],[43,55,62,66],[45,57,64,71]];
// La musica si prepara UNA volta in sottofondo e poi gira come un disco (48 secondi, il finale si fonde con l'inizio).
// Suonata dal vivo teneva accesi 16 strumenti e l'eco: su Android bastava un attimo di lavoro in piu' e gracchiava.
const GIRO=48,CODA=7;let disco=null;
export function incidi(){return disco??=(async()=>{const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;let c;try{c=new C(2,(GIRO+CODA)*24000,24000)}catch{c=new C(2,(GIRO+CODA)*44100,44100)}
 const prima=[A,U,E,R,fondo,mot];try{monta(c,true);const l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=900;l.connect(U);const e=A.createGain();e.gain.value=.5;l.connect(e).connect(R);
  ACCORDI.forEach((a,i)=>{const q=i*12,D=15;for(const[k,n]of a.entries())for(const s of[-1,1]){const o=A.createOscillator(),g=A.createGain(),v=k?.0042:.0062;o.type=k?'triangle':'sine';o.frequency.value=f(n)*(1+s*.0016);g.gain.value=0;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(v,q+5);g.gain.setValueAtTime(v,q+D-4);g.gain.linearRampToValueAtTime(0,q+D+1.5);o.connect(g).connect(l);o.start(q);o.stop(q+D+2)}});
  for(let t=3;t<GIRO-1;t+=3+Math.random()*6)vetro(f(SCALA[4+Math.floor(Math.random()*7)]),t,.007+Math.random()*.007,2.2,Math.random()*1.4-.7)}finally{[A,U,E,R,fondo,mot]=prima}
 const b=await new Promise((si,no)=>{c.oncomplete=e=>si(e.renderedBuffer);const p=c.startRendering();p?.catch?.(no)}),n=GIRO*b.sampleRate,o=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:b.sampleRate});
 for(let k=0;k<2;k++){const v=b.getChannelData(k),w=v.slice(0,n);for(let i=n;i<v.length;i++)w[i-n]+=v[i];o.copyToChannel(w,k)}return o})().catch(e=>{console.warn('musica',e);return null})}
function accendiFondo(){if(fondo||!pronto())return;const mio=fondo={};incidi().then(b=>{if(fondo!=mio)return;if(!b||!A)return;const g=A.createGain(),s=A.createBufferSource();g.gain.value=0;g.gain.setTargetAtTime(1,A.currentTime,1.5);s.buffer=b;s.loop=true;s.connect(g).connect(U);s.start();mio.g=g;mio.s=s})}
function spegniFondo(){if(!fondo)return;const{g,s}=fondo;fondo=null;if(!g)return;g.gain.cancelScheduledValues(A.currentTime);g.gain.setTargetAtTime(0,A.currentTime,.08);s.stop(A.currentTime+.6)}

// --- acceso e spento ---
export function sveglia(){if(!acceso)return;if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{monta(new C({latencyHint:'balanced'}))}catch{return}}
 if(A.state!='running'&&!document.hidden)A.resume().then(accendiFondo).catch(()=>{});else accendiFondo()}
export function cambia(){acceso=!acceso;try{localStorage.setItem(CHIAVE,acceso?'si':'no')}catch{}if(acceso){sveglia();if(A)setTimeout(()=>pronto()&&vetro(f(81),ora(),.10),60)}else if(A){motore(0);spegniFondo();const c=A;setTimeout(()=>{if(!acceso)c.suspend()},350)}return acceso}
if(typeof document!='undefined'){for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,sveglia,{capture:true,passive:true});document.addEventListener('visibilitychange',()=>{if(!A)return;const g=V.gain,t=A.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
 // si sfuma in un attimo: fermare il suono di colpo fa uno schiocco
 if(document.hidden){g.linearRampToValueAtTime(0,t+.05);setTimeout(()=>document.hidden&&A.suspend(),120)}else setTimeout(()=>{if(document.hidden)return;const t=A.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(0,t);g.linearRampToValueAtTime(1,t+.6);if(acceso)A.resume().catch(()=>{})},700)})}
const se=g=>(...a)=>{if(pronto())g(ora(),...a)};

// --- i suoni del gioco ---
export const tasto=se(t=>{nota(520,t,.10,.24,{fino:700,eco:.15});nota(1040,t,.06,.08,{eco:.1})});
export const chiudi=se(t=>nota(620,t,.12,.22,{fino:420,eco:.15}));
export const scegli=se(t=>{vetro(f(74),t,.15,.5);vetro(f(81),t+.06,.12,.6)});
export const conferma=se(t=>{nota(190,t,.45,.26,{tipo:'triangle',fino:74,eco:.2,attacco:.004});vento(t,.7,.09,[300,1800,500],{picco:.6})});
let ultimo=-1;// i colpetti della roulette, piu' acuti man mano che rallenta
export const scatto=se((t,k)=>{if(t-ultimo<.032)return;ultimo=t;const h=700+k*620;nota(h,t,.045,.14+.12*k,{tipo:'triangle',eco:.12});nota(h*2.4,t,.018,.018,{eco:0})});
// la rarita' uscita: piu' e' rara, piu' la scala sale; null = fuori rotta
const PREMI=[[69,74],[69,74,78],[69,74,78,81],[69,74,78,81,86],[62,69,74,78,81,86,90]];
export const rarita=se((t,l)=>{if(l==null){nota(f(57),t,.5,.12,{tipo:'triangle',fino:f(54),taglio:900});nota(f(53),t+.22,.9,.13,{tipo:'triangle',fino:f(48),taglio:800,eco:.6});return}
 const v=PREMI[l],p=l==4?.075:.085;v.forEach((n,i)=>vetro(f(n),t+i*p,.115,.9+l*.2,(i/v.length-.5)*.7));const q=t+v.length*p;if(l>=2)for(const n of[62,66,69,...(l>2?[74]:[]),...(l>3?[78,81]:[])])nota(f(n),q,1.4+l*.35,.036,{tipo:'triangle',eco:.8,attacco:.03,taglio:2400});
 if(l>=3)vento(t,1.3,.05,[900,5200,7500],{picco:.7,verso:.5,dove:-.5});if(l==4)for(let i=0;i<14;i++)vetro(f(SCALA[5+Math.floor(Math.random()*6)]+12),q+.15+i*.085,.022,.7,Math.random()*1.6-.8)});
// un gradino di punti superato durante il decollo
export const gradino=se((t,l)=>{vetro(f([69,71,74,78,81][l]),t,.10,.6);vento(t,.5,.10,[300,1500,500],{picco:.3})});
// il premio che scende nel serbatoio: un soffio e una fila di note che salgono
export const versa=se((t,d)=>{vento(t,d,.16,[500,2600,900],{picco:.75,q:1.4});for(let i=0;i<11;i++)nota(f(SCALA[i]),t+.12+i*d*.075,.22,.075+.004*i,{tipo:'triangle',eco:.35,dove:(i%3-1)*.3})});
export const risposta=se((t,giusta)=>giusta?(vetro(f(78),t,.09,.7),vetro(f(86),t+.09,.085,.9)):nota(f(60),t,.35,.12,{tipo:'triangle',eco:.4,taglio:1200}));
export const secondo=se((t,m)=>nota(m<=3?1180:880,t,.07,m<=3?.36:.24,{tipo:'triangle',eco:.1}));
export const trofeo=se(t=>[74,78,81,86,90].forEach((n,i)=>vetro(f(n),t+.25+i*.09,.075,1.3,(i-2)*.22)));
// il motore: rombo e soffio che seguono la spinta (0-1); con 0 si spegne piano
export function motore(k){if(!A||!mot&&(!k||!pronto()))return;const t=A.currentTime;if(!mot){const s=A.createBufferSource(),b=A.createBiquadFilter(),h=A.createBiquadFilter(),gb=A.createGain(),gh=A.createGain(),g=A.createGain(),o=A.createOscillator(),go=A.createGain();s.buffer=rumore();s.loop=true;b.type='lowpass';b.frequency.value=260;b.Q.value=.8;h.type='bandpass';h.frequency.value=900;h.Q.value=.5;gb.gain.value=.62;gh.gain.value=.10;o.type='sawtooth';o.frequency.value=48;go.gain.value=.05;const lo=A.createBiquadFilter();lo.type='lowpass';lo.frequency.value=320;g.gain.value=0;
  s.connect(b).connect(gb).connect(g);s.connect(h).connect(gh).connect(g);o.connect(lo).connect(go).connect(g);g.connect(E);const e=A.createGain();e.gain.value=.12;g.connect(e).connect(R);s.start();o.start();mot={s,o,g,b,h}}
 mot.g.gain.setTargetAtTime(k*.55,t,k?.10:.22);mot.b.frequency.setTargetAtTime(180+k*620,t,.12);mot.h.frequency.setTargetAtTime(600+k*1700,t,.15);mot.o.frequency.setTargetAtTime(40+k*42,t,.15);if(!k){const m=mot;mot=null;m.s.stop(t+1.6);m.o.stop(t+1.6);m.s.onended=()=>m.g.disconnect()}}
export const passa=se((t,x)=>vento(t,.95,.36,[260,1500,240],{dove:x*1.5,verso:x*4>1?1:x*4<-1?-1:x*4,picco:.45,q:.9}));
export const arrivo=se(t=>{vento(t,1.1,.05,[1400,500,180],{picco:.15});[62,69,74,78].forEach((n,i)=>vetro(f(n),t+.08+i*.11,.07,1.9,(i-1.5)*.3))});
export const tosse=se(t=>{for(const d of[0,.10,.17]){vento(t+d,.13,.6*(1-d*2.5),[420,210,120],{picco:.15,q:.7,eco:.1});nota(150,t+d,.11,.24*(1-d*2),{tipo:'sawtooth',fino:70,eco:.05,taglio:900})}});
