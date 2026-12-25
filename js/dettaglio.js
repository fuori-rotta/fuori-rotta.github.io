// Lavoratore in sottofondo: prepara la mappa dettagliata senza bloccare il gioco.
import{costruisci}from'./geometria.js?v=15';
onmessage=async({data:ordine})=>{for(const[f,o]of[['dettaglio',ordine],['acque',null]])try{const r=await fetch(new URL('../dati/'+f+'.json?v=15',import.meta.url));if(!r.ok)throw Error(f+' '+r.status);const g=costruisci(await r.json(),o);postMessage(g,['pos','num','idx','pts','inizi','seg','tipo'].map(k=>g[k].buffer))}catch(e){postMessage({errore:String(e)})}};
