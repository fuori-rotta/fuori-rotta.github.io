// Da lanciare a OGNI modifica, prima del commit: node strumenti/app.cjs <versione>
// Mette ?v=<versione> dappertutto e aggiorna in sw.js l'elenco dei file e le loro impronte.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..'),v=+process.argv[2];if(!(v>0))throw 'scrivi il numero di versione';
const l=d=>fs.readdirSync(path.join(R,d)).filter(f=>fs.statSync(path.join(R,d,f)).isFile()).sort().map(f=>d+'/'+f),leggi=f=>fs.readFileSync(path.join(R,f));
for(const f of['index.html','style.css',...l('js')]){const a=leggi(f)+'',b=a.replace(/\?v=\d+/g,'?v='+v);if(a!=b)fs.writeFileSync(path.join(R,f),b)}
const img=[...l('img').filter(f=>!/app-|card/.test(f)),...l('img/volo')],tappe=l('img/astri').filter(f=>!/astri\/([sp]-|nana\.|pulsar|magnetar|quasar|centro|prima\.|resto)/.test(f)||/centro/.test(f)),cielo=[...l('img/cielo'),...l('img/mondi'),...l('img/animali')],band=l('bandiere'),mappa=l('dati').filter(f=>/\.(map|webp)$/.test(f)),font=l('fonts');
// gli iPhone con iOS prima del 16.4 non capiscono (?<= e (?<! : basta uno e il gioco non parte (successo nella v44)
for(const f of[...l('js'),'sw.js'])if(/\(\?<[=!]/.test(leggi(f)+''))throw f+': (?<= blocca gli iPhone vecchi';
const imp=a=>{const h=crypto.createHash('sha1');for(const f of a)h.update(f).update(leggi(f));return h.digest('hex').slice(0,8)};
const pesa=/dettaglio|acque|rilievo-fine/,BASE=['','style.css',...l('js'),...l('dati').filter(f=>f.endsWith('.js')),...font,...img,...mappa.filter(f=>!pesa.test(f))],RESTO=[...mappa.filter(f=>pesa.test(f)),...band,...tappe];
const riga=`const N=${v},F=${JSON.stringify({mappa:imp(mappa),bandiere:imp(band),img:imp([...font,...img,...tappe,...cielo])})},BASE=${JSON.stringify(BASE)},RESTO=${JSON.stringify(RESTO)};`;
const s=leggi('sw.js')+'';if(!/^const N=.*$/m.test(s))throw 'sw.js';fs.writeFileSync(path.join(R,'sw.js'),s.replace(/^const N=.*$/m,()=>riga));
const kb=a=>Math.round(a.filter(Boolean).reduce((t,f)=>t+leggi(f).length,0)/1024)+' KB';console.log('versione',v,'| subito',BASE.length,'file',kb(BASE),'| con l\'app installata altri',RESTO.length,'file',kb(RESTO));
