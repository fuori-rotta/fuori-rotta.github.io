// lo spettacolo dopo ogni risposta: la luce si raccoglie sul paese scelto, esplode (piu' ricca quanto piu' la risposta e' rara) e riempie il serbatoio
import*as G from'./globo.js?v=105';
import*as S from'./suoni.js?v=105';
const PIENO=500,TAU=Math.PI*2,liscia=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// il serbatoio: una fascia di luce per ogni risposta giusta. r = [{punti,c}]
export const bande=r=>r.filter(x=>x.punti).map(x=>`<i style="width:${x.punti/PIENO*100}%;--c:${x.c}"></i>`).join('');
// meta = l'obiettivo del giorno {p,t}: una tacca con l'immagine del posto
export const serbatoio=(r,altro='',meta)=>`<div class="serbatoio ${altro}"><div class="vetro">${bande(r)}</div>${meta?`<span class="tacca${r.reduce((a,x)=>a+x.punti,0)>=meta.p?' presa':''}" style="left:${meta.p/PIENO*100}%"><img src="img/${meta.t.r}.webp?v=105" alt=""></span>`:''}</div>`;
// quanti fuochi, anelli, raggi e quanto dura, dalla Comune alla Introvabile
const L=[{n:46,anelli:1,raggi:0,colonna:.35,vola:12,ferma:850},{n:80,anelli:2,raggi:0,colonna:.6,vola:18,ferma:950},{n:130,anelli:2,raggi:9,colonna:.8,vola:26,ferma:1100},{n:200,anelli:3,raggi:14,colonna:1,vola:34,ferma:1350},{n:300,anelli:4,raggi:20,colonna:1,vola:46,ferma:2100}],VIAGGIO=640;
// la suspense: la luce si raccoglie (due battiti), resta in bilico, poi si spegne oppure sale di rarita' in rarita', sempre piu' lenta. Mai far capire prima se e' giusta o dove si ferma
const RACC=1250,BILICO=1700,BATTITI=[260,860],PASSI=[0,430,930,1510,2190],PAUSA=540;
const COLORI=['#4db4ff','#3ddc84','#ffd23f','#ff8a3d','#a58bff'],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',');
// un puntino di luce sfumato per ogni colore, disegnato una volta sola
const luci={};const luce=c=>luci[c]??=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,`rgba(${rgb(c)},.95)`);g.addColorStop(.45,`rgba(${rgb(c)},.28)`);g.addColorStop(1,`rgba(${rgb(c)},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return k})();
const dice=(p,m)=>p>=m.p?`Obiettivo raggiunto: <b>${m.t.n}</b>`:`Obiettivo: <b>${m.t.n}</b>, mancano ${m.p-p}`;
let mio=0,fine=null;addEventListener('keydown',e=>{if(fine&&!e.repeat&&/^(Enter| |Escape)$/.test(e.key))fine()});
// dove sta il mondo durante lo spettacolo: sugli schermi larghi le scritte vanno a sinistra
export const zona=()=>{const w=innerWidth,h=innerHeight;return w>h?{x:w*.30,y:h*.12,w:w*.70,h:h*.88}:{x:0,y:h*.10,w,h:h*.90}};
export function ferma(){mio++;if(fine)S.motore(0);fine=null;document.getElementById('festa')?.remove()}
/* l = rarita' (null = sbagliata), id = paese, nome, titolo = "Raro", punti, c = colore, r = risposte di prima, altri = [[paese,colore]] le altre risposte giuste, poi() = finito */
export function festa({l,id,nome,titolo,punti,c,bandiera,r,altri=[],meta,poi}){ferma();const turno=++mio,bene=l!=null,K=bene?L[l]:null,box=document.createElement('div');box.id='festa';
 box.innerHTML=`<canvas></canvas><div class="grande">${serbatoio(r,'',meta)}<b class="conto">${r.reduce((a,x)=>a+x.punti,0)}</b>${meta?`<p class="meta">${dice(r.reduce((a,x)=>a+x.punti,0),meta)}</p>`:''}</div><p class="grido g${l??'no'}" style="--c:${c}"><small>${nome}</small><b>${titolo}</b>${bene?`<i>+${punti}</i>`:''}</p>`;document.body.append(box);
 const cv=box.firstChild,x=cv.getContext('2d'),vetro=box.querySelector('.vetro'),conto=box.querySelector('.conto'),grido=box.querySelector('.grido'),ser=box.querySelector('.serbatoio'),prima=r.reduce((a,x)=>a+x.punti,0);
 const fascia=document.createElement('i');fascia.style.cssText=`width:0;--c:${c}`;vetro.append(fascia);
 const dpr=Math.min(1.5,devicePixelRatio||1);let W,H;const misura=()=>{W=box.clientWidth;H=box.clientHeight;cv.width=W*dpr;cv.height=H*dpr};misura();
 const CARICA=BILICO+(bene?PASSI[l]+PAUSA:620);let gr=-1,cuore=0,zitto=false;
 const p=G.centro(id),largo=Math.min(W,H),z=Math.max(1.25,Math.min(3.2,9/Math.max(2.2,p.box?Math.max(p.box[3]-p.box[1],(p.box[2]-p.box[0])*.6)/6:3)));
 G.zona(zona());G.verso(p.lon,p.lat,z,RACC-150);
 const pol=[],arrivi=[],T1=CARICA+(K?.ferma||0),T2=bene?T1+520+VIAGGIO+520:CARICA+1500;let t0=0,pr=0,sparo=false,giunti=0,scossa=0,attesa=0;
 for(let i=0;i<90;i++)pol.push({t:'entra',a:Math.random()*TAU,r:.35+Math.random()*.6,da:Math.random()*.45,g:.5+Math.random(),c:i%3?'#bfe2ff':'#ffffff'});
 const scintilla=(X,Y,v,col,forza=1)=>{const a=Math.random()*TAU,q=v*(.25+Math.random()*.9);pol.push({t:'esce',x:X,y:Y,u:Math.cos(a)*q,v:Math.sin(a)*q-v*.18,g:(.6+Math.random()*1.5)*forza,m:1,k:.5+Math.random()*.75,c:col})};
 const esplode=(X,Y,n,v,cc,f)=>{for(let i=0;i<n;i++)scintilla(X,Y,v,cc[i%cc.length],f)};
 const anelli=[],fuochi=[];
 const boom=(q,t)=>{sparo=true;S.motore(0);S.rarita(l);G.pulisci();G.alza(id,bene?c:'#7f8b9b');
  if(!bene){G.affonda();S.tosse();navigator.vibrate?.(60);ser.classList.add('vuoto');for(let i=0;i<16;i++)pol.push({t:'fumo',x:q.x,y:q.y,u:(Math.random()-.5)*largo*.35,v:-Math.random()*largo*.16,g:largo*(.05+Math.random()*.07),m:1,k:.75+Math.random()*.3});grido.classList.add('su');return}
  if(bandiera)G.bandiera(bandiera);G.lancia(id,c,1+l*.3);navigator.vibrate?.(l>2?[30,40,90]:35);scossa=l>1?t:0;
  esplode(q.x,q.y,K.n,largo*(.55+l*.17),l==4?[c,'#ffffff','#ffd23f',...COLORI]:[c,'#ffffff',c],1+l*.08);
  for(let i=0;i<K.anelli;i++)anelli.push({t:t+i*150,c:i%2?'#ffffff':c});
  // la piu' rara: il mondo si allontana e da ogni altro paese giusto parte un fuoco
  if(l==4)G.verso(p.lon,p.lat*.7,1.12,1100);
  const N=l==4?26:l==3?9:0,passo=Math.max(1,altri.length/N);for(let i=0;i<Math.min(N,altri.length);i++){const[o,col]=altri[Math.floor(i*passo)];fuochi.push({t:t+(l==4?420:380)+i*(l==4?58:70),o,c:col})}
  grido.classList.add('su')};
 // toccando si salta alla spiegazione
 fine=()=>{if(turno!=mio)return;S.motore(0);ferma();poi?.()};box.onclick=()=>{if(performance.now()-t0>350)fine?.()};
 S.motore(.12);
 const quadro=ora=>{if(turno!=mio)return;requestAnimationFrame(quadro);if(!t0){t0=pr=ora}const t=ora-t0,dt=Math.min(.05,(ora-pr)/1000);pr=ora;if(cv.width!=Math.round(W*dpr)&&(box.clientWidth!=W||box.clientHeight!=H)||box.clientWidth!=W)misura();
  const q=G.posizione(id);if(!sparo){if(cuore<BATTITI.length&&t>=BATTITI[cuore]){S.battito(cuore++);navigator.vibrate?.(18)}if(!zitto&&t>=RACC){zitto=true;S.motore(0)}
   if(bene)while(gr<l&&t>=BILICO+PASSI[gr+1]&&t<CARICA){gr++;S.gradino(gr);S.motore(.10+gr*.07);navigator.vibrate?.(12);esplode(q.x,q.y,8+gr*4,largo*.34,[COLORI[gr],'#ffffff'],.6)}}
  if(!sparo&&t>=CARICA)boom(q,t);if(t>=T2+attesa)return fine?.();
  let sx=0,sy=0;if(scossa&&t-scossa<420){const k=1-(t-scossa)/420;sx=Math.sin(t*.09)*k*k*(4+l*2.5);sy=Math.cos(t*.113)*k*k*(3+l*2)}
  x.setTransform(dpr,0,0,dpr,sx*dpr,sy*dpr);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(-20,-20,W+40,H+40);
  // il buio si stringe sul paese, poi si riapre
  const kC=Math.min(1,t/RACC),bu=liscia(0,.8,kC)*(sparo?bene?1-.55*liscia(CARICA,CARICA+500,t):1-.4*liscia(CARICA,CARICA+900,t):1)*(1-liscia(T2+attesa-350,T2+attesa,t)),R0=largo*(sparo?mix(.16,.75,liscia(CARICA,CARICA+450,t)):mix(.75,.16,liscia(0,1,kC)));
  const v=x.createRadialGradient(q.x,q.y,R0*.35,q.x,q.y,R0*1.7);v.addColorStop(0,'rgba(3,7,18,0)');v.addColorStop(1,`rgba(3,7,18,${.80*bu})`);x.fillStyle=v;x.fillRect(-20,-20,W+40,H+40);
  x.globalCompositeOperation='lighter';const goccia=(X,Y,r,col,a)=>{if(a<=0||r<=0)return;x.globalAlpha=Math.min(1,a);x.drawImage(luce(col),X-r,Y-r,r*2,r*2)};
  // la carica
  if(!sparo){const e=liscia(.15,1,kC),B=BATTITI.reduce((m,b)=>Math.max(m,t<b?0:Math.exp(-(t-b)/170)),0),dopo=t-BILICO,su=gr<0?0:Math.exp(-(dopo-PASSI[gr])/200),col=gr<0?'#9fd4ff':COLORI[gr],g1=Math.max(0,gr);
   const trema=t>RACC&&gr<0?.62+.38*Math.sin(t*.045)*Math.sin(t*.019+1):1,muore=!bene&&dopo>0?Math.max(0,1-dopo/560)*(Math.sin(t*.07)>-.1?1:.3):1,A=trema*muore,tr=Math.sin(t*.05)*e*(1.5+g1*.8),r1=largo*(.03+.09*e*e*(1-.45*liscia(RACC,RACC+260,t)*(gr<0?1:0))+.018*g1+.05*B*e+.05*su);
   goccia(q.x+tr,q.y,r1,col,.9*e*A);goccia(q.x+tr,q.y,r1*.42,'#ffffff',e*A);if(B>.03)goccia(q.x,q.y,largo*(.12+.16*(1-B)),'#9fd4ff',B*.35);
   // le cinque tacche attorno al paese, una per rarita': la prossima lampeggia, ma non e' detto che si accenda
   const R=largo*(.205+.012*su),ap=liscia(.35,1,kC)*(bene?1:.25+.75*muore);x.lineCap='round';for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5+.12,b=a+TAU/5-.24,acc=i<=gr,pros=gr>=0&&i==gr+1?.5+.5*Math.sin((dopo-PASSI[gr])*.028-1.5):0,arco=()=>{x.beginPath();x.arc(q.x,q.y,R,a,b);x.stroke()};
    x.strokeStyle=acc||pros?COLORI[i]:'#bfe2ff';x.lineWidth=largo*(acc?.014:.008);x.globalAlpha=ap*(acc?1:.22+.4*pros);arco();if(acc){x.globalAlpha=ap*(.22+(i==gr?.5*su:0));x.lineWidth*=3;arco()}}
   if(su>.02){const k=1-su;x.globalAlpha=su*.7;x.strokeStyle=col;x.lineWidth=1+5*su;x.beginPath();x.arc(q.x,q.y,largo*(.21+.22*k),0,TAU);x.stroke()}}
  const E=t-CARICA;
  if(sparo&&bene){
   const lampo=Math.max(0,1-E/(l==4?420:260));if(lampo>0){goccia(q.x,q.y,largo*(.5+l*.28)*(1.1-lampo*.3),c,lampo);goccia(q.x,q.y,largo*(.22+l*.05),'#ffffff',lampo*.8);if(l>2){x.globalAlpha=lampo*lampo*(l==4?.5:.25);x.fillStyle='#fff';x.fillRect(-20,-20,W+40,H+40)}}
   const vivo=liscia(0,120,E)*(1-liscia(T1-CARICA-100,T1-CARICA+650,E));
   // raggi che girano
   if(K.raggi)for(let i=0;i<K.raggi;i++){const a=i/K.raggi*TAU+t*.00022*(i%2?1:-1.4)+i*i,le=largo*(.55+.5*((i*7)%5)/5)*(.8+l*.12)*liscia(0,380,E),s=.035+.03*((i*3)%4)/4,g=x.createLinearGradient(q.x,q.y,q.x+Math.cos(a)*le,q.y+Math.sin(a)*le),cc=l==4?COLORI[i%5]:c;g.addColorStop(0,`rgba(${rgb(cc)},.55)`);g.addColorStop(1,`rgba(${rgb(cc)},0)`);x.globalAlpha=vivo*.62;x.fillStyle=g;x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x+Math.cos(a-s)*le,q.y+Math.sin(a-s)*le);x.lineTo(q.x+Math.cos(a+s)*le,q.y+Math.sin(a+s)*le);x.fill()}
   // la colonna di luce che sale dal paese
   const h=q.y*liscia(0,420,E)*(.45+.55*K.colonna),w=largo*(.018+.013*l)*(1+.12*Math.sin(t*.03)),g=x.createLinearGradient(0,q.y,0,q.y-h);g.addColorStop(0,`rgba(${rgb(c)},.85)`);g.addColorStop(1,`rgba(${rgb(c)},0)`);x.globalAlpha=vivo*(.4+.12*l);x.fillStyle=g;for(const k of[1,.45]){x.beginPath();x.moveTo(q.x-w*k*.5,q.y);x.lineTo(q.x-w*k*1.5,q.y-h);x.lineTo(q.x+w*k*1.5,q.y-h);x.lineTo(q.x+w*k*.5,q.y);x.fill()}
   goccia(q.x,q.y,largo*(.10+.02*l)*(1+.08*Math.sin(t*.02)),c,vivo*.9);
   for(const a of anelli){const k=(t-a.t)/(900+l*90);if(k<=0||k>=1)continue;const R=largo*(.12+(.34+l*.12)*(1-(1-k)**2.6));x.globalAlpha=(1-k)**1.6;x.strokeStyle=a.c;x.lineWidth=(1-k)*(7+l*2)+.5;x.beginPath();x.arc(q.x,q.y,R,0,TAU);x.stroke();x.globalAlpha*=.25;x.lineWidth*=4;x.stroke()}
   for(const f of fuochi)if(!f.fatto&&t>=f.t){f.fatto=true;G.colora(f.o,f.c,.6);const o=G.posizione(f.o);if(o&&o.z>.08)esplode(o.x,o.y,l==4?15:8,largo*.24,[f.c,'#ffffff'],.62)}
   // l'energia vola nel serbatoio
   if(t>=T1&&!arrivi.length){const b=vetro.getBoundingClientRect(),X=b.left+b.width*(prima+punti/2)/PIENO,Y=b.top+b.height/2;for(let i=0;i<K.vola;i++)arrivi.push({t:T1+i/K.vola*520,X,Y,w:b.width*punti/PIENO,k:(Math.random()-.5)*1.5,s:Math.random(),g:.7+Math.random()*.8});S.passa(0)}
   for(const a of arrivi){const k=(t-a.t)/VIAGGIO;if(k<=0||a.su)continue;if(k>=1){a.su=true;giunti++;const f=giunti/arrivi.length;fascia.style.width=punti/PIENO*100*f+'%';conto.textContent=Math.round(prima+punti*f);if(meta){const n=Math.round(prima+punti*f);box.querySelector('.meta').innerHTML=dice(n,meta);if(prima<meta.p&&n>=meta.p&&!box.querySelector('.tacca.presa')){const k=box.querySelector('.tacca'),b=k.getBoundingClientRect();k.classList.add('presa');box.querySelector('.meta').classList.add('presa');esplode(b.left+b.width/2,b.top+b.height/2,60,largo*.45,['#ffd23f','#ffffff','#ffb347'],.8);S.trofeo();attesa=1100}}if(giunti%Math.ceil(arrivi.length/7)==0)S.goccia?.(Math.round(f*7));if(giunti==arrivi.length){ser.classList.add('colpo');navigator.vibrate?.(20)}for(let i=0;i<2;i++)scintilla(a.X+(f-.5)*a.w,a.Y,largo*.13,c,.5);continue}
    for(let j=0;j<5;j++){const u=Math.max(0,k-j*.035),e=u*u*(3-2*u),m=1-e,cxx=q.x+a.k*largo*.55,cy=mix(q.y,a.Y,.25)+(a.s-.5)*largo*.3,X=a.X+(a.s-.5)*a.w,gr=.35+.65*liscia(.05,.4,k);goccia(m*m*q.x+2*m*e*cxx+e*e*X,m*m*q.y+2*m*e*cy+e*e*a.Y,largo*.026*a.g*gr*(1-j*.15),j?c:'#ffffff',(1-j*.2)*.9);if(!j)goccia(m*m*q.x+2*m*e*cxx+e*e*X,m*m*q.y+2*m*e*cy+e*e*a.Y,largo*.042*a.g*gr,c,.7*gr)}}}
  for(const s of pol){if(s.t=='entra'){const sale=gr>=0,u=sale?((t-BILICO)/800+s.da*2.2)%1:(kC-s.da)/(1-s.da);if(u<=0||u>=1||sparo){if(sparo)s.m=0;continue}const e=u*u,R=largo*s.r*(1-e),a=s.a+e*1.6;for(let j=0;j<3;j++){const R1=R*(1+j*.05*u);goccia(q.x+Math.cos(a-j*.05)*R1,q.y+Math.sin(a-j*.05)*R1,largo*.011*s.g,sale?COLORI[gr]:s.c,liscia(0,.25,u)*(sale?.6:1)*(.8-j*.25))}}
   else if(s.t=='esce'){s.m-=dt*s.k;if(s.m<=0)continue;const f=Math.exp(-dt*2.3);s.u*=f;s.v=s.v*f+largo*.16*dt;const x0=s.x,y0=s.y;s.x+=s.u*dt;s.y+=s.v*dt;const a=Math.min(1,s.m*2.2)*(.75+.25*Math.sin(t*.03+s.k*40));goccia(s.x,s.y,largo*.014*s.g*(.5+s.m*.6),s.c,a);goccia(x0-s.u*.018,y0-s.v*.018,largo*.009*s.g,s.c,a*.5)}
   else{s.m-=dt*s.k;if(s.m<=0)continue;s.x+=s.u*dt;s.y+=s.v*dt;x.globalCompositeOperation='source-over';const k=1-s.m,R=s.g*(.5+k*1.3),g=x.createRadialGradient(s.x,s.y,0,s.x,s.y,R);g.addColorStop(0,`rgba(120,134,156,${.42*s.m})`);g.addColorStop(1,'rgba(120,134,156,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect(s.x-R,s.y-R,R*2,R*2);x.globalCompositeOperation='lighter'}}
  if(t>T1+300&&bene||!bene&&t>CARICA+1100)grido.classList.add('via')};
 requestAnimationFrame(quadro)}
const mix=(a,b,k)=>a+(b-a)*k;
