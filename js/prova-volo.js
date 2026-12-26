// Pagina di prova del volo nuovo: non fa parte del gioco e non scrive niente.
import{TAPPE,distanza}from'./spazio.js?v=23';
import{prepara,vola}from'./volo.js?v=23c';
const $=i=>document.getElementById(i),V=$('volo'),S=$('carta'),T=TAPPE.slice(0,4),PROVE={luna:[0,2],marte:[2,3],ferma:[3,3],tutto:[0,3]};let ora=0;
const area=()=>{const c=S.getBoundingClientRect(),W=innerWidth,H=innerHeight;return W>H?{x:0,y:0,w:S.offsetLeft,h:H}:{x:0,y:0,w:W,h:S.offsetTop}};
const testo=x=>{const i=Math.floor(x+1e-6),a=T[i],b=TAPPE[i+1];return x<1?Math.round(400*x)+' km':distanza(a.p+(b.p-a.p)*Math.max(0,x-i))};
function via(n){let[da,fine]=PROVE[n];if(n=='ferma')da=fine=ora;S.classList.add('via');vola({V,tappe:T,da,fine,testo,area,arrivato(){ora=fine;const t=T[fine];$('dove').textContent=n=='ferma'?'Il razzo resta fermo':fine?'Sei arrivato '+t.a:t.n;$('cosa').textContent=n=='ferma'?'Risposta sbagliata: il motore tossisce e non si avanza.':t.t;S.classList.remove('via')}}).catch(errore)}
const errore=()=>{S.classList.remove('via');$('dove').textContent='Il volo non parte';$('cosa').textContent='Controlla la connessione e ricarica la pagina.'};
S.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)via(b.dataset.v)});
prepara().then(()=>via('luna'),errore);
