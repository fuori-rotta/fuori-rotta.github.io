// Il perché di ogni risposta: prende i dati veri del paese scelto e li mette a confronto con la domanda.
// Ogni pezzo della domanda diventa una "prova" {ok, f}: f comincia con un verbo (il soggetto si aggiunge) oppure con la maiuscola.
import{PAESI,DOMANDE}from'../dati/paesi.js?v=108';
import{FATTI,LINGUE}from'../dati/fatti.js?v=108';
import{TERRITORI}from'../dati/territori.js?v=108';
import{NOMIL,FT,TE,AG}from'../dati/estero.js?v=108';
Object.assign(LINGUE,NOMIL);
const P=Object.fromEntries(PAESI.map(p=>[p.id,{...p,...FATTI[p.id],nk:p.k,id:p.id,cap:FATTI[p.id].c}]));
const num=n=>n.toLocaleString('it-IT',{useGrouping:'always'}),maiu=s=>s[0].toUpperCase()+s.slice(1);
const con=p=>p.a?p.a+(p.a.endsWith("'")?'':' ')+p.n:p.n,di=p=>({il:'del ',lo:'dello ',la:'della ',"l'":"dell'",i:'dei ',gli:'degli ',le:'delle '}[p.a]||'di ')+p.n;
const tanti=p=>['i','gli','le'].includes(p.a),donna=p=>p.a=='la'||p.a=='le'||(p.a!='il'&&p.a!='lo'&&p.a!='gli'&&p.a!='i'&&/a$/.test(p.n)&&p.n!='Vanuatu');
// il verbo si accorda con il paese: "ha" / "hanno", "è attraversato" / "sono attraversate"
const PL={ha:'hanno','è':'sono',fa:'fanno',usa:'usano',guida:'guidano',faceva:'facevano',confina:'confinano',affaccia:'affacciano',trova:'trovano',misura:'misurano',inizia:'iniziano',finisce:'finiscono',sta:'stanno',arriva:'arrivano',raccoglie:'raccolgono',divide:'dividono',produce:'producono',estrae:'estraggono',porta:'portano',manca:'mancano',incontra:'incontrano',sorvola:'sorvolano',nasconde:'nascondono',pesca:'pescano',alleva:'allevano',spende:'spendono',festeggia:'festeggiano','può':'possono','ha,':'hanno,'};
const accorda=(p,t)=>{const w=t.split(' ');for(let i=0;i<Math.min(w.length,3);i++)if(PL[w[i]]){const e=w[i]=='è';if(tanti(p))w[i]=PL[w[i]];if(e)for(let j=i+1;j<w.length&&j<i+4;j++)if(w[j]=='stato,'){w[j]=donna(p)?tanti(p)?'state,':'stata,':tanti(p)?'stati,':'stato,';break}else if(/^(attraversato|bagnato|stato|fatto|corto|diventato|nato|andato|arrivato|entrato|candidato|piccolo|tranquillo)$/.test(w[j])){w[j]=w[j].slice(0,-1)+(donna(p)?tanti(p)?'e':'a':tanti(p)?'i':'o');if(w[j+1]=='indipendente'&&tanti(p))w[j+1]='indipendenti';if(!/^stat/.test(w[j])&&w[j+1]!='o')break}else if(w[j]=='grande'){if(tanti(p))w[j]='grandi';break};break}const f=w.join(' ');if(!tanti(p))return f;const g=donna(p)?'lunghe':'lunghi';return f.replace(/\b(un|una) (suo|sua)\b/g,'$1 loro').replace(/\b(tutto|tutta) su[oa]\b/g,'$1 loro').replace(/\bi suoi\b/g,'i loro').replace(/\b(della|la) sua\b/g,'$1 loro').replace(', o ha avuto',', o hanno avuto').replace('perché è lungo','perché sono '+g)};
const elenco=(a,max=8)=>{if(a.length==max+1)max++;const r=a.slice(0,max),n=a.length-r.length;return n>0?r.join(', ')+` e altri ${n}`:r.length>1?r.slice(0,-1).join(', ')+' e '+r.at(-1):r[0]||''};
const cifre=n=>{const v=+n.toPrecision(3);return v>=1e6?num(+(v/1e6).toPrecision(3))+(v==1e6?' milione':' milioni'):num(v)};
const gente=n=>{const c=cifre(n);return`circa ${c}${/milion/.test(c)?' di':''} abitanti`},spazio=n=>`circa ${num(n<10?n:+n.toPrecision(3))} km²`;
const norma=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),capN=c=>norma(c.replace(/^(L'|La |Il )(?=Avana|Valletta|Cairo)/,''));
const DOVE={Europa:'in Europa',Asia:'in Asia',Africa:'in Africa',America:'nelle Americhe',Oceania:'in Oceania'};
const cento=n=>(n==8||n==11||(n>79&&n<90)?"l'":'il ')+n+'%';
const LIM={ITA:302000,SIC:25700};

// --- territori (Curaçao, Groenlandia...): in partita contano da soli e anche come il paese a cui appartengono, basta che una delle due sia vera ---
const TT=Object.fromEntries(TERRITORI.map(t=>[t.id,{...t,...FT[t.id],c:t.c,cap:FT[t.id].c,x:FT[t.id].x.map(n=>n??NaN)}]));
// quanto vale un territorio che risponde giusto da solo: i piu' conosciuti un po' meno
const NOTO={GRL:2,PRI:2,HKG:2,GIB:3,BMU:3,MAC:3,CUW:3,ABW:3,FRO:3,PYF:3};
const cerca=(id,t)=>{const o=TE[id];for(const k in o)if(k.includes(t))return[o[k]];return null};
// q domanda, id paese, t territorio toccato. Restituisce {l: rarita' o null, m: 'p' vale il paese, 't' vale il territorio da solo, 'i' vale il paese insieme ai suoi territori}
export function giusta(q,id,t){const k=id?q.ok.indexOf(id):-1;if(k>=0)return{l:q.liv[k],m:'p'};if(t&&cerca(q.id,t))return{l:NOTO[t]??4,m:'t'};if(id&&AG[q.id]?.[id])return{l:4,m:'i'};return{l:null,m:'p'}}

// --- prove ---
const chiede=(ok,x)=>ok?`, ${x}`:`: la domanda chiedeva ${x}`;
const luogo=(p,c)=>({ok:p.k.includes(c),f:`si trova ${p.k.map(k=>DOVE[k]).join(' e ')}${p.k.includes(c)?'':`, non ${DOVE[c]}`}`});
const mare=(p,si)=>({ok:!!p.s==si,f:p.s?'ha il mare':`non ha il mare${['KAZ','TKM','AZE'].includes(p.id)?' (il Caspio conta come lago)':''}`});
const isola=p=>({ok:!!p.i,f:p.i?'è fatto solo di isole':'non è fatto solo di isole'});
const abitanti=(p,f,x)=>({ok:f(p.p),f:p.p?`ha ${gente(p.p)}${chiede(f(p.p),x)}`:'non ha abitanti stabili'});
const area=(p,f,x)=>({ok:f(p.m),f:`misura ${spazio(p.m)}${chiede(f(p.m),x)}`});
const densi=(p,f,x)=>{const d=p.p/p.m;return{ok:f(d),f:!d?'non ha abitanti stabili':`ha circa ${d<10?num(+d.toFixed(1)):num(Math.round(d))} abitanti per km²${chiede(f(d),x)}`}};
const vicini=p=>p.v.length?elenco(p.v.map(i=>P[i].n)):'';
const confina=(p,x)=>{const ok=p.v.includes(x.id);return{ok,f:ok?`confina con ${con(x)}`:p.v.length?`non confina via terra con ${con(x)}. Confini: ${vicini(p)}`:'non confina via terra con nessuno'}};
const quanti=(p,f,x)=>{const n=p.v.length,ok=f(n);return{ok,f:(n?`confina con ${n==1?'un solo paese':n+' paesi'} (${vicini(p)})`:'non confina via terra con nessuno')+(ok?'':chiede(ok,x))}};
const membro=(p,k,t)=>{const ok=p.e.includes(k);return{ok,f:(ok?'':'non ')+t}};
const colore=(p,c,soglia,vuole=true)=>{const n=p.b[c]||0,ha=n>=soglia,ok=ha==vuole;return{ok,f:ha?`ha il ${c} nella bandiera`:n>=.1&&n<soglia?`ha il ${c} solo in un dettaglio minuscolo della bandiera`:`non ha il ${c} nella bandiera`}};
const tinte=p=>Object.keys(p.b).filter(c=>p.b[c]>=.8&&c!='grigio').sort((a,b)=>p.b[b]-p.b[a]),COL='Colori della sua bandiera: ';
const LN={spa:'lo spagnolo',fra:'il francese',por:'il portoghese',ara:"l'arabo",eng:"l'inglese",deu:'il tedesco',ita:"l'italiano",nld:"l'olandese",rus:'il russo',swa:'lo swahili'};
const lingua=(p,k)=>{const ok=p.l.includes(k),n=[...new Set(p.l.map(l=>LINGUE[l]))];return{ok,f:`${ok?'ha':'non ha'} ${LN[k]} tra le lingue ufficiali o di lavoro. ${n.length>1?'Lingue':'Lingua'}: ${elenco(n,6)}`}};
const capitale=(p,f,dice)=>{const s=p.cap.find(f),ok=!!s;return{ok,f:p.cap.length>1&&!ok?`Le capitali sono ${elenco(p.cap)}: ${dice(null)}`:`La capitale è ${s||p.cap[0]}: ${dice(s||p.cap[0])}`}};
const iniziale=(p,l)=>{const c=norma(p.n)[0];return{ok:c==l,f:`Il nome italiano è ${p.n}: inizia per ${c}`}};
const capIni=(p,l)=>capitale(p,c=>capN(c)[0]==l,c=>c?`inizia per ${capN(c)[0]}`:`nessuna inizia per ${l}`);
const KM=(a,b)=>{const r=Math.PI/180,h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const strada=n=>num(n<1000?Math.round(n/10)*10:Math.round(n/50)*50);
const citta=p=>p.cap[0],gradi=(p,da)=>{const k=(p.x[0]-da)*111.2;return[strada(Math.abs(k)),k>=0?'nord':'sud']};
const lato=(p,x,su)=>{const d=p.x[0]-x.x[0],ok=su?d>-.15:d<.15,[k,v]=gradi(p,x.x[0]);return{ok,f:`${citta(p)} è ${Math.abs(d)<.15?'quasi alla stessa altezza':`circa ${k} km più a ${v}`} di ${citta(x)}`}};
const emisfero=(p,su)=>{const n=p.x[0]>0;return{ok:n==su,f:`${citta(p)} è circa ${strada(Math.abs(p.x[0])*111.2)} km a ${n?'nord':'sud'} dell'equatore`}};
const simile=(p,x,k,dico)=>{const r=p[k]/x[k],ok=r>.795&&r<1.255,d=Math.round(Math.abs(r-1)*100),v=k=='m'?spazio(p.m):gente(p.p),u=k=='m'?spazio(x.m):cifre(x.p);
 const c=r>=2?`circa ${num(+r.toPrecision(2))} volte ${con(x)}`:d<1?`quasi come ${con(x)}`:`${cento(r<1?Math.min(d,99):d)} in ${r>1?'più':'meno'} ${di(x)}`;return{ok,f:`${dico} ${v}, ${c} (${u.replace('circa ','')})${ok?'':r>1?'. Si poteva arrivare al massimo a un quarto in più':'. Si poteva scendere al massimo di un quinto'}`}};

// domande con due o più condizioni o con un numero: codice della domanda -> prove
const SOLE={
 p100:p=>[abitanti(p,n=>n>1e8,'più di 100 milioni')],p50100:p=>[abitanti(p,n=>n>5e7&&n<1e8,'tra 50 e 100 milioni')],p1:p=>[abitanti(p,n=>n<1e6,'meno di un milione')],p02:p=>[abitanti(p,n=>n<2e5,'meno di 200.000')],p005:p=>[abitanti(p,n=>n<5e4,'meno di 50.000')],
 a1m:p=>[area(p,n=>n>1e6,'più di un milione di km²')],a2m:p=>[area(p,n=>n>2e6,'più di 2 milioni di km²')],a1k:p=>[area(p,n=>n<1000,'meno di mille km²')],
 vuoto:p=>[densi(p,n=>n<10,'meno di 10')],pieno:p=>[densi(p,n=>n>400,'più di 400')],
 nomaregr:p=>[mare(p,false),area(p,n=>n>LIM.ITA,"più dell'Italia (302.000)")],nomarepic:p=>[mare(p,false),area(p,n=>n<41200,'meno della Svizzera (41.300)')],
 grpochi:p=>[area(p,n=>n>LIM.ITA,"più dell'Italia (302.000)"),abitanti(p,n=>n<1e7,'meno di 10 milioni')],pictanti:p=>[area(p,n=>n<301000,"meno dell'Italia (302.000)"),abitanti(p,n=>n>2e7,'più di 20 milioni')],
 isgr:p=>[isola(p),abitanti(p,n=>n>1e7,'più di 10 milioni')],isvuote:p=>[isola(p),abitanti(p,n=>n<1.5e5,'meno di 150.000')],
 c7:p=>[quanti(p,n=>n>=7,'almeno 7 paesi')],c0:p=>p.id=='CYP'?[{ok:false,f:'confina con le basi militari britanniche sulla sua isola'}]:[{ok:!p.v.length,f:p.v.length?`confina con ${vicini(p)}`:'non confina via terra con nessuno'}],
 eq5:p=>[{ok:Math.abs(p.x[0])<5.5,f:emisfero(p,true).f+chiede(Math.abs(p.x[0])<5.5,'meno di 600 km')}],
 lat41:p=>{const d=p.x[0]-41.9,ok=Math.abs(d)<2.55,[k,v]=gradi(p,41.9);return[{ok,f:`${citta(p)} è circa ${k} km più a ${v} di Roma${chiede(ok,'al massimo 280 km')}`}]},
 lat40e:p=>[luogo(p,'America'),{ok:Math.abs(p.x[0])<23.5,f:`${citta(p)} è ${Math.abs(p.x[0])<23.5?'':'fuori dai'+' due tropici'}${Math.abs(p.x[0])<23.5?'tra i due tropici':''}`}],
 cugual:p=>{const n=norma(p.n)[0],s=p.cap.find(c=>capN(c)[0]==n);return[{ok:!!s,f:`${p.n} inizia per ${n}, la capitale ${s||p.cap[0]} per ${capN(s||p.cap[0])[0]}`}]},
 cduep:p=>[capitale(p,c=>/[ -]/.test(c.replace(/^(La|Il) /,'')),c=>c&&/[ -]/.test(c.replace(/^(La|Il) /,''))?'ha più di una parola':'è una parola sola')],
 noue:p=>[luogo(p,'Europa'),{ok:!p.e.includes('ue'),f:(p.e.includes('ue')?'':'non ')+"fa parte dell'Unione europea"}],
 uenoe:p=>[membro(p,'ue',"fa parte dell'Unione europea"),{ok:!p.e.includes('euro'),f:p.e.includes('euro')?"usa l'euro":`non usa l'euro. Moneta: ${elenco(p.v2,3)}`}],
 natonoue:p=>[membro(p,'nato','fa parte della NATO'),{ok:!p.e.includes('ue'),f:(p.e.includes('ue')?'':'non ')+"fa parte dell'Unione europea"}],
 uere:p=>[membro(p,'ue',"fa parte dell'Unione europea"),membro(p,'re','ha un re, una regina o un granduca')],
 euro:p=>[{ok:p.e.includes('euro'),f:p.e.includes('euro')?"usa l'euro":`non usa l'euro. Moneta: ${elenco(p.v2,3)}`}],
 'b-nero':p=>[colore(p,'nero',2)],'b-noro':p=>[colore(p,'rosso',.4,false)],'b-nobi':p=>[colore(p,'bianco',.4,false),colore(p,'blu',.4,false)],
 'b-vb':p=>[colore(p,'verde',1),colore(p,'blu',1)],'b-ng':p=>[colore(p,'nero',1),colore(p,'giallo',1)],'b-nv':p=>[colore(p,'nero',1),colore(p,'verde',1)],'b-gb':p=>[colore(p,'giallo',1),colore(p,'blu',1)]};
for(const[k,c,m]of[['rosso','rosso',66],['blu','blu',66],['verde','verde',48]])SOLE['b-'+k]=p=>{const n=p.b[c]||0;return[{ok:n>=m,f:n>=1?`ha una bandiera con circa ${cento(Math.round(n))} di ${c}${chiede(n>=m,m==66?'almeno due terzi':'almeno metà')}`:`non ha il ${c} nella bandiera`}]};
for(const k of['rb','bb','rbb','vgr','due','vbr','cinque'])SOLE['b-'+k]=p=>{const t=tinte(p),k1=[...t].sort().join(),V={rb:'bianco,rosso',bb:'bianco,blu',rbb:'bianco,blu,rosso',vgr:'giallo,rosso,verde',vbr:'bianco,rosso,verde'}[k];return[{ok:V?k1==V:k=='due'?t.length==2:t.length>=5,f:COL+elenco(t)}]};
for(const[k,c]of[['pacam','America'],['atlaf','Africa'],['indaf','Africa']])SOLE[k]=(p,q)=>[luogo(p,c),{ok:q.ok.includes(p.id),f:(q.ok.includes(p.id)?'':'non ')+q.t.split(' e ').at(-1)}];

// domande "che si trova in ... e ..."
const DUE={
 nomare:p=>mare(p,false),mare:p=>mare(p,true),isola,
 piccolo:p=>area(p,n=>n<25800,'meno della Sicilia (25.700)'),grande:p=>area(p,n=>n>LIM.ITA,"più dell'Italia (302.000)"),medio:p=>area(p,n=>n>25600&&n<301000,'tra la Sicilia (25.700) e l\'Italia (302.000)'),
 p1:p=>abitanti(p,n=>n<1e6,'meno di un milione'),p5:p=>abitanti(p,n=>n<5e6,'meno di 5 milioni'),p510:p=>abitanti(p,n=>n>=5e6&&n<=15e6,'tra 5 e 15 milioni'),p20:p=>abitanti(p,n=>n>2e7,'più di 20 milioni'),p40:p=>abitanti(p,n=>n>4e7,'più di 40 milioni'),
 vuoto:p=>densi(p,n=>n<30,'meno di 30'),pieno:p=>densi(p,n=>n>196,"più dell'Italia (195)"),
 re:p=>membro(p,'re','ha un re, un principe o un sultano'),sin:p=>membro(p,'sinistra','guida a sinistra'),
 sud:p=>emisfero(p,false),nord:p=>emisfero(p,true),
 c1:(p,q)=>{const s=['DNK','CAN'].includes(p.id);return s?{ok:true,f:'confina con un solo paese, isolotti e territori lontani a parte'}:quanti(p,n=>n==1,'un solo paese')},c5:p=>quanti(p,n=>n>=5,'almeno 5 paesi')};

function prove(p,q){const i=q.id,m=i.split('-'),x=P[m[1]];
 if(SOLE[i])return SOLE[i](p,q);
 if(m[0]=='due'&&x)return[confina(p,x),confina(p,P[m[2]])];
 if(m[0]=='conf')return[confina(p,x)];if(m[0]=='confm')return[confina(p,x),mare(p,false)];if(m[0]=='confs')return[confina(p,x),mare(p,true)];
 if(m[0]=='come')return[simile(p,x,'m','misura')];if(m[0]=='popo')return[simile(p,x,'p','ha')];
 if(m[0]=='piup')return[abitanti(p,n=>n>x.p*.99,`più ${di(x)} (${cifre(x.p)})`)];if(m[0]=='piua')return[area(p,n=>n>x.m,`più ${di(x)} (${num(+x.m.toPrecision(3))})`)];if(m[0]=='mena')return[area(p,n=>n<x.m,`meno ${di(x)} (${num(+x.m.toPrecision(3))})`)];
 if(m[0]=='vic'){const k=KM(x.x,p.x),ok=k<m[2]*1.02;return[{ok,f:`${citta(p)} è a circa ${strada(k)} km da ${citta(x)}${chiede(ok,`meno di ${num(+m[2])} km`)}`}]}
 if(m[0]=='lon'){const k=KM(P.ITA.x,p.x),ok=k>m[1]*.98;return[{ok,f:`${citta(p)} è a circa ${strada(k)} km da Roma${chiede(ok,`più di ${num(+m[1])} km`)}`}]}
 if((m[0]=='nord'||m[0]=='sud')&&x)return[lato(p,x,m[0]=='nord')];
 if(m[0]=='ini')return[iniziale(p,m[1])];if(m[0]=='cap')return[capIni(p,m[1])];
 if(m[0]=='clett')return[capitale(p,c=>/^\p{L}+$/u.test(c)&&c.length==m[1],c=>!c?`nessuna ha ${m[1]} lettere`:/^\p{L}+$/u.test(c)?`ha ${c.length} lettere`:'ha più di una parola')];
 if(m[0]=='lett')return[{ok:/^\p{L}+$/u.test(p.n)&&p.n.length==m[1],f:/^\p{L}+$/u.test(p.n)?`Il nome italiano è ${p.n}: ha ${p.n.length} lettere`:`Il nome italiano è ${p.n}: non è una parola sola`}];
 if(m[0]=='con'){const ok=norma(p.n).includes(m[1]);return[{ok,f:`Il nome italiano è ${p.n}: la ${m[1]} ${ok?'c\'è':'non c\'è'}`}]}
 if(m[0]=='fine'){const n=norma(p.n);return[{ok:n.endsWith(m[1]),f:`Il nome italiano è ${p.n}: finisce per ${n.slice(-m[1].length)}`}]}
 if(m[0]=='lin'&&LN[m[1]])return[lingua(p,m[1])];
 if(m[0]=='val')return[{ok:q.ok.includes(p.id),f:`Moneta: ${elenco(p.v2,4)}`}];
 if(DOVE[m[1]]){const c=luogo(p,m[1]),k=m[0];let a=DUE[k]?.(p,q);
  if(!a&&/^ini.$/.test(k))a=iniziale(p,k[3]);if(!a&&/^cap.$/.test(k))a=capIni(p,k[3]);if(!a&&/^lin.../.test(k))a=lingua(p,k.slice(3));if(!a&&/^col/.test(k))a=colore(p,k.slice(3),1);
  if(a)return[c,a]}
 return null}
for(const p of Object.values(P)){p.v2=FATTI[p.id].v;p.v=PAESI.find(x=>x.id==p.id).v}

// --- il testo enciclopedico per le risposte giuste: si carica in sottofondo, senza bloccare il gioco ---
let S=null;export const pronto=import('../dati/sapere.js?v=108').then(m=>{S=m.SAPERE},()=>{});
const NOME=0,BAND=1,CAP=2,TERRA=3,CHI={GBR:['i britannici','britannica'],FRA:['i francesi','francese'],ESP:['gli spagnoli','spagnola'],PRT:['i portoghesi','portoghese'],BEL:['i belgi','belga'],NLD:['gli olandesi','olandese'],AUS:['gli australiani','australiana'],NZL:['i neozelandesi','neozelandese'],ZAF:['i sudafricani','sudafricana']};
// l'origine del nome va annunciata: "Viene dal fiume Indo" da solo non si capisce
const origine=t=>'Origine del nome: '+(/^(Viene|Forse|Dal?|Dalla|Dall'|Dai|Dagli|Significa|Il|La|Lo|Un|Una|È|È|Come|Prende|Porta|Era|Unisce|I|Per|Sta|Secondo|Compare|Inventato|Si|Incerta:?|Incerta,|Nella|Sette|Fu)(?= )|^(Dall'|L'orig)/.test(t)?t[0].toLowerCase()+t.slice(1):t);
const governo=(p,come)=>{const c=S.c[p.id];if(!c)return'';const[chi,agg]=CHI[c[0]],[,a]=c;return['CAN','AUS','NZL','ZAF'].includes(p.id)?`Era una colonia ${agg}, autonoma dal ${a}${come?', e '+come:''}.`:['TON','BRN','MDV'].includes(p.id)?`Fu un protettorato britannico fino al ${a}${come?', e '+come:''}.`:`${maiu(chi)} governarono qui fino al ${a}${come?', e '+come:''}.`};
// restituisce [testo, vero se il testo basta da solo senza ripetere la domanda]
export function sapere(q,p){if(!S)return['',false];const t=[...S.p[p.id]],i=q.id,m=i.split('-');t[NOME]=origine(t[NOME]);
 if(q.r){const v=q.r.find(x=>x[0].split(' ').includes(p.id))?.[1];return[q.s==18?t[BAND]:q.s==19?t[TERRA]:q.s==20?t[CAP]:q.s==21||q.s==22?t[NOME]:S.i[v]||'',true]}
 const dk=S.d[i]?i:Object.keys(S.d).find(k=>k.includes(' ')&&q.t.startsWith(k)),d=k=>S.d[k]?.[p.id]?[S.d[k][p.id].replace(/ \+$/,()=>S.d[k]['*']?' '+S.d[k]['*']:''),true]:S.d[k]?.['*']?[S.d[k]['*'],false]:null;
 if(m[0]=='lin'||/^lin...$/.test(m[0])){const k=m[0]=='lin'?m[1]:m[0].slice(3);return d('lin-'+k)||[governo(p,`con loro arrivò ${LN[k]}`),false]}
 if(i=='sinistra'||m[0]=='sin')return d('sinistra')||[governo(p,'con loro arrivò la guida a sinistra'),false];
 if(i=='commonwealth')return d(i)||[governo(p)+' Il Commonwealth riunisce 56 paesi, quasi tutti ex colonie, che hanno scelto di restare in contatto.',false];
 if(i=='exspagna'||i=='exporto')return[governo(p)+' '+t[NOME],true];
 if(m[0]=='re')return d('re')||['',false];
 if(dk){const x=d(dk)||['',false];if(['atomica','nato','asean','ue','euro','urss','jugo'].includes(dk))x[1]=false;return x}
 if(m[0]=='b'||/^col/.test(m[0])||['mezzaluna','croce','jack','sole','animale','arancio'].includes(i))return[t[BAND],false];
 if(/^ini/.test(m[0])||['lett','con','fine'].includes(m[0])||['consonante','doppi','stan','land','santo','stessa','univoc','doppia','punti','e','isole','due','tre'].includes(i))return[t[NOME],false];
 if(/^cap/.test(m[0])||['clett','cugual','cduep','vic','lon','nord','sud','lat41','lat40e','eq5'].includes(m[0]))return[t[CAP],false];
 return[t[TERRA],false]}
// vero se la curiosità ripete quello che la spiegazione ha già detto
const parole=s=>new Set(norma(s).match(/[A-Z]{5,}|\d{2,}/g)||[]);
export const ripete=(curio,t)=>{const a=[...parole(curio)],b=parole(t),n=a.filter(w=>b.has(w)||[...b].some(x=>x.slice(0,5)==w.slice(0,5))).length;return n>=2&&n/a.length>=.4};

// --- risposta sbagliata con cinque indizi: c'era andato vicino? altrimenti, per cosa e' famoso quel paese ---
const AMBITO={8:'cibo',9:'musica',10:'film e cartoni',11:'giochi',12:'sport',13:'animali',14:'posti famosi',15:'invenzioni e grandi personaggi',16:'feste',17:'stranezze',24:'parole',25:'storia'};
let IND=null;const indizi=()=>{if(!IND){IND={fam:{},di:{},chi:{}};for(const q of DOMANDE)if(q.r)for(const[c,t]of q.r){if(q.s==22)IND.chi[c]=t;if(AMBITO[q.s]){IND.fam[t]=q.s;if(!c.includes(' '))((IND.di[c]??={})[q.s]??=new Set).add(t)}}}return IND};
export const verso=p=>di(p).replace(/^d(i |el|ei|egli)/,(_,x)=>({'i ':'a ',el:'al',ei:'ai',egli:'agli'}[x]));
const bandiere=(q,p)=>{for(const[c]of q.r){const x=S?.b[[c,p.id].sort().join('-')];if(x)return` Ma ci sei andato vicino: quella ${di(P[c])} le somiglia. ${maiu(x)}.`}return''};
function vicino(q,p){const no=`Nessuno dei cinque indizi portava ${verso(p)}`,I=indizi();if(!S)return no+'.';
 for(const[c,t]of q.r)for(const[f,d]of S.q)if(d[p.id]&&f.some(x=>t.startsWith(x)))return`${no}, ma ci sei andato vicino. ${d[p.id]}`;
 const fam=q.s==23?q.r.map(x=>I.fam[x[1]]):[q.s],mio=I.di[p.id]||{},usa=s=>[...mio[s]||[]].filter(t=>/^(d|c|pi|il |la |in |senza |per )/.test(t)).sort((a,b)=>(S.i[b]||'').length-(S.i[a]||'').length);
 for(const s of[...fam,...Object.keys(mio)]){const L=usa(s);if(L.length){const t=L[q.id.charCodeAt(q.id.length-1)%Math.min(3,L.length)];const Pp=con(p),e=tanti(p)?'sono':'è';return`${no}. ${fam.includes(+s)?`Se parliamo di ${AMBITO[s]}, ${Pp} ${e}`:`${maiu(Pp)}, invece, ${e}`} il paese ${t}.${S.i[t]?' '+S.i[t]:''}`}}
 return no+'.'}

// spiegazione quando la risposta vale per il territorio (m='t') o per il paese con i suoi territori (m='i')
const frase=(p,q)=>{const t=q.t.replace(/^che /,'');return q.t.startsWith('che ')?`${maiu(con(p))} ${accorda(p,t)}`:`${maiu(con(p))} ${tanti(p)?'sono':'è'} tra i posti ${q.t}`};
export function percheTerritorio(q,id,t,m){
 if(m=='i'){const[k,x]=AG[q.id][id],p=P[id],T1=TT[k],mq=TERRITORI.filter(o=>o.s==id).reduce((a,o)=>a+o.m,p.m),ab=TERRITORI.filter(o=>o.s==id).reduce((a,o)=>a+o.p,p.p);
  return`${maiu(con(p))} ${tanti(p)?'comprendono':'comprende'} anche ${con(T1)}. ${x||(q.c?'':`Insieme misurano ${spazio(mq)}${/abitanti/.test(q.t)?` e hanno ${gente(ab)}: ${num(+(ab/mq).toFixed(1))} per km²`:''}.`)}`.trim()}
 const p=TT[t],[x]=cerca(q.id,t);if(x)return`${frase(p,q)}. ${x}`;
 let v=q.c?null:prove(p,q);if(v?.every(o=>o.ok)){let s=true;return v.map(o=>{if(/^\p{Lu}/u.test(o.f))return o.f+'.';const f=accorda(p,o.f.replace(/^non /,'')),y=(o.f.startsWith('non ')?'non ':'')+f,z=s?`${maiu(con(p))} ${y}.`:maiu(y)+'.';s=false;return z}).join(' ')}
 return frase(p,q)+'.'}

// q domanda, id paese scelto. Restituisce {ok, t}: t è la spiegazione
// risposta giusta: le prove che ripetono soltanto la domanda ("ha il mare", "inizia per A") si tolgono o diventano una notizia;
// restano quelle con un numero o con i nomi dei vicini
const VUOTE=/^si trova |^è fatto solo di isole$|inizia per|finisce per|: la . c'è$|: ha \d+ lettere$|è una parola sola|più di una parola|nella bandiera$|^ha un re, un|^guida a sinistra$|^si affaccia /;
const ACQUE={"sull'Atlantico":'PRT IRL ISL BRA ARG URY SUR GUY BHS ESP FRA GBR USA CAN NOR',"sul Pacifico":'JPN AUS NZL FJI PNG NRU WSM VUT KIR SLB TUV MHL TON FSM PLW RUS CHN TWN PHL IDN',"sull'Oceano Indiano":'IND BGD MDV LKA PAK AUS IDN THA MMR MYS OMN YEM IRN',"sull'Artico":'RUS NOR CAN USA',"sul Mar Giallo":'PRK KOR CHN',"sul Mar del Giappone":'PRK KOR JPN RUS',"sul mare di Timor":'TLS AUS IDN'};
function mari(p){const m=DOMANDE.filter(q=>!q.c&&!q.r&&/si affaccia su/.test(q.t)&&q.ok.includes(p.id)).map(q=>q.t.replace(/.* si affaccia /,''));for(const[k,v]of Object.entries(ACQUE))if(v.split(' ').includes(p.id)&&!m.includes(k))m.push(k);return m.filter(x=>x!='sul Mar Caspio'&&!(x=='sul Mediterraneo'&&m.includes("sull'Adriatico")&&p.id!='ITA')).slice(0,4)}
function succo(q,p,v){const o=[];for(const x of v){const f=x.f;let n=f;
 if(f=='ha il mare'){const m=/^mare-|^confs-/.test(q.id)?mari(p):[];n=m.length?'si affaccia '+(m.length>1?m.slice(0,-1).join(', ')+' e '+m.at(-1):m[0]):''}
 else if(/^non ha il mare/.test(f)){const c=/^confm-/.test(q.id);n=c?'':p.v.length==1?`sta tutto dentro ${con(P[p.v[0]])}`:'sta tra '+vicini(p)+f.slice(14)}
 else if(/^confina con /.test(f)&&/^(conf|due)/.test(q.id))n=p.v.length>1?`confina con ${p.v.length} paesi: ${elenco(p.v.map(i=>P[i].n),20)}`:f;
 else if(/ tra le lingue ufficiali/.test(f))n=f.replace(/^.*?\. /,'');
 else if(q.id=='geo-sud'||VUOTE.test(f))n='';
 if(n&&!o.some(y=>y.f==n))o.push({ok:true,f:n})}return o}
export function perche(q,id){const p=P[id],si=q.ok.includes(id),Con=maiu(con(p)),[sa]=si?sapere(q,p):['',false],poi=sa&&' '+sa;
 if(q.r){const v=q.r.find(x=>x[0].split(' ').includes(id))?.[1];
  if(q.s==18)return{ok:si,t:si?sa||'Era una delle cinque bandiere.':`La bandiera ${di(p)} è quella qui sopra: non era tra le cinque.`+(bandiere(q,p)||' '+S?.p[id][BAND])};
  if(q.s==19)return{ok:si,t:si?sa||'La sua forma era una delle cinque.':`La forma ${di(p)} non era tra le cinque.`+(S?' '+S.p[id][TERRA]:'')};
  if(q.s==20)return{ok:si,t:si?`${v} è la sua capitale.${poi}`:`La capitale è ${p.cap[0]}, che non era tra le cinque.`+(S?' '+S.p[id][CAP]:'')};
  if(q.s==21)return{ok:si,t:si?sa||'Era uno dei cinque paesi da trovare.':`Bisognava trovare ${q.r.slice(0,-1).map(x=>x[1]).join(', ')} o ${q.r.at(-1)[1]}.`+(S?' '+origine(S.p[id][NOME]):'')};
  if(q.s==22)return{ok:si,t:si?v+poi:`Nessuno dei cinque indizi parlava ${di(p)}.`+(indizi().chi[id]?` Per ${con(p)} avremmo scritto: "${indizi().chi[id]}"`:'')};
  return{ok:si,t:si?sa||`${Con} ${tanti(p)?'sono':'è'} il paese ${v}.`:vicino(q,p)}}
 const rif=q.id.match(/^(?:conf|confm|confs|due|come|popo|piup|piua|mena|vic|nord|sud)-([A-Z]{3})(?:-([A-Z]{3}))?/);
 if(!si&&(rif&&(rif[1]==id||rif[2]==id)||(q.id=='lat41'||/^(grande|pieno)-/.test(q.id))&&id=='ITA'))return{ok:false,t:`${Con} ${tanti(p)?'erano':'era'} già nella domanda: ne serviva un altro.`};
 let v=prove(p,q);
 if(v){const ok=v.every(x=>x.ok);if(!ok)v=v.filter(x=>!x.ok);else if(sa){v=succo(q,p,v);if(!v.length)return{ok,t:sa}}
  if(!ok);else if(v.length>1&&sa&&/^si trova /.test(v[0].f))v=v.slice(1);let sogg=true;return{ok,t:v.map(x=>{if(/^\p{Lu}/u.test(x.f))return x.f+'.';const f=accorda(p,x.f.replace(/^non /,''));const s=(x.f.startsWith('non ')?'non ':'')+f;const r=sogg?`${Con} ${s}.`:maiu(s)+'.';sogg=false;return r}).join(' ')+poi}}
 // elenchi: mari, monti, organizzazioni, sport... si ripete la domanda in positivo o in negativo
 if(sa)return{ok:si,t:sa};
 const nota=q.n&&!si?' '+q.n.replace(/ ?(I paesi a cavallo tra due continenti valgono in entrambi|Vale il nome in italiano, senza articolo)\./g,'').trim():'';
 if(q.c&&!si&&id=='ITA'&&/Italia\b/.test(q.t))return{ok:false,t:"L'Italia era già nella domanda: ne serviva un altro."};
 if(!si)return{ok:false,t:numeri(sbagliata(q,p))};
 const t=q.t.replace(/^che /,'');return{ok:true,t:(q.t.startsWith('che ')?`${Con} ${accorda(p,t)}.`:`${Con} ${tanti(p)?'sono':'è'} tra i paesi ${q.t}.`)+poi}}

// --- risposta sbagliata (richiesta di Massimo: mai ripetere la domanda con un "non" davanti). Nell'ordine:
// 1 com'e' davvero in quel paese (dati/sbagliate.js); 2 cosa c'e' invece li' (animali, sport, negozi...); 3 il paese giusto piu' vicino, con la sua storia
let SB=null;export const pronte=import('../dati/sbagliate.js?v=108').then(m=>{SB=m.SB},()=>{});
export const nel=p=>/^(Cuba|Cipro|Malta|Haiti|Singapore|San Marino|Taiwan|Palau|Tonga|Nauru|Vanuatu|Tuvalu|Samoa|Gibuti|Barbados|Antigua|Grenada|Dominica|Santa Lucia|Saint |São|Mauritius|Trinidad|Capo Verde|Timor|Hong Kong|Macao|Porto Rico|Curaçao|Aruba|Bermuda)/.test(p.n)?(/^[AH]/.test(p.n)?'ad ':'a ')+p.n:p.n=='Bahrein'?'in Bahrein':/^(Repubblica|Città)/.test(p.n)?'nella '+p.n:p.n=='Regno Unito'||/^Principato/.test(p.n)?'nel '+p.n:p.a=='i'?'nei '+p.n:p.a=='gli'?'negli '+p.n:p.a=='le'?(/^(Seychelles|Maldive|Bahamas|Comore|Figi|Kiribati|Isole)/.test(p.n)?'alle ':'nelle ')+p.n:'in '+p.n;
const dal=p=>{const s=con(p);return/^il /.test(s)?'dal '+p.n:/^(lo|la|le|gli|i) /.test(s)?s.replace(/^(lo|la|le) /,(_,x)=>'dal'+x+' ').replace(/^gli /,'dagli ').replace(/^i /,'dai '):/^l'/.test(s)?"dall'"+p.n:'da '+s};
function vero(q,p){const r=SB?.[q.id];if(!r)return'';const x=r[2].split(';').find(x=>x.startsWith(p.id));if(!x)return'';
 return(r[0]+x.slice(3)+r[1]).replace(/^\{La\} (.*)$/,(_,f)=>maiu(con(p))+' '+accorda(p,f)).replace('{In}',maiu(nel(p))).replace('{in}',nel(p)).replace('{da}',dal(p)).replace('{n}',p.n).replace('{cap}',p.cap[0])}
// gruppi di domande sorelle: se quel paese manca qui, si dice in quale sorella c'e'
const GRUPPI=[/^cur-(an2?|uc2?)-|^cur-pinguini$/,/^cur-ol-/,/^cur-(mcdonald$|ikea|starbucks|mo-(kfc|burger|apple|lidl)|po-ne)/,/^cur-po-tv/,/^cur-(po-co(?!l)|mo-taylor|mo-coldplay)/,/^cur-un-/,/^cur-fl-/,/^cur-po-wc/,/^cur-po-(es|or)/,/^cur-(littleitaly|torripendenti|eiffel|metro|veloci|mo-tram|legoland)$/];
// "circa 1 litri", "circa 0 metri": numeri che da soli si leggono male
const UNO={tonnellate:'una tonnellata',litri:'un litro',persone:'una persona',metri:'un metro',medici:'un medico',brevetti:'un brevetto',gradi:'un grado',miliardi:'un miliardo',veicoli:'un veicolo',si:'una si'};
const numeri=t=>t.replace(/(si|lo|se ne) (\p{L}+)no circa 0 (persone|litri)/gu,(_,a,b,c)=>c=='persone'?'lo parla meno di una persona':'non se ne beve quasi').replace(/ci sono circa 0 (medici|veicoli)/g,(_,c)=>"c'è meno di un "+(c=='medici'?'medico':'veicolo')).replace(/circa 0 miliardi/g,'meno di mezzo miliardo').replace(/è a circa 0 metri/g,'è quasi al livello del mare').replace(/(la superficie|i boschi) (è di|coprono) circa 0 km²/,(_,a)=>a=='la superficie'?'la superficie è di appena mezzo km²':'di boschi non ce ne sono').replace(/circa 0 (tonnellate|barili|passeggeri|kg|morti)/g,'quasi zero $1').replace(/è di quasi zero [^.]*/u,'è quasi zero')
 .replace(/(si|se ne|ci sono(?: in media)?|sono|parlano) ?(\p{L}*) ?circa 1 (tonnellate|litri|persone|metri|medici|brevetti|gradi|miliardi|veicoli|si)(?!\p{L})( ricaricano)?/gu,(m,a,b,c,r)=>r?`${a} ${b} circa una si ricarica`.replace('  ',' '):`${a.startsWith('ci sono')?a.replace('ci sono',"c'è"):a=='parlano'?'parla':a} ${({raccolgono:'raccoglie',producono:'produce',bevono:'beve',arrivano:'arriva'})[b]||b.replace(/ano$/,'a')} circa ${UNO[c]}`.replace('  ',' ')).replace(/circa 1 (tonnellate|litri|persone|metri|medici|brevetti|gradi|miliardi|veicoli)(?!\p{L})/gu,(_,c)=>'circa '+UNO[c]).replace(/auto nuove circa 1 si ricaricano/,'auto nuove se ne ricarica circa una');
const seme=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
function invece(q,p){const g=GRUPPI.find(r=>r.test(q.id));if(!g)return'';const a=DOMANDE.filter(x=>x!=q&&g.test(x.id)&&x.ok.includes(p.id)).sort((x,y)=>x.ok.length-y.ok.length).slice(0,14);if(!a.length)return'';
 const t=a[seme(q.id+p.id)%a.length].t;return t.startsWith('dove ')?`${maiu(nel(p))} no. Lì, però, ${t.slice(5)}.`:`${maiu(con(p))} no, però ${accorda(p,t.replace(/^che /,''))}.`}
const corto=t=>{t=t.replace(/ \+$/,'');if(t.length<=150)return t;let o='';for(const f of t.replace(/([.!?]) (?=\p{Lu}|")/gu,'$1\n').split('\n')){if(o&&(o+' '+f).length>150)break;o+=(o?' ':'')+f}return o};
const minu=t=>/^(È|Il|Lo|La|I|Gli|Le|L'|Un|Una|Uno|Un'|Sono|Nel|Nella|Nelle|Nei|Al|Alla|Alle|A|Ci|C'è|Qui|Per|Dal|Dalla|Ha|Hanno|In|Passa|Vive|Vivono|Era|Fu|Si|Circa|Solo|Due|Tre|Contando|Merito|Finora|Ne|Tra|Con|Festeggia)(?=[ ']|$)|^(L'|Un'|C'|Nell'|All'|Dell'|Dall')/.test(t)?t[0].toLowerCase()+t.slice(1):t;
function vicinoGiusto(q,p){const D=S?.d[q.id]||{},a=q.ok.filter(c=>c!=p.id&&P[c]).map(c=>[c,KM(P[c].x,p.x)]).sort((x,y)=>x[1]-y[1]);if(!a.length)return['',false];
 const c=(a.slice(0,4).find(([c])=>D[c]?.length>24)||a[0])[0],x=P[c],primo=c==a[0][0];const s=D[c]&&corto(D[c]),m=s&&minu(s);return[`${primo?`La risposta giusta più vicina ${tanti(x)?'erano':'era'}`:`Tra le risposte giuste più vicine ${tanti(x)?"c'erano":"c'era"}`} ${con(x)}${!s?'.':m==s||m.includes(': ')?'. '+s:': '+m}`,!!s]}
function sbagliata(q,p){const gen=S?.d[q.id]?.['*']||'',quasi=S?.d[q.id]?.['-'+p.id],v=vero(q,p)||(quasi?`${maiu(con(p))} non ${tanti(p)?'andavano':'andava'} bene. ${maiu(quasi)}`:''),piu=t=>gen&&(t+gen).length<250?t+' '+gen:t;
 if(v)return(/Guyana francese/.test(v)?t=>t:piu)((quasi?'Ci sei andato vicino. ':'')+v);
 const i=invece(q,p),[z,suo]=vicinoGiusto(q,p);if(i)return(i+' '+z).length<250?i+' '+z:i;
 const no=/\bnon\b/i.test(q.t)?`${maiu(con(p))} non ${tanti(p)?'erano':'era'} tra le risposte giuste.`:q.t.startsWith('dove ')?maiu(nel(p))+' no.':maiu(con(p))+' no.',t=no+' '+z;return suo?t:piu(t)}

export{TE,AG,TT,prove};
