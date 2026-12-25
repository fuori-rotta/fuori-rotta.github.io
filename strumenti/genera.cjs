// Genera dati/paesi.js (paesi + domande) partendo da paesi.txt e dalle fonti scaricate.
// Uso: node strumenti/genera.cjs <cartella con countries.json, pop.json, fama.json>
const fs=require('fs'),path=require('path');const D=path.resolve(process.argv[2]);const R=path.join(__dirname,'..');
const J=f=>JSON.parse(fs.readFileSync(path.join(D,f),'utf8'));
const C=Object.fromEntries(J('countries.json').map(c=>[c.cca3,c])),pop=J('pop.json'),fama=J('fama.json');
const P={};
fs.readFileSync(path.join(__dirname,'paesi.txt'),'utf8').trim().split(/\r?\n/).forEach(l=>{const[id,art,nome,cap,,cur]=l.split('|');const c=C[id];
 P[id]={id,art,nome,cap:cap.split('/'),cur,iso:c.cca2.toLowerCase(),area:c.area,pop:pop[id],fama:fama[id],mare:!c.landlocked,reg:c.region,sub:c.subregion,lingue:Object.keys(c.languages),conf:c.borders.filter(b=>b)}});
const ids=Object.keys(P);for(const p of Object.values(P)){if(p.id=='LCA')p.fama=3000;p.conf=p.conf.filter(b=>P[b]);if(!(p.pop>0)||!(p.fama>=0)||!(p.area>0))throw Error('dati mancanti '+p.id)}
// confini veri che la fonte non conta (territori d'oltremare)
for(const[a,b]of[['FRA','BRA'],['FRA','SUR'],['FRA','NLD'],['DNK','CAN']])for(const[x,y]of[[a,b],[b,a]])if(!P[x].conf.includes(y))P[x].conf.push(y);
// notorietà: metà visite a Wikipedia in italiano, metà quanto un paese viene in mente a chi gioca in Italia (5 = subito)
const NOTI={5:'ITA FRA DEU ESP GBR USA CHN JPN BRA CHE AUT GRC RUS IND EGY ARG AUS CAN MEX PRT',4:'NLD BEL SWE NOR DNK FIN IRL ISL POL HRV SVN CZE HUN ROU ALB TUR TUN MAR UKR LBY CUB THA MLT SMR MCO ISR IRN ZAF COL CHL PER KEN KOR PRK SAU ARE LUX NZL MDV DZA ETH SRB BGR VEN IDN',
3:'SVK BIH MNE CYP AND LIE EST LVA LTU BLR MKD MDA GEO ARM IRQ SYR LBN JOR QAT AFG PAK BGD NPL LKA VNM PHL MYS SGP MNG KAZ NGA SEN GHA CMR SOM TZA MDG CIV COD URY PRY BOL ECU PAN CRI DOM JAM HTI KWT YEM SDN AGO MUS SYC CPV BHS ERI',
2:'AZE UZB TKM KGZ TJK MMR KHM LAO OMN BHR BTN UGA MOZ ZMB ZWE NAM BWA MLI NER TCD BFA MRT RWA GAB COG GIN LBR SLE SSD GTM HND NIC SLV GUY SUR TTO BRB FJI PNG TGO BEN GMB MWI BRN'};
{const voto={};for(const k in NOTI)for(const i of NOTI[k].split(' ')){if(!P[i]||voto[i])throw Error('noti '+i);voto[i]=+k}
 const ord=[...ids].sort((a,b)=>P[a].fama-P[b].fama);ord.forEach((i,k)=>P[i].f2=k/192+((voto[i]||1)-1)/4);for(const i of ids)P[i].fama=P[i].f2}
// lingue: correzioni alla fonte
const lingua=(i,k,si)=>{P[i].lingue=P[i].lingue.filter(x=>x!=k);if(si)P[i].lingue.push(k)};
for(const i of['AUT','CHE'])lingua(i,'deu',1);lingua('NAM','deu');lingua('BLZ','spa');lingua('LBN','fra');lingua('ISR','ara');lingua('BDI','eng',1);
// continenti: i paesi a cavallo valgono in entrambi
const cont={Europe:'Europa',Asia:'Asia',Africa:'Africa',Americas:'America',Oceania:'Oceania'};
for(const p of Object.values(P))p.cont=[cont[p.reg]];
for(const i of['RUS','TUR','CYP','GEO','ARM','AZE','KAZ'])P[i].cont=['Europa','Asia'];P.EGY.cont=['Africa','Asia'];
const L=s=>s.split(' ');
const isole=L('ATG BHS BHR BRB BRN CPV COM CUB CYP DMA DOM FJI GRD HTI ISL IDN IRL JAM JPN KIR MDG MDV MLT MHL MUS FSM NRU NZL PLW PNG PHL KNA LCA VCT WSM STP SYC SGP SLB LKA TLS TON TTO TUV GBR VUT');
const LISTE={
 med:L('ESP FRA MCO ITA SVN HRV BIH MNE ALB GRC TUR CYP SYR LBN ISR EGY LBY TUN DZA MAR MLT'),
 nero:L('BGR ROU UKR RUS GEO TUR'),baltico:L('DEU POL LTU LVA EST RUS FIN SWE DNK'),
 danubio:L('DEU AUT SVK HUN HRV SRB ROU BGR MDA UKR'),
 equatore:L('ECU COL BRA STP GAB COG COD UGA KEN SOM IDN MDV KIR'),
 ue:L('AUT BEL BGR CYP HRV DNK EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD POL PRT CZE ROU SVK SVN ESP SWE HUN'),
 euro:L('AUT BEL BGR CYP HRV EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD PRT SVK SVN ESP AND MCO SMR MNE'),
 re:L('AND ATG ARE AUS BHS BHR BEL BLZ BTN BRN KHM CAN DNK SWZ JPN JOR GRD JAM KWT LSO LIE LUX MYS MAR MCO NLD NZL NOR OMN PNG QAT GBR KNA LCA VCT SLB ESP SWE SAU THA TON TUV'),
 rosso:L('EGY SDN ERI DJI YEM SAU JOR ISR'),caraibi:L('ATG BHS BRB CUB DMA GRD HTI JAM DOM KNA LCA VCT TTO'),
 himalaya:L('IND NPL BTN CHN PAK MMR'),alpi:L('ITA FRA CHE AUT SVN DEU LIE MCO'),ande:L('VEN COL ECU PER BOL CHL ARG'),
 amazzonia:L('BRA PER COL VEN ECU BOL GUY SUR FRA'),nilo:L('EGY SDN SSD UGA ETH TZA RWA BDI KEN COD ERI'),
 mondiali:L('URY ITA FRA BRA CHE SWE CHL GBR MEX DEU ARG ESP USA JPN KOR ZAF RUS QAT CAN')};
const Q=[];const v=f=>ids.filter(i=>f(P[i]));
const add=(slot,id,t,ok,nota='')=>{ok=[...new Set(ok)];for(const o of ok)if(!P[o])throw Error(id+o);if(ok.length<4||ok.length>75){console.log('  scartata',id,ok.length);return}
 // rarità: dal più noto al meno noto, in cinque fasce
 ok.sort((a,b)=>P[b].fama-P[a].fama);const n=ok.length;const liv=ok.map((_,k)=>n<5?Math.round(k*4/(n-1)):Math.floor(k*5/n));Q.push({id,s:slot,t,n:nota,ok,liv})};
const con=p=>p.art?(p.art.endsWith("'")?p.art+p.nome:p.art+' '+p.nome):p.nome;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const tutte=[...'ABCEFGILMNPRSTU'];
// 0: confini (esclusi i paesi con confini contesi o basi militari all'estero)
const no=L('ISR SRB ALB MAR GBR CYP');for(const i of ids)if(!no.includes(i))if(P[i].conf.length>=5)add(0,'conf-'+i,`confina con ${con(P[i])}`,P[i].conf,'Valgono solo i confini via terra.'+(i=='ITA'?' Il Vaticano non è in gioco: non è membro dell\'ONU.':''));
// 1: continenti
const DOVE={Europa:'in Europa',Asia:'in Asia',Africa:'in Africa',America:'nelle Americhe',Oceania:'in Oceania'},cav='I paesi a cavallo tra due continenti valgono in entrambi.';
for(const[c,d]of Object.entries(DOVE)){const in_=p=>p.cont.includes(c);
 add(1,'nomare-'+c,`si trova ${d} e non ha il mare`,v(p=>in_(p)&&!p.mare),'Il mar Caspio conta come lago. '+cav);
 add(1,'isola-'+c,`si trova ${d} ed è fatto solo di isole`,isole.filter(i=>in_(P[i])),'Vale anche chi divide un\'isola con altri. L\'Australia non conta.');
 add(1,'mare-'+c,`si trova ${d} e ha il mare`,v(p=>in_(p)&&p.mare),cav);
 add(1,'piccolo-'+c,`si trova ${d} ed è più piccolo della Sicilia`,v(p=>in_(p)&&p.area<25800),'La Sicilia misura circa 25.700 km².');
 add(1,'grande-'+c,`si trova ${d} ed è più grande dell'Italia`,v(p=>in_(p)&&p.area>302000&&p.id!='ITA'),'L\'Italia misura circa 302.000 km². '+cav);
 add(1,'pochi-'+c,`si trova ${d} e ha meno di 5 milioni di abitanti`,v(p=>in_(p)&&p.pop<5e6),cav);
 add(1,'tanti-'+c,`si trova ${d} e ha più di 40 milioni di abitanti`,v(p=>in_(p)&&p.pop>40e6),cav)}
// 2: parole
const nn='Vale il nome in italiano, senza articolo.';
for(const l of[...'ABCEGILMNPRSTU'])add(2,'ini-'+l,`ha un nome che inizia per ${l}`,v(p=>norm(p.nome)[0]==l),nn);
for(const l of tutte)add(2,'cap-'+l,`ha la capitale che inizia per ${l}`,v(p=>p.cap.some(c=>norm(c.replace(/^(L'|La |Il )(?=Avana|Valletta|Cairo)/,''))[0]==l)),'Vale il nome in italiano, senza articolo.');
for(const k of[4,5,6,7])add(2,'lett-'+k,`ha un nome di ${k} lettere`,v(p=>/^\p{L}+$/u.test(p.nome)&&p.nome.length==k),nn);
add(2,'consonante','ha un nome che finisce per consonante',v(p=>/[^AEIOUY]$/.test(norm(p.nome))),nn+' La Y qui conta come vocale.');
add(2,'doppi','ha un nome con dentro la parola "Guinea", "Congo", "Corea" o "Sudan"',v(p=>/Guinea|Congo|Corea|Sudan/.test(p.nome)));
add(2,'stan','ha un nome che finisce in "-stan"',v(p=>/stan$/.test(p.nome)));
add(2,'santo','ha un santo o una santa nel nome, suo o della capitale',v(p=>/^(San|Santa|Santo|Saint|São) /.test(p.nome)||p.cap.some(c=>/^(San|Santa|Santo|Saint|São) /.test(c))),'Valgono i nomi che iniziano per San, Santa, Santo, Saint o São.');
// 3: numeri
const M=n=>v(p=>n(p));
add(3,'p100','ha più di 100 milioni di abitanti',M(p=>p.pop>1e8));add(3,'p50100','ha tra 50 e 100 milioni di abitanti',M(p=>p.pop>5e7&&p.pop<1e8));
add(3,'p1','ha meno di un milione di abitanti',M(p=>p.pop<1e6));add(3,'p02','ha meno di 200.000 abitanti',M(p=>p.pop<2e5));
add(3,'pita','ha più abitanti dell\'Italia',M(p=>p.pop>P.ITA.pop&&p.id!='ITA'),'L\'Italia ne ha circa 59 milioni.');
add(3,'a1m','è grande più di un milione di km²',M(p=>p.area>1e6),'Più di tre volte l\'Italia.');add(3,'a1k','è più piccolo di mille km²',M(p=>p.area<1000),'Meno della città di Roma, che ne misura circa 1.285.');
add(3,'aita','è grande tra una e due volte l\'Italia',M(p=>p.area>302500&&p.area<604000&&p.id!='ITA'),'Tra 302.000 e 604.000 km².');
add(3,'vuoto','ha meno di 10 abitanti per km²',M(p=>p.pop/p.area<10),'L\'Italia ne ha circa 195.');add(3,'pieno','ha più di 400 abitanti per km²',M(p=>p.pop/p.area>400),'L\'Italia ne ha circa 195.');
add(3,'c7','confina con almeno 7 paesi',M(p=>p.conf.length>=7),'Contano solo i confini via terra con stati membri dell\'ONU.');
add(3,'nomaregr','non ha il mare ed è più grande dell\'Italia',M(p=>!p.mare&&p.area>302500),'Il mar Caspio conta come lago.');
add(3,'nomarepic','non ha il mare ed è più piccolo della Svizzera',M(p=>!p.mare&&p.area<41000),'La Svizzera misura circa 41.300 km².');
add(3,'afr30','si trova in Africa e ha più di 30 milioni di abitanti',M(p=>p.cont.includes('Africa')&&p.pop>3e7));
// 4: speciali
const S=(k,t,n)=>add(4,k,t,LISTE[k],n);
S('med','si affaccia sul Mediterraneo','Adriatico, Ionio ed Egeo compresi.');S('nero','si affaccia sul Mar Nero');S('baltico','si affaccia sul Mar Baltico');S('danubio','è bagnato dal Danubio','Anche solo per un breve tratto.');
S('equatore','è attraversato dall\'equatore','Vale anche se l\'equatore passa solo nel suo mare.');S('ue','fa parte dell\'Unione europea');S('euro','usa l\'euro come moneta','Anche fuori dall\'Unione europea.');
S('re','ha un re, una regina, un principe o un sultano','Valgono anche emiri, il Giappone e i paesi che hanno come re Carlo III.');S('rosso','si affaccia sul Mar Rosso','Golfo di Aqaba compreso.');S('caraibi','è un\'isola o un arcipelago dei Caraibi','Bahamas comprese.');
S('himalaya','ha un pezzo di Himalaya');S('alpi','ha un pezzo di Alpi');S('ande','è attraversato dalle Ande');S('amazzonia','ha un pezzo di Amazzonia','Contano anche i territori d\'oltremare.');S('nilo','fa parte del bacino del Nilo');
S('mondiali','ha ospitato i mondiali di calcio maschili','Dal 1930 al 2026. L\'Inghilterra vale come Regno Unito.');
for(const[k,n]of[['spa','lo spagnolo'],['fra','il francese'],['por','il portoghese'],['ara','l\'arabo'],['eng','l\'inglese'],['deu','il tedesco']])add(4,'lin-'+k,`ha ${n} tra le lingue ufficiali o di lavoro`,v(p=>p.lingue.includes(k)),'Contano solo le lingue valide in tutto lo Stato.');
const paesi=ids.map(i=>{const p=P[i];return{id:i,n:p.nome,a:p.art,c:p.cap[0],f:p.iso,k:p.cont[0],p:p.pop,m:p.area,u:p.cur}});
fs.mkdirSync(path.join(R,'dati'),{recursive:true});
fs.writeFileSync(path.join(R,'dati','paesi.js'),'// File generato da strumenti/genera.cjs: non modificare a mano\nexport const PAESI='+JSON.stringify(paesi)+';\nexport const DOMANDE='+JSON.stringify(Q)+';\n');
console.log('domande',Q.length,[0,1,2,3,4].map(s=>Q.filter(q=>q.s==s).length));
if(process.argv[3])for(const q of Q)if(q.s>0)console.log(q.id,q.ok.length,q.ok.map((o,k)=>P[o].nome+q.liv[k]).join(', '));
