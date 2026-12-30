// I programmi grafici di strumenti/astri.cjs: un disegno per famiglia di astri, sempre diverso secondo il seme e i dati veri.
// A = numeri, K = colori, S = seme. Esce colore gia' moltiplicato per la trasparenza.
const TESTA=`#version 300 es
precision highp float;precision highp int;in vec2 p;out vec4 o;uniform float A[24];uniform vec3 K[6];uniform vec3 S;uniform sampler2D T0,T1;
const vec3 L=vec3(-.60,.52,.61);const float PI=3.14159265;
uvec3 mesc(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(vec3 q){return vec3(mesc(uvec3(ivec3(floor(q))+100000))>>8u)/16777216.;}
float gn(vec3 q){vec3 i=floor(q),f=q-i,u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a,b,c) dot(h3(i+vec3(a,b,c))*2.-1.,f-vec3(a,b,c))
return mix(mix(mix(G(0,0,0),G(1,0,0),u.x),mix(G(0,1,0),G(1,1,0),u.x),u.y),mix(mix(G(0,0,1),G(1,0,1),u.x),mix(G(0,1,1),G(1,1,1),u.x),u.y),u.z);}
float fbm(vec3 q,int n){float v=0.,a=.5;for(int i=0;i<n;i++){v+=a*gn(q);q=q.yzx*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v;}
float cre(vec3 q,int n){float v=0.,a=.5,w=1.;for(int i=0;i<n;i++){float s=1.-abs(gn(q))*1.8;s*=s*w;w=clamp(s*1.6,0.,1.);v+=a*s;q=q.yzx*2.1+vec3(4.7,1.2,7.1);a*=.5;}return v;}
vec3 vor(vec3 q){vec3 b=floor(q);float d1=9.,d2=9.,id=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=b+vec3(x,y,z),k=h3(c);float d=length(q-c-k);if(d<d1){d2=d1;d1=d;id=k.x;}else if(d<d2)d2=d;}return vec3(d1,d2,id);}
float buche(vec3 q,float dens){vec3 b=floor(q);float v=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=b+vec3(x,y,z),k=h3(c),k2=h3(c+57.);if(k2.x>dens)continue;float R=.22+.38*k2.y*k2.y,d=length(q-c-k)/R;if(d<1.6)v+=R*(d<1.?-.42*(1.-d*d)+.13*d*d*d*d:.13*smoothstep(1.6,1.,d));}return v;}
mat2 g2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 gira(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
vec3 scala(float t){t=clamp(t,0.,1.)*3.;return t<1.?mix(K[0],K[1],smoothstep(0.,1.,t)):t<2.?mix(K[1],K[2],smoothstep(0.,1.,t-1.)):mix(K[2],K[3],smoothstep(0.,1.,t-2.));}
vec4 luce(vec3 c){c=max(c,0.);c=1.-exp(-c);float a=max(c.r,max(c.g,c.b));return vec4(c,a);}
`;
// PIANETA. A0 tipo (0 gas, 1 roccia, 2 lava, 3 mare, 4 ghiaccio, 5 deserto) A1 raggio A2 asse A3 inclinazione A4-A11 secondo il tipo A12 forza dell'aria A13 bagliore proprio A14-A17 anello (dentro, fuori, apertura, forza) K4 aria K5 luce della sua stella
const pianeta=TESTA+`//TIPO
float em;float sp;vec3 emc;
vec3 mulinelli(vec3 m){for(int i=0;i<int(A[8]);i++){vec3 k=h3(S+float(i)*13.+3.);float la=(k.x-.5)*1.7,lo=(k.y-.5)*2.;vec3 c=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));vec3 d=m-c;d.y*=1.9;float R=(.10+.20*k.z*k.z)*A[9],e=dot(d,d)/(R*R);m=gira(m,c,-5.*exp(-e*1.3)*sign(la+.001));}return m;}
float macchie(vec3 m){float v=0.;for(int i=0;i<int(A[8]);i++){vec3 k=h3(S+float(i)*13.+3.);float la=(k.x-.5)*1.7,lo=(k.y-.5)*2.;vec3 c=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));vec3 d=m-c;d.y*=1.9;float R=(.10+.20*k.z*k.z)*A[9];v+=exp(-pow(dot(d,d)/(R*R),1.5)*1.6)*(k.x>.3?1.:-1.);}return v;}
vec3 gas(vec3 m){vec3 m0=m;m=mulinelli(m);vec3 st=vec3(1.6,6.5,1.6),w=m;for(int i=0;i<4;i++){float f=pow(1.8,float(i));w+=A[5]/f*.085*vec3(gn(w*st*f+S),gn(w*st*f*vec3(1.,.55,1.)+S+31.)*.42,gn(w*st*f+S+77.));}
float y=w.y+.012*A[5]*gn(w*vec3(9.,20.,9.)+S);float b=gn(vec3(y*A[4],S.xy))*1.0+gn(vec3(y*A[4]*2.7+5.,S.yz))*.55+gn(vec3(y*A[4]*6.1,S.zx))*.28;
float fine=fbm(w*vec3(5.,26.,5.)+S*2.,6);float t=.5+b*A[6]+fine*A[6]*.75;vec3 c=scala(t);c*=1.+fine*.35*min(1.,A[6]);
float mc=macchie(m0);c=mix(c,mc>0.?K[3]*1.06:K[0]*.72,clamp(abs(mc),0.,1.)*A[10]);
float ve=smoothstep(.12,.42,fbm(w*vec3(4.,17.,4.)+S+9.,6)+.12*gn(m*2.+S))*A[11];c=mix(c,vec3(1.),ve*.75);c*=1.-.28*smoothstep(.55,1.,abs(m.y));c=mix(c,scala(.5),A[7]);return c;}
float quota(vec3 m){
#if TIPO==0
return 0.;
#endif
#if TIPO==1
{vec3 w=m+.25*vec3(fbm(m*1.7+S,3),fbm(m*1.7+S+20.,3),fbm(m*1.7+S+40.,3));float v=fbm(w*A[4]+S,8)*.13*A[5];float f=2.3;for(int i=0;i<5;i++){v+=buche(gira(m,normalize(S+1.),float(i))*f+S,A[6])/f*.55;f*=2.05;}return v;}
#endif
#if TIPO==2
return fbm(m*3.+S,8)*.10+cre(m*4.+S,5)*.03;
#endif
#if TIPO==4
{float v=fbm(m*3.+S,7)*.035;vec3 w=m+.12*vec3(gn(m*2.+S),gn(m*2.+S+9.),gn(m*2.+S+19.));for(int i=0;i<4;i++){vec3 k=normalize(h3(S+float(i)*3.)-.5);float d=abs(dot(w,k)+.4*(h3(S+float(i)).y-.5)+.05*gn(w*5.+S));v+=.012*exp(-d*d*9000.)-.008*exp(-pow(d-.018,2.)*20000.);}v+=buche(m*3.6+S,A[6])/3.6*.35+buche(m*8.+S,A[6])/8.*.45;return v;}
#endif
#if TIPO==5
{vec3 w=m+.3*vec3(fbm(m*2.+S,4),fbm(m*2.+S+20.,4),fbm(m*2.+S+40.,4));return fbm(w*A[4]+S,8)*.12*A[5]-abs(cre(w*2.2+S,4)-.55)*.05*A[5]+buche(m*4.+S,A[6])/4.*.35;}
#endif
#if TIPO==3
{vec3 w=m+.35*vec3(fbm(m*1.6+S,5),fbm(m*1.6+S+20.,5),fbm(m*1.6+S+40.,5));float h=fbm(w*A[4]+S,9);return h>A[5]?.02+(h-A[5])*.22+cre(m*7.+S,5)*.02*smoothstep(A[5],A[5]+.12,h):.02;}return 0.;
#endif
}
vec3 suolo(vec3 m,float h0){float a=fbm(m*2.1+S+50.,6),b=fbm(m*6.+S+80.,6);
#if TIPO==1
{vec3 c=scala(.5+a*1.5*A[7]+b*.55);float f=2.3;c*=1.+clamp(h0*2.2,-.4,.3);return c;}
#endif
#if TIPO==2
{float mare=smoothstep(A[4],A[4]+.10,fbm(m*1.9+S+7.,6));vec3 w=m+.10*vec3(gn(m*5.+S),gn(m*5.+S+9.),gn(m*5.+S+19.))+.03*vec3(gn(m*17.+S),gn(m*17.+S+9.),gn(m*17.+S+19.));vec3 v=vor(w*A[5]+S),v2=vor(w*A[5]*2.7+S+5.);float z=smoothstep(-.18,.25,fbm(m*1.5+S+33.,4)+A[6]);float cr=smoothstep(.10,.0,v.y-v.x)*z+.55*smoothstep(.09,.0,v2.y-v2.x)*z*z;float isole=smoothstep(.02,.16,fbm(w*7.+S+60.,6)+.05);
 float cal=max(cr,mare*(1.-.75*isole));float alone=smoothstep(.45,.0,v.y-v.x)*z*.22+mare*.1;em=cal+alone;float q=clamp(cal*.85+.35*fbm(m*12.+S,4)*cal,0.,1.);emc=mix(K[1],mix(K[2],K[3],smoothstep(.55,1.,q)),smoothstep(.15,.65,q))*(cal*1.15+alone);return K[0]*(1.+b*1.2);}
#endif
#if TIPO==3
{vec3 w=m+.35*vec3(fbm(m*1.6+S,5),fbm(m*1.6+S+20.,5),fbm(m*1.6+S+40.,5));float h=fbm(w*A[4]+S,9),te=h-A[5];vec3 c;if(te>0.){float ar=smoothstep(-.12,.18,a+.22*(1.-abs(m.y)*2.));c=mix(K[2],K[3],ar);c=mix(c,vec3(.52,.47,.42),smoothstep(.10,.24,te));c*=1.+b*.7;sp=0.;}else{c=mix(K[1],K[0],smoothstep(0.,-.13,te));c*=1.+.12*b;sp=1.;}
 float gh=smoothstep(A[6]-.02,A[6]+.03,abs(m.y)+a*.22+b*.05+max(te,0.)*.35);c=mix(c,vec3(.92,.96,1.),gh);sp*=1.-gh;return c;}
#endif
#if TIPO==4
{vec3 c=scala(.62+a*1.1+b*.4);vec3 w=m+.12*vec3(gn(m*2.+S),gn(m*2.+S+9.),gn(m*2.+S+19.));float r=0.;for(int i=0;i<9;i++){vec3 k=normalize(h3(S+float(i)*3.)-.5);float d=abs(dot(w,k)+.5*(h3(S+float(i)).y-.5)+.06*gn(w*4.+S+float(i))+.012*gn(w*17.+S));r=max(r,(.55+.45*h3(S+float(i)*5.).x)*smoothstep(.022,.002,d)*smoothstep(-.25,.15,gn(m*2.3+S+float(i)*7.)));}c=mix(c,K[0],r*A[5]);float mac=smoothstep(.10,.30,fbm(m*3.3+S+15.,7));return mix(c,K[1]*.8,mac*A[7]);}
#endif
#if TIPO==5
float cap=smoothstep(A[8]-.02,A[8]+.03,abs(m.y)+a*.18+b*.05);vec3 c=scala(.5+a*1.5+b*.45+.5*gn(vec3(m.y*7.+a*3.,S.xy))*A[7]);return mix(c,vec3(.95,.95,.97),cap);
#endif
return vec3(0.);}
void main(){float R=A[1];vec2 q=p/R;float r=length(q),px=2./(R*float(${1280}));vec3 c=vec3(0.);float al=0.;vec3 Ls=normalize(L);
if(r<1.+px){vec2 k=r>.9995?q/r*.9995:q;vec3 n=vec3(k,sqrt(max(0.,1.-dot(k,k)))),m=n;m.xy=g2(A[2])*m.xy;m.yz=g2(A[3])*m.yz;em=0.;sp=0.;emc=vec3(0.);
 vec3 nn=n;float ombra=0.;
#if TIPO==0
c=gas(m);
#else
{float e=.0032;vec3 t1=normalize(cross(m,abs(m.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),t2=cross(m,t1);float hh[3];for(int i=0;i<3;i++)hh[i]=quota(normalize(m+(i==1?t1:i==2?t2:vec3(0.))*e));float h0=hh[0],hx=hh[1],hy=hh[2];c=suolo(m,h0);vec3 g=-(t1*(hx-h0)+t2*(hy-h0))/e;nn=normalize(m+g*1.0);nn.yz=g2(-A[3])*nn.yz;nn.xy=g2(-A[2])*nn.xy;}
#endif
#if TIPO==3||TIPO==5
 {float nu=0.;vec3 w=mulinelli(m);for(int i=0;i<3;i++)w+=.12*vec3(gn(w*vec3(2.4,4.5,2.4)+S+float(i)*9.),.6*gn(w*vec3(2.4,4.5,2.4)+S+40.+float(i)*9.),gn(w*vec3(2.4,4.5,2.4)+S+70.));nu=smoothstep(A[7]*step(A[0],4.)+.9*step(4.,A[0])*(1.-A[10]),A[7]*step(A[0],4.)+.9*step(4.,A[0])*(1.-A[10])+.34,fbm(w*vec3(2.2,4.2,2.2)+S+90.,8)+.10*gn(vec3(m.y*6.,S.xy)));c=mix(c,A[0]<4.?vec3(.97,.98,1.):K[3]*1.05,nu*.92);sp*=1.-nu;nn=normalize(mix(nn,n,nu*.8));}
#endif

 float lu=dot(nn,Ls),lb=dot(n,Ls);lu=mix(lu,min(lu,lb+.35),1.);float v=.035+.30*smoothstep(-.14,.10,lu)+.28*smoothstep(.10,.38,lu)+.22*smoothstep(.36,.62,lu)+.20*smoothstep(.62,.9,lu);v*=smoothstep(-.32,.12,lb)*.97+.03;
 if(A[17]>0.){vec3 N=vec3(0.,1.,0.);N.yz=g2(-A[3])*N.yz;N.xy=g2(-A[2])*N.xy;float s=-dot(n,N)/dot(Ls,N);if(s>0.){float d=length(n+Ls*s);if(d>A[14]&&d<A[15])v*=1.-.55*A[17]*smoothstep(-.2,.3,gn(vec3(d*22.,S.xy))+.15);}}
 c*=v*mix(vec3(.62,.78,1.25),K[5],smoothstep(.05,.6,v));
 if(sp>0.){vec3 h=normalize(Ls+vec3(0.,0.,1.));c+=vec3(1.,.95,.85)*K[5]*sp*(pow(max(dot(n,h),0.),60.)*.55+pow(max(dot(n,h),0.),9.)*.10);}
 c+=emc*(.62+.5*n.z);// la lava si vede anche dove e' notte
 if(A[13]>0.)c+=K[1]*A[13]*(1.-v)*(.30+.9*max(0.,dot(c,vec3(.6))))*(.35+.65*n.z)+A[13]*K[4]*.10*(1.-v)*(.5+fbm(m*vec3(4.,14.,4.)+S,5));
 float z=n.z;c+=K[4]*A[12]*pow(1.-z,2.6)*smoothstep(-.35,.5,lb)*.95+vec3(.55,.75,1.)*pow(1.-z,5.)*.05;
 al=smoothstep(1.+px*.5,1.-px*.5,r);c=min(c,1.)*al;}
if(A[12]>0.){float f=exp(-max(r-1.,0.)*13.)*.62+exp(-max(r-1.,0.)*4.5)*.20;f*=smoothstep(-.75,.75,dot(q/max(r,.001),Ls.xy))*A[12]*(1.-al)*smoothstep(1./R,1./R-.2,r);vec3 g=K[4]*f;c+=g;al=max(al,max(g.r,max(g.g,g.b)));}
if(A[17]>0.){vec3 N=vec3(0.,1.,0.);N.yz=g2(-A[3])*N.yz;N.xy=g2(-A[2])*N.xy;float z=-(q.x*N.x+q.y*N.y)/N.z;vec3 P=vec3(q,z);float d=length(P);bool dietro=r<1.&&z<sqrt(1.-r*r);
 if(d>A[14]&&d<A[15]&&!dietro){float t=(d-A[14])/(A[15]-A[14]);float f=.62+.9*gn(vec3(d*9.,S.xy))+.6*gn(vec3(d*31.,S.yz))+.35*gn(vec3(d*90.,S.zx));f*=smoothstep(0.,.05,t)*smoothstep(1.,.94,t);f*=1.-.9*smoothstep(.03,.0,abs(t-(.35+.4*fract(S.x))));f=clamp(f,0.,1.)*A[17];
  float s=dot(P,Ls),om=s<0.?smoothstep(.93,1.04,length(P-Ls*s)):1.;vec3 k=mix(K[2],K[3],clamp(.5+gn(vec3(d*14.,S.zy)),0.,1.))*(.12+.95*om)*K[5];c=c*(1.-f)+k*f;al=al*(1.-f)+f;}}
o=vec4(min(c,vec3(al)),al);}`;
// STELLA dalla foto vera del Sole (T0 = ultravioletto 304, T1 = 171). A0 raggio A1 grandezza dei granelli A2 quanto conta la seconda foto A3 macchie scure A4 celle da gigante A5 schiacciamento A6 giro A7 specchio A8 getti A9 corona. K0 scuro K1 medio K2 chiaro K3 alone
const stella=TESTA+`
float leggi(sampler2D t,vec2 u,float s,float l){u=g2(floor(s*7.)*1.3+S.x)*u*A[1]*.62+(h3(vec3(s*9.,S.xy)).xy-.5)*.62*(1.-A[1]);return textureLod(t,.5+vec2(u.x,-u.y)*.4,l).r;}
float pelle(sampler2D t,vec3 m){vec3 w=pow(abs(m),vec3(7.));w/=w.x+w.y+w.z;float l=max(0.,log2(A[1]*1.1));return w.x*leggi(t,m.yz,1.+step(0.,m.x),l)+w.y*leggi(t,m.zx,3.+step(0.,m.y),l)+w.z*leggi(t,m.xy,5.+step(0.,m.z),l);}
void main(){float R=A[0];vec2 q=p/R;q=g2(A[6])*q;q.y/=A[5];float r=length(q);vec3 c=vec3(0.);float a=smoothstep(1.+2.2/(R*1280.),1.-2.2/(R*1280.),r);
if(r<1.01){vec2 k=r>.999?q/r*.999:q;vec3 n=vec3(k,sqrt(max(0.,1.-dot(k,k)))),m=n;m.xz=g2(S.y)*m.xz;m.yz=g2(S.z)*m.yz;m+=.02*vec3(gn(m*6.+S),gn(m*6.+S+7.),gn(m*6.+S+17.));
 float t=mix(pelle(T0,m),pelle(T1,m),A[2]*smoothstep(-.1,.3,gn(m*1.7+S+3.)+.12));t+=.55*fbm(m*1.8+S,4)*.6;
 if(A[4]>0.){vec3 w=m+.18*vec3(fbm(m*3.+S,4),fbm(m*3.+S+9.,4),fbm(m*3.+S+19.,4));vec3 v=vor(w*2.6+S);t=mix(t,t*.45+.75*smoothstep(.95,.1,v.x)*smoothstep(0.,.28,v.y-v.x)+.05,A[4]);}
 float mac=smoothstep(.20,.36,fbm(m*2.3+S+44.,6)+A[3]*.12-.06)*step(.01,A[3]);t*=1.-mac*.75*min(1.,A[3]);
 t=clamp(t*.80+.10+.16*n.z,0.,1.08);c=t<.5?mix(K[0],K[1],t*2.):mix(K[1],K[2],(t-.5)*2.);}
float e=max(r-1.,0.)*R/(1.-R),an=atan(q.y,q.x);vec2 d=q/max(r,.001);float ra=1.+A[9]*(1.1*gn(vec3(d*3.,S.x))+.9*gn(vec3(d*9.,S.y))+.5*gn(vec3(d*24.,e*1.5+S.z)));
float al=exp(-e*9.)*.62+exp(-e*3.)*.24*ra;al*=clamp((1.-length(p))/.12,0.,1.);
vec2 fo=vec2(q.x*(A[7]>.5?-1.:1.),q.y);float g=clamp(textureLod(T0,.5+vec2(fo.x,-fo.y)*.4004,0.).g*3.2-.12,0.,1.)*clamp((.8-e)/.4,0.,1.)*step(1.,r)*A[8];
vec3 f=mix(K[3],K[1]*.55+K[2]*.45,g);float ca=clamp(1.-(1.-al)*(1.-g*.9),0.,1.);float A1=a+ca*(1.-a);o=vec4(c*a+f*ca*(1.-a),A1);}`;
// PULSAR. A0 angolo dei fasci A1 quanto puntano verso di noi A2 apertura A3 asse di rotazione A4 linee del campo A5 nube giovane A6 compagna (raggio) A7,A8 dove A9 stella: 0 nana bianca 1 normale A10 magnetar A11 velocita'. K0 fascio K1 linee K2 nube K3 compagna
const pulsar=TESTA+`
void main(){float r=length(p),bo=smoothstep(1.,.80,r);vec3 c=vec3(0.);
 vec2 q=g2(A[0])*p;float ac=A[1];// q.y lungo i fasci
 for(int s=-1;s<=1;s+=2){float y=q.y*float(s);float lu=s>0?1.:mix(1.,.55,1.-ac),len=mix(.55,1.05,ac)*(s>0?1.:.93);if(y>0.){float w=.010+y*A[2],d=q.x/w;float str=.75+.5*gn(vec3(q.x/w*2.5,y*3.,S.x));float in_=exp(-d*d*1.4)*str+.35*exp(-d*d*.35);float f=in_*(.10+exp(-y*2.6))*smoothstep(len,len*.35,y);c+=mix(K[0],vec3(1.),exp(-y*7.)*.7+.25*exp(-d*d*8.))*f*lu*1.25;c+=vec3(1.)*exp(-pow(q.x/(.006+y*A[2]*.22),2.))*exp(-y*4.)*.5*lu;}}
 // linee di forza: r = L sen^2, viste un po' di lato e storte dal giro
 {vec2 e=q;e.x/=mix(.55,1.,ac);float t=atan(abs(e.x),abs(e.y)),l=length(e)/max(sin(t)*sin(t),.0015);float sg=e.x>0.?1.:-1.;float n=A[4];for(float i=0.;i<n;i++){float k=(.16+.95*pow((i+.4)/n,1.35))*(1.+.10*gn(vec3(i*3.,sg*2.,S.y)));float w=.0035/max(sin(t)*sin(t),.08)*(1.+2.*k)/(.4+k);float g=exp(-pow((l-k)/w/1.6,2.));float on=.55+.9*gn(vec3(i*2.,sg*5.,S.z)+t*vec3(1.,2.,0.));c+=K[1]*g*clamp(on,.12,1.)*(.62-.42*k)*(1.+A[10]*1.1);}}
 // la nube di chi e' nato da poco: anelli di vento e filamenti
 if(A[5]>0.){vec2 v=g2(A[3])*p;v.y/=.42;float d=length(v);vec3 w=vec3(v*2.2,0.)+S;float n=fbm(w*1.6+.6*fbm(w*2.,5),7);float an=exp(-pow((d-.62+n*.15)*7.,2.))*.55+exp(-pow((d-.36+n*.08)*11.,2.))*.75+exp(-d*2.4)*.35;c+=K[2]*an*(.55+1.6*max(0.,n+.25))*A[5]*smoothstep(1.,.7,r);vec2 f=p*2.3;float fi=cre(vec3(f,1.)+S+.5*fbm(vec3(f,2.)+S,4),6);c+=mix(K[2],vec3(1.,.42,.18),smoothstep(.25,.8,r))*fi*fi*1.1*smoothstep(.98,.35,r+.35*fbm(vec3(p*3.,3.)+S,5))*A[5]*smoothstep(.10,.45,r)*.8;}
 // magnetar: archi di gas agganciati alla crosta
 if(A[10]>0.){float fi=0.;for(float i=0.;i<9.;i++){vec3 k=h3(vec3(i,S.xy));float a=k.x*6.283,h=.05+.13*k.y;vec2 ce=vec2(cos(a),sin(a))*(.085+h*.35);vec2 e=g2(-a)*(p-ce);e.y/=.55+.4*k.z;fi+=exp(-pow((length(e)-h*.75)/.006,2.))*(.4+.6*k.z);}c+=vec3(1.,.55,.22)*fi*.7*smoothstep(.40,.12,r);}
 // la compagna
 if(A[6]>0.){vec2 ce=vec2(A[7],A[8]),d=(p-ce)/A[6];float l=length(d);float bi=1.-A[9];vec2 vs=-normalize(ce);if(l<1.){float z=sqrt(1.-l*l);float t=fbm(vec3(d,z)*2.2+S,4);float il=smoothstep(-.3,.9,dot(vec3(d,z),normalize(vec3(vs,.35))));c=mix(c,vec3(0.),1.);c+=mix(K[3]*(.55+.6*z)*(1.+t*1.1),vec3(1.),bi*.55*z)*1.35+vec3(.5,.7,1.)*il*.35*A[9];}else c+=K[3]*(exp(-(l-1.)*3.)*.75+exp(-(l-1.)*.9)*.22);}
 // la stella di neutroni
 {float R=.052,d=r/R;float z=sqrt(max(0.,1.-d*d));if(d<1.)c+=mix(K[0],vec3(1.),.65)*(1.3+z*2.);c+=K[0]*(exp(-max(d-1.,0.)*.75)*1.5+exp(-r*7.)*.42);float a=atan(p.y,p.x);c+=K[0]*exp(-r*8.)*.5*max(0.,gn(vec3(cos(a)*5.,sin(a)*5.,S.x))+.1)*2.;}
 o=luce(c*bo*1.15);}`;
// BUCO NERO e QUASAR: la luce segue le curve vere attorno al buco (Schwarzschild). A0 inclinazione A1 giro A2 bordo del disco (0 = niente disco) A3 campo inquadrato A4 forza del disco A5 getti (lunghezza) A6 larghezza A7 quanto e' debole il secondo A8 galassia attorno A9 compagna: raggio A10-A12 dove A13 cielo A14 arrossamento A15 fiume di gas A16 spire. K0 dentro K1 mezzo K2 fuori K3 getto K4 compagna K5 galassia
const buco=TESTA+`
vec3 stelle(vec3 d){vec3 c=vec3(0.);for(int i=0;i<3;i++){float f=26.+22.*float(i);vec3 q=d*f+S,b=floor(q),k=h3(b);if(k.x>.80-.06*float(i))continue;vec3 e=q-b-.2-.6*h3(b+9.);float l=length(e);c+=mix(vec3(1.,.78,.55),vec3(.72,.85,1.),step(.45,k.y))*(smoothstep(.13,.03,l)*1.6+exp(-l*l*60.)*.3)*(.35+k.z*k.z*1.6);}return c;}
vec4 disco(vec3 P,vec3 v){float r=length(P.xz);if(r<3.||r>A[2])return vec4(0.);float ph=atan(P.z,P.x)+A[16]*log(r)+9./pow(r,.6);vec3 w=vec3(cos(ph)*2.6,sin(ph)*2.6,r*.42)+S;float n=fbm(w,7)+.6*fbm(vec3(cos(ph)*1.3,sin(ph)*1.3,r*1.9)+S+40.,6);
 float t=(r-3.)/(A[2]-3.),x=pow(3./r,1.1);vec3 c=mix(K[2],mix(K[1],K[0],smoothstep(.38,.95,x)),smoothstep(.06,.42,x));float de=clamp(.62+n*1.9,0.05,1.6)*smoothstep(0.,.04,t)*smoothstep(1.,.45,t+n*.35);
 vec3 vo=normalize(vec3(-P.z,0.,P.x))*sqrt(.5/(r-1.));float g=sqrt(1.-1.5/r)/(1.+dot(vo,normalize(v)));return vec4(c*(.45+4.6*x)*pow(g,3.)*de*A[4],clamp(de*.85,0.,.92));}
void main(){vec2 q=g2(A[1])*p;float bo=smoothstep(1.,.86,length(p));vec3 c=vec3(0.);float tr=1.;float ci=cos(A[0]),si=sin(A[0]);
 vec3 X=vec3(1.,0.,0.),F=vec3(0.,-ci,-si),U=vec3(0.,si,-ci);vec3 P=-F*60.+(X*q.x+U*q.y)*A[3],v=F;P+=v*20.;vec3 hh=cross(P,v);float h2=dot(hh,hh);bool giu=false;float mn=99.;
 vec3 cs=X*A[10]+U*A[11]+F*A[12];
 for(int i=0;i<900;i++){float r=length(P);mn=min(mn,r);if(r<1.){giu=true;break;}if(r>75.&&dot(P,v)>0.)break;float ds=clamp(.05*(r-.7),.015,1.6);if(A[2]>0.)ds=min(ds,max(.02,abs(P.y)*.5+.03));if(A[9]>0.)ds=min(ds,max(.05,(length(P-cs)-A[9])*.6));vec3 a=-1.5*h2*P/pow(r,5.);vec3 v2=v+a*ds,P2=P+(v+v2)*.5*ds;
  if(A[2]>0.&&P.y*P2.y<0.){vec3 M=mix(P,P2,P.y/(P.y-P2.y));vec4 k=disco(M,v);c+=k.rgb*tr;tr*=1.-k.a;}
  if(A[9]>0.&&tr>.02){vec3 d=P2-cs;if(dot(d,d)<A[9]*A[9]){vec3 n=normalize(d);float z=max(0.,-dot(n,normalize(v2)));float t=fbm(n*3.+S,5);c+=tr*mix(K[4],vec3(1.,.98,.94),.25+.35*z)*(.75+1.5*z)*(1.+t*.9);tr=0.;break;}else{float l=length(d)/A[9]-1.;c+=tr*K[4]*exp(-l*5.)*.10*ds;}}
  if(A[15]>0.&&tr>.02){vec3 da=cs,az=vec3(0.);float l=clamp(dot(P2-da,az-da)/dot(az-da,az-da),0.,1.);vec3 cu=mix(da,az,l)+cross(normalize(da),vec3(0.,1.,0.))*sin(l*PI)*A[15]*-1.;float d=length((P2-cu)*vec3(1.,1.6,1.)),w=mix(A[9]*.32,.7,smoothstep(0.,.75,l));c+=tr*mix(K[4],K[1],l)*exp(-d*d/(w*w))*.42*ds*(1.+1.3*gn(P2*.9+S));}
  P=P2;v=v2;}
 if(giu)tr=0.;float al=0.;if(A[13]>0.){vec3 d=normalize(v);float m=smoothstep(.98,.45,length(p)+.12*gn(vec3(p*3.,S.x)));c+=tr*stelle(d)*A[13]*m;c+=tr*vec3(.10,.16,.30)*A[13]*(.35+1.1*max(0.,fbm(d*3.+S,5)+.15))*m*.8;c+=K[3]*exp(-pow((mn-1.55)*9.,2.))*.5;al=giu?1.:smoothstep(2.7,2.2,length(q)*A[3])*.75;}
 else if(giu)al=1.;
 if(A[8]>0.){vec2 g=g2(S.x)*p;g.y/=.45+.5*fract(S.y);float d=length(g),an=atan(g.y,g.x);float br=.5+.5*cos(2.*an-6.*log(d+.05)+S.z);float n=fbm(vec3(g*4.,S.z),6);c+=K[5]*exp(-d*3.4)*A[8]*(.35+.9*br*smoothstep(.05,.4,d)+n*1.3)*tr*1.2;}
 if(A[5]>0.){float pr=max(.25,si);for(int s=-1;s<=1;s+=2){float y=q.y*float(s)/pr;if(y<0.)continue;float cu=.05*sin(y*2.6+S.x)*y*A[16]*.2;float w=.012+y*A[6],d=(q.x-cu)/w,le=A[5];float no=0.;for(float i=0.;i<6.;i++){vec3 k=h3(vec3(i,S.yz));no+=exp(-pow((y-le*(.15+.8*k.x))/(.02+.05*k.y),2.))*(.3+k.z);}float n=gn(vec3(d*1.4,y*9.,S.x))+.6*gn(vec3(d*2.,y*26.,S.y));float f=exp(-d*d)*(.75+.8*n)*(exp(-y*1.6)*.9+no*.55)*smoothstep(le,le*.6,y);
   float lo=exp(-pow(length(vec2(q.x-cu,(y-le*.88)*pr))/(.10+A[6]*.9),2.))*(.35+1.5*max(0.,fbm(vec3(p*7.,S.x+float(s)),6)+.2))*.55*step(.55,le);c+=(mix(K[3],vec3(1.),exp(-y*6.)*.6+exp(-d*d*5.)*.25)*f*1.5+mix(K[2],K[3],.35)*lo)*(s>0?1.:1.-A[7])*(giu&&s<0?0.:1.);}}
 if(A[2]>0.&&A[13]<.5){float r=length(p);if(!giu){c+=K[0]*exp(-r*r*24.)*.55*A[4];c+=K[1]*exp(-r*3.6)*.50*A[4];}else c+=K[1]*.03;}
 c*=mix(vec3(1.),vec3(1.12,.78,.50),A[14]);vec4 f=luce(c*bo*1.25);if(A[13]<.5){float s=smoothstep(1.,.25,length(p));if(!giu)f*=mix(s,1.,smoothstep(.12,.4,f.a));}o=vec4(f.rgb,max(f.a,al*bo));}`;
// LE PRIME GALASSIE: macchie rosse e irregolari, ognuna con i suoi grumi. A0 grumi A1 larghezza A2 filamenti A3 allungamento A4 giro. K0 nucleo K1 mezzo K2 fuori K3 stelle nuove
const prima=TESTA+`void main(){vec2 q=g2(A[4])*p*.66;q.y*=A[3];vec3 c=vec3(0.);vec2 w=q+.22*vec2(fbm(vec3(q*2.4,S.x),6),fbm(vec3(q*2.4,S.y),6));for(float i=0.;i<A[0];i++){vec3 k=h3(vec3(i,S.xy)),k2=h3(vec3(i+30.,S.yz));vec2 e=w-(k.xy-.5)*A[1]*(i<1.?.15:1.);float s=(i<1.?.20:.06+.13*k.z),d=dot(e,e)/(s*s);vec3 t=k2.x>.72?K[3]:mix(K[1],K[0],k2.y*.6);c+=t*(exp(-d*1.3)*.55+exp(-d*9.)*.9)*(.45+.75*k2.z);}
float r=length(w),n=fbm(vec3(q*3.6,S.z)+.5*fbm(vec3(q*3.,S.x),5),7);c+=mix(K[1],K[2],smoothstep(.1,.6,r))*exp(-r*r*6.5)*(.45+A[2]*1.9*n);c*=1.-.55*smoothstep(.05,.30,n)*A[2]*smoothstep(.05,.3,r);vec2 g=p*70.;vec3 k=h3(vec3(floor(g),S.x));if(k.x>.90)c+=mix(K[0],K[3],k.y)*smoothstep(.35,.05,length(fract(g)-.2-.6*k.yz))*exp(-r*r*5.)*.8;o=luce(c*smoothstep(.98,.7,length(p))*1.3);}`;
// GALASSIA NANA: poche stelle sparse. A0 larghezza A1 schiacciamento A2 giro A3 fitta A4 stelle giovani A5 gas. K0 vecchie K1 giovani K2 gas K3 fondo
const nana=TESTA+`void main(){vec2 q=g2(A[2])*p;q.y/=A[1];q+=.10*vec2(gn(vec3(q*2.,S.x)),gn(vec3(q*2.,S.y)));vec3 c=K[3]*exp(-dot(q,q)/(A[0]*A[0])*1.4)*.20*(1.+1.6*fbm(vec3(q*4.,S.x),6));
for(int l=0;l<5;l++){float f=pow(1.62,float(l))*11.;vec2 g=p*f+S.xy*float(l+1),b=floor(g);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 i=b+vec2(x,y);vec3 k=h3(vec3(i,S.z+float(l)*7.)),k2=h3(vec3(i,S.x+50.+float(l)*7.));vec2 ce=(i+k.xy-S.xy*float(l+1))/f,e=g2(A[2])*ce;e.y/=A[1];float d=dot(e,e)/(A[0]*A[0]),pr=exp(-d*1.6)*A[3]*(l<2?.30:.85);if(k.z>pr)continue;float u=length(g-i-k.xy)/f,R=.0026+.0062*pow(k2.x,5.)*(l<2?1.7:1.);bool gi=k2.y<A[4]*smoothstep(-.15,.25,gn(vec3(e*3.,S.y))+.05);vec3 t=gi?K[1]:mix(K[0],vec3(1.,.93,.82),k2.z);c+=t*(smoothstep(R*1.15,R*.35,u)*1.1+exp(-u*u/(R*R*7.))*.22)*(.35+.8*k2.x);}}
if(A[5]>0.)for(float i=0.;i<4.;i++){vec3 k=h3(vec3(i,S.zx));vec2 e=(k.xy-.5)*A[0]*1.1-q;float s=.05+.07*k.z,n=fbm(vec3(q*9.,S.x+i),6);c+=K[2]*exp(-dot(e,e)/(s*s))*(.35+2.*max(0.,n+.12))*A[5];}
o=luce(c*smoothstep(1.,.72,length(p))*1.25);}`;
// CINTURA DI KUIPER: un anello di migliaia di pezzi di ghiaccio attorno al Sole lontano, in prospettiva; un blocco solo in primo piano
const kuiper=TESTA+`
float roccia(vec3 q){vec3 d=normalize(q);float R=.66/length(d/vec3(1.18,.86,.95))+.22*gn(d*1.5+S)+.09*gn(d*3.4+S);return length(q)-R-.5*(buche(q*2.3+S,.5)/2.3+buche(q*5.+S,.5)/5.)-.05*fbm(q*5.+S,6);}
void main(){vec2 q=g2(A[1])*p;vec3 c=vec3(0.);float a0=A[0],D=2.05;vec3 C=vec3(0.,sin(a0)*D,-cos(a0)*D),F=-normalize(C),X=vec3(1.,0.,0.),U=cross(F,X);float fo=1.92;vec3 v=normalize(F*fo+X*q.x+U*q.y);
 // velo di polvere
 {float t=-C.y/v.y;vec3 P=C+v*t;float r=length(P.xz);if(t>0.){float n=fbm(vec3(P.xz*4.,S.x),6);float b=smoothstep(.60,.76,r)*smoothstep(1.06,.84,r);c+=mix(vec3(.30,.50,.80),vec3(.75,.68,.58),smoothstep(-.2,.3,n))*b*(.20+.55*max(0.,n+.18));c+=vec3(.9,.7,.4)*exp(-r*7.)*.10;}}
 // i pezzi: strati a quote diverse, ognuno una griglia
 for(int l=0;l<26;l++){float f=float(l),h=(f/25.-.5)*2.;h=sign(h)*h*h*.115;float t=(h-C.y)/v.y;if(t<0.)continue;vec3 P=C+v*t;float g=mix(17.,46.,fract(f*.618));vec2 b=floor(P.xz*g);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 i=b+vec2(x,y);vec3 k=h3(vec3(i,f)+S),k2=h3(vec3(i,f+50.)+S);vec2 e=(i+.15+.7*k.xy)/g;float r=length(e),de=smoothstep(.61,.74,r)*smoothstep(1.05,.86,r)*(1.-2.2*abs(h));de*=.55+1.1*max(0.,gn(vec3(e*3.5,S.y))+.35);if(k.z>de*.80)continue;
   vec3 W=vec3(e.x,h,e.y)-C;float z=dot(W,F);vec2 s=vec2(dot(W,X),dot(W,U))/z*fo;float R=(.0022+.0125*pow(k2.x,7.))/z*1.5;vec2 d=(q-s)/R;float m=length(d);if(m>4.)continue;
   vec3 col=k2.y>.72?vec3(.86,.60,.44):k2.y>.38?vec3(.80,.90,1.):vec3(.93,.92,.88);vec3 vs=normalize(-vec3(e.x,h,e.y));vec2 lu=normalize(vec2(dot(vs,X),dot(vs,U))+.0001);
   float bordo=1.+.28*gn(vec3(normalize(d+.001)*1.6,k2.z*90.));float il=R>.006?clamp(.55+.75*dot(d,lu)+.35*gn(vec3(d*2.2,k2.z*40.)),.10,1.35):1.;c=mix(c,col*il*(.55+.55*k2.z),smoothstep(bordo,bordo*.72,m));c+=col*exp(-m*m*.8)*.05;}}
 // il Sole, piccolo e lontano
 {float r=length(q),an=atan(q.y,q.x);c+=vec3(1.,.97,.88)*(exp(-r*r*2600.)*2.6+exp(-r*34.)*.9)+vec3(1.,.76,.40)*(exp(-r*11.)*.50+exp(-r*4.5)*.13);c+=vec3(1.,.86,.60)*exp(-r*13.)*.6*(pow(abs(cos(an*2.+.5)),60.)+.5*pow(abs(cos(an*2.+1.28)),90.));}
 vec4 u=luce(c*smoothstep(1.,.93,length(p))*1.2);
 // il blocco di ghiaccio in primo piano, illuminato dal Sole alle sue spalle
 {vec2 ce=vec2(A[2],A[3]);float B=A[4];vec2 s=(p-ce)/B;if(length(s)<1.35){float z=1.4,m=9.;vec3 P;bool ok=false;for(int i=0;i<90;i++){P=vec3(s,z);float d=roccia(P);m=min(m,d);if(d<.002){ok=true;break;}z-=d*.6;if(z<-1.4)break;}
  float px=2.2/(B*1280.),al=ok?1.:1.-smoothstep(0.,px*1.5,m);if(al>0.){vec3 e=vec3(.004,0.,0.),n=normalize(vec3(roccia(P+e.xyy),roccia(P+e.yxy),roccia(P+e.yyx))-roccia(P));vec3 so=normalize(vec3(-normalize(ce)*.86,.50));float l=dot(n,so),w=.05+.95*smoothstep(-.12,.85,l);float no=fbm(P*2.6+S,6);vec3 k=mix(vec3(.62,.72,.84),vec3(.95,.97,1.),smoothstep(-.12,.18,no));k=mix(k,vec3(.62,.40,.28),smoothstep(.10,.30,fbm(P*1.9+S+30.,6))*.75);k*=w*vec3(1.05,1.,.93)+vec3(.05,.08,.14)*(1.-w);k+=vec3(.55,.75,1.)*pow(1.-max(n.z,0.),3.)*smoothstep(-.1,.6,l)*.25;u=vec4(min(k,1.)*al+u.rgb*(1.-al),al+u.a*(1.-al));}}}
 o=u;}`;
module.exports={kuiper,pianeta,stella,pulsar,buco,prima,nana,LATO:1280};
