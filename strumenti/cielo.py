# Costruisce le tappe del viaggio totale oltre Voyager 1 da cataloghi astronomici veri.
# python -I strumenti/cielo.py <cartella dei cataloghi>   ->  dati/tappe.js e <cartella>/foto.json (da dare a strumenti/cielo-foto.py)
# Cataloghi: eso.csv (NASA Exoplanet Archive), hyg.csv (HYG v4.1), ngc.csv (OpenNGC), psr/glob/abell/mwsc/near/mq.csv (HEASARC), w_*.html (Wikipedia)
import csv,io,json,math,os,re,sys,html
D=sys.argv[1];Q=os.path.dirname(os.path.abspath(__file__));AL=9.461e12;LY=3.26156
def leggi(f,d=','): return list(csv.DictReader(io.open(os.path.join(D,f),encoding='utf8'),delimiter=d))
def num(x):
    try: v=float(x);return v if v>-2e9 and v!=-32768 else None
    except: return None
def it(v,s=2):
    if v==0: return '0'
    v=float(f'%.{s}g'%v);t=f'{v:,.10f}'.rstrip('0').rstrip('.') if v<1000 else f'{v:,.0f}'
    return t.replace(',','_').replace('.',',').replace('_','.')
def grande(v,s=2):
    for k,u,t in ((1e9,'miliardo','miliardi'),(1e6,'milione','milioni')):
        if v>=k*.9995: c=it(v/k,s);return c+' '+(u if c=='1' else t)+' di'
    return it(v,s)
def anni(v,s=2): return grande(v,s)+' anni'
# distanza attuale e tempo di viaggio della luce, in anni luce, dallo spostamento verso il rosso (H0 67,7; materia 0,31)
def cosmo(z):
    n=400;c=t=0
    for i in range(n):
        x=z*(i+.5)/n;e=math.sqrt(.31*(1+x)**3+.69);c+=1/e;t+=1/e/(1+x)
    return c*z/n*14.44e9,t*z/n*14.44e9
COS=dict(l.split(':') for l in '''And:di Andromeda;Ant:della Macchina Pneumatica;Aps:dell'Uccello del Paradiso;Aqr:dell'Acquario;Aql:dell'Aquila;Ara:dell'Altare;Ari:dell'Ariete;Aur:dell'Auriga;Boo:del Boote;Cae:del Bulino;Cam:della Giraffa;Cnc:del Cancro;CVn:dei Cani da Caccia;CMa:del Cane Maggiore;CMi:del Cane Minore;Cap:del Capricorno;Car:della Carena;Cas:di Cassiopea;Cen:del Centauro;Cep:di Cefeo;Cet:della Balena;Cha:del Camaleonte;Cir:del Compasso;Col:della Colomba;Com:della Chioma di Berenice;CrA:della Corona Australe;CrB:della Corona Boreale;Crv:del Corvo;Crt:del Cratere;Cru:della Croce del Sud;Cyg:del Cigno;Del:del Delfino;Dor:del Dorado;Dra:del Dragone;Equ:del Cavallino;Eri:dell'Eridano;For:della Fornace;Gem:dei Gemelli;Gru:della Gru;Her:di Ercole;Hor:dell'Orologio;Hya:dell'Idra;Hyi:dell'Idra Maschio;Ind:dell'Indiano;Lac:della Lucertola;Leo:del Leone;LMi:del Leone Minore;Lep:della Lepre;Lib:della Bilancia;Lup:del Lupo;Lyn:della Lince;Lyr:della Lira;Men:della Mensa;Mic:del Microscopio;Mon:dell'Unicorno;Mus:della Mosca;Nor:del Regolo;Oct:dell'Ottante;Oph:dell'Ofiuco;Ori:di Orione;Pav:del Pavone;Peg:di Pegaso;Per:di Perseo;Phe:della Fenice;Pic:del Pittore;Psc:dei Pesci;PsA:del Pesce Australe;Pup:della Poppa;Pyx:della Bussola;Ret:del Reticolo;Sge:della Freccia;Sgr:del Sagittario;Sco:dello Scorpione;Scl:dello Scultore;Sct:dello Scudo;Ser:del Serpente;Se1:del Serpente;Se2:del Serpente;Sex:del Sestante;Tau:del Toro;Tel:del Telescopio;Tri:del Triangolo;TrA:del Triangolo Australe;Tuc:del Tucano;UMa:dell'Orsa Maggiore;UMi:dell'Orsa Minore;Vel:delle Vele;Vir:della Vergine;Vol:del Pesce Volante;Vul:della Volpetta'''.replace('\n','').split(';'))
# cosa succedeva sulla Terra quando e' partita la luce che vediamo adesso
STORIA=[(1969,'l\'uomo arrivava sulla Luna'),(1946,'l\'Italia diventava una repubblica'),(1927,'usciva il primo film parlato'),(1912,'affondava il Titanic'),(1889,'si inaugurava la Torre Eiffel'),(1861,'nasceva il Regno d\'Italia'),(1821,'moriva Napoleone'),(1789,'cominciava la Rivoluzione francese'),(1756,'nasceva Mozart'),(1687,'Newton spiegava la gravità'),(1631,'Galileo stava per finire sotto processo'),(1610,'Galileo scopriva le lune di Giove'),(1564,'nasceva Shakespeare'),(1492,'Colombo arrivava in America'),(1452,'nasceva Leonardo da Vinci'),(1348,'la peste nera arrivava in Italia'),(1321,'moriva Dante'),(1271,'Marco Polo partiva per la Cina'),(1173,'cominciavano i lavori della Torre di Pisa'),(1066,'i Normanni conquistavano l\'Inghilterra'),(800,'Carlo Magno diventava imperatore'),(476,'cadeva l\'Impero romano d\'Occidente'),(313,'Costantino lasciava liberi i cristiani'),(79,'il Vesuvio seppelliva Pompei'),(-44,'veniva ucciso Giulio Cesare'),(-218,'Annibale passava le Alpi con gli elefanti'),(-490,'si combatteva a Maratona'),(-753,'secondo la leggenda nasceva Roma')]
ERE=[(3400,['si costruivano le grandi piramidi d\'Egitto','gli Egizi costruivano le piramidi'],4300,4800),]
usate={}
def quando(t):
    a=2026-t
    if t<2830:
        m=[(abs(a-y),y,s) for y,s in STORIA];d,y,s=min(m)
        if d<=max(2,t*.03) and usate.setdefault(y,t)==t: return s if d<=1 else ', più o meno, '+s
        return None
    for lo,hi,s in ((2830,4300,'nel Mediterraneo si navigava già, ma Roma non esisteva ancora'),(4300,4800,'gli Egizi costruivano le grandi piramidi'),(4800,5600,'qualcuno stava inventando la scrittura'),(5600,11000,'gli uomini imparavano a coltivare la terra'),(11000,20000,'l\'era glaciale stava finendo'),(20000,44000,'gli uomini dipingevano le prime caverne d\'Europa'),(44000,3e5,'l\'uomo viveva ancora di caccia'),(3e5,2.6e6,'c\'erano già antichi uomini, ma non ancora noi'),(2.6e6,7e6,'i nostri antenati imparavano a camminare su due piedi'),(7e6,2.3e7,'il mondo era pieno di scimmie, e gli uomini non c\'erano'),(2.3e7,6.6e7,'i dinosauri erano spariti e toccava ai mammiferi'),(6.6e7,1.45e8,'il mondo era dei dinosauri, e spuntavano i primi fiori'),(1.45e8,2.01e8,'c\'erano i grandi dinosauri dal collo lungo'),(2.01e8,2.33e8,'comparivano i primi dinosauri'),(2.33e8,2.99e8,'le terre erano unite in un solo continente, la Pangea'),(2.99e8,3.59e8,'nelle foreste volavano libellule grandi come gabbiani'),(3.59e8,4.19e8,'era l\'età dei pesci, e qualcuno provava a uscire dall\'acqua'),(4.19e8,5.4e8,'la vita stava quasi tutta in mare'),(5.4e8,1e9,'non c\'era nemmeno un animale con le zampe'),(1e9,1.6e9,'sulla Terra vivevano solo esseri microscopici'),(1.6e9,2.1e9,'nascevano le prime cellule complesse'),(2.1e9,2.5e9,'l\'aria della Terra si riempiva di ossigeno'),(2.5e9,3.7e9,'sulla Terra c\'erano solo batteri'),(3.7e9,4.54e9,'la Terra era appena nata'),(4.54e9,2e10,'la Terra non esisteva ancora')):
        if lo<=t<hi: return s
def luce(t,k):
    q=quando(t)
    if not q: return [f' La sua luce ci mette {it(t)} anni ad arrivare fino a noi.',f' La vediamo com\'era intorno al {2026-t:.0f}.','',f' Un messaggio radio partito oggi arriverebbe nel {2026+t:.0f}.'][k%4] if t<900 else ''
    if t<2830: return f' La luce che vediamo è partita quando {q}.'.replace('quando ,','quando,')
    return [' La luce che vediamo oggi è partita quando ',' Quando è partita la sua luce, ',' Lo vediamo com\'era quando '][k%2]+q+'.'
T=[];FOTO={};visti=set()
def chiave(n): return re.sub(r'[^a-z0-9]','',n.lower())
def metti(n,a,d,r,t,foto=None,dove=None,peso=0,tipo=''):
    k=chiave(n)
    if k in visti: return
    visti.add(k);T.append(dict(n=n,a=a,d=d,r=r,t=re.sub(r'\s+',' ',t).strip(),p=peso,k=tipo,f=(foto,*dove) if foto else None))
ngc={r['Name']:r for r in leggi('ngc.csv',';')}
def gradi(r): h,m,s=map(float,r['RA'].split(':'));g=r['Dec'];e=[float(x) for x in g[1:].split(':')];return round((h+m/60+s/3600)*15,5),round((-1 if g[0]=='-' else 1)*(e[0]+e[1]/60+e[2]/3600),5)
sig=lambda n:re.sub(r'^(NGC|IC)\s*0*(\d+)$',lambda m:m[1]+m[2].zfill(4),n)
# --- le famose, scritte a mano
SOLE=[]
for l in io.open(os.path.join(Q,'cielo.txt'),encoding='utf8'):
    if l.startswith('#'): continue
    n,a,d,r,pos,t,_=l.rstrip('\n').split('|')
    if d.endswith('km'): SOLE.append(dict(n=n,a=a,d=float(d[:-3]),r=r,t=t));visti.add(chiave(n));continue
    d=cosmo(float(d[2:]))[0] if d[0]=='z' else float(d[:-3]);f=None
    if r[0]=='F': fov=float(r[1:]);r='';f=fov;pos=gradi(ngc[pos]) if pos in ngc else tuple(map(float,pos.split(',')))
    if r=='' and l.split('|')[4] in ngc:
        g=ngc[l.split('|')[4]];visti.add(chiave(re.sub(r'^(NGC|IC)0*',r'\1',g['Name'])))
        if g['M']: visti.add('m'+str(int(g['M'])))
    for x in re.findall(r'(?:NGC|IC|M|PSR|Abell|3C) ?[\w.+-]+',n): visti.add(chiave(x))
    metti(n,a,d,r,t,f,pos,1e9,'famosa')
for x in ('NGC1976','NGC0224','M31','M42','M45','Pleiades','NGC4039','NGC1977','Rosette','NGC2244','NGC2237','NGC2238','NGC0869','NGC0884','NGC6992','NGC6995','NGC5195','Omicron','Toliman','Rigil Kentaurus','Proxima Centauri','Barnards Star','Sirius','Procyon','Pollux','Arcturus','Castor','Regulus','Canopus','Polaris','Mira A','Mira','Titawin','51 Peg b','Rigel','Sol','Cygnus X-1','3C 273','Hydor','Abell 1656','Abell 426','Abell 2744','Abell S0373','PSR B1257+12 A','PSR J1748-2446ad','PSR B0531+21','PSR J0534+2200','PSR B0833-45','PSR J0835-4510','PSR J1921+2153','PSR J1300+1240','PSR J1915+1606','PSR B1957+20','PSR J1959+2048','PSR J0737-3039A','PSR J0737-3039B','NGC0292','NGC6822','NGC7318','Intercrus','LMC','SMC','NGC3034','NGC3031','Ran','Helvetios','Copernicus','Barnard\'s Star','NGC4676','NGC4676A','NGC4676B','NGC7317','NGC7319','NGC7320','GRO J1655-40 b'): visti.add(chiave(x));visti.add(chiave(re.sub('^(NGC|IC)0*',r'\1',x)))
# --- stelle con un nome proprio
ITA={"Kapteyn's Star":'Stella di Kapteyn',"Luyten's Star":'Stella di Luyten',"Teegarden's Star":'Stella di Teegarden',"Van Maanen's Star":'Stella di van Maanen',"Przybylski's Star":'Stella di Przybylski',"Van Maanen 2":'Stella di van Maanen','Alcyone':'Alcione','Merope':'Merope','Electra':'Elettra','Taygeta':'Taigete','Bellatrix':'Bellatrix','Denebola':'Denebola'}
def tinta(s,L):
    s=s.strip().lstrip('gkdm') ;c=s[:1].upper()
    g=('gigante' if re.search(r'III|II|Ia|Ib|I[^V]|I$',s) and L>30 else '')
    r={'O':'s-azzurra','B':'s-azzurra','A':'s-bianca','F':'s-bianca','G':'s-gialla','K':'s-arancio','M':'s-gigante' if g else 's-rossa','S':'s-gigante','C':'s-gigante','D':'nana','W':'s-azzurra'}.get(c,'s-bianca')
    co={'O':'azzurra','B':'azzurra','A':'bianca','F':'bianca','G':'gialla','K':'arancione','M':'rossa','S':'rossa','C':'rossa'}.get(c,'')
    return r,co,g
i=0
for r in sorted(leggi('hyg.csv'),key=lambda r:float(r['dist'])):
    n=r['proper']
    if not n or n[0].islower() or r['con'] not in COS and r['con'] not in ('Ser',): continue
    d=float(r['dist'])*LY;L=num(r['lum'])
    if d>4000 or not L: continue
    s,co,g=tinta(r['spect'],L);n=ITA.get(n,n)
    v=f'fa {it(L)} volte la luce del Sole' if L>=1.5 else 'fa quasi la stessa luce del Sole' if L>.7 else 'è meno luminosa del Sole' if L>.05 else 'è una lampadina fioca: per arrivare alla luce del Sole ne servono '+it(1/L)
    m=float(r['mag']);o=' Per vederla serve un telescopio.' if m>7 and i%2 else ' A occhio nudo si vede bene.' if m<3 else ''
    metti(n,('alla ' if n[:6]=='Stella' else 'ad ' if n[0]=='A' else 'a ')+n,d,s,f"Una stella {'gigante ' if g else ''}{co} nella costellazione {COS[r['con']]}: {v}."+(luce(d,i//2+i%2*2) or o),peso=1000-m*40,tipo='stella');i+=1
# --- pianeti di altre stelle
def pianeta(r,i):
    R=num(r['pl_rade']);M=num(r['pl_bmasse']);P=num(r['pl_orbper']);K=num(r['pl_eqt']);y=r['disc_year'];f=[]
    if r['cb_flag']=='1': f.append((9,'In cielo ha due soli, come il pianeta di Luke in Guerre Stellari.'))
    if P:
        if P<1: f.append((8,f'Un anno lì dura appena {it(P*24)} ore.'))
        elif P<12: f.append((5,f'Un anno lì dura solo {it(P)} giorni.'))
        elif P<1000: f.append((3,f'Il suo anno dura {it(P,3)} giorni'+(', quasi come il nostro.' if 330<P<400 else '.')))
        else: f.append((5,f'Per fare un anno ci mette {it(P/365.25)} dei nostri.'))
    if K:
        C=K-273
        if C>1200: f.append((7,f'Fa così caldo, circa {it(C)} gradi, che '+('il ferro si scioglie.' if C>1540 else 'il rame si scioglie.' if C>1085 else '')))
        elif C>350: f.append((4,f'Ci sono circa {it(C)} gradi: più che in un forno.'))
        elif 0<=C<=45: f.append((9,f'La temperatura stimata è di circa {it(C)} gradi: niente male.'))
        elif C<-60: f.append((5,f'Ci sono circa {it(-C)} gradi sotto zero.'))
    if R:
        if .85<=R<=1.15: f.append((8,'È grande quasi come la Terra.'))
        elif R<.85: f.append((8,'È più piccolo della Terra.'))
        elif R<8: f.append((3,f'È largo {it(R)} volte la Terra.'))
        else: j=R/11.2;f.append((3,'È grande quasi come Giove.' if j<1.15 else f'È largo {it(j)} volte Giove.'))
    if M and M>950: f.append((4,f'Pesa come {it(M/317.8)} pianeti Giove messi insieme.'))
    e=int(r['sy_pnum'])
    if e>=4: f.append((6,f'Fa parte di una famiglia di {e} pianeti.'))
    f.sort(key=lambda x:-x[0]);p=sum(x[0] for x in f[:3])
    C=(K or 500)-273;w='p-oceano' if R and R<2.6 and -20<C<60 else 'p-roccia' if R and R<1.8 and C<700 else 'p-lava' if C>1300 and (R or 9)<3 else 'p-ghiaccio' if C<-60 and (R or 9)<6 else 'p-freddo' if C<-60 else 'p-caldo' if C>900 else ['p-blu','p-nettuno','p-fasce'][i%3]
    return ' '.join(x[1] for x in f[:2])+(f' Scoperto nel {y}.' if len(f)<3 or i%2 else ''),p+(4 if len(r['pl_name'])<13 else 0)-(5 if re.match('KMT|OGLE|MOA|TIC|TYC|2MASS|UKIRT|BD',r['pl_name']) else 0),w
for i,r in enumerate(leggi('eso.csv')):
    d=num(r['sy_dist'])
    if not d or r['pl_name'][0].islower(): continue
    t,p,w=pianeta(r,i)
    if t: metti(r['pl_name'],'al pianeta '+r['pl_name'],d*LY,w,t,peso=p,tipo='pianeta')
# --- pulsar
def pulsar(r,i):
    P=num(r['period']);f=1/P;a=num(r['age']);n=r['name']
    t=f'Gira {it(f,3)} volte al secondo'+(', più di un frullatore.' if f>400 else ', più del motore di un\'auto da corsa.' if f>250 else '.') if f>=1.95 else f'Fa un giro ogni {it(P,3)} secondi: '+('è una delle più lente.' if P>6 else 'come un faro nella notte.' if i%2 else 'per una stella intera, è pochissimo.')
    if num(r['period_bin']): b=num(r['period_bin']);t+=' Ha una compagna che le gira intorno in '+(it(b*24)+' ore.' if b<2 else it(b)+' giorni.')
    elif a and a<1e5: t+=f' È giovanissima: circa {anni(a)}.'.replace('milioni di anni','milioni di anni')
    else: t+=[' È larga una ventina di chilometri, ma pesa più del Sole.',' Un cucchiaino della sua materia peserebbe miliardi di tonnellate.',f" L'hanno scoperta nel {r['discovery_date']}.",' È quello che resta di una stella esplosa.'][i%4]
    return t,(30 if f>100 else 0)+(20 if a and a<1e5 else 0)+(15 if num(r['period_bin']) else 0)+(15 if r['alt_name'] else 0)+(20 if P>4 else 0)
for i,r in enumerate(leggi('psr.csv')):
    d=num(r['distance'])
    if not d or not num(r['period']) or not r['discovery_date'].strip(): continue
    t,p=pulsar(r,i);n=r['alt_name'] or r['name']
    if chiave(r['name']) in visti or '_' in n: continue
    m='AXP' in r['pulsar_type'] or 'SGR' in n
    metti(n,('alla magnetar ' if m else 'alla pulsar ')+n,d*1000*LY,'magnetar' if m else 'pulsar',('Una stella di neutroni con un campo magnetico spaventoso. ' if m else '')+t,peso=p,tipo='pulsar')
# --- buchi neri
sys.path.insert(0,os.path.join(D,'..'));from tab import celle
os.chdir(D)
for r in celle('w_List_of_nearest_known_black_holes.html')[0]:
    if len(r)<10: continue
    m=re.match(r'(?:Gaia BH\d+|V\d+ \w+|[A-Z0-9]+ J?[\w.+−-]+|\w+ X-\d)',r[2]);l=re.match(r'~?([\d,]+)',r[0])
    if not m or not l: continue
    n=m[0].replace('−','-');M=next((num(x[1]) for x in [re.match(r'[~≈]?(\d+\.?\d*)',c) for c in r[9:10]] if x),None);t=re.search(r't= ?([\d,.]+) ?d',r[3])
    if not M or M<3 or M>100: continue
    s=f'Un buco nero che pesa {it(M)} volte il Sole.'
    if t: b=float(t[1].replace(',',''));s+=f' Una stella gli gira intorno in '+(it(b)+' giorni.' if b<1000 else it(b/365.25)+' anni.')
    y=re.search(r'\b(19|20)\d\d\b',' '.join(r[6:7]))
    if y: s+=f' Scoperto nel {y[0]}.'
    metti(n,'al buco nero '+n,float(l[1].replace(',','')),'buco',s,peso=100,tipo='buco')
# --- nebulose planetarie
NOMI={'NGC 6751':'Nebulosa Occhio Lucente','NGC 6905':'Nebulosa Lampo Blu','NGC 7009':'Nebulosa Saturno','NGC 3242':'Fantasma di Giove','NGC 2392':'NGC 2392','NGC 3132':'Nebulosa Anello del Sud','NGC 3587':'Nebulosa Gufo','NGC 650':'Piccola Nebulosa Manubrio','NGC 7662':'Palla di Neve Blu','NGC 6826':'Nebulosa Ammiccante','NGC 6369':'Piccolo Fantasma','NGC 6537':'Nebulosa Ragno Rosso','NGC 3918':'Planetaria Blu','NGC 6210':'Nebulosa Tartaruga','NGC 2818':'NGC 2818','NGC 40':'Nebulosa Papillon','NGC 246':'Nebulosa Teschio'}
for i,r in enumerate(celle('w_List_of_planetary_nebulae.html')[0]):
    if len(r)<9: continue
    m=re.search(r'(?:NGC|IC) \d+',r[3]+' '+r[4]);d=num(re.sub(r'[^\d.].*','',r[6]))
    if not m or not d or sig(m[0]) not in ngc: continue
    g=ngc[sig(m[0])];n=NOMI.get(m[0],m[0]);w=max(.02,(num(g['MajAx']) or .6)/60*1.8)
    s=f"Una nebulosa planetaria nella costellazione {COS[g['Const']]}: il gas soffiato via da una stella morente."+(f' La scoprirono nel {r[5]}.' if re.fullmatch(r'\d{4}',r[5]) and i%2 else luce(d*1000,i))
    metti(n,('alla '+n if re.match('Neb|Pic|Pla|Palla',n) else 'al '+n if re.match('Fan',n) else 'a '+n),d*1000,'',s,w,gradi(g),peso=60 if n!=m[0] else 20,tipo='nebulosa');visti.add(chiave(m[0]))
# --- ammassi di stelle
AM={'NGC 4755':'Scrigno di Gioielli','NGC 6475':'Ammasso di Tolomeo','NGC 6405':'Ammasso Farfalla','NGC 6705':'Ammasso Anatra Selvatica','NGC 457':'Ammasso Gufo','NGC 3532':'Pozzo dei Desideri','NGC 2264':'Ammasso Albero di Natale'}
for i,r in enumerate(leggi('mwsc.csv')):
    n=re.sub(r'\s+',' ',r['name']);g=ngc.get(sig(n));d=num(r['distance']);a=num(r['log_age'])
    if not g or not d or not a or r['cluster_type']=='glo' or g['Type'] not in ('OCl','Cl+N'): continue
    e=10**a;h=AM.get(n,('M'+str(int(g['M'])) if g['M'] else n));q=quando(e)
    s=f"Un ammasso di stelle nella costellazione {COS[g['Const']]}, tutte nate insieme circa {anni(e)} fa"+(f': allora {q}.' if q and e>3e6 else '.')
    metti(h,"all'"+h[0].lower()+h[1:] if h.startswith('Amm') else 'allo Scrigno di Gioielli' if h[0:2]=='Sc' else 'al '+h if h[0]=='P' else "all'ammasso "+h,d*LY,'',s,max(.12,min(1.2,(num(g['MajAx']) or 10)/60*1.5)),gradi(g),peso=70 if h!=n else (num(r['num_cluster_stars']) or 0)/50,tipo='ammasso');visti.add(chiave(n))
for i,r in enumerate(leggi('glob.csv')):
    n=re.sub(r'\s+',' ',r['name']);d=num(r['helio_distance']);g=ngc.get(sig(n));h='M'+str(int(g['M'])) if g and g['M'] else n
    if not d: continue
    c=f" nella costellazione {COS[g['Const']]}" if g and g['Const'] in COS else ''
    s=f"Una palla di vecchissime stelle{c}, tutte legate tra loro."+(luce(d*1000*LY,i) if i%2 else [' Hanno più di dieci miliardi di anni, più del doppio del Sole.',' Se ci fosse un pianeta, il suo cielo di notte sarebbe pieno di stelle brillantissime.'][i//2%2])
    metti(h,"all'ammasso globulare "+h,d*1000*LY,'',s,.22,(float(r['ra']),float(r['dec'])),peso=60 if h!=n else 25 if g else 5,tipo='globulare');visti.add(chiave(n))
# --- galassie: vicine (distanza misurata) e NGC/IC (dallo spostamento verso il rosso)
GAL={'NGC2537':'Galassia Zampa d\'Orso','NGC2685':'Galassia Elica','NGC3115':'NGC 3115','NGC4490':'Galassia Bozzolo','NGC4567':'Gemelli Siamesi','NGC4631':'Galassia Balena','NGC4651':'Galassia Ombrello','NGC4194':'Galassia Medusa','NGC1275':'Perseus A','NGC1316':'Fornax A','NGC4435':'Galassie Occhi','NGC5866':'Galassia Fuso'}
def forma(h): return 'Una galassia a spirale con una barra di stelle al centro' if h.startswith('SB') and h[:3]!='SB0' else 'Una galassia a spirale' if re.match('S[a-d]|SAB|SA|S\\?',h) else 'Una galassia ellittica, piena di stelle vecchie,' if h.startswith('E') else 'Una galassia a forma di lente' if re.match('S0|SB0|S-|E-S',h) else 'Una galassia dalla forma irregolare' if re.match('I|Sm|SBm',h) else 'Una galassia'
def galassia(g,d,t,i,p=0):
    n=re.sub(r'^(NGC|IC)0*',r'\1 ',g['Name']);h=GAL.get(g['Name']) or ('M'+str(int(g['M'])) if g['M'] else n);am=num(g['MajAx'])
    if h in (GAL.get(x) for x in ()) or not am: return
    if h==n and chiave(n) in visti or not re.fullmatch(r'(NGC|IC) \d+',n): return
    D=am/60*math.pi/180*d;s=f"{forma(g['Hubble'])} nella costellazione {COS[g['Const']]}."
    if i%2 and D>3000: k=D/1e5;s+=f' È larga circa {it(D)} anni luce'+(', più della nostra.' if k>1.3 else ', quasi come la nostra.' if k>.7 else '.')
    else: s+=luce(t,i)
    metti(h,('alle ' if h[:8]=='Galassie' else 'ai ' if h[:3]=='Gem' else 'alla ' if h[:3]=='Gal' else 'alla galassia ')+h,d,'',s,max(.025,am/60*1.6),gradi(g),peso=p+(80 if h!=n else 0)+am*6+(10 if (num(g['MinAx']) or 0)>.5*am else 4),tipo='galassia');visti.add(chiave(n))
for i,r in enumerate(leggi('near.csv')):
    d=num(r['distance']);x=re.match(r'(NGC|IC)(\d+)$',r['name']);g=x and ngc.get(x[1]+x[2].zfill(4))
    if g and d and d>.3 and g['Type'][0]=='G' and g['Const'] in COS: galassia(g,d*1e6*LY,d*1e6*LY,i,30)
NANE={'Sculptor':'Galassia nana dello Scultore','Fornax':'Galassia nana della Fornace','Carina':'Galassia nana della Carena','Draco':'Galassia nana del Dragone','Sextans':'Galassia nana del Sestante','LeoI':'Leo I','LeoII':'Leo II','Phoenix':'Galassia nana della Fenice','Cetus':'Galassia nana della Balena','Tucana':'Galassia nana del Tucano','AndI':'Andromeda I','AndII':'Andromeda II','AndIII':'Andromeda III','LeoA':'Leo A','WLM':'Galassia WLM','SagDIG':'Galassia irregolare del Sagittario','Aquarius':'Galassia nana dell\'Acquario','UMi':'Galassia nana dell\'Orsa Minore','Bootes':'Galassia nana del Boote','SexA':'Sestante A','SexB':'Sestante B','Antlia':'Galassia nana della Macchina Pneumatica','LeoP':'Leo P','LeoT':'Leo T','Pegasus':'Galassia nana di Pegaso','Hercules':'Galassia nana di Ercole','CVnI':'Galassia nana dei Cani da Caccia','AndV':'Andromeda V','AndVI':'Andromeda VI','AndVII':'Andromeda VII'}
for i,r in enumerate(leggi('near.csv')):
    n=NANE.get(re.sub(r'[\s-]','',r['name']));d=num(r['distance'])
    if n and d: metti(n,('alla ' if n[0:3]=='Gal' else 'ad ' if n[0]=='A' else 'a ')+n,d*1e6*LY,'nanagal','Una galassia piccolissima e fioca: ha poche stelle, molto sparse.'+luce(d*1e6*LY,i),peso=90,tipo='nana')
# le galassie di Messier hanno la distanza misurata: lo spostamento verso il rosso, cosi' vicino, sbaglia anche del doppio
from tab import celle
MES={}
for r in celle(os.path.join(D,'w_List_of_Messier_objects.html'))[0][1:]:
    m=re.match(r'M(\d+)',r[0]);k=[c for c in r if re.fullmatch(r'[\d,.]+([–-][\d,.]+)?',c)]
    if m and k: x=[float(y.replace(',','')) for y in re.split('[–-]',k[0])];MES[int(m[1])]=sum(x)/len(x)*1000
for i,g in enumerate(ngc.values()):
    if g['Type'][0]=='G' and g['M'] and MES.get(int(g['M']),0)>1e6: galassia(g,MES[int(g['M'])],MES[int(g['M'])],i,50)
for i,g in enumerate(ngc.values()):
    z=num(g['Redshift'])
    if g['Type'] in ('G','GPair','GTrpl') and z and .0125<z<.09 and g['Const'] in COS and num(g['MajAx']): c,t=cosmo(z);galassia(g,c,t,i)
# --- ammassi di galassie
ABELL={'Abell 1689':'è una delle lenti d\'ingrandimento più grandi del cielo: piega la luce delle galassie che stanno dietro','Abell 2218':'piega la luce delle galassie che stanno dietro e la trasforma in archi sottili','Abell 370':'uno dei primi in cui si vide la luce piegata in un grande arco','Abell 1367':'lo chiamano ammasso del Leone','Abell 2151':'lo chiamano ammasso di Ercole, ed è pieno di spirali','Abell 520':'è lo scontro tra due ammassi'}
for i,r in enumerate(sorted(leggi('abell.csv'),key=lambda r:-(num(r['_count']) or 0))):
    z=num(r['redshift']);n=re.sub(r'ABELL\s*0*(\d+)',r'Abell \1',r['name']);c=num(r['_count'])
    if not z or not .02<z<.6 or not re.fullmatch(r'Abell \d+',n) or not c or c<50: continue
    d,t=cosmo(z);k=ABELL.get(n)
    metti(n,"all'ammasso di galassie "+n,d,'',f"Un ammasso con più di {it(c)} galassie grandi"+(': '+k if k else '')+'.'+luce(t,i),max(.05,.0085/z),(float(r['ra']),float(r['dec'])),peso=200 if k else c/4,tipo='ammgal')
# --- quasar
for i,r in enumerate(leggi('mq.csv')):
    z=num(r['redshift']);n=re.sub(r'\.0$','',r['name'].replace('MARK ','Markarian '));m=num(r['rmag'])
    if not z or z<.1 or z>7.7 or not (n.startswith(('3C','PG','PKS','Mark')) or z>5.8) or len(n)>20 or re.search('[?#]',n): continue
    d,t=cosmo(z);s=['Il cuore acceso di una galassia: un buco nero gigante che divora gas.','Un buco nero enorme che brilla più di tutta la galassia che ha intorno.','Il gas che cade nel suo buco nero diventa più luminoso di miliardi di stelle.','È grande più o meno come il sistema solare, ma brilla più di un\'intera galassia.'][i%4]
    e=13.79e9-t
    metti(n,'al quasar '+n,d,'quasar',s+(f' Quando è partita la sua luce, l\'universo aveva {anni(e)}.' if z>1.2 and i%2 else f' La sua luce viaggia da {anni(t)}.'),peso=(40 if n.startswith('3C') else 20 if n.startswith(('PG','Mark')) else 30 if z>5.8 else 10),tipo='quasar')
# --- le galassie più lontane
for r in celle('w_List_of_most_distant_astronomical_objects.html')[0]:
    if len(r)<5: continue
    z=re.match(r'z ?[=≅] ?(\d+\.\d+)',r[2]);n=re.sub(r'\(.*','',r[1]).strip().replace('−','-')
    if not z or not r[4].startswith('Galaxy') or len(n)>24: continue
    z=float(z[1]);d,t=cosmo(z);b=13.79e9-t
    metti(n,'alla galassia '+n,d,'prima',f'Una delle prime galassie. La vediamo com\'era circa {it(b/1e6)} milioni di anni dopo il Big Bang.',peso=100,tipo='prima')
# --- scelta: per ogni fascia di distanza si prendono le migliori di ogni famiglia
QUOTE=dict(famosa=9999,stella=330,pianeta=430,pulsar=190,buco=40,nebulosa=70,ammasso=150,globulare=70,galassia=330,nana=40,ammgal=130,quasar=230,prima=40)
fuori=[]
for k,q in QUOTE.items():
    L=sorted((t for t in T if t['k']==k),key=lambda t:t['d'])
    if len(L)>q: # fasce con lo stesso numero di candidati: dentro ogni fascia il piu' interessante
        n=len(L);L=[max(L[int(i*n/q):max(int(i*n/q)+1,int((i+1)*n/q))],key=lambda t:t['p']) for i in range(q)]
    # sette rotte: ogni famiglia e' distribuita in tutte, le famose per due terzi nella prima
    for i,t in enumerate(L): t['v']=(0 if i%3<2 else 1+i//3%6) if k=='famosa' else i%7
    fuori+=L;print(k,len(L))
for t in fuori: # confrontato con Wikipedia: diametro all'equatore 35% piu' largo che ai poli
    if t['n']=='Achernar': t['t']='Una stella azzurra nella costellazione dell\'Eridano: fa 1.100 volte la luce del Sole. Gira così in fretta che si è schiacciata: è larga un terzo più di quanto è alta.'
fuori.sort(key=lambda t:(t['v'],t['d']));foto=[]
for t in fuori:
    if t['r']=='buco': t['r']='centro'
    if t['f']: t['r']=str(len(foto));foto.append((t['n'],t['f'],t['k']))
json.dump(foto,open('foto.json','w'))
# le foto vecchie si riconoscono dal nome
def riga(t): return json.dumps([t['n'],t['a'],float('%.4g'%t['d']),t['r'],t['t']]+([t['v']] if t.get('v') else []),ensure_ascii=False,separators=(',',':'))
io.open(os.path.join(Q,'..','dati','tappe.js'),'w',encoding='utf8',newline='\n').write('// GENERATO da strumenti/cielo.py. [nome, "arrivare ...", distanza (km in SISTEMA, anni luce in CIELO), disegno o numero della foto, curiosita\', rotta (0 se manca)]\nexport const SISTEMA=[\n'+',\n'.join(map(riga,SOLE))+'];\nexport const CIELO=[\n'+',\n'.join(map(riga,fuori))+'];\n')
print(len(fuori),'tappe',len(foto),'foto',os.path.getsize(os.path.join(Q,'..','dati','tappe.js'))>>10,'KB')
