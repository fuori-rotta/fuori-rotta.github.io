// Genera dati/paesi.js (paesi + domande) partendo da paesi.txt e dalle fonti scaricate.
// Uso: node strumenti/genera.cjs <cartella con countries.json, pop.json, fama.json>
const fs=require('fs'),path=require('path');const D=path.resolve(process.argv[2]);const R=path.join(__dirname,'..');
// prima di cambiare le domande si fissano le spedizioni gia' uscite: il calendario resta uguale per tutti
if(fs.existsSync(path.join(R,'dati/paesi.js')))require('child_process').execFileSync(process.execPath,[path.join(__dirname,'congela.cjs')],{stdio:'inherit'});
const J=f=>JSON.parse(fs.readFileSync(path.join(D,f),'utf8'));
const C=Object.fromEntries(J('countries.json').map(c=>[c.cca3,c])),pop=J('pop.json'),fama=J('fama.json');
// Kosovo, Taiwan e Vaticano: dati che le fonti non hanno
C.KOS=C.UNK;pop.KOS=pop.XKX;pop.TWN=23300000;pop.VAT=880;Object.assign(fama,{VAT:14000,KOS:8000,TWN:9000});
const B=J('bandiere.json'),GEO=J('geo.json'),CAP=J('capitali.json');B.np={rosso:60,blu:25,bianco:12};delete B.kz.verde;B.am={rosso:33,blu:33,arancione:33};
const P={};
fs.readFileSync(path.join(__dirname,'paesi.txt'),'utf8').trim().split(/\r?\n/).forEach(l=>{const[id,art,nome,cap,,cur]=l.split('|');const c=C[id];
 P[id]={id,art,nome,cap:cap.split('/'),cur,iso:c.cca2.toLowerCase(),area:c.area,pop:pop[id],fama:fama[id],mare:!c.landlocked,reg:c.region,sub:c.subregion,lingue:Object.keys(c.languages),conf:c.borders.map(b=>b=='UNK'?'KOS':b),mon:Object.keys(c.currencies),val:Object.values(c.currencies).map(x=>x.name.toLowerCase()).join(),col:B[c.cca2.toLowerCase()],geo:GEO[id],xy:CAP[id]}});
const ids=Object.keys(P);for(const p of Object.values(P)){if(p.id=='LCA')p.fama=3000;p.conf=p.conf.filter(b=>P[b]);if(!(p.pop>0)||!(p.fama>=0)||!(p.area>0))throw Error('dati mancanti '+p.id)}
// confini veri che la fonte non conta (territori d'oltremare)
for(const[a,b]of[['FRA','BRA'],['FRA','SUR'],['FRA','NLD'],['DNK','CAN']])for(const[x,y]of[[a,b],[b,a]])if(!P[x].conf.includes(y))P[x].conf.push(y);
// notorietà: metà visite a Wikipedia in italiano, metà quanto un paese viene in mente a chi gioca in Italia (5 = subito)
const NOTI={5:'ITA FRA DEU ESP GBR USA CHN JPN BRA CHE AUT GRC RUS IND EGY ARG AUS CAN MEX PRT',4:'NLD BEL SWE NOR DNK FIN IRL ISL POL HRV SVN CZE HUN ROU ALB TUR TUN MAR UKR LBY CUB THA MLT SMR MCO ISR IRN ZAF COL CHL PER KEN KOR VAT TWN PRK SAU ARE LUX NZL MDV DZA ETH SRB BGR VEN IDN',
3:'KOS SVK BIH MNE CYP AND LIE EST LVA LTU BLR MKD MDA GEO ARM IRQ SYR LBN JOR QAT AFG PAK BGD NPL LKA VNM PHL MYS SGP MNG KAZ NGA SEN GHA CMR SOM TZA MDG CIV COD URY PRY BOL ECU PAN CRI DOM JAM HTI KWT YEM SDN AGO MUS SYC CPV BHS ERI',
2:'AZE UZB TKM KGZ TJK MMR KHM LAO OMN BHR BTN UGA MOZ ZMB ZWE NAM BWA MLI NER TCD BFA MRT RWA GAB COG GIN LBR SLE SSD GTM HND NIC SLV GUY SUR TTO BRB FJI PNG TGO BEN GMB MWI BRN'};
{const voto={};for(const k in NOTI)for(const i of NOTI[k].split(' ')){if(!P[i]||voto[i])throw Error('noti '+i);voto[i]=+k}
 const ord=[...ids].sort((a,b)=>P[a].fama-P[b].fama);ord.forEach((i,k)=>P[i].f2=k/195+((voto[i]||1)-1)/4);for(const i of ids)P[i].fama=P[i].f2}
// lingue: correzioni alla fonte
const lingua=(i,k,si)=>{P[i].lingue=P[i].lingue.filter(x=>x!=k);if(si)P[i].lingue.push(k)};
for(const i of['AUT','CHE'])lingua(i,'deu',1);lingua('NAM','deu');lingua('BLZ','spa');lingua('LBN','fra');lingua('ISR','ara');lingua('BDI','eng',1);lingua('VAT','ita',1);lingua('RWA','swa',1);for(const i of['AZE','UZB','TKM'])lingua(i,'rus');
// continenti: i paesi a cavallo valgono in entrambi
const cont={Europe:'Europa',Asia:'Asia',Africa:'Africa',Americas:'America',Oceania:'Oceania'};
for(const p of Object.values(P))p.cont=[cont[p.reg]];
for(const i of['RUS','TUR','CYP','GEO','ARM','AZE','KAZ'])P[i].cont=['Europa','Asia'];P.EGY.cont=['Africa','Asia'];
const L=s=>s.split(' ');
// articoli dei territori, per le frasi
const ART={GRL:'la',FRO:'le',VIR:'le',MNP:'le',ASM:'le',UMI:'le',NCL:'la',PYF:'la',ATF:'le',IMN:"l'",BMU:'le',CYM:'le',TCA:'le',VGB:'le',FLK:'le',SGS:'la',IOT:'il',PCN:'le',COK:'le',NFK:"l'",IOA:"l'",HMD:'le'};
const isole=L('ATG BHS BHR BRB BRN CPV COM CUB CYP DMA DOM FJI GRD HTI ISL IDN IRL JAM JPN KIR MDG MDV MLT MHL MUS FSM NRU NZL PLW PNG PHL KNA LCA VCT WSM STP SYC SGP SLB LKA TLS TON TTO TUV GBR VUT TWN');
const LISTE={
 med:L('ESP FRA MCO ITA SVN HRV BIH MNE ALB GRC TUR CYP SYR LBN ISR EGY LBY TUN DZA MAR MLT'),
 nero:L('BGR ROU UKR RUS GEO TUR'),baltico:L('DEU POL LTU LVA EST RUS FIN SWE DNK'),
 danubio:L('DEU AUT SVK HUN HRV SRB ROU BGR MDA UKR'),
 equatore:L('ECU COL BRA STP GAB COG COD UGA KEN SOM IDN MDV KIR'),
 ue:L('AUT BEL BGR CYP HRV DNK EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD POL PRT CZE ROU SVK SVN ESP SWE HUN'),
 euro:L('AUT BEL BGR CYP HRV EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD PRT SVK SVN ESP AND MCO SMR MNE VAT KOS'),
 re:L('AND ATG ARE AUS BHS BHR BEL BLZ BTN BRN KHM CAN DNK SWZ JPN JOR GRD JAM KWT LSO LIE LUX MYS MAR MCO NLD NZL NOR OMN PNG QAT GBR KNA LCA VCT SLB ESP SWE SAU THA TON TUV VAT'),
 rosso:L('EGY SDN ERI DJI YEM SAU JOR ISR'),caraibi:L('ATG BHS BRB CUB DMA GRD HTI JAM DOM KNA LCA VCT TTO'),
 himalaya:L('IND NPL BTN CHN PAK MMR'),alpi:L('ITA FRA CHE AUT SVN DEU LIE MCO'),ande:L('VEN COL ECU PER BOL CHL ARG'),
 amazzonia:L('BRA PER COL VEN ECU BOL GUY SUR FRA'),nilo:L('EGY SDN SSD UGA ETH TZA RWA BDI KEN COD ERI'),
 mondiali:L('URY ITA FRA BRA CHE SWE CHL GBR MEX DEU ARG ESP USA JPN KOR ZAF RUS QAT CAN')};
Object.assign(LISTE,{
 golfo:L('IRN IRQ KWT SAU BHR QAT ARE OMN'),caspio:L('RUS KAZ TKM IRN AZE'),adriatico:L('ITA SVN HRV BIH MNE ALB'),nordmare:L('GBR NOR DNK DEU NLD BEL FRA'),
 guinea:L('CIV GHA TGO BEN NGA CMR GNQ GAB STP LBR'),cinese:L('CHN TWN PHL VNM MYS BRN IDN SGP KHM THA'),marcaraibi:L('MEX BLZ GTM HND NIC CRI PAN COL VEN CUB HTI DOM JAM ATG DMA GRD KNA LCA VCT TTO BRB FRA NLD USA GBR'),
 pacam:L('CAN USA MEX GTM SLV HND NIC CRI PAN COL ECU PER CHL'),atlaf:L('MAR MRT SEN GMB GNB GIN SLE LBR CIV GHA TGO BEN NGA CMR GNQ GAB COG COD AGO NAM ZAF STP CPV'),indaf:L('ZAF MOZ TZA KEN SOM MDG COM SYC MUS DJI'),
 reno:L('CHE LIE AUT DEU FRA NLD'),mekong:L('CHN MMR LAO THA KHM VNM'),niger:L('GIN MLI NER BEN NGA'),zambesi:L('ZMB AGO NAM BWA ZWE MOZ'),eufrate:L('TUR SYR IRQ'),indo:L('CHN IND PAK'),senegal:L('SEN MRT MLI GIN'),parana:L('BRA PRY ARG'),
 vittoria:L('UGA KEN TZA'),tanganica:L('BDI COD TZA ZMB'),lagociad:L('TCD CMR NER NGA'),
 sahara:L('MAR DZA TUN LBY EGY MRT MLI NER TCD SDN'),kalahari:L('BWA NAM ZAF'),carpazi:L('ROU UKR SVK POL HUN CZE SRB AUT'),pirenei:L('ESP FRA AND'),caucaso:L('RUS GEO ARM AZE'),borneo:L('IDN MYS BRN'),ottomila:L('NPL CHN PAK IND'),
 balcani:L('ALB BIH BGR HRV GRC KOS MNE MKD ROU SRB SVN TUR'),nordici:L('DNK FIN ISL NOR SWE'),centroam:L('BLZ CRI SLV GTM HND NIC PAN'),indocina:L('VNM LAO KHM THA MMR MYS'),corno:L('ERI ETH DJI SOM'),maghreb:L('MAR DZA TUN LBY MRT'),arabica:L('SAU YEM OMN ARE QAT BHR KWT'),
 g7:L('USA CAN GBR FRA DEU ITA JPN'),g20:L('ARG AUS BRA CAN CHN FRA DEU IND IDN ITA JPN KOR MEX RUS SAU ZAF TUR GBR USA'),nato:L('ALB BEL BGR CAN HRV CZE DNK EST FIN FRA DEU GRC HUN ISL ITA LVA LTU LUX MNE NLD MKD NOR POL PRT ROU SVK SVN ESP SWE TUR GBR USA'),
 asean:L('BRN KHM IDN LAO MYS MMR PHL SGP THA VNM TLS'),urss:L('RUS UKR BLR MDA EST LVA LTU GEO ARM AZE KAZ UZB TKM KGZ TJK'),jugo:L('SVN HRV BIH SRB MNE MKD KOS'),atomica:L('USA RUS GBR FRA CHN IND PAK PRK ISR'),
 commonwealth:L('ATG AUS BHS BGD BRB BLZ BWA BRN CMR CAN CYP DMA SWZ FJI GAB GMB GHA GRD GUY IND JAM KEN KIR LSO MWI MYS MDV MLT MUS MOZ NAM NRU NZL NGA PAK PNG RWA KNA LCA VCT WSM SYC SLE SGP SLB ZAF LKA TZA TGO TON TTO TUV UGA GBR VUT ZMB'),
 estate:L('GRC FRA USA GBR SWE BEL NLD DEU FIN AUS ITA JPN MEX CAN KOR RUS ESP CHN BRA'),inverno:L('FRA CHE USA DEU ITA NOR AUT JPN BIH CAN RUS KOR CHN'),campioni:L('URY ITA DEU BRA GBR ARG FRA ESP'),
 exspagna:L('MEX GTM SLV HND NIC CRI PAN COL VEN ECU PER BOL CHL ARG URY PRY CUB DOM PHL GNQ'),exporto:L('BRA AGO MOZ GNB CPV STP TLS'),
 sinistra:L('GBR IRL CYP MLT AUS NZL JPN IND PAK BGD LKA NPL BTN THA MYS SGP BRN IDN TLS PNG FJI SLB KIR NRU TUV TON WSM KEN UGA TZA ZMB ZWE MWI MOZ ZAF NAM BWA LSO SWZ MUS SYC JAM BHS BRB ATG DMA GRD KNA LCA VCT TTO GUY SUR MDV'),
 mezzaluna:L('TUR TUN DZA MRT LBY PAK MYS MDV COM SGP AZE TKM UZB BRN NPL HRV MNG'),croce:L('CHE DNK NOR SWE FIN ISL GBR GEO TON DMA DOM GRC BDI JAM'),jack:L('GBR AUS NZL FJI TUV'),
 sole:L('ARG URY JPN MKD KGZ KAZ PHL NAM RWA MWI ATG NPL TWN KIR NER BGD ECU BOL SLV MNG CRI'),animale:L('ALB EGY MEX MDA MNE SRB ZMB KAZ KIR PNG UGA DMA ZWE ECU BOL GTM LKA BTN AND ESP HRV FJI PRY VEN PER'),
 arancio:L('IND CIV IRL NER ARM CYP ZMB BTN LKA MHL')});
const CAT=['confini','continenti','nomi','capitali','numeri','natura','bandiere','mondo'];
let ULT=null;const REGOLE={}; // la regola di ogni domanda classica, da riprovare sui territori
const Q=[],visti=new Map(),v=f=>{ULT=f;return ids.filter(i=>f(P[i]))},scarti=[];
const add=(slot,id,t,ok,nota='',max=75)=>{REGOLE[id]=ULT;ULT=null;ok=[...new Set(ok)];for(const o of ok)if(!P[o])throw Error(id+o);
 // dal più noto al meno noto, in cinque fasce
 ok.sort((a,b)=>P[b].fama-P[a].fama);const n=ok.length,k=ok.join();if(n<3||n>max||visti.has(k)){scarti.push(id);return}visti.set(k,id);
 const liv=ok.map((_,k)=>n<5?Math.round(k*4/(n-1)):Math.floor(k*5/n));Q.push({id,s:slot,t,n:nota.trim(),ok,liv})};
const con=p=>p.art?(p.art.endsWith("'")?p.art+p.nome:p.art+' '+p.nome):p.nome;
const di=p=>({'':'di ',"l'":"dell'",la:'della ',il:'del ',lo:'dello ',i:'dei ',gli:'degli ',le:'delle '})[p.art]+p.nome;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),mm=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
const capN=c=>norm(c.replace(/^(L'|La |Il )(?=Avana|Valletta|Cairo)/,''));
const DOVE={Europa:'in Europa',Asia:'in Asia',Africa:'in Africa',America:'nelle Americhe',Oceania:'in Oceania'},cav='I paesi a cavallo tra due continenti valgono in entrambi.',nn='Vale il nome in italiano, senza articolo.';
const S=(c,k,t,n)=>add(c,k,t,LISTE[k],n);

// --- 0 confini (esclusi i paesi con confini contesi o basi militari all'estero) ---
const no=L('ISR SRB ALB MAR GBR CYP KOS'),nc='Valgono solo i confini via terra.',buoni=ids.filter(i=>!no.includes(i));
for(const i of buoni)if(P[i].conf.length>=3){const x=P[i];add(0,'conf-'+i,`confina con ${con(x)}`,x.conf,nc);}
for(const i of buoni)if(P[i].conf.length>=6){const x=P[i];add(0,'confm-'+i,`confina con ${con(x)} e non ha il mare`,x.conf.filter(b=>!P[b].mare),nc+' Il mar Caspio conta come lago.');add(0,'confs-'+i,`confina con ${con(x)} e ha il mare`,x.conf.filter(b=>P[b].mare),nc)}
for(const a of buoni)for(const b of buoni)if(a<b){const k=P[a].conf.filter(i=>P[b].conf.includes(i));if(k.length>=3)add(0,`due-${a}-${b}`,`confina sia con ${con(P[a])} sia con ${con(P[b])}`,k,nc)}
for(const[c,d]of Object.entries(DOVE)){add(0,'c1-'+c,`si trova ${d} e confina con un solo paese`,v(p=>p.cont.includes(c)&&(p.conf.length==1||['DNK','CAN'].includes(p.id))),nc+' Non contano isolotti e territori lontani.');add(0,'c5-'+c,`si trova ${d} e confina con almeno 5 paesi`,v(p=>p.cont.includes(c)&&p.conf.length>=5),nc+' '+cav)}
add(0,'c7','confina con almeno 7 paesi',v(p=>p.conf.length>=7),nc);add(0,'c0','non confina via terra con nessuno',v(p=>!p.conf.length&&!['GBR','CYP'].includes(p.id)),'Isole e arcipelaghi, in pratica.');

// --- 1 continenti ---
for(const[c,d]of Object.entries(DOVE)){const e=(k,t,f,n='',s=1)=>add(s,k+'-'+c,`si trova ${d} e ${t}`,v(p=>p.cont.includes(c)&&f(p)),n+' '+cav,40);
 e('nomare','non ha il mare',p=>!p.mare,'Il mar Caspio conta come lago.');e('isola','è fatto solo di isole',p=>isole.includes(p.id),'Vale anche chi divide un\'isola con altri. L\'Australia non conta.');e('mare','ha il mare',p=>p.mare);
 e('piccolo','è più piccolo della Sicilia',p=>p.area<25800,'La Sicilia misura circa 25.700 km².');e('grande','è più grande dell\'Italia',p=>p.area>302000&&p.id!='ITA','L\'Italia misura circa 302.000 km².');e('medio','è più grande della Sicilia ma più piccolo dell\'Italia',p=>p.area>25600&&p.area<301000,'Tra 25.700 e 302.000 km².');
 e('p1','ha meno di un milione di abitanti',p=>p.pop<1e6);e('p5','ha meno di 5 milioni di abitanti',p=>p.pop<5e6);e('p510','ha tra 5 e 15 milioni di abitanti',p=>p.pop>=5e6&&p.pop<=15e6);e('p20','ha più di 20 milioni di abitanti',p=>p.pop>2e7);e('p40','ha più di 40 milioni di abitanti',p=>p.pop>4e7);
 e('vuoto','ha meno di 30 abitanti per km²',p=>p.pop/p.area<30,'L\'Italia ne ha circa 195.');e('pieno','ha più abitanti per km² dell\'Italia',p=>p.pop/p.area>196&&p.id!='ITA','L\'Italia ne ha circa 195.');
 e('re','ha un re, un principe o un sultano',p=>LISTE.re.includes(p.id),'Valgono anche regine, emiri, l\'imperatore, il papa e i paesi che hanno come re Carlo III.');e('sin','guida a sinistra',p=>LISTE.sinistra.includes(p.id));
 for(const l of'ABCEGILMNPRSTU')e('ini'+l,`ha un nome che inizia per ${l}`,p=>norm(p.nome)[0]==l,nn);for(const l of'ABCLMNPRST')e('cap'+l,`ha la capitale che inizia per ${l}`,p=>p.cap.some(x=>capN(x)[0]==l),nn,3);
 for(const x of['verde','giallo','nero','blu'])e('col'+x,`ha il ${x} nella bandiera`,p=>(p.col[x]||0)>=1,'Non contano i dettagli minuscoli degli stemmi.',6);
 e('sud','ha la capitale a sud dell\'equatore',p=>p.xy[0]<0,'',3);e('nord','ha la capitale a nord dell\'equatore',p=>p.xy[0]>0,'',3);
 for(const[k,n]of[['spa','lo spagnolo'],['fra','il francese'],['por','il portoghese'],['ara','l\'arabo'],['eng','l\'inglese']])e('lin'+k,`ha ${n} tra le lingue ufficiali o di lavoro`,p=>p.lingue.includes(k),'',7)}

// --- 2 nomi ---
for(const l of'ABCEFGHIKLMNOPQRSTUVYZ')add(2,'ini-'+l,`ha un nome che inizia per ${l}`,v(p=>norm(p.nome)[0]==l),nn);
for(const l of'BDFGHKPQUVWXYZ')add(2,'con-'+l,`ha la lettera ${l} nel nome`,v(p=>norm(p.nome).includes(l)),nn);
for(const k of[4,5,6,7,8,9,10,11])add(2,'lett-'+k,`ha un nome di ${k} lettere`,v(p=>/^\p{L}+$/u.test(p.nome)&&p.nome.length==k),nn);
for(const f of['IA','NA','DA','RA','AN','ND','O','E','I','U','S','N','L'])add(2,'fine-'+f,`ha un nome che finisce per ${f}`,v(p=>norm(p.nome).endsWith(f)),nn,60);
add(2,'consonante','ha un nome che finisce per consonante',v(p=>/[^AEIOUY]$/.test(norm(p.nome))),nn+' La Y qui conta come vocale.');
add(2,'doppi','ha nel nome la parola "Guinea", "Congo", "Corea" o "Sudan"',v(p=>/Guinea|Congo|Corea|Sudan/.test(p.nome)));add(2,'stan','ha un nome che finisce in "-stan"',v(p=>/stan$/.test(p.nome)));add(2,'land','ha un nome che finisce in "-landa" o "-landia"',v(p=>/landi?a$/.test(p.nome)));
add(2,'santo','ha un santo o una santa nel nome, suo o della capitale',v(p=>/^(San|Santa|Santo|Saint|São) /.test(p.nome)||p.cap.some(c=>/^(San|Santa|Santo|Saint|São) /.test(c))),'Valgono i nomi che iniziano per San, Santa, Santo, Saint o São.');
add(2,'stessa','ha un nome che inizia e finisce con la stessa lettera',v(p=>{const n=norm(p.nome);return n[0]==n.at(-1)}),nn);add(2,'univoc','ha nel nome una sola vocale, ripetuta almeno due volte',v(p=>{const w=norm(p.nome).replace(/[^AEIOU]/g,'');return w.length>1&&new Set(w).size==1}),nn+' Come Canada.');
add(2,'doppia','ha una lettera doppia nel nome',v(p=>/([A-Z])\1/.test(norm(p.nome))),nn+' Due lettere uguali attaccate.');add(2,'punti','ha un punto cardinale nel nome',v(p=>/\b(Nord|Sud|Est|Ovest)\b|Sudafrica/.test(p.nome)));
add(2,'e','ha un nome del tipo "questo e quello"',v(p=>/ (e|ed) /.test(p.nome)),'Due nomi uniti da "e".');add(2,'isole','ha un nome italiano al plurale',v(p=>['i','gli','le'].includes(p.art)&&!['KIR','FJI'].includes(p.id)));
add(2,'due','ha un nome di due parole',v(p=>p.nome.split(/[ -]/).length==2&&!/'/.test(p.nome)),nn);add(2,'tre','ha un nome di almeno tre parole',v(p=>p.nome.split(/[ -]/).length>=3),nn+' Contano anche le parole piccole.');

// --- 3 capitali ---
for(const l of'ABCDGHKLMNOPQRSTVWY')add(3,'cap-'+l,`ha la capitale che inizia per ${l}`,v(p=>p.cap.some(c=>capN(c)[0]==l)),nn);
for(const k of[4,5,6,7,8,9])add(3,'clett-'+k,`ha la capitale con un nome di ${k} lettere`,v(p=>p.cap.some(c=>/^\p{L}+$/u.test(c)&&c.length==k)),'Vale il nome in italiano.');
add(3,'cugual','ha nome e capitale che iniziano con la stessa lettera',v(p=>p.cap.some(c=>capN(c)[0]==norm(p.nome)[0])),nn);add(3,'cduep','ha la capitale con un nome di più parole',v(p=>p.cap.some(c=>/[ -]/.test(c.replace(/^(La|Il) /,'')))),nn);
const km=(a,b)=>{const r=Math.PI/180,h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const aria='In linea d\'aria, da capitale a capitale.';
// nei casi al limite (2%) la risposta è accettata
for(const[i,...d]of[['ITA',800,1200,2000,3000],['FRA',800,1500],['ESP',1500,2500],['GRC',1000,1500],['RUS',1500,2500],['EGY',1000,2000],['JPN',2500,4000],['ARG',2000,3000],['BRA',2500,3500],['KEN',1000,2000],['IND',1500,3000],['CUB',1500,2500],['AUS',4000,5000],['THA',1500,2500],['SWE',800,1200],['TUR',1000,1500],['ZAF',1000,2000],['SEN',1500,2500],['USA',2500,3500],['CHN',2000,3500],['AUT',500,900],['MEX',2000,3000]])for(const k of d)
 add(3,`vic-${i}-${k}`,`ha la capitale a meno di ${mm(k)} km da ${P[i].cap[0]=='Il Cairo'?'Il Cairo':P[i].cap[0]}`,v(p=>p.id!=i&&km(P[i].xy,p.xy)<k*1.02),aria,60);
for(const k of[9000,12000,15000])add(3,'lon-'+k,`ha la capitale a più di ${mm(k)} km da Roma`,v(p=>km(P.ITA.xy,p.xy)>k*.98),aria);
for(const[i,t]of[['ITA','Roma'],['FRA','Parigi'],['DEU','Berlino'],['DNK','Copenaghen'],['GRC','Atene']])add(3,'nord-'+i,`ha la capitale più a nord di ${t}`,v(p=>p.id!=i&&p.xy[0]>P[i].xy[0]-.15));
for(const[i,t]of[['ARG','Buenos Aires'],['ZAF','Pretoria'],['PER','Lima']])add(3,'sud-'+i,`ha la capitale più a sud di ${t}`,v(p=>p.id!=i&&p.xy[0]<P[i].xy[0]+.15));
add(3,'eq5','ha la capitale a meno di 600 km dall\'equatore',v(p=>Math.abs(p.xy[0])<5.5));add(3,'lat41','ha la capitale circa alla latitudine di Roma',v(p=>p.id!='ITA'&&Math.abs(p.xy[0]-41.9)<2.55),'Al massimo 280 km più a nord o più a sud.');add(3,'lat40e','ha la capitale tra i due tropici e nelle Americhe',v(p=>p.cont.includes('America')&&Math.abs(p.xy[0])<23.5));

// --- 4 numeri ---
const M=(k,t,f,n)=>add(4,k,t,v(f),n);
M('p100','ha più di 100 milioni di abitanti',p=>p.pop>1e8);M('p50100','ha tra 50 e 100 milioni di abitanti',p=>p.pop>5e7&&p.pop<1e8);M('p1','ha meno di un milione di abitanti',p=>p.pop<1e6);M('p02','ha meno di 200.000 abitanti',p=>p.pop<2e5);M('p005','ha meno di 50.000 abitanti',p=>p.pop<5e4,'Meno di una piccola città italiana.');
M('a1m','è grande più di un milione di km²',p=>p.area>1e6,'Più di tre volte l\'Italia.');M('a2m','è grande più di 2 milioni di km²',p=>p.area>2e6,'Quasi sette volte l\'Italia.');M('a1k','è più piccolo di mille km²',p=>p.area<1000,'Meno del comune di Roma, che ne misura circa 1.285.');
M('vuoto','ha meno di 10 abitanti per km²',p=>p.pop/p.area<10,'L\'Italia ne ha circa 195.');M('pieno','ha più di 400 abitanti per km²',p=>p.pop/p.area>400,'L\'Italia ne ha circa 195.');
M('nomaregr','non ha il mare ed è più grande dell\'Italia',p=>!p.mare&&p.area>302000,'Il mar Caspio conta come lago.');M('nomarepic','non ha il mare ed è più piccolo della Svizzera',p=>!p.mare&&p.area<41200,'La Svizzera misura circa 41.300 km².');
M('grpochi','è più grande dell\'Italia ma ha meno di 10 milioni di abitanti',p=>p.area>302000&&p.pop<1e7);M('pictanti','è più piccolo dell\'Italia ma ha più di 20 milioni di abitanti',p=>p.area<301000&&p.pop>2e7);M('isgr','è fatto di isole e ha più di 10 milioni di abitanti',p=>isole.includes(p.id)&&p.pop>1e7);M('isvuote','è fatto di isole e ha meno di 150.000 abitanti',p=>isole.includes(p.id)&&p.pop<1.5e5);
for(const i of L('ITA FRA ESP DEU GBR PRT CHE AUT GRC POL NOR JPN CUB EGY AUS ARG IRL BEL HRV ISL TUR UKR SWE HUN KEN MAR PER THA IRN NZL ROU BGR TUN ALB')){const x=P[i];
 M('come-'+i,`è grande più o meno come ${con(x)}`,p=>p.id!=i&&p.area>x.area*.795&&p.area<x.area*1.255,`Circa ${mm(+x.area.toPrecision(3))} km². Va bene fino a un quarto in più o un quinto in meno.`);
 M('popo-'+i,`ha più o meno gli abitanti ${di(x)}`,p=>p.id!=i&&p.pop>x.pop*.795&&p.pop<x.pop*1.255,`Circa ${mm(+x.pop.toPrecision(2))}. Va bene fino a un quarto in più o un quinto in meno.`)}
for(const i of L('ITA DEU ESP GBR JPN POL'))M('piup-'+i,`ha più abitanti ${di(P[i])}`,p=>p.id!=i&&p.pop>P[i].pop*.99,`Più di circa ${mm(+P[i].pop.toPrecision(2))}.`);
for(const i of L('FRA ESP EGY LBY'))M('piua-'+i,`è più grande ${di(P[i])}`,p=>p.id!=i&&p.area>P[i].area,`Più di circa ${mm(+P[i].area.toPrecision(3))} km².`);
for(const i of L('BEL SVN CYP LUX'))M('mena-'+i,`è più piccolo ${di(P[i])}`,p=>p.id!=i&&p.area<P[i].area,`Meno di circa ${mm(+P[i].area.toPrecision(2))} km².`);

// --- 5 natura: mari, fiumi, monti, linee del globo ---
S(5,'med','si affaccia sul Mediterraneo','Adriatico, Ionio ed Egeo compresi.');S(5,'nero','si affaccia sul Mar Nero');S(5,'baltico','si affaccia sul Mar Baltico');S(5,'rosso','si affaccia sul Mar Rosso','Golfo di Aqaba compreso.');S(5,'golfo','si affaccia sul Golfo Persico');S(5,'caspio','si affaccia sul Mar Caspio');S(5,'adriatico','si affaccia sull\'Adriatico');S(5,'nordmare','si affaccia sul Mare del Nord');
S(5,'guinea','si affaccia sul Golfo di Guinea');S(5,'cinese','si affaccia sul Mar Cinese Meridionale','Golfo di Thailandia compreso.');S(5,'marcaraibi','si affaccia sul Mar dei Caraibi','Contano anche i territori d\'oltremare.');S(5,'pacam','si trova nelle Americhe e si affaccia sul Pacifico');S(5,'atlaf','si trova in Africa e si affaccia sull\'Atlantico');S(5,'indaf','si trova in Africa e si affaccia sull\'Oceano Indiano');
S(5,'danubio','è bagnato dal Danubio','Anche solo per un breve tratto.');S(5,'reno','è bagnato dal Reno');S(5,'mekong','è attraversato o bagnato dal Mekong');S(5,'niger','è attraversato o bagnato dal fiume Niger');S(5,'zambesi','è attraversato o bagnato dallo Zambesi');S(5,'eufrate','è attraversato dall\'Eufrate');S(5,'indo','è attraversato dal fiume Indo');S(5,'senegal','fa parte del bacino del fiume Senegal');S(5,'parana','è attraversato o bagnato dal Paraná');S(5,'nilo','fa parte del bacino del Nilo');S(5,'amazzonia','ha un pezzo di Amazzonia','Contano anche i territori d\'oltremare.');
S(5,'vittoria','si affaccia sul lago Vittoria');S(5,'tanganica','si affaccia sul lago Tanganica');S(5,'lagociad','si affaccia sul bacino storico del lago Ciad','Oggi il lago è molto più piccolo.');
S(5,'sahara','ha un pezzo di Sahara');S(5,'kalahari','ha un pezzo di Kalahari');S(5,'alpi','ha un pezzo di Alpi');S(5,'carpazi','ha un pezzo di Carpazi');S(5,'pirenei','ha un pezzo di Pirenei');S(5,'caucaso','ha un pezzo di Caucaso');S(5,'himalaya','ha un pezzo di Himalaya');S(5,'ande','è attraversato dalle Ande');S(5,'ottomila','ha una montagna di oltre 8.000 metri','Anche sul confine.');S(5,'borneo','ha un pezzo dell\'isola del Borneo');
S(5,'balcani','si trova nei Balcani, almeno in parte');S(5,'nordici','è un paese nordico');S(5,'centroam','si trova in America centrale','Sulla terraferma: i Caraibi non contano.');S(5,'indocina','si trova in Indocina, almeno in parte');S(5,'corno','si trova nel Corno d\'Africa');S(5,'maghreb','si trova nel Maghreb');S(5,'arabica','si trova nella penisola arabica','Bahrein compreso.');S(5,'caraibi','è un\'isola o un arcipelago dei Caraibi','Bahamas comprese.');
S(5,'equatore','è attraversato dall\'equatore','Vale anche se l\'equatore passa solo nel suo mare.');
const G=(k,t,n)=>add(5,'geo-'+k,t,v(p=>p.geo[k]),n);G('cancro','è attraversato dal Tropico del Cancro');G('capri','è attraversato dal Tropico del Capricorno');G('polare','è attraversato dal Circolo polare artico');G('green','è attraversato dal meridiano di Greenwich');
G('sud','sta tutto nell\'emisfero sud');

// --- 6 bandiere ---
const nb='Non contano i dettagli minuscoli degli stemmi.',F=(k,t,f,n=nb)=>add(6,'b-'+k,t,v(p=>f(p.col,Object.keys(p.col).filter(x=>p.col[x]>=.8&&x!='grigio').sort().join())),n);
F('nero','ha il nero nella bandiera',c=>c.nero>=2);F('noro','non ha il rosso nella bandiera',c=>!(c.rosso>=.4));F('nobi','ha una bandiera senza bianco e senza blu',c=>!(c.bianco>=.4)&&!(c.blu>=.4));
F('rb','ha una bandiera solo rossa e bianca',(c,k)=>k=='bianco,rosso');F('bb','ha una bandiera solo blu e bianca',(c,k)=>k=='bianco,blu','Contano tutte le tonalità di blu e azzurro.');F('rbb','ha una bandiera solo rossa, bianca e blu',(c,k)=>k=='bianco,blu,rosso');F('vgr','ha una bandiera solo verde, gialla e rossa',(c,k)=>k=='giallo,rosso,verde');F('due','ha una bandiera di due soli colori',(c,k)=>k.split(',').length==2);
F('vb','ha verde e blu nella stessa bandiera',c=>c.verde>=1&&c.blu>=1);F('ng','ha nero e giallo nella stessa bandiera',c=>c.nero>=1&&c.giallo>=1);F('nv','ha nero e verde nella stessa bandiera',c=>c.nero>=1&&c.verde>=1);F('gb','ha giallo e blu nella stessa bandiera',c=>c.giallo>=1&&c.blu>=1);F('vbr','ha una bandiera solo verde, bianca e rossa',(c,k)=>k=='bianco,rosso,verde','Come il tricolore italiano, in qualsiasi forma.');F('cinque','ha almeno cinque colori nella bandiera',(c,k)=>k.split(',').length>=5);
F('rosso','ha una bandiera quasi tutta rossa',c=>c.rosso>=66,'Almeno due terzi.');F('blu','ha una bandiera quasi tutta blu o azzurra',c=>c.blu>=66,'Almeno due terzi.');F('verde','ha una bandiera a metà o più verde',c=>c.verde>=48);
S(6,'mezzaluna','ha una luna nella bandiera','Anche piccola, anche dentro uno stemma.');S(6,'croce','ha una grande croce nella bandiera','Valgono anche le croci diagonali.');S(6,'jack','ha la bandiera britannica nella propria');S(6,'sole','ha un sole nella bandiera','Anche dentro uno stemma.');S(6,'animale','ha un animale nella bandiera','Anche nello stemma della versione di Stato. Vale pure il drago.');S(6,'arancio','ha l\'arancione nella bandiera');

// --- 7 mondo: organizzazioni, monete, lingue, sport, storia ---
S(7,'ue','fa parte dell\'Unione europea');S(7,'euro','usa l\'euro come moneta','Anche fuori dall\'Unione europea.');S(7,'re','ha un re, una regina, un principe o un sultano','Valgono anche emiri, l\'imperatore del Giappone, il papa e i paesi che hanno come re Carlo III.');S(7,'g7','fa parte del G7');S(7,'g20','fa parte del G20','Contano i singoli paesi, non le unioni.');S(7,'nato','fa parte della NATO');S(7,'asean','fa parte dell\'ASEAN','L\'associazione del Sud-est asiatico.');S(7,'commonwealth','fa parte del Commonwealth','L\'associazione nata dall\'ex impero britannico.');
add(7,'noue','si trova in Europa ma non nell\'Unione europea',v(p=>p.cont.includes('Europa')&&!LISTE.ue.includes(p.id)),cav);add(7,'uenoe','è nell\'Unione europea ma non usa l\'euro',LISTE.ue.filter(i=>!LISTE.euro.includes(i)));add(7,'natonoue','è nella NATO ma non nell\'Unione europea',LISTE.nato.filter(i=>!LISTE.ue.includes(i)));add(7,'uere','è nell\'Unione europea e ha un re o un granduca',LISTE.ue.filter(i=>LISTE.re.includes(i)));
S(7,'urss','faceva parte dell\'Unione Sovietica');S(7,'jugo','faceva parte della Jugoslavia');S(7,'atomica','ha la bomba atomica','Israele non lo ha mai ammesso, ma vale.');S(7,'exspagna','è stato una colonia spagnola');S(7,'exporto','è stato una colonia portoghese');S(7,'sinistra','guida a sinistra');
S(7,'mondiali','ha ospitato i mondiali di calcio maschili','Dal 1930 al 2026. L\'Inghilterra vale come Regno Unito.');S(7,'campioni','ha vinto i mondiali di calcio maschili','Dal 1930 al 2026. L\'Inghilterra vale come Regno Unito.');S(7,'estate','ha ospitato le Olimpiadi estive','Fino a Parigi 2024.');S(7,'inverno','ha ospitato le Olimpiadi invernali','Fino al 2026. Vale il paese in cui si trova oggi la città.');
for(const[k,n,x]of[['peso','il peso',/peso/],['dollar','un dollaro',/dollar/],['franc','un franco',/franc/],['dinar','un dinaro',/dinar/],['rupee','una rupia',/rupee|rupiah|rufiyaa/],['pound','una sterlina o una lira',/pound|lira/],['krone','una corona',/kron|koruna|króna/],['shill','lo scellino',/shilling/],['rial','un rial',/riyal|rial/]])add(7,'val-'+k,`usa come moneta ${n}`,v(p=>x.test(p.val)&&p.id!='ZWE'),k=='dollar'?'Anche se ha un nome proprio, come il dollaro canadese.':'');
for(const[k,n]of[['spa','lo spagnolo'],['fra','il francese'],['por','il portoghese'],['ara','l\'arabo'],['eng','l\'inglese'],['deu','il tedesco'],['ita','l\'italiano'],['nld','l\'olandese'],['rus','il russo'],['swa','lo swahili']])add(7,'lin-'+k,`ha ${n} tra le lingue ufficiali o di lavoro`,v(p=>p.lingue.includes(k)),'Contano solo le lingue valide in tutto lo Stato.');

// --- livelli delle domande classiche: b bambini, r ragazzi, a adulti ---
const noti=[...ids].sort((a,b)=>P[b].fama-P[a].fama),posto=Object.fromEntries(noti.map((i,k)=>[i,k]));
for(const q of Q){const i=q.id,x=i.match(/^conf-(\w+)/);let l='';
 if(/^(isola|mare|grande|nomare|colverde|colgiallo|colnero)-|^ini-[A-Z]$|^lett-[45]$|^b-(nero|rb|bb|rbb|vgr|vbr|due|rosso|blu)$|^(p100|a2m|stan|land|punti|nordici|caraibi|sahara|alpi|mezzaluna|sole|animale|croce|jack|euro|ue|equatore|med|g7|re|doppia|cugual|p1|a1k|a1m|pieno|isgr|ande|himalaya|nilo|amazzonia|rosso|balcani|mondiali|campioni|estate|inverno|sinistra|val-(peso|dollar)|lin-(spa|fra|eng|por|ara)|piup-(ITA|ESP)|piua-(FRA|EGY))$|^cap-[A-Z]$|^vic-(ITA|FRA)-(1200|1500|2000)$/.test(i)||(x&&posto[x[1]]<22))l+='b';
 if(!/^(due|come|popo|confm|confs|vic-(?!ITA|FRA|ESP)|val-|mena|piua|clett|fine|sud-|nord-)|^(zambesi|senegal|parana|kalahari|carpazi|lagociad|tanganica|guinea|geo-capri|exporto|borneo|eq5|grpochi|natonoue|uere)$/.test(i)&&!(x&&posto[x[1]]>85))l+='r';
 if(!/^mare-|^ini-|^lett-|^isola-|^col|^p5-|^nord-Eur/.test(i))l+='a';
 // con tante risposte giuste quasi ogni domanda va bene per tutti: serve a non ripetersi per un anno
 if(q.ok.length>7){if(l=='r')l='ra';if((l=='a'||!l)&&!/^(grpochi|natonoue|guinea|carpazi|val-dinar|mena|piu)/.test(i))l='ra';if(l=='ra'&&!/^(g20|nato|asean|commonwealth|noue|natonoue|urss|atomica|exspagna|univoc|nomaregr|nomarepic|pictanti|confs|confm|val|geo-green|vic-(?!ITA|FRA|ESP))/.test(i))l='bra'}
 q.l=l||'a';q.t='che '+q.t.replace(/ e è /g,' ed è ').replace(/^è un paese nordico$/,'fa parte dei paesi nordici')}
// --- domande pop ---
const U=[]; // domande a risposta sola: più sotto si uniscono a cinque a cinque
const FAM=['cibo','musica','schermo','giochi','sport','animali','luoghi','genio','feste','strano'],EXTRA={parole:24,storia:25},LV={k:'b',b:'br',t:'bra',r:'ra',a:'a'};let np=0;
fs.readFileSync(path.join(__dirname,'pop.txt'),'utf8').trim().split(/\r?\n/).forEach(R=>{if(R[0]=='#')return;let[f,l,d,ok,t,n='']=R.split('|');ok=ok.split(' ');const s=EXTRA[f]||8+FAM.indexOf(f);if(s<8||!LV[l]||ok.some(o=>!P[o]))throw Error(R);
 if(/Natale è estate/.test(t))ok=[...new Set([...ok,...ids.filter(i=>P[i].geo.sud)])];
 ok.sort((a,b)=>P[b].fama-P[a].fama);const m=ok.length;const m3=m<3;(m3?U:Q).push({id:'pop-'+f+'-'+norm(t).replace(/[^A-Z0-9]/g,'').slice(-22)+ok[0],s,t,n,ok,liv:m<3?ok.map(()=>+d):ok.map((_,k)=>m<5?Math.round(k*4/(m-1)):Math.floor(k*5/m)),l:LV[l]});np++});
// --- domande curiose con tante risposte (curiose.txt): c=1, per ora solo nell'Allenamento ---
const CUR={};{let k;for(const R of fs.readFileSync(path.join(__dirname,'curiose.txt'),'utf8').trim().split(/\r?\n/)){if(R[0]=='#')continue;
 if(R[0]=='<'){const[c,t]=R.slice(1).split('|');if(k.ok.includes(c)||!P[c]||!t)throw Error(R);CUR[k.id]['-'+c]=t;continue}
 if(R[0]=='>'){const[c,t]=R.slice(1).split('|');if(!k.ok.includes(c)||!t)throw Error(R);CUR[k.id][c]=t;continue}
 const[i,f,l,t,n,sp,pp]=R.slice(1).split('|'),sor=new Set,s=EXTRA[f]||8+FAM.indexOf(f);if(s<8||!LV[l])throw Error(R);
 const ok=[...new Set(pp.split(' ').map(c=>{if(c[0]=='*'){c=c.slice(1);sor.add(c)}if(!P[c])throw Error(i+' '+c);return c}))].sort((a,b)=>sor.has(a)-sor.has(b)||P[b].fama-P[a].fama),m=ok.length;
 const z=m-sor.size,molte=sor.size>=m/5;// se le sorprese bastano per l'Introvabile, le altre si dividono le quattro rarita' sotto
 k={id:'cur-'+i,s,t,n,ok,liv:ok.map((o,j)=>sor.has(o)?4:molte?Math.floor(j*4/z):Math.min(4,Math.floor(j*5/m))),l:LV[l],c:1};Q.push(k);CUR[k.id]=sp?{'*':sp}:{}}}
// risposte approfondite (quale, dove, quando): le automatiche riempiono i vuoti, quelle a mano vincono su tutto
for(const[f,vince]of[['approfondite.txt',false],['approfondite2.txt',false],['approfondite-mano.txt',true]]){let k;const O=Object.fromEntries(Q.filter(q=>q.c).map(q=>[q.id,q]));for(const R of fs.readFileSync(path.join(__dirname,f),'utf8').trim().split(/\r?\n/)){if(!R||R[0]=='#')continue;
 if(R[0]=='@'){k=O['cur-'+R.slice(1)];if(!k)throw Error(f+' '+R);continue}const[c,t]=R.slice(1).split('|');if(R[0]!='>'||!t||!k.ok.includes(c))throw Error(f+' '+k.id+' '+R);if(vince||!CUR[k.id][c])CUR[k.id][c]=t}}
// risposte sbagliate: com'e' davvero nel paese scelto (sbagliate.txt, GENERATO) -> dati/sbagliate.js {domanda:[inizio,fine,'COD valore;...']}
{const o={},O=Object.fromEntries(Q.filter(q=>q.c).map(q=>[q.id,q]));let k;for(const R of fs.readFileSync(path.join(__dirname,'sbagliate.txt'),'utf8').trim().split(/\r?\n/)){if(R[0]=='#')continue;if(R[0]=='@'){const[i,a,b]=R.slice(1).split('|');k=O['cur-'+i];if(k)o[k.id]=[a,b,''];continue}if(k)o[k.id][2]=R.split(';').filter(x=>P[x.slice(0,3)]&&!k.ok.includes(x.slice(0,3))).join(';')}
 fs.writeFileSync(path.join(__dirname,'../dati/sbagliate.js'),'// GENERATO da strumenti/genera.cjs\nexport const SB='+JSON.stringify(o)+';\n')}
// --- domande da guardare e da indovinare, una per paese ---
const forme=J('forme.json');
for(const i of ids){const p=P[i],k=posto[i],d=Math.min(4,Math.floor(k/36)),lv=(b,r,a0=0)=>(k<b?'b':'')+(k<r?'r':'')+(k>=a0?'a':''),uno=(s,id,t,l,x={})=>l&&U.push({id:id+i,s,t,n:'',ok:[i],liv:[d],l,...x});
 uno(18,'ban-',p.iso,lv(60,130,35));if(forme.includes(i))uno(19,'for-',i,lv(40,100,12));
 if(norm(p.cap[0])!=norm(p.nome))uno(20,'capi-',p.cap[0],lv(38,115,45));
 uno(21,'dove-',p.nome,(k<60?'b':'')+(k>=30&&k<165?'r':'')+(k>=80?'a':''));
 const u=norm(p.cur),st=norm(p.nome).split(/[ -]/).filter(w=>w.length>3).map(w=>w.slice(0,Math.max(4,w.length-3)));if(![...st,...p.cap.map(c=>norm(c).slice(0,5))].some(w=>u.includes(w))&&!/^(Uno|La capitale|Sono due)/.test(p.cur))p.cur.length<=64&&uno(22,'ind-',p.cur,(k<60?'b':'')+(k<130?'r':'')+'a')}
// --- gruppi di cinque: una riga per ogni rarità, cinque paesi diversi ---
const dado=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},misto=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TIT={18:'Trova il paese di una di queste bandiere',19:'Trova il paese con una di queste forme',20:'Trova il paese che ha per capitale…',21:'Trova uno di questi paesi',22:'Di quale paese si parla?'};
const impronta=t=>{let a=5381,b=52711;for(const c of t){a=(a*33^c.codePointAt(0))>>>0;b=(b*31+c.codePointAt(0))>>>0}return a.toString(36)+b.toString(36)};
function gruppi(s,lv,pool,n,diverse){const r=dado(s*31+lv.charCodeAt(0));pool=[...pool].sort((a,b)=>a.liv[0]-b.liv[0]||P[b.ok[0]].fama-P[a.ok[0]].fama);if(new Set(pool.flatMap(q=>q.ok)).size<8)return;
 const F=[0,1,2,3,4].map(k=>pool.slice(Math.floor(k*pool.length/5),Math.floor((k+1)*pool.length/5))),G=F.map(f=>misto(f,r)),visti=new Set;let c=0;
 for(let g=0,prove=0;g<n&&prove<n*8;prove++){const v=[];for(let k=0;k<5;k++){const L=G[k].length,j=prove+Math.floor(prove/L)*(k+1);for(let z=0;z<L;z++){const q=G[k][(j+z)%L];if(!v.some(o=>o.ok.some(i=>q.ok.includes(i))||(diverse&&o.s==q.s))){v.push(q);break}}}
  if(v.length<5)continue;const ch=v.map(q=>q.id).sort().join();if(visti.has(ch))continue;visti.add(ch);const ok=[],liv=[];v.forEach((q,k)=>q.ok.forEach(o=>{ok.push(o);liv.push(k)}));
  Q.push({id:`g${s}${lv}-${impronta(ch)}`,s,t:TIT[s]||'Trova il paese…',n:s==19?'Il nord è in alto.':'',ok,liv,l:lv,r:misto(v,r).map(q=>[q.ok.join(' '),q.t])});g++;c++}
 return c}
for(const lv of'bra'){for(const s of[8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,24,25]){const pool=U.filter(q=>q.s==s&&q.l.includes(lv));gruppi(s,lv,pool,Math.round(pool.length*.6))}gruppi(23,lv,U.filter(q=>(q.s<18||q.s>23)&&q.l.includes(lv)),150,true)}
// regola di Massimo: ogni domanda ha almeno una risposta per ciascuna delle cinque rarità
{const buone=Q.filter(q=>new Set(q.liv).size==5);console.log('scartate perché senza tutte le rarità:',Q.length-buone.length);Q.length=0;Q.push(...buone)}
const dop=new Set;for(const q of Q){if(dop.has(q.id))throw Error('id doppio '+q.id);dop.add(q.id)}
const storie=Object.fromEntries(fs.readFileSync(path.join(__dirname,'storie.txt'),'utf8').trim().split(/\r?\n/).map(l=>l.split('|')));for(const i of ids)if(!storie[i])throw Error('storia '+i);
// --- territori: non sono Stati, ma in partita contano due volte: da soli e come il paese a cui appartengono (basta che una delle due sia vera) ---
const terr=fs.readFileSync(path.join(__dirname,'territori.txt'),'utf8').trim().split(/\r?\n/).filter(l=>l[0]!='#').map(l=>{const[id,f,n,s,z,c,m,p,u]=l.split('|');if(!P[s]||P[id]||!u||!fs.existsSync(path.join(R,'bandiere',f+'.svg')))throw Error('territorio '+l);return{id,f,n,a:ART[id]||'',s,z,c,m:+m,p:+p||0,u}});
const TP={},TE={},AG={},FT={};
{const LT={isole:terr.map(t=>t.id).filter(i=>!L('GIB HKG MAC').includes(i)),re:terr.filter(t=>LISTE.re.includes(t.s)).map(t=>t.id),sinistra:[...L('HKG MAC VIR'),...terr.filter(t=>L('GBR AUS NZL').includes(t.s)&&!L('GIB IOT').includes(t.id)).map(t=>t.id)],ue:['MAF'],euro:L('SPM MAF BLM ATF'),nato:L('GRL FRO BMU GIB')};
 const BT=J('bandiere-territori.json'),XY=J('capitali-territori.json'),CONT={GRL:['America'],IOT:['Asia'],ATF:['Africa']},VIC={GIB:['ESP'],SXM:['FRA'],MAF:['NLD'],HKG:['CHN'],MAC:['CHN']};
 for(const t of terr){const c=C[t.id=='IOA'?'CXR':t.id],xy=XY[t.id];TP[t.id]={id:t.id,nome:t.n,art:t.a,cap:xy?[t.c]:[''],area:t.m,pop:t.p,mare:true,cont:CONT[t.id]||[t.z.split(' ')[0]],lingue:Object.keys(c.languages||{}),conf:VIC[t.id]||[],val:Object.values(c.currencies||{}).map(x=>x.name.toLowerCase()).join(),mon:Object.keys(c.currencies||{}),col:BT[t.f],geo:{polare:t.id=='GRL'?1:0,sud:L('ASM NCL PYF WLF ATF SHN FLK SGS IOT PCN COK NIU NFK IOA HMD').includes(t.id)?1:0},xy:xy||[NaN,NaN]}}
 const da={isole,...LISTE};for(const k in LT)da[k].push(...LT[k]);
 // liste chiuse: si dicono a mano
 const MANO={med:'GIB',caraibi:'PRI VIR MAF BLM SXM CUW ABW CYM TCA VGB AIA MSR',atlaf:'SHN',indaf:'ATF',exspagna:'PRI GUM MNP',exporto:'MAC',sinistra:LT.sinistra.join(' '),sole:'GRL SXM NCL PYF',animale:'SHN SXM ASM VIR BMU JEY FLK AIA TCA CYM IOT SGS',natonoue:'GRL FRO','conf-ESP':'GIB','confs-ESP':'GIB','conf-CHN':'HKG MAC','confs-CHN':'HKG MAC',re:LT.re.join(' ')};
 const buona=q=>q.c||q.r||q.id.startsWith('pop-')?null:REGOLE[q.id];
 for(const q of Q){const f=buona(q),mano=MANO[q.id];if(!f&&!mano)continue;const cap=/capitale/.test(q.t);
  const si=terr.filter(t=>!q.ok.includes(t.s)&&(mano?mano.split(' ').includes(t.id):(!cap||TP[t.id].cap[0])&&f(TP[t.id]))).map(t=>t.id);if(si.length)TE[q.id]={[si.join(' ')]:''};
  // il paese con i suoi territori: conta solo per le grandezze (la Danimarca con la Groenlandia)
  if(f&&/grande|km²/.test(q.t))for(const s of['DNK'])if(!q.ok.includes(s)&&q.id!='grande-'+s){const T1=terr.filter(t=>t.s==s);if(f({...P[s],area:P[s].area+T1.reduce((a,t)=>a+t.m,0),pop:P[s].pop+T1.reduce((a,t)=>a+t.p,0)}))(AG[q.id]??={})[s]=['GRL','']}}
 for(const k in LT)da[k].length-=LT[k].length;
 // domande curiose
 let k;for(const R of fs.readFileSync(path.join(__dirname,'estero.txt'),'utf8').trim().split(/\r?\n/)){if(R[0]=='#')continue;
  if(R[0]=='@'){k=Q.find(q=>q.id=='cur-'+R.slice(1));if(!k)console.log('estero senza domanda:',R);continue}if(!k)continue;const[c,a,b]=R.slice(1).split('|');
  if(R[0]=='>'){for(const x of c.split(' '))if(!TP[x]||k.ok.includes(terr.find(t=>t.id==x).s))throw Error(k.id+' '+R);(TE[k.id]??={})[c]=a}else if(R[0]=='+'){if(!TP[a]||!P[c]||k.ok.includes(c))throw Error(k.id+' '+R);(AG[k.id]??={})[c]=[a,b]}else throw Error(R)}
 const NM={fao:'faroese',kal:'groenlandese',cha:'chamorro',cal:'caroliniano',pap:'papiamento',smo:'samoano',nrf:'normanno',nfr:'normanno',glv:'mannese',rar:'maori delle Isole Cook',niu:'niueano',pih:'norfolkese',zho:'cinese'},VL=x=>new Intl.DisplayNames('it',{type:'currency',fallback:'none'}).of(x);
 for(const t of terr){const p=TP[t.id];FT[t.id]={k:p.cont,s:1,i:+LT.isole.includes(t.id),c:p.cap,x:p.xy.map(n=>isNaN(n)?null:+n.toFixed(2)),b:p.col,l:p.lingue,v:p.conf,v2:p.mon.map(m=>VL(m)||m),e:['ue','euro','nato','re','sinistra'].filter(k=>LT[k].includes(t.id))}}
 globalThis.NOMIT=NM;
 fs.writeFileSync(path.join(R,'dati','estero.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\n// NOMIL lingue in piu\', FT dati dei territori, TE territori giusti da soli, AG paesi giusti contati con i loro territori\nexport const NOMIL='+JSON.stringify(NM)+';\nexport const FT='+JSON.stringify(FT)+';\nexport const TE='+JSON.stringify(TE)+';\nexport const AG='+JSON.stringify(AG)+';\n');
 console.log('domande con territori giusti da soli',Object.keys(TE).length,'con il paese intero',Object.keys(AG).length)}
fs.writeFileSync(path.join(R,'dati','territori.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\nexport const TERRITORI='+JSON.stringify(terr)+';\n');
fs.writeFileSync(path.join(R,'dati','storie.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\nexport const STORIE='+JSON.stringify(storie)+';\n');
const paesi=ids.map(i=>{const p=P[i];return{id:i,n:p.nome,a:p.art,c:p.cap[0],f:p.iso,k:p.cont[0],p:p.pop,m:p.area,u:p.cur,v:p.conf}});
fs.mkdirSync(path.join(R,'dati'),{recursive:true});
// dati che servono a spiegare le risposte (js/perche.js)
{const it=(tipo,c)=>{const n=new Intl.DisplayNames('it',{type:tipo,fallback:'none'}).of(c);if(!n)console.log('nome italiano mancante:',tipo,c);return n};const LN={},fatti={};
 const MANO={nzs:'lingua dei segni neozelandese',zib:'lingua dei segni dello Zimbabwe',hmo:'hiri motu',nrf:'normanno',bwg:'chibarwe',kck:'kalanga',khi:'khoisan',ndc:'ndau',nya:'chewa',toi:'tonga',cnr:'montenegrino',smi:'sami',pov:'creolo della Guinea-Bissau',prs:'dari',de:'tedesco',bar:'tedesco',gsw:'tedesco',mey:'hassaniyya',ber:'berbero',arc:'aramaico',ckb:'curdo',gil:'gilbertese',mfe:'creolo mauriziano',crs:'creolo delle Seychelles',tet:'tetum',cal:'caroliniano',nfr:'francese',bjz:'creolo del Belize',zdj:'comoriano',hgm:'khoekhoe',kwn:'kwangali'};
 for(const i of ids){const p=P[i];for(const l of p.lingue)LN[l]??=MANO[l]||it('language',l);
  fatti[i]={k:p.cont,s:+!!p.mare,i:+isole.includes(i),c:p.cap,x:p.xy.map(n=>+n.toFixed(2)),b:p.col,l:p.lingue,v:p.mon.filter(m=>!['KID','TVD'].includes(m)).map(m=>it('currency',m)),e:['ue','euro','nato','re','sinistra'].filter(k=>LISTE[k].includes(i))}}
 fs.writeFileSync(path.join(R,'dati','fatti.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\nexport const LINGUE='+JSON.stringify(LN)+';\nexport const FATTI='+JSON.stringify(fatti)+';\n')}
// testi enciclopedici per le risposte giuste (js/perche.js li sceglie con "sapere")
{const L=(f,n)=>fs.readFileSync(path.join(__dirname,f),'utf8').trim().split(/\r?\n/).filter(l=>l[0]!='#').map(l=>{const r=l.split('|');if(r.length!=n||r.some(x=>!x))throw Error(f+': '+l);return r}),SA={i:{},p:{},d:{},c:{}};
 const pop=L('perche-pop.txt',4);for(const q of U)if(q.id.startsWith('pop-')){const r=pop.filter(r=>r[0].split(' ').sort().join()==[...q.ok].sort().join()&&q.t.startsWith(r[1]));if(r.length!=1||SA.i[q.t])throw Error('spiegazione indizio: '+q.t);SA.i[q.t]=r[0][3]}
 for(const[c,...t]of L('perche-paesi.txt',5))SA.p[c]=t;for(const i of ids)if(!SA.p[i])throw Error('spiegazione paese '+i);
 for(const[k,c,t]of L('perche-domande.txt',3)){if(!Q.some(q=>q.id==k||q.t.startsWith(k))&&!/^lin-/.test(k))throw Error('spiegazione senza domanda: '+k);for(const x of c.split(' ')){if(x!='*'&&!P[x])throw Error(k+' '+x);(SA.d[k]??={})[x]=t}}
 Object.assign(SA.d,CUR);
 // "ci sei andato vicino" (quasi.txt): q = argomenti [[inizio degli indizi],{paese:fatto}], b = bandiere simili
 SA.q=[];SA.b={};{let k;for(const R of fs.readFileSync(path.join(__dirname,'quasi.txt'),'utf8').trim().split(/\r?\n/)){if(R[0]=='#')continue;if(R[0]=='@'){const f=R.slice(1).split(';').filter(Boolean);for(const x of f)if(!U.some(q=>q.t.startsWith(x)))throw Error('quasi: '+x);SA.q.push([f,k={}]);continue}
  const[c,x]=R.split('|');if(R[0]=='='){const v=c.slice(1).split(' ');if(!v.every(o=>P[o]))throw Error(R);SA.b[v.sort().join('-')]=x}else{if(!P[c]||!x)throw Error(R);k[c]=x}}}
 for(const[c,g,a]of L('colonie.txt',3)){if(!P[c])throw Error(c);SA.c[c]=[g,+a]}
 fs.writeFileSync(path.join(R,'dati','sapere.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\nexport const SAPERE='+JSON.stringify(SA)+';\n')}
fs.writeFileSync(path.join(R,'dati','paesi.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\nexport const PAESI='+JSON.stringify(paesi)+';\nexport const DOMANDE='+JSON.stringify(Q)+';\n');
// delle spedizioni gia' uscite si conservano intere solo le domande che non esistono piu' uguali
{const F=path.join(R,'dati/passate.js'),[testa,v]=fs.readFileSync(F,'utf8').split('export const VECCHIE='),ora=Object.fromEntries(Q.map(q=>[q.id,JSON.stringify(q)])),V=JSON.parse(v.trim().replace(/;$/,'')).filter(q=>ora[q.id]!=JSON.stringify(q));fs.writeFileSync(F,testa+'export const VECCHIE='+JSON.stringify(V)+';\n');console.log('domande vecchie conservate:',V.length)}
// voli: le due citta' di ogni rotta, per disegnare la linea con l'aereo nella risposta (voli.json -> dati/voli.js). Anche quelli delle spedizioni gia' uscite
{const V=JSON.parse(fs.readFileSync(path.join(__dirname,'voli.json'),'utf8')),pas=fs.readFileSync(path.join(R,'dati/passate.js'),'utf8'),o={};for(const k in V)if(Q.some(q=>q.id==k)||pas.includes('"'+k+'"'))o[k]=V[k];for(const q of Q)if(q.id.startsWith('cur-vo-')&&!o[q.id])throw 'volo senza citta: '+q.id;
 fs.writeFileSync(path.join(R,'dati/voli.js'),'// GENERATO da strumenti/genera.cjs: [partenza, lat, lon, arrivo, lat, lon]\nexport const VOLI='+JSON.stringify(o)+';\n')}
console.log('curiose',Q.filter(q=>q.c).length,'domande',Q.length,'| bambini',Q.filter(q=>q.l.includes('b')).length,'ragazzi',Q.filter(q=>q.l.includes('r')).length,'adulti',Q.filter(q=>q.l.includes('a')).length);
if(process.argv[3])for(const q of Q)console.log(q.s,q.l,q.id,'|',q.t,'|',q.ok.length,q.ok.map((o,k)=>P[o].nome+q.liv[k]).join(', '));
