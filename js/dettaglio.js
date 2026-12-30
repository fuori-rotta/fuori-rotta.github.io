// Lavoratore in sottofondo: legge la mappa dettagliata senza bloccare il gioco.
import{leggi}from'./geometria.js?v=109';
onmessage=async()=>{for(const f of['dettaglio','acque'])try{const r=await fetch(new URL('../dati/'+f+'.map?v=109',import.meta.url));if(!r.ok)throw Error(f+' '+r.status);const g=leggi(await r.arrayBuffer());postMessage(g,['pos','num','idx','pts','inizi','seg','tipo'].map(k=>g[k].buffer))}catch(e){postMessage({errore:String(e)})}};
