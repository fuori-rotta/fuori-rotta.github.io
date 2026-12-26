// Ritratti delle tappe per "Il mio viaggio", disegnati con lo stesso motore del volo (js/volo.js).
// node strumenti/ritratti.cjs <cartella con node_modules/puppeteer-core>
// Escono img/tappe/<id>.webp (512 punti, fondo trasparente) e img/tappe/tutte.webp (6 x 4 riquadri da 160, nell'ordine di LUNGO)
const http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),pp=require(path.resolve(process.argv[2],'node_modules/puppeteer-core'));
const src=fs.readFileSync(R+'/js/volo.js','utf8'),pezzo=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const sciame=src.split('\n').filter(r=>/^const (sciame|caso)/.test(r)).join('\n');
const codice=`${sciame.includes('sciame')?sciame:''}\n${pezzo('const MONDI={','const immagini=')}\n${pezzo('const RUMORE=','let gl,C,G')}\nreturn{MONDI,SH}`;
const M={html:'text/html',webp:'image/webp'};
const s=http.createServer((q,r)=>{if(q.url=='/')return r.writeHead(200,{'content-type':'text/html'}),r.end('<!doctype html>');fs.readFile(R+q.url,(e,d)=>{r.writeHead(e?404:200,{'content-type':M[q.url.split('.').pop()]||''});r.end(d)})}).listen(5056);
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
try{const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:5056/');
const o=await p.evaluate(async(codice)=>{const{MONDI,SH}=new Function(codice)();const D=1024,C=document.createElement('canvas');C.width=C.height=D;const gl=C.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true}),P={},T={};
 for(const n of['mondo','foto','luce','stella','bolla']){const p=gl.createProgram();SH[n].forEach((t,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,t);gl.compileShader(o);gl.attachShader(p,o)});gl.linkProgram(p);P[n]=p}
 gl.bindVertexArray(gl.createVertexArray());gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(0,0,D,D);
 const tex=async n=>{if(T[n])return T[n];const i=new Image;i.src=n=='buco'?'/img/buco.webp':'/img/volo/'+n+'.webp';await i.decode();const t=T[n]=gl.createTexture();t.w=i.naturalWidth;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 let u;const usa=n=>{gl.useProgram(P[n]);u=k=>gl.getUniformLocation(P[n],k)},riq=(x,y,r)=>{gl.uniform4f(u('uP'),x*D,y*D,r*D,r*D);gl.uniform2f(u('uS'),D,D);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 const foto=async(n,x,y,r,a,al,c)=>{const t=await tex(n);usa('foto');gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(u('uI'),Math.cos(a),Math.sin(a),al,1.2);gl.uniform3fv(u('uC'),c);riq(x,y,r*1.2)};
 const out={},tutte=document.createElement('canvas');tutte.width=960;tutte.height=640;const F=tutte.getContext('2d');F.imageSmoothingQuality='high';let k=0;
 for(const[id,o]of Object.entries(MONDI)){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(o.pezzi){const[a,...z]=o.pezzi;let i=0;for(const q of z.filter(q=>q[0]!='eros').slice(0,11)){const g=i*2.4+.5,d=.31+.13*((i*7%5)/5);await foto(q[0],.5+Math.cos(g)*d,.5+Math.sin(g)*d*.9,.028+.022*((i*3%4)/3),i,1,o.tinta);i++}await foto(a[0],.5,.5,.25,a[5],1,o.tinta)}
  else if(o.tipo=='foto')await foto(o.t,.5,.5,id=='centro'?.47:.44,o.ang,o.alta,[1,1,1.02]);
  else if(o.tipo=='luce'){const t=await tex(o.t);usa('luce');gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform2f(u('uI'),1,0);gl.uniform1f(u('uF'),1.15);riq(.5,.5,.5)}
  else if(o.tipo=='stella'){usa('stella');gl.uniform3fv(u('uC'),o.c);gl.uniform1f(u('uK'),Math.max(.34,o.nucleo||.26));gl.uniform1f(u('uT'),4);gl.uniform1f(u('uE'),o.lente||0);gl.uniform1f(u('uF'),1);riq(.5,.5,.5)}
  else if(o.tipo=='bolla'){usa('stella');gl.uniform3fv(u('uC'),[1,.85,.5]);gl.uniform1f(u('uK'),.2);gl.uniform1f(u('uT'),4);gl.uniform1f(u('uE'),0);gl.uniform1f(u('uF'),1);riq(.5,.5,.2);usa('bolla');gl.uniform1f(u('uT'),3);gl.uniform1f(u('uF'),1.5);riq(.5,.5,.5)}
  else{const t=await tex(o.t),an=o.anello||[0,0,0,0],I=await tex('anelli'),g=Math.max(1.45,o.anello?o.anello[1]+.03:0),r=.5/(o.anello?g:1.30);usa('mondo');gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,I);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform4f(u('uN'),...an);gl.uniform1i(u('uT'),0);gl.uniform1i(u('uI'),1);gl.uniform1f(u('uB'),g);gl.uniform1f(u('uR'),r*D);gl.uniform1f(u('uW'),t.w);gl.uniform1f(u('uL'),o.forza);gl.uniform3fv(u('uA'),o.aria);gl.uniform4f(u('uG'),o.da,o.rilievo||0,Math.cos(o.asse),Math.sin(o.asse));riq(.5,.5,r*g)}
  // la luce che si somma al cielo diventa trasparenza vera; il bordo del riquadro sfuma sempre a zero
  const px=new Uint8Array(D*D*4);gl.readPixels(0,0,D,D,gl.RGBA,gl.UNSIGNED_BYTE,px);const c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d'),im=x.createImageData(D,D);
  for(let Y=0;Y<D;Y++)for(let X=0;X<D;X++){const i=(Y*D+X)*4,j=((D-1-Y)*D+X)*4,a=Math.max(px[i],px[i+1],px[i+2],px[i+3]);if(!a)continue;const r=Math.hypot(X/D-.5,Y/D-.5)*2,f=o.tipo=='foto'||o.anello?1:Math.max(0,Math.min(1,(1-r)/(o.tipo=='luce'?.45:.12)));for(let n=0;n<3;n++)im.data[j+n]=Math.min(255,px[i+n]*255/a);im.data[j+3]=a*f}
  x.putImageData(im,0,0);const e=document.createElement('canvas');e.width=e.height=512;const y=e.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,512,512);out[id]=e.toDataURL('image/webp',.84);F.drawImage(c,k%6*160,(k/6|0)*160,160,160);k++}
 out.tutte=tutte.toDataURL('image/webp',.76);console.log(Object.keys(MONDI).join(' '));return out},codice);
fs.mkdirSync(R+'/img/tappe',{recursive:true});for(const k in o){const d=Buffer.from(o[k].split(',')[1],'base64');fs.writeFileSync(`${R}/img/tappe/${k}.webp`,d);process.stdout.write(k+' '+(d.length>>10)+'K  ')}}finally{await b.close();s.close()}})();
