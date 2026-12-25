// ===== Tennis: Platz, Netz und Maps für den Renderer =====
const VS_STATIC=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uint aS;layout(location=3)in vec2 aU;
uniform mat4 uVP,uSh;uniform float uExt,uT,uJubel;uniform vec4 uB[40];out vec3 vP,vN;out vec2 vU;out vec3 vS;flat out int vM;
void main(){vP=aP*uExt;vN=aN;vU=aU;vM=int(aS);
 // Publikum: wippt ein wenig und springt bei Punkten auf
 if(uB[vM].y>15.5&&uB[vM].y<16.5){float h=fract(aU.x*37.7);vP.y+=.012*sin(uT*(1.3+h)+h*40.)+uJubel*step(.25,h)*.20*abs(sin(uT*(7.+3.*h)+h*20.));vP.x+=.012*sin(uT*.9+h*60.);}
 vS=(uSh*vec4(vP,1)).xyz*.5+.5;gl_Position=uVP*vec4(vP,1);}`;
const FS_STATIC=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN;in vec2 vU;in vec3 vS;flat in int vM;out vec4 o;
uniform vec4 uA[40],uB[40];uniform sampler2D uLM,uShd,uRef;uniform sampler2DArray uTex;uniform int uLay[34];uniform vec4 uRect[34];
uniform float uT,uMir,uPulse,uSchatt;uniform vec4 uTa[4],uTb[4];uniform vec3 uTl[4],uFeld,uSonne;uniform float uTeil;uniform vec2 uRes;uniform vec3 uAccent;uniform float uLmK;uniform vec4 uAb[12];
${NOISE}${PBR}
vec3 tge;float tfl=1.;uniform vec4 uTi[4]; // tfl = -1 auf der Hälfte des Gegners: sein Muster liegt aus seiner Sicht richtig herum
vec3 fisch(vec2 p,vec2 c,float a,float t,vec3 f1,vec3 f2,vec3 u,float gr){vec2 d=(p-c)/gr;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.y+=.018*sin(d.x*26.+t*7.)*smoothstep(.05,-.12,d.x);
 float w=.030*sqrt(max(0.,1.-pow((d.x-.01)/.085,2.)));float k=step(abs(d.y),w)*step(-.075,d.x);float sw=step(d.x,-.06)*step(-.125,d.x)*step(abs(d.y),(-.055-d.x)*.62)*step(.010,abs(d.y)+(d.x+.11)*.9);float fl=step(abs(d.x-.02),.018)*step(abs(d.y),.048-abs(d.x-.02)*.9);
 vec3 c1=mix(f1,f2,smoothstep(.48,.56,vn(d*34.+a*3.+f1.rg*9.)));c1*=1.-.35*pow(abs(d.y)/max(w,.001),3.)*k;return k>.5?c1:(max(sw,fl)>.5?mix(u,f1,.55):u);}
vec3 tab2(vec2 p,int k,vec3 A,vec3 B){float t=uT,w=fwidth(vP.x)*.25+.0005;tge=vec3(0);
//<
 if(k==14){float n=fbm(p*1.5+t*.05),c=wasser(p*5.,t);vec3 a=mix(A,B,.18+.5*n);tge=B*c*.10;return a+vec3(.7,.95,1.)*pow(c,1.6)*.22;}
 if(k==15){vec3 c=A*(.6+.5*fbm(p*2.));for(int i=0;i<3;i++){float f=float(i);float y=p.x+.28*sin(p.y*1.6+t*(.22+.07*f)+f*2.1)+.20*(fbm(vec2(p.y*2.2-t*.12,f*5.))-.5)-(f-1.)*.42;float g=exp(-y*y*60.)*(.55+.45*vn(vec2(p.y*26.+f*9.,t*.8)));tge+=mix(B,f<1.?vec3(.55,.25,1.):vec3(.1,.7,1.),f*.38)*g;}float st=step(.988,h21(floor(p*90.)));return c+tge*.35+st*.4;}
 if(k==16){vec2 g=vec2(p.x*18.,p.y*14.);float q=regen(vec2(g.x,g.y),t),z=zeichen(g,t);tge=mix(B,vec3(.8,1.,.85),smoothstep(.8,1.,q))*z*q;return A+tge*.35;}
 if(k==17){float pu;float l=truchet(p*8.5,t*.35,pu);float li=1.-smoothstep(.045,.045+w*10.,l);vec2 c=abs(fract(p*8.5)-.5);float lo=1.-smoothstep(.07,.09,length(.5-c));tge=B*li*pu;return mix(mix(A,A*1.9+B*.10,li),vec3(.62,.50,.24),lo*step(.62,h21(floor(p*8.5+.5))));}
 if(k==18){float x=floor(p.x*13.1),h=h21(vec2(x,2.));float a=.18+.82*abs(sin(t*(1.6+h*1.7)+x)*sin(t*1.1+x*.7+h*5.));float y=abs(p.y)/1.33;vec2 f=vec2(fract(p.x*13.1),fract(abs(p.y)*17.));float se=step(.12,f.x)*step(f.x,.88)*step(.18,f.y);float on=step(floor(abs(p.y)*17.)/17./1.33,a)*se;vec3 c=mix(B,vec3(1.,.08,.30),smoothstep(.22,.75,y));tge=c*on*.7;return A*(1.+.5*se)+c*on*.30;}
 if(k==19){vec2 q=p+vec2(.10*sin(p.y*3.),-t*.045);float n=fbm(q*2.6);vec2 v=vor(q*3.6+n*1.1);float e=v.y-v.x,l=1.-smoothstep(.0,.20,e);float hz=pow(l,1.6)*(.65+.6*vn(q*9.+t*.5));tge=mix(B,vec3(1.,.72,.25),hz*.8)*hz;return mix(A*(.5+1.1*fbm(q*11.)),B*.6,hz);}
 if(k==20){float c=wasser(p*3.4,t*.7);vec3 a=mix(A,B,.25+.5*fbm(p*1.8+t*.03));for(int i=0;i<6;i++){float f=float(i),s=(i%2==0?1.:-1.)*(.10+.03*f),R=.26+.055*f;vec2 m=vec2((i%3==0?-.24:.22)+.04*f-.08,(f-2.5)*.42);float an=t*s*1.6+f*1.9;vec2 o=m+vec2(cos(an)*R,sin(an)*R*1.25);a*=1.-.35*(1.-smoothstep(.02,.09,length((p-o-vec2(.03,.035)))));vec3 f1=i%3==0?vec3(.95,.93,.88):(i%3==1?vec3(.95,.33,.05):vec3(.9,.62,.12)),f2=i%3==0?vec3(.92,.20,.04):(i%3==1?vec3(.95,.92,.86):vec3(.10,.10,.12));a=fisch(p,o,atan(cos(an)*1.25*s,-sin(an)*s),t+f,f1,f2,a,1.75);}
   for(int i=0;i<5;i++){float f=float(i);vec2 o=vec2(.58*(i%2==0?1.:-1.)+.05*sin(f*3.),-1.05+.52*f)+.012*vec2(sin(t*.4+f),cos(t*.33+f));vec2 d=p-o;float R=.105+.02*sin(f*5.),l=length(d),an=atan(d.y,d.x);if(l<R&&abs(mod(an+f*1.7+3.14,6.283)-3.14)>.22)a=vec3(.10,.30,.10)*(.8+.5*l/R)*(1.-.25*smoothstep(.9,1.,abs(cos(an*7.))));}
   return a+vec3(.8,1.,.95)*pow(c,2.)*.10;}
 if(k==21){vec3 a=A*(.8+.4*fbm(p*2.));float g=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(3.1+f*.7)+f*3.3;vec2 id=floor(q);float h=h21(id+f*11.),T=t*.55+h*8.,ph=fract(T);vec2 o=id+.5+.28*(vec2(h21(id+floor(T)+f),h21(id+floor(T)+f+5.))-.5);float d=length(q-o);g+=smoothstep(.055,.0,abs(d-ph*.62))*(1.-ph)*(1.-ph);g+=.5*smoothstep(.045,.0,abs(d-ph*.40))*(1.-ph)*(1.-ph);}tge=B*g*.35;return mix(a,B,clamp(g,0.,1.)*.75);}
 if(k==22){float d=length(p*vec2(1.,.72)),a=atan(p.y*.72,p.x);float s=a*2.-log(d+.05)*4.4+t*.22;float n=fbm(vec2(cos(s*.5),sin(s*.5))*2.2+d*3.),ar=pow(.5+.5*cos(s),2.4);float br=exp(-d*2.1);vec3 c=A*(.5+n)+mix(B,vec3(1.,.75,.95),br)*ar*n*br*2.3+vec3(1.,.86,.65)*exp(-d*d*38.)*1.1;float st=step(.984,h21(floor(p*100.)));tge=mix(B,vec3(1),.3)*ar*n*br*.9+vec3(1.,.82,.6)*exp(-d*d*48.)+st*.5*(.5+.5*sin(t*2.+h21(floor(p*100.)+3.)*40.));return c*.8+st*.5;}
 if(k==23){vec2 g=p/.2286+vec2(.0,.0),id=floor(g),f=abs(fract(g)-.5);float h=h21(id),T=t*.9+h*3.,x=h21(id+floor(T)),y=h21(id+floor(T)+1.);float q=mix(x,y,smoothstep(.7,1.,fract(T)));float e=smoothstep(.485,.44,max(f.x,f.y));vec3 c=rb(q*.9+t*.03);float an=.25+.75*step(.42,q);tge=c*e*an*(1.-1.3*dot(f,f));return mix(vec3(.02),c*.38*an+A,e);}
 if(k==24){float z=p.y+t*.10;vec2 g=vec2(p.x/.127,z/.171);vec2 f=abs(fract(g)-.5);float l=smoothstep(.5-.035-w*7.,.497,max(f.x,f.y));vec3 c=mix(B,vec3(.1,.75,1.),smoothstep(-1.3,1.3,p.y));float so=length(p*vec2(1.,.9));float s=step(so,.40)*step(.28,fract((p.y+so*0.)*15.+.1)+step(.12,p.y));vec3 sc=mix(vec3(1.,.15,.5),vec3(1.,.75,.2),smoothstep(-.35,.35,p.y));tge=c*l*(1.-step(so,.42))+sc*s*.55;return mix(A,c*.4,l*(1.-step(so,.42)))+sc*s*.45;}
 if(k==25){float d=length(p)+.02,a=atan(p.y,p.x);float g=0.;vec3 co=vec3(0);for(int i=0;i<3;i++){float f=float(i);float n=70.+f*40.,c=floor(a/6.283*n),h=h21(vec2(c,f));float z=fract(h*9.+t*(.18+.20*h));float r=z*z*1.75,le=.03+.16*z;float s=smoothstep(r-le,r,d)*step(d,r)*step(.15,h)*smoothstep(.5,.0,abs(fract(a/6.283*n)-.5)*(1.4+d*2.));g+=s*z;co+=mix(B,vec3(1),h)*s*z;}tge=co;return A*(.5+.8*fbm(p*2.+t*.02))+co*.35+B*.10*exp(-d*3.);}
 if(k==26){vec2 q=p*9.,s=vec2(1.,1.732),a=mod(q,s)-s*.5,b=mod(q-s*.5,s)-s*.5;bool u=dot(a,a)<dot(b,b);vec2 h=u?a:b,id=(q-h)/9.;vec2 g=abs(h);float d=max(dot(g,vec2(.5,.866)),g.x);float ro=smoothstep(.46-w*9.,.49,d),e=.0;for(int i=0;i<4;i++){vec4 T=uTi[i];float z=T.z;if(z<0.||z>2.2)continue;float ds=length(id-T.xy*tfl);e+=exp(-pow((ds-z*1.15)*7.,2.))*exp(-z*1.6)*T.w+exp(-ds*ds*70.)*exp(-z*3.)*T.w;}
   e+=.10*(.5+.5*sin(t*.8+h21(id*31.)*30.));tge=B*(e*(1.-ro)*.9+ro*(.045+e*.6));return mix(A*(.8+.4*h21(id*17.)),A*.5+B*.10,ro)+B*e*.3;}
 if(k==27){vec2 o1=vec2(.22,-.62),o2=vec2(-.26,.55);float d1=length(p-o1),d2=length(p-o2);float m=min(d1,d2);float f=m<.34?m:mix(m,p.x+.06*sin(p.y*4.),smoothstep(.34,.5,m));float l=.5+.5*sin(f*96.);vec3 c=mix(A,B,.35+.65*l)*(.86+.2*vn(p*420.));if(d1<.085||d2<.065){float q=d1<.085?d1/.085:d2/.065;c=vec3(.17,.18,.19)*(1.25-.7*q)*(.8+.4*fbm(p*40.));}return c;}
//>
 return A;}
vec3 tab(vec2 p,int k,vec3 A,vec3 B,out float gl){gl=0.;if(k>=14){gl=-1.;return tab2(p,k,A,B);}float w=fwidth(vP.x)*.25+.0005;
 if(k==1)return mix(A,B,step(0.,uTeil>.5?p.x:p.y));
 if(k==2)return mix(A,B,smoothstep(-1.2,1.2,p.y));
 if(k==3){float f=fbm(p*1.6+3.)*9.;float d=abs(fract(f)-.5);return mix(A,B,(1.-smoothstep(.02,.02+w*9.,d))*.8);}
 if(k==4){vec2 q=p*7.,s=vec2(1.,1.732);vec2 a=mod(q,s)-s*.5,b=mod(q-s*.5,s)-s*.5;vec2 g=abs(dot(a,a)<dot(b,b)?a:b);float d=max(dot(g,vec2(.5,.866)),g.x);float l=smoothstep(.46-w*7.,.49,d);float t=h21(floor(p*7.));return mix(A*(.85+.3*t),B,l);}
 if(k==5){float f=fbm(p*2.2+fbm(p*3.)*2.4);float v=pow(1.-abs(2.*fract(f*2.4)-1.),7.);return mix(A*(.8+.5*f),B,v*.8);}
 if(k==6){float n=fbm(p*1.7+2.),m2=fbm(p*3.4-5.);vec3 c=A*(.35+n*1.1)+B*pow(m2,2.)*1.5;float st=step(.985,h21(floor(p*95.)))*h21(floor(p*95.)+3.);gl=st*.9*(.6+.4*sin(uT*2.+st*40.));return c+vec3(st)*.7;}
 if(k==7){float b=floor(p.x/.127);return A*(.62+.5*fbm(vec2(p.x*26.,p.y*2.+b*4.))+.18*h21(vec2(b)))*(1.-.5*(1.-smoothstep(.0,.004,abs(fract(p.x/.127)-.5)*.127-.0595+.004)));}
 if(k==8){vec2 q=p*46.;vec2 c=floor(q);float f=mod(c.x+c.y,2.)<1.?fract(q.x):fract(q.y);return A*(.6+.7*f);}
 if(k==9){vec2 q=floor(p/.076);float n=vn(q*.33+4.)+.35*h21(q);return n>.86?B:(n>.6?mix(A,B,.45):A);}
 if(k==10){vec2 g=abs(fract(p/.1905)-.5);float l=smoothstep(.5-.03-w*5.,.5-.012,max(g.x,g.y));gl=l;return mix(A,B,l);}
 if(k==11){vec2 v=vor(p*3.4+fbm(p*4.)*.5);float l=1.-smoothstep(.0,.09,v.y-v.x);gl=l*(.7+.3*sin(uT*1.3+p.y*3.));return mix(A*(.7+.5*fbm(p*9.)),B,l);}
 if(k==12){float f=(p.x+p.y*.6)/.36;float d=abs(fract(f)-.5);return mix(A,B,smoothstep(.25-w*3.,.25+w*3.,d));}
 if(k==13){float d=length(p/vec2(1.,1.));float f=abs(fract(d*3.2-uT*.12)-.5);return mix(A,B,smoothstep(.2,.45,f)*.6);}
 return A;}
vec3 tx(int id,vec2 uv){return texture(uTex,vec3(uv,float(uLay[id]))).rgb;}
float li(float d,float w){return 1.-smoothstep(.02-w*.5,.02+w*.5,abs(d));}
// Linien eines Tennisplatzes (5 cm, Grundlinie 10 cm), gemessen bis Außenkante
float lh(float d,float h,float w){return 1.-smoothstep(h-w*.5,h+w*.5,abs(d));}
float feldLinien(vec2 q){vec2 p=abs(q);float wx=fwidth(q.x)+.0006,wz=fwidth(q.y)+.0006,l=0.;float X=5.485,E=4.115,Z=11.885,S=6.40;float inZ=step(p.y,Z);
 l=max(l,lh(p.x-(X-.025),.025,wx)*inZ);l=max(l,lh(p.x-(E-.025),.025,wx)*inZ);l=max(l,lh(p.y-(Z-.05),.05,wz)*step(p.x,X));l=max(l,lh(p.y-(S-.025),.025,wz)*step(p.x,E));l=max(l,lh(p.x,.025,wx)*step(p.y,S));l=max(l,lh(p.x,.025,wx)*step(Z-.20,p.y)*inZ);return clamp(l,0.,1.);}
const int BU[9]=int[9](0x9FF999,0x699F99,0xF66666,0x698896,0x99F999,0xE9E99E,0x699F99,0x88888F,0x88888F);
float schrift(vec2 q){float i=floor(q.x/5.),x=mod(q.x,5.);int k=int(mod(i,12.));if(k>8||x>=4.||q.y<0.||q.y>=6.)return 0.;int b=(5-int(q.y))*4+int(x);return float((BU[k]>>(23-b))&1);}
vec3 himmelG(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(1.22,.50,.20),vec3(.66,.34,.44),smoothstep(.0,.20,h));c=mix(c,vec3(.13,.20,.50),smoothstep(.13,.62,h));float s=max(dot(d,uSonne),0.);c+=vec3(1.5,.62,.22)*pow(s,7.)*.55+vec3(7.,3.6,1.3)*smoothstep(.99955,.99975,s);
 vec2 q=d.xz/(d.y+.16);float w=fbm(q*.8+vec2(uT*.004,0.))*.7+fbm(q*2.3-uT*.003)*.4;float k=smoothstep(.50,.80,w)*smoothstep(.0,.16,h);c=mix(c,mix(vec3(1.5,.72,.42),vec3(.72,.52,.68),smoothstep(.05,.55,h)),k*.75);return c;}
vec3 himmelN(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.13,.065,.17),vec3(.018,.026,.080),smoothstep(0.,.35,h));c+=vec3(.26,.10,.14)*exp(-h*15.);vec2 q=d.xz/(d.y+.25);vec2 g=q*70.;float s=h21(floor(g));float st=step(.988,s)*smoothstep(.45,.0,length(fract(g)-.5))*(.6+.4*sin(uT*(1.+s*3.)+s*90.));c+=st*smoothstep(.08,.35,h)*1.1;
 float w=fbm(q*1.1+uT*.006);c+=vec3(.16,.09,.17)*smoothstep(.5,.85,w)*(1.-h)*.6;vec3 mo=normalize(vec3(-.48,.52,-.71));float m=dot(d,mo);vec2 k=(d-mo*m).xy*30.;c=mix(c,vec3(1.7,1.62,1.45)*(.78+.3*fbm(k*2.5+4.)),smoothstep(.99875,.99895,m));c+=vec3(.30,.28,.36)*pow(max(m,0.),220.);return c;}
vec3 himmelT(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.62,.84,1.10),vec3(.13,.36,.90),smoothstep(-.02,.42,h));c=mix(c,vec3(.12,.30,.76),smoothstep(.4,1.,h)*.6);float s=max(dot(d,uSonne),0.);c+=vec3(1.,.9,.7)*(pow(s,9.)*.18+pow(s,90.)*.5)+vec3(9.,8.2,6.6)*smoothstep(.99955,.99975,s);
 vec2 q=d.xz/(d.y+.20);float w=fbm(q*1.15+vec2(uT*.005,2.))*.72+fbm(q*3.1-uT*.004)*.34,w2=fbm(q*1.15+vec2(uT*.005,2.)+uSonne.xz*.10)*.72+.17;float k=smoothstep(.50,.74,w)*smoothstep(.0,.14,h);c=mix(c,mix(vec3(1.30),vec3(.74,.80,.92),smoothstep(-.08,.22,w2-.42)),k*.92);return c;}
vec3 meer(vec3 d){float t=(-13.-uEye.y)/min(d.y,-.0008);vec3 P=uEye+d*t;float f=exp(-t*.0030);vec2 q=P.xz;float T=uT;vec2 g=vec2(fbm(q*.16+vec2(T*.10,T*.05))-fbm(q*.16+vec2(T*.10+.9,T*.05)),fbm(q*.16+vec2(T*.10,T*.05+7.))-fbm(q*.16+vec2(T*.10,T*.05+7.9)))*1.1+(vec2(vn(q*.9+T*.7),vn(q*.9-T*.6+5.))-.5)*.34*exp(-t*.012);
 vec3 n=normalize(vec3(g.x,1.6,g.y));float fr=.03+.97*pow(1.-max(dot(n,-d),0.),5.);vec3 R=reflect(d,n);R.y=abs(R.y)+.01;R=normalize(R);vec3 c=mix(vec3(.018,.085,.15)+vec3(.0,.05,.05)*smoothstep(.4,.7,fbm(q*.03)),himmelG(R)*.62,clamp(fr,0.,1.));
 vec2 az=normalize(uSonne.xz),da=normalize(d.xz);float b=pow(max(dot(az,da),0.),220.);float gl=step(.62,vn(q*vec2(1.7,1.7)+T*1.3))*vn(q*4.3-T*1.9);c+=vec3(3.2,1.55,.62)*b*(gl*1.6+.16)*(.35+.65*(1.-f)+.25);
 return mix(himmelG(normalize(vec3(d.x,.004,d.z))),c,smoothstep(0.,.55,f)*.93+.02);}
void main(){
 if(uMir>.5&&vP.y<.02)discard;
 vec3 n=normalize(vN),v=normalize(uEye-vP);vec4 A=uA[vM],B=uB[vM];vec3 al=A.rgb;float r=A.a,m=B.x,em=B.z;int t=int(B.y+.5);
 // Flächen ohne gebackenes Licht
 if(t==18){o=vec4(v.y>.001?meer(-v):himmelG(-v),1);return;}if(t==29){o=vec4(meer(-v),1);return;}if(t==21){o=vec4(himmelT(-v),1);return;}
 if(t==14){float d=length(vP-uEye);o=vec4(mix(A.rgb*(.55+.75*max(dot(n,uSonne),0.))*(.85+.3*fbm(vP.xz*.09+vP.y*.1)),himmelT(normalize(vec3(-v.x,.02,-v.z))),1.-exp(-d*.0075)),1);return;}if(t==19){o=vec4(himmelN(-v),1);return;}
 if(t==28){float d=length(vP-uEye);o=vec4(mix(A.rgb*(.35+.5*max(n.y,0.)),himmelG(normalize(vec3(-v.x,.03,-v.z))),1.-exp(-d*.0055)),1);return;}
 if(t==20){float z=floor(vU.x*65535.+.5)/65535.*91.;bool dach_=abs(n.y)>.5;vec2 g=vec2((abs(n.x)>.5?vP.z:vP.x)/1.5+z,vP.y/1.7);vec2 f=fract(g),id=floor(g);float art=vU.y;vec2 rnd=vec2(h21(id+z),h21(id*1.7+z+3.));float fw=max(fwidth(g.x),fwidth(g.y));float br=art<.35?.40:.30;float fe=smoothstep(br+fw,br-fw,abs(f.x-.5))*smoothstep(.36+fw,.36-fw,abs(f.y-.5));if(art>.75)fe=smoothstep(.36+fw,.36-fw,abs(f.y-.5))*step(.04,f.x);
   float an=step(.62,rnd.x+.18*step(.5,h21(vec2(id.y,z))));vec3 lc=mix(vec3(1.7,1.05,.50),mix(vec3(1.35,1.3,1.15),vec3(.55,.95,1.5),step(.8,rnd.y)),step(.55,rnd.y));vec3 w=mix(vec3(.030,.034,.060),vec3(.055,.040,.060),fract(z*.37));vec3 c=w*(.8+.4*h21(id))+vec3(.09,.03,.06)*exp(-max(vP.y+8.,0.)*.05);c=mix(c,vec3(.02,.03,.055),fe*.8);
   c+=lc*fe*an*(.25+.75*rnd.y)*.85;if(dach_)c=vec3(.03,.032,.05);float d=length(vP-uEye);c=mix(c,himmelN(normalize(vec3(-v.x,.015,-v.z))),1.-exp(-d*.0034));o=vec4(c,1);return;}
 if(t==16){float h=floor(vU.x*65535.+.5)/65535.*97.3;float te=floor(vU.y*4.);vec3 c=te<.5?mix(mix(rb(fract(h*3.1)),vec3(.45,.40,.42),.62),vec3(.85),step(.70,fract(h*7.7)))*.70:(te<1.5?mix(vec3(.80,.55,.40),vec3(.32,.18,.11),fract(h*5.3)):(te<2.5?mix(vec3(.05,.035,.03),vec3(.45,.30,.13),step(.6,fract(h*11.))*fract(h*13.)):vec3(.05,.06,.11)*(1.+2.*fract(h*2.3))));
   vec3 s=vP.x<0.?vec3(1.,.44,.14):vec3(.14,.55,1.);float l=.10+.16*max(n.y,0.)+.10*max(dot(n,normalize(vec3(-vP.x,3.,-vP.z))),0.);vec3 L=vec3(.62,.68,.85)*l+s*(.16*max(n.y*.6+.4,0.))+uAccent*uPulse*.12;c*=L;float bl=step(.9985,h21(vec2(floor(h*31.),floor(uT*6.))))*step(.5,te)*step(te,1.5);c+=bl*6.*step(.3,uPulse);o=vec4(c,1);return;}
 vec3 an=abs(n);vec2 q=an.y>.6?vP.xz:(an.x>an.z?vP.zy:vP.xy);bool has=t<34&&uLay[t]>=0;float refl=0.;vec3 xg=vec3(0);float eL=0.;
 bool boden=n.y>.5&&vP.y<.03;
 if(t==3||t==13||t==32||t==15){
   if(t==3){ // Sand: feines Korn, Schleifspuren vom Abziehen, Fußspuren an der Grundlinie, Ballabdrücke
     vec2 p=vP.xz;float g=fbm(p*1.3),k=vn(p*330.)*.6+vn(p*120.)*.4,z=fbm(vec2(p.x*7.+.5*sin(p.y*.35),p.y*.55)),az=abs(p.y);
     al*=(.80+.26*g)*(.86+.28*k)*(.90+.20*z);float tr=exp(-pow((az-12.25)/.75,2.))*smoothstep(4.6,1.5,abs(p.x))+.45*exp(-pow(az/1.0,2.))*0.;float sp=smoothstep(.48,.72,fbm(p*vec2(3.2,5.)+3.))*tr;al=mix(al,al*vec3(1.22,1.24,1.28),sp*.8);al*=1.-.16*tr*smoothstep(.5,.8,vn(p*vec2(5.,13.)));
     for(int i=0;i<12;i++){vec4 M=uAb[i];if(M.w<=0.)continue;vec2 d=p-M.xy;float c=cos(M.z),e=sin(M.z);d=vec2(c*d.x+e*d.y,-e*d.x+c*d.y);float l=length(d*vec2(1./.034,1./.062));al=mix(al,al*vec3(.60,.56,.54),(1.-smoothstep(.75,1.05,l))*M.w*.9);al=mix(al,al*1.35,smoothstep(.95,1.12,l)*(1.-smoothstep(1.15,1.55,l))*M.w*.6*step(0.,d.y));}
     r=.92;}
   else if(t==13){float g=fbm(vP.xz*.55),k=vn(vP.xz*260.);al*=(.94+.12*g)*(.93+.14*k);r=.50+.12*g;}
   else if(t==32){ // Turnierrasen: Mähstreifen, Halme, abgetretene Stellen
     vec2 p=vP.xz;float st=smoothstep(-.03,.03,sin(p.x*3.14159/1.37))*2.-1.;float h=vn(p*vec2(95.,55.)),h2=vn(p*vec2(260.,170.)),g=fbm(p*.9);al*=(1.+.115*st)*(.70+.36*h+.24*h2)*(.88+.24*g);
     float az=abs(p.y),tr=exp(-pow((az-12.15)/.62,2.))*smoothstep(4.4,1.2,abs(p.x));tr+=.42*exp(-pow((az-6.9)/.9,2.))*exp(-p.x*p.x*.35);tr*=.55+.9*fbm(p*2.3+7.);al=mix(al,vec3(.36,.27,.13)*(.72+.45*h2+.2*h),clamp(tr*1.05-.10,0.,.86));r=.85;}
   else if(t==15){float g=fbm(vP.xz*1.1)*.6+fbm(vP.xz*7.)*.5,h=vn(vP.xz*vec2(90.,60.));float st=smoothstep(.0,1.,sin(vP.x*3.6)*8.+.5);al*=(.62+.55*g)*(.72+.55*h)*mix(.90,1.08,st);al=mix(al,al*vec3(1.35,1.15,.7),smoothstep(.55,.85,fbm(vP.xz*.7+4.))*.5);r=.9;}
   else if(t==23){float g=fbm(vP.xz*2.);al*=.72+.5*g+.16*vn(vP.xz*240.);vec2 f=abs(fract(vP.xz/vec2(3.,4.)+.5)-.5)*vec2(3.,4.);float na=min(f.x,f.y);al*=1.-.35*(1.-smoothstep(.0,.035,na));float pf=smoothstep(.52,.66,fbm(vP.xz*.55+7.));r=mix(.62,.10,pf);refl=mix(.10,.95,pf);al*=1.-.45*pf;}
   
   vec2 p=abs(vP.xz);float inF=step(p.x,5.485)*step(p.y,11.885);
   if(uTeil>.5&&vP.z<0.)tfl=-1.;int qi=(vP.z<0.?2:0)+(vP.x*(vP.z<0.?-1.:1.)<0.?1:0);vec4 ta=uTa[qi],tb=uTb[qi];vec3 ln=uTl[qi];
   if(boden&&inF>.5){if(ta.a>=0.){float g2;vec3 c=tab(vP.xz*tfl*vec2(.139,.1153),int(ta.a+.5),ta.rgb,tb.rgb,g2);xg=(g2<0.?tge:tb.rgb*g2)*tb.a;al=c*(t==3?.80+.36*vn(vP.xz*330.):(t==32?.72+.5*vn(vP.xz*vec2(95.,55.)):.92+.14*vn(vP.xz*300.)));r=max(r,.42);}else if(uFeld.x>=0.)al=uFeld*(al/max(A.rgb,vec3(.001)));}
   if(boden){float l=feldLinien(vP.xz);if(t==3)l*=.80+.20*vn(vP.xz*60.)-.18*smoothstep(.5,.8,fbm(vP.xz*2.4+9.));if(t==32)l*=.74+.26*vn(vP.xz*vec2(95.,55.));al=mix(al,ln,l);xg*=1.-l;}}
 else if(t==4){al*=.72+.5*fbm(q*2.);r=.7;}
 else if(t==5){vec2 g=vec2(q.x/.25,q.y/.075);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);float fw=max(fwidth(g.x),fwidth(g.y));float mo=smoothstep(.02,.05+fw,f.x)*smoothstep(.06,.14+fw,f.y);al=mix(vec3(.30,.27,.25),al*(.62+.75*h21(floor(g))),mix(mo,.8,clamp(fw,0.,1.)));}
 else if(t==6){float ho=an.y>.6?q.x:q.y;float b=floor(q.x/.14);if(an.y>.6)b=floor(q.y/.14);al*=.80+.32*fbm(vec2(q.x*(an.y>.6?2.2:16.),q.y*(an.y>.6?16.:2.2))+b*7.)+.10*h21(vec2(b,2.))-.05;}
 else if(t==7){al*=.82+.36*vn(q*420.);}
 else if(t==8){vec2 f=fract(q/.05)-.5;al*=1.-.75*(1.-smoothstep(.10,.16,length(f)));}
 else if(t==9){vec2 g=(vP.xy-uRect[9].xy)/uRect[9].zw;vec3 c;if(has){c=tx(9,vec2(g.x,1.-g.y));float sw=smoothstep(.16,0.,abs(fract(g.x*.5+g.y*.12-uT*.10)-.5));c*=1.+sw*.8;c+=uPulse*uAccent*(.35+.65*smoothstep(.5,0.,abs(g.x-.5)));}
   else{vec2 p2=vec2(g.x*78.,g.y*42.),i=floor(p2),f=fract(p2)-.5;float l=smoothstep(.5,.30,length(f));float w2=schrift(vec2(i.x-6.,i.y-29.))*step(i.x,64.);float z=step(abs(i.y-24.),.5)*step(5.,i.x)*step(i.x,72.);float ba=step(i.y,19.)*step(2.,i.y)*step(5.,i.x)*step(i.x,72.)*step((i.y-2.)/18.,.25+.7*abs(sin(floor(i.x/4.)*1.9+uT*.8)*sin(floor(i.x/4.)*.7+uT*.47)))*step(.5,mod(i.x,4.));c=vec3(.012)+l*(w2*vec3(1.6,1.2,.35)+z*vec3(.6,.1,.08)+ba*mix(vec3(.15,.9,.45),vec3(1.2,.5,.1),i.y/18.));}
   float px=.88+.12*step(.25,fract(gl_FragCoord.x*.25));o=vec4(c*em*px,1);return;}
 else if(t==10){al*=.93+.1*fbm(q*7.);}
 else if(t==11){vec2 f=abs(fract(vP.xz/1.6)-.5);al*=1.-.5*smoothstep(.49,.497,max(f.x,f.y));r=.13+.15*fbm(vP.xz*3.);refl=.75;}
 else if(t==12){al*=.86+.16*step(.5,fract(q.y*5.));}
 else if(t==17){float h=vn(q*9.)*.6+vn(vP.xy*23.+vP.z*11.)*.5;al*=.45+1.1*h;n=normalize(n+.55*vec3(vn(vP.yz*13.)-.5,vn(vP.xz*13.)-.3,vn(vP.xy*13.)-.5));al+=al*vec3(1.2,.7,.2)*pow(max(dot(-v,uSonne),0.),3.)*.8;}
 else if(t==22){vec2 g=vec2((an.x>.5?vP.z*-sign(n.x):vP.x*sign(n.z))/.055,(vP.y-.05)/.0592);vec2 i=floor(g),f=fract(g)-.5;float z=floor(uT*7.);float fw=clamp(fwidth(g.x)*.8,0.,1.);float w2=schrift(vec2(floor(i.x/1.)+z,i.y-3.));float ab=floor((i.x+z)/140.);vec3 c1=mod(ab,2.)<1.?vec3(1.5,.95,.18):vec3(.25,1.15,1.6);vec3 bg=(mod(ab,2.)<1.?vec3(.02,.13,.10):vec3(.02,.05,.17))*(.6+.6*smoothstep(0.,12.,i.y));bg+=.05*step(.5,fract((i.x+i.y+z)/12.))*step(i.y,1.5);bg+=uPulse*uAccent*.5*step(.4,fract(i.x*.06-uT*2.));vec3 c=bg+c1*w2;c*=mix(smoothstep(.62,.30,length(f))*1.35,.85,fw);o=vec4(c*em,1);return;}
 else if(t==24){float c=wasser(vP.xz*2.6,uT);al=mix(al*.55,al*1.2,.4)+c*.25;r=.06;}
 else if(t==25){float h=clamp((vP.y-1.)/6.,0.,1.);vec2 g=q*.35;al=mix(al*.92,al*1.12,h)*(.9+.2*fbm(g*2.));if(A.r>A.b*1.4){al*=.62+.5*smoothstep(.2,2.2,vP.y);}o=vec4(al*em,1);return;}
 else if(t==26){vec2 g=vec2(q.x/.22,(an.y>.3?vP.z*1.25:vP.y)/.30);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);al*=.70+.45*h21(floor(g));al*=1.-.45*smoothstep(.80,1.,f.y)-.25*smoothstep(.86,.98,abs(f.x-.5)*2.);}
 else if(t==27){float fl=1.;if(A.r>.8&&A.b>.1&&A.b<.4)fl=1.-.55*step(.965,h21(vec2(floor(uT*14.),3.)))*step(.72,fract(uT*.071));al*=fl;o=vec4(al*em*(.9+.1*sin(uT*50.)*.3)+al*uPulse*2.,1);return;}
 else if(t>=30){if(has){vec2 g=(vP.xy-uRect[t].xy)/uRect[t].zw;al=tx(t,vec2(g.x,1.-g.y));}else{vec2 g=vP.xy*3.;float f=fbm(g+4.);al=mix(rb(f*1.6+.1),vec3(.05,.05,.08),smoothstep(.02,.05,abs(fract(f*5.)-.5)-.38))*.6;}}
 vec3 L=texture(uLM,vU).rgb;L=L*L*6.*uLmK;
 // bewegte Schatten von Ball, Schlägern und Figuren
 float sh=0.;if(n.y>.4&&uMir<.5&&all(greaterThan(vS.xy,vec2(0)))&&all(lessThan(vS.xy,vec2(1)))){vec2 tz=vec2(1./1024.,1./2048.);float ro=h21(gl_FragCoord.xy)*6.28;
   for(int i=0;i<12;i++){float a=float(i)*2.4+ro;vec2 of=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*2.6*tz;sh+=step(texture(uShd,vS.xy+of).r+.0010,vS.z);}sh/=12.;}
 L*=1.-uSchatt*sh;
 vec3 c=al*L*(1.-m);vec3 f0=mix(vec3(.04),al,m);float occ=clamp(dot(L,vec3(.33))*1.4,0.,1.);vec3 sp=vec3(0);
 for(int i=0;i<4;i++){vec3 d=uLp[i]-vP;float k=1./(1.+dot(d,d)*.012);sp+=ggx(n,v,normalize(d),f0,max(r,.12))*uLc[i]*k;}
 float fr=pow(1.-max(dot(n,v),0.),5.);vec3 rd=reflect(-v,n);vec3 env=mix(uGnd,uSky,smoothstep(-.3,.6,rd.y));
 c+=sp*occ*(1.-uSchatt*sh)*.45+env*(f0+(1.-r)*(1.-f0)*fr)*occ*(m>.5?1.1:.5);
 if(refl>0.&&uMir<.5&&vP.y<.03){vec2 s=gl_FragCoord.xy/uRes;s+=(fbm(vP.xz*18.)-.45)*.004;vec3 R_=textureLod(uRef,s,1.+r*5.).rgb;c+=R_*refl*(.10+.9*fr);}
 c+=A.rgb*em+xg;o=vec4(c,1);}`;
const VS_NET=`#version 300 es
layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec4 uHit;uniform vec3 uDell;out vec2 u;out vec3 p;
void main(){u=a;float q=a.x*2.-1.;float nh=.914+.156*abs(q);p=vec3(q*6.36,.03+a.y*(nh-.03),0);float hx=abs(p.x-uHit.x),ht=uHit.w,fest=1.-pow(abs(q),6.),an=smoothstep(0.,.018,ht);
// Welle läuft vom Treffer nach außen, die Oberkante gibt nach unten nach und schwingt aus
p.z+=uHit.z*2.2*an*fest*exp(-hx*1.6)*exp(-ht*5.)*cos(ht*30.-hx*5.)*sin(3.14*min(.62,a.y*.62+.06));p.z+=.012*sin(uHit.w*.0+a.x*9.)*(1.-a.y)*fest;
p.y-=abs(uHit.z)*.7*an*fest*a.y*a.y*exp(-hx*hx*5.)*exp(-ht*7.)*cos(ht*34.-hx*5.);float e=p.x-uDell.x,g=exp(-e*e*160.);p.y-=uDell.y*g*a.y*a.y;p.z+=uDell.z*g*a.y;gl_Position=uVP*vec4(p,1);}`;
const FS_NET=`#version 300 es
precision highp float;in vec2 u;in vec3 p;out vec4 o;uniform vec3 uSky;uniform float uK,uT;uniform vec4 uNca[4],uNta[4];
${NOISE}
const int BU[9]=int[9](0x9FF999,0x699F99,0xF66666,0x698896,0x99F999,0xE9E99E,0x699F99,0x88888F,0x88888F);
float schrift(vec2 q){float i=floor(q.x/5.),x=mod(q.x,5.);int k=int(mod(i,12.));if(k>8||x>=4.||q.y<0.||q.y>=6.)return 0.;int b=(5-int(q.y))*4+int(x);return float((BU[k]>>(23-b))&1);}
void main(){float nx=(u.x-.5)*1.83;int qi=(nx<0.?2:0)+(abs(nx)<.4575?1:0);vec4 uNc=uNca[qi],uNt=uNta[qi];vec2 g=vec2(p.x+7.,u.y*.96)/.045;vec2 f=abs(fract(g)-.5),w=fwidth(g);vec2 l=smoothstep(.5-.045-w,.5-.045+w*.3,f);float a=max(l.x,l.y);float far=clamp(max(w.x,w.y)*1.4,0.,1.);a=mix(a,.24,far);
 vec3 c=uNc.rgb*(uNc.a>0.?uNc.a:1.);float tape=smoothstep(.935,.938,u.y);tape=max(tape,step(abs(p.x),.027));float bot=1.-smoothstep(.008,.014,u.y);vec3 tc=uNt.rgb;int k=int(uNt.a+.5);float X=u.x*1.83;
 if(k==1)tc=mix(tc,uNc.rgb,step(.5,fract(X/.12)));if(k==2)tc=mix(tc,vec3(.02),step(.5,fract(X/.03+floor((u.y-.9)*20.)*.5)));if(k==3)tc=.5+.5*cos(6.283*(X*.9-uT*.15+vec3(0.,.33,.67)));
 vec3 lt=k==4?vec3(5.):uSky*uK,ex=vec3(0);float t=uT,net=(1.-tape)*a;vec3 T=uNt.rgb,N=uNc.rgb;
//<
 if(k==5){float f=fract(X/.055),q=fract(X*.55-t*.45),q2=fract(-X*.55-t*.45);tc=vec3(.03);ex=T*tape*(1.-smoothstep(.22,.34,abs(f-.5)))*(pow(q,6.)+pow(q2,6.)+.08)*7.;}
 if(k==6){vec2 id=floor(g);float s=pow(max(0.,1.-abs(fract(t*.5+h21(vec2(id.y,1.)))*2.6-.8-u.x+ (h21(vec2(id.y,floor(t*.5)))-.5))*7.),2.);float z=pow(max(0.,sin(t*2.+h21(vec2(id.x,4.))*40.)),30.);ex=T*(net*(s*5.+z*3.+.18)+tape*(1.2+.8*sin(X*9.-t*5.)));}
 if(k==7){float f=fla(vec2(X*11.,u.y*2.6-t*2.)),h=clamp(f*1.9-u.y*.75-.30,0.,1.);vec3 c1=mix(T,vec3(1.,.62,.16),h*h);ex=net*c1*h*2.8+tape*mix(T,vec3(1.,.8,.3),vn(vec2(X*14.,t*3.)))*(1.2+1.6*vn(vec2(X*8.,t*2.4)));}
 if(k==8){vec3 q=rb(u.x*.9+u.y*.35-t*.10);c=q*uSky*uK*.9;tc=q;ex=q*net*.5;}
 if(k==9){float q=fbm(vec2(X*16.,3.));tc=mix(T,vec3(.96),q);float z=.88-.55*pow(vn(vec2(X*26.,7.)),2.);float ei=step(z,u.y);c=mix(c,vec3(.72,.92,1.)*uSky*uK,ei*.8);a=max(a,ei*.62);ex=vec3(.5,.85,1.)*pow(max(0.,sin(X*5.-t*1.6+u.y*6.)),40.)*(ei+tape)*1.4;}
 if(k==10){float q=abs(fract(t*.22)*2.-1.)*1.83;float s=exp(-pow((X-q)*9.,2.));ex=T*(net*(.12+s*6.)+tape*(.5+s*4.));}
 if(k==11){float q=fract(X*1.1-t*.55),z=.46;float x=fract(X*2.2)-.5;z+=.34*exp(-pow((x-.02)*22.,2.))-.24*exp(-pow((x-.09)*20.,2.))+.07*exp(-pow((x+.13)*13.,2.));float l=1.-smoothstep(.03,.07,abs(u.y-z)*(1.-.6*smoothstep(.12,.0,abs(x-.05))));ex=T*(l*(pow(q,2.5)*5.+.25)*(1.-tape)+tape*(.6+1.6*pow(max(0.,sin(t*6.)),8.)));a=max(a,l*.9*(1.-tape));}
 if(k==12){vec2 q=vec2(X/.0125+t*7.,(u.y-.18)*.1525/.0165);vec2 f=fract(q)-.5;float on=schrift(floor(q));float p=1.-smoothstep(.34,.46,length(f));ex=T*(on*p*4.5*(1.-tape)+tape*.5);a=max(a,on*p*(1.-tape));}
//>
 c=mix(c,tc*.9*lt,tape)+ex;a=max(a,max(tape,bot));o=vec4(c,a*.96);}`;
const MAPS={
 sand:{name:'Sandplatz',belag:'sand',room:{x:9.1,z0:18.4,z1:18.4},netz:['#14110f','#f4f1e8'],ex:.92,lm:1,lin:1.12,sky:[.80,.90,1.08],gnd:[.50,.26,.16],vig:.32,mirror:0,schatt:.42,dyn:.62,feld:[-1,0,0],netK:1,sonne:[-.627,.723,.289],
  L:[[-19,22,9],[0,14,0],[8,8,14],[-6,9,-16]],C:[[70,64,52],[8,9.6,12],[7,7,7.6],[7,7,7.6]],tex:{},rect:{},accent:[1.3,.6,.2]},
 rasen:{name:'Rasenplatz',belag:'rasen',room:{x:9.8,z0:18.8,z1:18.8},netz:['#0d1610','#f7f7f2'],ex:.94,lm:1,lin:1.12,sky:[.78,.90,1.06],gnd:[.20,.32,.12],vig:.32,mirror:0,schatt:.42,dyn:.62,feld:[-1,0,0],netK:1,sonne:[.537,.830,-.146],
  L:[[16,25,-4.4],[0,14,0],[-8,8,14],[6,9,-16]],C:[[68,64,54],[8,9.6,12],[7,7,7.6],[7,7,7.6]],tex:{},rect:{9:[-20,4.6,40,2.2]},accent:[.5,1.1,.4]},
 stadion:{name:'Nachtstadion',belag:'hart',room:{x:9.7,z0:18.6,z1:18.6},netz:['#090d18','#f2f6ff'],ex:.95,lm:.68,sky:[.44,.48,.66],gnd:[.08,.12,.26],vig:.55,mirror:0,schatt:.55,dyn:.52,feld:[.018,.115,.33],netK:1.25,sonne:[0,1,0],
  L:[[-13,12,-8],[13,12,-8],[-13,12,8],[13,12,8]],C:[[34,35,38],[34,35,38],[34,35,38],[34,35,38]],tex:{9:'screen_arena'},rect:{9:[-4.15,9.38,8.3,3.24]},accent:[.5,.9,1.6]},
 kueste:{name:'Küstenplatz',belag:'hart',room:{x:9.4,z0:18.4,z1:18.4},netz:['#10222a','#fff3e2'],ex:.88,lm:1,lin:1.15,sky:[.72,.60,.78],gnd:[.36,.24,.16],vig:.42,mirror:0,schatt:.42,dyn:.55,feld:[.022,.225,.265],netK:1,sonne:[.589,.258,-.766],
  L:[[21,9.2,-27],[0,12,2],[-8,7,12],[8,7,12]],C:[[95,50,24],[10,9,12],[8,7,8],[8,7,8]],tex:{},rect:{},accent:[1.4,.6,.3]}
};
for(const m of Object.values(MAPS))m.room.belag=BELAG[m.belag];
const SPORT={id:'ten',kugel:.033,sch:[1024,2048],schO:[-8,8,-17,17,.1,24],schL:[[.8,20,.7],[0,0,0],[0,0,-1]],abfall:.012};
