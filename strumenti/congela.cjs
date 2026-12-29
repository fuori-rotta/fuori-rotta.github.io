// Fissa in dati/passate.js le spedizioni gia' uscite (fino a dopodomani), cosi' cambiando le domande il calendario resta uguale per tutti.
// VECCHIE conserva per intero le domande di quei giorni; genera.cjs poi toglie quelle rimaste identiche.
// FINO=0: solo fino a oggi (quando si tolgono domande che non devono uscire nei prossimi giorni).
// Lo lancia da solo genera.cjs prima di riscrivere le domande. Quelle gia' fissate non cambiano piu'.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const F=path.join(__dirname,'../dati/passate.js'),{delGiorno,oggi,TUTTE}=await import(pathToFileURL(path.join(__dirname,'../js/giorni.js'))),{PASSATE:P}=await import(pathToFileURL(F));let n=0;
for(const lv of['b','r','a']){P[lv]??={};for(let g=1;g<=oggi()+(process.env.FINO??2)*1;g++)if(!P[lv][g]){P[lv][g]=delGiorno(g,lv);n++}}
fs.writeFileSync(F,"// GENERATO da strumenti/congela.cjs: spedizioni gia' uscite, fissate prima di cambiare le domande.\nexport const PASSATE="+JSON.stringify(P)+';\nexport const VECCHIE='+JSON.stringify([...new Set(Object.values(P).flatMap(x=>Object.values(x).flat()))].map(i=>TUTTE[i]).filter(Boolean))+';\n');console.log('spedizioni fissate:',n)})();
