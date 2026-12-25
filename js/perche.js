// Il perché di ogni risposta: prende i dati veri del paese scelto e li mette a confronto con la domanda.
// Ogni pezzo della domanda diventa una "prova" {ok, f}: f comincia con un verbo (il soggetto si aggiunge) oppure con la maiuscola.
import{PAESI}from'../dati/paesi.js?v=9';
import{FATTI,LINGUE}from'../dati/fatti.js?v=9';
const P=Object.fromEntries(PAESI.map(p=>[p.id,{...p,...FATTI[p.id],nk:p.k,id:p.id,cap:FATTI[p.id].c}]));
const num=n=>n.toLocaleString('it-IT',{useGrouping:'always'}),maiu=s=>s[0].toUpperCase()+s.slice(1);
const con=p=>p.a?p.a+(p.a.endsWith("'")?'':' ')+p.n:p.n,di=p=>({il:'del ',lo:'dello ',la:'della ',"l'":"dell'",i:'dei ',gli:'degli ',le:'delle '}[p.a]||'di ')+p.n;
const tanti=p=>['i','gli','le'].includes(p.a),donna=p=>p.a=='la'||p.a=='le'||(p.a!='il'&&p.a!='lo'&&p.a!='gli'&&p.a!='i'&&/a$/.test(p.n)&&p.n!='Vanuatu');
// il verbo si accorda con il paese: "ha" / "hanno", "è attraversato" / "sono attraversate"
const PL={ha:'hanno','è':'sono',fa:'fanno',usa:'usano',guida:'guidano',faceva:'facevano',confina:'confinano',affaccia:'affacciano',trova:'trovano',misura:'misurano',inizia:'iniziano',finisce:'finiscono',sta:'stanno',arriva:'arrivano'};
const accorda=(p,t)=>{const w=t.split(' ');for(let i=0;i<Math.min(w.length,3);i++)if(PL[w[i]]){const e=w[i]=='è';if(tanti(p))w[i]=PL[w[i]];if(e)for(let j=i+1;j<w.length&&j<i+4;j++)if(/^(attraversato|bagnato|stato|fatto)$/.test(w[j]))w[j]=w[j].slice(0,-1)+(donna(p)?tanti(p)?'e':'a':tanti(p)?'i':'o');break}return w.join(' ')};
const elenco=(a,max=8)=>{if(a.length==max+1)max++;const r=a.slice(0,max),n=a.length-r.length;return n>0?r.join(', ')+` e altri ${n}`:r.length>1?r.slice(0,-1).join(', ')+' e '+r.at(-1):r[0]||''};
const cifre=n=>{const v=+n.toPrecision(3);return v>=1e6?num(+(v/1e6).toPrecision(3))+(v==1e6?' milione':' milioni'):num(v)};
const gente=n=>{const c=cifre(n);return`circa ${c}${/milion/.test(c)?' di':''} abitanti`},spazio=n=>`circa ${num(n<10?n:+n.toPrecision(3))} km²`;
const norma=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),capN=c=>norma(c.replace(/^(L'|La |Il )(?=Avana|Valletta|Cairo)/,''));
const DOVE={Europa:'in Europa',Asia:'in Asia',Africa:'in Africa',America:'nelle Americhe',Oceania:'in Oceania'};
const cento=n=>(n==8||n==11||(n>79&&n<90)?"l'":'il ')+n+'%';
const LIM={ITA:302000,SIC:25700};

// --- prove ---
const chiede=(ok,x)=>ok?`, ${x}`:`: la domanda chiedeva ${x}`;
const luogo=(p,c)=>({ok:p.k.includes(c),f:`si trova ${p.k.map(k=>DOVE[k]).join(' e ')}${p.k.includes(c)?'':`, non ${DOVE[c]}`}`});
const mare=(p,si)=>({ok:!!p.s==si,f:p.s?'ha il mare':`non ha il mare${['KAZ','TKM','AZE'].includes(p.id)?' (il Caspio conta come lago)':''}`});
const isola=p=>({ok:!!p.i,f:p.i?'è fatto solo di isole':'non è fatto solo di isole'});
const abitanti=(p,f,x)=>({ok:f(p.p),f:`ha ${gente(p.p)}${chiede(f(p.p),x)}`});
const area=(p,f,x)=>({ok:f(p.m),f:`misura ${spazio(p.m)}${chiede(f(p.m),x)}`});
const densi=(p,f,x)=>{const d=p.p/p.m;return{ok:f(d),f:`ha circa ${d<10?num(+d.toFixed(1)):num(Math.round(d))} abitanti per km²${chiede(f(d),x)}`}};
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

const NOMI={18:'La sua bandiera',19:'La sua forma'};
// q domanda, id paese scelto. Restituisce {ok, t}: t è la spiegazione
export function perche(q,id){const p=P[id],si=q.ok.includes(id),Con=maiu(con(p));
 if(q.r){const v=q.r.find(x=>x[0].split(' ').includes(id))?.[1];
  if(q.s==18)return{ok:si,t:si?'Era una delle cinque bandiere.':`La bandiera ${di(p)} è quella qui sopra: non era tra le cinque.`};
  if(q.s==19)return{ok:si,t:si?'La sua forma era una delle cinque.':`La forma ${di(p)} non era tra le cinque.`};
  if(q.s==20)return{ok:si,t:si?`${v} è la sua capitale.`:`La capitale è ${p.cap[0]}, che non era tra le cinque.`};
  if(q.s==21)return{ok:si,t:si?'Era uno dei cinque paesi da trovare.':`Bisognava trovare ${elenco(q.r.map(x=>x[1])).replace(/ e (?=[^ ].*$)/,' o ')}.`};
  if(q.s==22)return{ok:si,t:si?`L'indizio era: ${v}`:`Nessuno dei cinque indizi parlava ${di(p)}.`};
  return{ok:si,t:si?`${Con} ${tanti(p)?'sono':'è'} il paese ${v}.`:`Nessuno dei cinque indizi portava ${di(p).replace(/^d(i |el|ei|egli)/,(_,x)=>({'i ':'a ',el:'al',ei:'ai',egli:'agli'}[x]))}.`}}
 const rif=q.id.match(/^(?:conf|confm|confs|due|come|popo|piup|piua|mena|vic|nord|sud)-([A-Z]{3})(?:-([A-Z]{3}))?/);
 if(!si&&(rif&&(rif[1]==id||rif[2]==id)||(q.id=='lat41'||/^(grande|pieno)-/.test(q.id))&&id=='ITA'))return{ok:false,t:`${Con} ${tanti(p)?'erano':'era'} già nella domanda: ne serviva un altro.`};
 let v=prove(p,q);
 if(v){const ok=v.every(x=>x.ok);if(!ok)v=v.filter(x=>!x.ok);let sogg=true;return{ok,t:v.map(x=>{if(/^\p{Lu}/u.test(x.f))return x.f+'.';const f=accorda(p,x.f.replace(/^non /,''));const s=(x.f.startsWith('non ')?'non ':'')+f;const r=sogg?`${Con} ${s}.`:maiu(s)+'.';sogg=false;return r}).join(' ')}}
 // elenchi: mari, monti, organizzazioni, sport... si ripete la domanda in positivo o in negativo
 const nota=q.n&&!si?' '+q.n.replace(/ ?(I paesi a cavallo tra due continenti valgono in entrambi|Vale il nome in italiano, senza articolo)\./g,'').trim():'';
 const t=q.t.replace(/^che /,'').replace(si?/$^/:/, almeno in parte$/,'');return{ok:si,t:(q.t.startsWith('che ')?`${Con} ${si?'':'non '}${accorda(p,t)}.`:`${Con} ${si?'':'non '}${tanti(p)?'sono':'è'} tra i paesi ${q.t}.`)+(nota.trim()?` (${nota.trim().replace(/\.$/,'')}.)`:'')}}
