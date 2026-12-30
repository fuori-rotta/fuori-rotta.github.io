// pagina di prova: con ?satelliti si vede solo il decollo dall'Italia fino ai satelliti, senza giocare. Non salva niente.
import*as V from'./spazio.js?v=101';
import*as G from'./globo.js?v=101';
const area=()=>innerWidth>innerHeight?{x:innerWidth*.4,y:0,w:innerWidth*.6,h:innerHeight}:{x:0,y:0,w:innerWidth,h:innerHeight*.6};
export function prova(){const B=document.body,d=document.createElement('div');d.id='prova';
 d.style.cssText=`position:fixed;left:${innerWidth>innerHeight?22:50}%;bottom:max(1.2rem,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:90;display:flex;flex-direction:column;gap:.7rem;width:min(19rem,${innerWidth>innerHeight?38:86}vw)`;
 d.innerHTML='<button class="btn pieno">Fai partire il razzo</button><button class="btn vuoto">Vai al gioco</button>';B.append(d);
 const[a,g]=d.children;B.dataset.vista='fine';B.dataset.fase='volo';
 g.onclick=()=>{location.href=location.pathname};
 a.onclick=async()=>{a.disabled=true;try{await V.preparaVicino()}catch{}a.disabled=false;d.style.display='none';B.dataset.fase='volo';const mondo=G.regia('ITA');
  V.decolla(area,()=>{a.textContent='Rivedi';d.style.display='flex'},{l:3,voci:V.FERMATE.map(()=>['Italia',85,'#ff8a3d']),mondo,inquadra:G.inquadra})}}
