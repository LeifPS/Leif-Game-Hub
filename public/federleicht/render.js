// ===== WebGL2-Renderer: gebackenes Licht aus Blender, bewegte Schatten, Spiegelboden, HDR und Bloom (Grundgerüst aus Netzkante) =====
const mat4={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  persp(f,a,n,fa,ox=0,oy=0){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,-ox,-oy,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])},
  ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])},
  look(e,c,u=[0,1,0]){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])},
  basis(x,y,z,p,s=1){return new Float32Array([x[0]*s,x[1]*s,x[2]*s,0,y[0]*s,y[1]*s,y[2]*s,0,z[0]*s,z[1]*s,z[2]*s,0,p[0],p[1],p[2],1])}
};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},addS=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const lin=h=>[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});

const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1)*.25+vn(p*4.3)*.13+vn(p*8.7)*.07;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o2=vec2(h21(i+g),h21(i+g+7.7));float d=length(g+o2-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
float fla(vec2 p){return vn(p)*.55+vn(p*2.1+3.)*.29+vn(p*4.1)*.12;}
vec3 rb(float h){return .5+.5*cos(6.283*(h+vec3(0.,.33,.67)));}
float truchet(vec2 g,float t,out float puls){vec2 i=floor(g),f=fract(g)-.5;float o=h21(i)<.5?-1.:1.;f.x*=o;vec2 c=f.x+f.y>0.?vec2(.5):vec2(-.5);vec2 d=f-c;float l=abs(length(d)-.5);float a=atan(d.y,d.x)/1.5708;puls=pow(.5+.5*sin(6.283*(a*o*(mod(i.x+i.y,2.)<1.?1.:-1.)*.5-t+h21(i+3.)*.2)),14.);return l;}
float zeichen(vec2 g,float t){vec2 c=floor(g),q=floor(fract(g)*vec2(5.,6.));float k=h21(c*1.7+q*.31+floor(t*2.+h21(c)*9.));return step(.52,k)*step(.5,q.x)*step(.5,q.y);}
float regen(vec2 g,float t){float x=floor(g.x),h=h21(vec2(x,3.));float y=fract(g.y*.045+t*(.10+.16*h)+h*7.);return pow(y,5.);}
float wasser(vec2 p,float t){float a=0.;vec2 q=p;for(int i=0;i<3;i++){q+=.35*vec2(sin(q.y*2.1+t*.7+float(i)*2.),cos(q.x*1.9-t*.6));a+=1./(1.+60.*pow(sin(q.x+q.y*.7+float(i)),2.)+0.);q=mat2(.8,.6,-.6,.8)*q*1.35;}return a*.75;}`;
const PBR=`
vec3 ggx(vec3 n,vec3 v,vec3 l,vec3 f0,float r){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),nh=max(dot(n,h),0.),a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159*d*d),k=(r+1.)*(r+1.)/8.,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return min(D*G,60.)*nl*(f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.));}
uniform vec3 uLp[4],uLc[4],uSky,uGnd,uEye;`;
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
uniform float uT,uMir,uPulse,uSchatt;uniform vec4 uTa[4],uTb[4];uniform vec3 uTl[4],uFeld,uSonne;uniform float uTeil;uniform vec2 uRes;uniform vec3 uAccent;uniform float uLmK;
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
// Linien eines Badmintonfelds (40 mm), gemessen bis Außenkante
float feldLinien(vec2 q){vec2 p=abs(q);float wx=fwidth(q.x)+.0006,wz=fwidth(q.y)+.0006,l=0.;float X=3.05,Z=6.7;float inZ=step(p.y,Z),inX=step(p.x,X);
 l=max(l,li(p.x-(X-.02),wx)*inZ);l=max(l,li(p.x-(2.59-.02),wx)*inZ);l=max(l,li(p.y-(Z-.02),wz)*inX);l=max(l,li(p.y-(5.94-.02),wz)*inX);l=max(l,li(p.y-(1.98+.02),wz)*inX);l=max(l,li(p.x,wx)*step(1.98,p.y)*inZ);return clamp(l,0.,1.);}
const int BU[11]=int[11](0xF8E888,0xF8E88F,0xE9999E,0xF8E88F,0xE99EA9,0x88888F,0xF8E88F,0xF6666F,0x698896,0x99F999,0xF66666);
float schrift(vec2 q){float i=floor(q.x/5.),x=mod(q.x,5.);int k=int(mod(i,14.));if(k>10||x>=4.||q.y<0.||q.y>=6.)return 0.;int b=(5-int(q.y))*4+int(x);return float((BU[k]>>(23-b))&1);}
vec3 himmelG(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(1.35,.62,.30),vec3(.62,.44,.62),smoothstep(.0,.22,h));c=mix(c,vec3(.20,.26,.58),smoothstep(.16,.75,h));float s=max(dot(d,uSonne),0.);c+=vec3(1.5,.62,.22)*pow(s,7.)*.55+vec3(7.,3.6,1.3)*smoothstep(.99955,.99975,s);
 vec2 q=d.xz/(d.y+.16);float w=fbm(q*.8+vec2(uT*.004,0.))*.7+fbm(q*2.3-uT*.003)*.4;float k=smoothstep(.50,.80,w)*smoothstep(.0,.16,h);c=mix(c,mix(vec3(1.5,.72,.42),vec3(.72,.52,.68),smoothstep(.05,.55,h)),k*.75);return c;}
vec3 himmelN(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.13,.065,.17),vec3(.018,.026,.080),smoothstep(0.,.35,h));c+=vec3(.26,.10,.14)*exp(-h*15.);vec2 q=d.xz/(d.y+.25);vec2 g=q*70.;float s=h21(floor(g));float st=step(.988,s)*smoothstep(.45,.0,length(fract(g)-.5))*(.6+.4*sin(uT*(1.+s*3.)+s*90.));c+=st*smoothstep(.08,.35,h)*1.1;
 float w=fbm(q*1.1+uT*.006);c+=vec3(.16,.09,.17)*smoothstep(.5,.85,w)*(1.-h)*.6;vec3 mo=normalize(vec3(-.48,.52,-.71));float m=dot(d,mo);vec2 k=(d-mo*m).xy*30.;c=mix(c,vec3(1.7,1.62,1.45)*(.78+.3*fbm(k*2.5+4.)),smoothstep(.99875,.99895,m));c+=vec3(.30,.28,.36)*pow(max(m,0.),220.);return c;}
void main(){
 if(uMir>.5&&vP.y<.02)discard;
 vec3 n=normalize(vN),v=normalize(uEye-vP);vec4 A=uA[vM],B=uB[vM];vec3 al=A.rgb;float r=A.a,m=B.x,em=B.z;int t=int(B.y+.5);
 // Flächen ohne gebackenes Licht
 if(t==18){o=vec4(himmelG(-v),1);return;}if(t==19){o=vec4(himmelN(-v),1);return;}
 if(t==28){float d=length(vP-uEye);o=vec4(mix(A.rgb*(.35+.5*max(n.y,0.)),himmelG(normalize(vec3(-v.x,.03,-v.z))),1.-exp(-d*.018)),1);return;}
 if(t==20){float z=floor(vU.x*65535.+.5)/65535.*91.;bool dach_=abs(n.y)>.5;vec2 g=vec2((abs(n.x)>.5?vP.z:vP.x)/1.5+z,vP.y/1.7);vec2 f=fract(g),id=floor(g);float art=vU.y;vec2 rnd=vec2(h21(id+z),h21(id*1.7+z+3.));float fw=max(fwidth(g.x),fwidth(g.y));float br=art<.35?.40:.30;float fe=smoothstep(br+fw,br-fw,abs(f.x-.5))*smoothstep(.36+fw,.36-fw,abs(f.y-.5));if(art>.75)fe=smoothstep(.36+fw,.36-fw,abs(f.y-.5))*step(.04,f.x);
   float an=step(.62,rnd.x+.18*step(.5,h21(vec2(id.y,z))));vec3 lc=mix(vec3(1.7,1.05,.50),mix(vec3(1.35,1.3,1.15),vec3(.55,.95,1.5),step(.8,rnd.y)),step(.55,rnd.y));vec3 w=mix(vec3(.030,.034,.060),vec3(.055,.040,.060),fract(z*.37));vec3 c=w*(.8+.4*h21(id))+vec3(.09,.03,.06)*exp(-max(vP.y+8.,0.)*.05);c=mix(c,vec3(.02,.03,.055),fe*.8);
   c+=lc*fe*an*(.25+.75*rnd.y)*.85;if(dach_)c=vec3(.03,.032,.05);float d=length(vP-uEye);c=mix(c,himmelN(normalize(vec3(-v.x,.015,-v.z))),1.-exp(-d*.0034));o=vec4(c,1);return;}
 if(t==16){float h=floor(vU.x*65535.+.5)/65535.*97.3;float te=floor(vU.y*4.);vec3 c=te<.5?mix(mix(rb(fract(h*3.1)),vec3(.45,.40,.42),.62),vec3(.85),step(.70,fract(h*7.7)))*.70:(te<1.5?mix(vec3(.80,.55,.40),vec3(.32,.18,.11),fract(h*5.3)):(te<2.5?mix(vec3(.05,.035,.03),vec3(.45,.30,.13),step(.6,fract(h*11.))*fract(h*13.)):vec3(.05,.06,.11)*(1.+2.*fract(h*2.3))));
   vec3 s=vP.x<0.?vec3(1.,.44,.14):vec3(.14,.55,1.);float l=.10+.16*max(n.y,0.)+.10*max(dot(n,normalize(vec3(-vP.x,3.,-vP.z))),0.);vec3 L=vec3(.62,.68,.85)*l+s*(.16*max(n.y*.6+.4,0.))+uAccent*uPulse*.12;c*=L;float bl=step(.9985,h21(vec2(floor(h*31.),floor(uT*6.))))*step(.5,te)*step(te,1.5);c+=bl*6.*step(.3,uPulse);o=vec4(c,1);return;}
 vec3 an=abs(n);vec2 q=an.y>.6?vP.xz:(an.x>an.z?vP.zy:vP.xy);bool has=t<34&&uLay[t]>=0;float refl=0.;vec3 xg=vec3(0);float eL=0.;
 bool boden=n.y>.5&&vP.y<.03;
 if(t==1||t==2||t==15||t==23){
   if(t==2){vec2 g=vec2(vP.x/.085,vP.z/1.3+floor(vP.x/.085)*.37);al*=.80+.36*h21(floor(g));al*=1.-.30*smoothstep(.93,.98,fract(g.x))-.25*smoothstep(.992,.998,fract(g.y));al*=.88+.24*fbm(vec2(vP.x*40.,vP.z*2.5));r=.30;refl=.50;
     // Linien anderer Sportarten
     vec2 p=vP.xz;float w=fwidth(p.x)*.8+.0006,w2=fwidth(p.y)*.8+.0006;float a=max(li(abs(p.x)-8.2,w)*step(abs(p.y+1.),11.),li(abs(p.y+1.)-10.98,w2)*step(abs(p.x),8.22));a=max(a,li(p.y+1.,w2)*step(abs(p.x),8.2));a=max(a,li(length(p-vec2(0.,-1.))-1.8,w));al=mix(al,vec3(.55,.06,.05),a*.85);
     float b=li(length(p-vec2(0.,-10.4))-6.2,w)*step(-11.98,p.y);b=max(b,li(abs(p.x)-1.85,w)*step(p.y,-6.3)*step(-12.,p.y));b=max(b,li(p.y+6.3,w2)*step(abs(p.x),1.87));b=max(b,li(length(p-vec2(0.,-6.3))-1.8,w)*step(-6.3,p.y));al=mix(al,vec3(.03,.04,.05),b*.8);}
   else if(t==15){float g=fbm(vP.xz*1.1)*.6+fbm(vP.xz*7.)*.5,h=vn(vP.xz*vec2(90.,60.));float st=smoothstep(.0,1.,sin(vP.x*3.6)*8.+.5);al*=(.62+.55*g)*(.72+.55*h)*mix(.90,1.08,st);al=mix(al,al*vec3(1.35,1.15,.7),smoothstep(.55,.85,fbm(vP.xz*.7+4.))*.5);r=.9;}
   else if(t==23){float g=fbm(vP.xz*2.);al*=.72+.5*g+.16*vn(vP.xz*240.);vec2 f=abs(fract(vP.xz/vec2(3.,4.)+.5)-.5)*vec2(3.,4.);float na=min(f.x,f.y);al*=1.-.35*(1.-smoothstep(.0,.035,na));float pf=smoothstep(.52,.66,fbm(vP.xz*.55+7.));r=mix(.62,.10,pf);refl=mix(.10,.95,pf);al*=1.-.45*pf;}
   else r=.62;
   if(t==1)al*=.93+.12*vn(vP.xz*420.);
   vec2 p=abs(vP.xz);float inF=step(p.x,3.05)*step(p.y,6.7);
   if(uTeil>.5&&vP.z<0.)tfl=-1.;int qi=(vP.z<0.?2:0)+(vP.x*(vP.z<0.?-1.:1.)<0.?1:0);vec4 ta=uTa[qi],tb=uTb[qi];vec3 ln=uTl[qi];
   if(boden&&inF>.5){if(ta.a>=0.){float g2;vec3 c=tab(vP.xz*tfl*vec2(.25,.2045),int(ta.a+.5),ta.rgb,tb.rgb,g2);xg=(g2<0.?tge:tb.rgb*g2)*tb.a;al=c*(.92+.14*vn(vP.xz*300.));if(t==2){al*=.92+.12*fbm(vec2(vP.x*40.,vP.z*2.5));}r=max(r,.42);if(t!=23)refl=.13;}else if(uFeld.x>=0.)al=uFeld*(al/max(A.rgb,vec3(.001)));}
   if(boden){float l=feldLinien(vP.xz);if(t==15)l*=.72+.28*vn(vP.xz*70.);al=mix(al,ln*(t==15?.95:1.),l*(t==23?.92:1.));xg*=1.-l;if(t==23)refl*=1.-.6*l;}}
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
 for(int i=0;i<4;i++){vec3 d=uLp[i]-vP;float k=1./(1.+dot(d,d)*.03);sp+=ggx(n,v,normalize(d),f0,max(r,.12))*uLc[i]*k;}
 float fr=pow(1.-max(dot(n,v),0.),5.);vec3 rd=reflect(-v,n);vec3 env=mix(uGnd,uSky,smoothstep(-.3,.6,rd.y));
 c+=sp*occ*(1.-uSchatt*sh)*.45+env*(f0+(1.-r)*(1.-f0)*fr)*occ*(m>.5?1.1:.5);
 if(refl>0.&&uMir<.5&&vP.y<.03){vec2 s=gl_FragCoord.xy/uRes;s+=(fbm(vP.xz*18.)-.45)*.004;vec3 R_=textureLod(uRef,s,1.+r*5.).rgb;c+=R_*refl*(.10+.9*fr);}
 c+=A.rgb*em+xg;o=vec4(c,1);}`;
const VS_DYN=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uint aS;
layout(location=3)in vec2 aU;uniform mat4 uVP,uM;uniform float uExt,uT;uniform vec4 uB[10];out vec3 vP,vN,vL;flat out int vI;flat out vec2 vQ;
mat3 dreh(vec3 a,float w){float c=cos(w),s=sin(w),t=1.-c;return mat3(t*a.x*a.x+c,t*a.x*a.y+s*a.z,t*a.x*a.z-s*a.y,t*a.x*a.y-s*a.z,t*a.y*a.y+c,t*a.y*a.z+s*a.x,t*a.x*a.z+s*a.y,t*a.y*a.z-s*a.x,t*a.z*a.z+c);}
// Bewegte Teile: uB.w = Art der Bewegung, aU = Drehpunkt des Teils (0 = steht still)
void main(){vL=aP*uExt;vI=int(aS);vec3 p=vL,n=aN;vec2 q=(aU*2.-1.)*uExt;vQ=q;int m=int(uB[vI].w+.5);
 if(m>0&&dot(q,q)>1e-7){vec3 c=vec3(q,0.);mat3 D=mat3(1.);
  if(m==1)D=dreh(vec3(0,0,1),uT*(length(q-vec2(0.,.009))<.002?.7:-2.1));else if(m==2)D=dreh(vec3(0,0,1),uT*2.1);
  else if(m==3){float s=sign(q.x);D=dreh(vec3(0,1,0),s*(-.30-.42*sin(uT*4.2)-.10*sin(uT*4.2-abs(p.x)*22.)));}
  else if(m==4){D=dreh(vec3(0,1,0),uT*.9+q.x*50.);p.y+=.0045*sin(uT*1.7+q.x*70.);}
  else if(m==5){float b=fract(uT*.23);b=1.-.93*(smoothstep(.0,.018,b)-smoothstep(.030,.055,b));D=mat3(1,0,0,0,b,0,0,0,1);}
  else if(m==6)D=dreh(normalize(vec3(-.325,-.901,.287)),uT*1.15);
  else if(m==10){float z=abs(p.z);D=dreh(vec3(0,0,1),(p.z>0.?-1.:1.)*uT*(z>.0095?2.4:(z>.0082?.75:.0625)));}
  if(m!=4||true){p=c+D*(p-c);n=m==5?n:D*n;}}
 vec4 w=uM*vec4(p,1);vP=w.xyz;vN=mat3(uM)*n;gl_Position=uVP*w;}`;
// Spielfiguren: eine Haut an 15 Knochen, je Ecke zwei Knochen mit Gewicht
const VS_FIG=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uint aS;layout(location=3)in vec2 aU;uniform mat4 uVP,uBo[15];uniform float uExt;out vec3 vP,vN,vL;flat out int vI;flat out vec2 vQ;
void main(){vL=aP*uExt;vI=int(aS);vQ=vec2(0);int k=int(aU.x*65535.+.5);mat4 M=uBo[k/16]*aU.y+uBo[k%16]*(1.-aU.y);vec4 w=M*vec4(vL,1);vP=w.xyz;vN=mat3(M)*aN;gl_Position=uVP*vec4(vP,1);}`;
const VS_FIGS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=3)in vec2 aU;uniform mat4 uVP,uBo[15];uniform float uExt;void main(){int k=int(aU.x*65535.+.5);gl_Position=uVP*((uBo[k/16]*aU.y+uBo[k%16]*(1.-aU.y))*vec4(aP*uExt,1));}`;
const FS_DYN=`#version 300 es
precision highp float;precision highp int;in vec3 vP,vN,vL;flat in int vI;flat in vec2 vQ;out vec4 o;
uniform vec4 uA[10],uB[10];uniform int uArt,uNr;uniform float uFade,uT,uSatt;uniform vec4 uWeg;uniform vec3 uBc,uBd;
${NOISE}${PBR}
// Animierte Beläge. s = Ort auf dem Blatt (Rand etwa bei 1), xe = Leuchten
vec3 belag(int t,vec2 s,vec3 v,vec3 n,vec3 al,inout float r,inout float m,out vec3 xe){xe=vec3(0);float d=length(s),a=atan(s.y,s.x),T=uT;vec3 B=uBc;
//<
 if(t==34){float f=fbm(s*2.+vec2(0.,T*.12));vec2 w=vor(s*2.7+f*.9+vec2(0.,T*.07));float l=1.-smoothstep(0.,.24,w.y-w.x);l=pow(l,1.5)*(.7+.6*vn(s*5.-T*.4));xe=mix(B,vec3(1.,.8,.3),l*l)*l;return mix(al*(.5+f),B*.5,l);}
 if(t==35){float g=a+2.2/(d+.35)-T*.3;vec2 p=vec2(cos(g),sin(g))*d;float f=fbm(p*3.+4.),ar=.5+.5*sin(g*2.+d*4.);float k=pow(f*(.4+ar),1.7)*1.5;float st=step(.984,h21(floor(s*46.)));xe=B*k*.8+vec3(1.,.85,.95)*exp(-d*d*16.)*.8+st*(.4+.6*sin(T*2.5+h21(floor(s*46.)+2.)*40.));return al*(.5+f)+B*k*.5;}
 if(t==36){float g=0.;for(int i=0;i<4;i++){float f=float(i),z=floor(T*8.+f*2.7);float x=s.x*cos(f*1.3)+s.y*sin(f*1.3),y=-s.x*sin(f*1.3)+s.y*cos(f*1.3);float e=abs(x-.55*(h21(vec2(z,f))-.5)-(fbm(vec2(y*3.2+z*3.,f*7.))-.42)*1.1);g+=step(.45,h21(vec2(z,f+9.)))*(.011/(e+.007)+.05*exp(-e*9.));}xe=mix(B,vec3(1),clamp(g*.35,0.,1.))*min(g,1.8);return al*(.7+.5*fbm(s*4.))+B*.05;}
 if(t==37){vec2 g=vec2(s.x*7.5,s.y*6.);float q=regen(vec2(g.x,g.y*1.6),T*1.5);xe=mix(B,vec3(.85,1.,.9),smoothstep(.75,1.,q))*zeichen(g,T)*q*1.4;return al;}
 if(t==38){float c=wasser(s*2.6,T);xe=B*c*.25;return mix(al,B,clamp(.12+.6*fbm(s*1.5+T*.1),0.,1.)*.5)+vec3(.75,.95,1.)*pow(c,1.5)*.5;}
 if(t==39){float h=dot(s,vec2(.45,.65))+dot(v.xy,vec2(1.3,.9))+T*.06;vec3 c=rb(h);vec2 g=abs(fract(s*5.+vec2(floor(s.y*5.)*.5,0.))-.5);float dia=smoothstep(.02,.0,abs(g.x+g.y-.5));float gz=pow(max(0.,sin(h*12.+h21(floor(s*10.))*6.28)),18.);xe=c*(.10+dia*.35+gz*.9);m=.55;r=.16;return mix(al,c,.72);}
 if(t==40){vec3 c=al;for(int i=0;i<3;i++){float f=float(i),y=s.y-.55+f*.42+.22*sin(s.x*2.6+T*(.5+.12*f)+f*2.);float g=(y<0.?exp(y*3.4):exp(-y*y*160.))*(.5+.5*vn(vec2(s.x*13.+f*5.,T*.9)))*.7;xe+=mix(B,i==1?vec3(.6,.2,1.):vec3(.1,.6,1.),f*.42)*g;}xe+=step(.985,h21(floor(s*42.)))*.7;return c+xe*.25;}
 if(t==41){float w=a-T*2.4;if(d<.34){float k=step(.0,sin(w))*.25+.75;vec3 c=B*k;if(d<.045)c=vec3(.02);if(abs(d-.24)<.012&&mod(w+3.14,1.2)<.8)c=al;return c;}r=.22;float gl=pow(abs(cos(a-.8+.03*sin(T*2.4))),34.)+.6*pow(abs(cos(a+.9)),50.);xe=vec3(.16)*gl;return al*(.72+.4*sin(d*330.))*(1.-.5*step(.012,.012-abs(fract(d*5.)-.5)*.0))*(fract(d*4.2)<.06?.4:1.);}
 if(t==42){float x=floor(s.x*6.5),h=h21(vec2(x,1.)),e=.22+.78*abs(sin(T*(2.2+h*2.)+x*1.3)*sin(T*1.4+x*.8));float y=(s.y+.80)/1.55;float se=step(.14,fract(s.x*6.5))*step(.22,fract(y*13.));float on=step(floor(y*13.)/13.,e)*step(0.,y)*se;vec3 c=mix(B,vec3(1.,.08,.30),smoothstep(.35,.9,y))*.8;xe=c*on;return al*(1.+se)+c*on*.3;}
 if(t==43){float f=fract(d*1.5-T*.55);float g=smoothstep(0.,.08,f)*pow(1.-f,3.);xe=B*g;return mix(al,B,g*.6);}
 if(t==44){float g=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=s*(2.6+f*1.5)+vec2(.35*sin(T*.5+f+s.y*2.),T*(.55+.22*f));vec2 id=floor(q);vec2 o=id+.5+.55*(vec2(h21(id+f),h21(id+f+4.))-.5);g+=smoothstep(.17,.05,length(q-o))*(1.-.22*f);}xe=vec3(.6,.75,1.)*g*.35;return mix(mix(al,B,smoothstep(-.4,-1.,s.y+.12*sin(s.x*4.))),vec3(.95),clamp(g,0.,1.));}
 if(t==45){float hz=-.12;vec3 c=mix(vec3(.10,.02,.22),al,smoothstep(-.1,1.,s.y));vec2 q=s-vec2(0.,.22);float so=step(length(q),.52);if(s.y>hz){float st=step(.30+.35*smoothstep(.3,-.4,q.y),fract(q.y*9.-T*.25))+step(.22,q.y);vec3 sc=mix(vec3(1.,.12,.5),vec3(1.,.82,.2),smoothstep(-.4,.5,q.y));float o=so*min(st,1.);xe=sc*o*.8;return mix(c,sc,o);}float z=.42/(hz-s.y+.06);vec2 g=abs(fract(vec2(s.x*z*1.1,z*1.5+T*.8))-.5);float l=smoothstep(.40,.48,max(g.x,g.y));xe=B*l;return mix(vec3(.05,.01,.12),B,l*.6);}
 if(t==46){float pu,l=truchet(s*3.4,T*.5,pu),li=1.-smoothstep(.05,.075,l);xe=B*li*(pu*1.5+.06);return mix(al,al*1.8+B*.12,li);}
 if(t==47){vec2 p=s*vec2(5.,6.2);float y=ceil(p.y),k=0.;vec3 c=al*.35;for(int i=0;i<2;i++){float ro=y+float(i);vec2 q=vec2(fract(p.x+.5*mod(ro,2.))-.5,p.y-ro);float e=length(q*vec2(1.,.74));if(e<.80&&q.y<=.0){float h=h21(vec2(floor(p.x+.5*mod(ro,2.)),ro));c=mix(al*(.55+.7*h),B,pow(e/.80,6.)*.75)*(1.15-.55*abs(q.x));float wv=pow(.5+.5*sin(ro*.45-T*1.7+h),10.);xe=B*wv*(.25+pow(e/.80,4.)*.7);break;}}return c;}
 if(t==48){float f=fbm(s*5.);vec3 c=mix(al,B,smoothstep(.42,.62,f));c=mix(c,vec3(.45,.17,.04),smoothstep(.70,.80,vn(s*7.+3.))*.6);return c*(.9+.2*vn(s*40.));}
 if(t==50){float f=fbm(s*2.);float k=smoothstep(.18,.42,sin(abs(s.x)*9.+s.y*7.+f*5.)*.5+.1)*smoothstep(.18,.55,d);return mix(al,B,k)*(.88+.24*vn(vec2(s.x*90.,s.y*24.)));}
 if(t==51){vec2 bl=vec2(.20*sin(T*.7)+.10*sin(T*1.9),.10*sin(T*.9+1.));vec2 q=s-bl;float e=length(q),g=atan(q.y,q.x);vec3 c=mix(vec3(.95,.92,.88),vec3(.75,.2,.15),smoothstep(.55,1.15,d)*(.25+.75*smoothstep(.72,.8,vn(vec2(a*9.,d*5.)))));if(e<.50){float fa=.6+.5*vn(vec2(g*14.,e*5.));c=mix(B,al,smoothstep(.16,.5,e))*fa;c*=1.-.8*smoothstep(.43,.5,e);xe=c*.25;}float pu=.17+.045*sin(T*.6);if(e<pu){c=vec3(.01);xe=vec3(0);}if(length(q-vec2(-.13,.16))<.075)c=vec3(1.);float li=fract(T*.19);li=smoothstep(.0,.02,li)-smoothstep(.035,.065,li);float lid=mix(.92,-.05,li);if(abs(s.y)>lid+.0-.10*s.x*s.x*(1.-li)){xe=vec3(0);c=al*.55*(.9+.2*vn(s*30.));}r=.14;return c;}
 if(t==52){float f=fla(vec2(s.x*3.2,s.y*2.1-T*1.7)),h=clamp(f*2.1-(s.y+1.)*.62-.22,0.,1.);vec3 c=h<.4?mix(vec3(0),B,h/.4):mix(B,vec3(1.,.72,.22),(h-.4)/.6);xe=c*h;return al+c*h*.3;}
//>
 return al;}
const int ZI[10]=int[10](0x7B6F,0x2C97,0x73E7,0x73CF,0x5BC9,0x79CF,0x79EF,0x7249,0x7BEF,0x7BCF);
float ziffer(int z,vec2 q){if(q.x<0.||q.x>=3.||q.y<0.||q.y>=5.)return 0.;return float((ZI[z]>>(int(q.y)*3+2-int(q.x)))&1);}
// Trikotmuster in der Ruhehaltung: p.x = quer, p.y = Höhe
vec3 trikot(int k,vec3 l,vec3 A,vec3 B,vec3 C,inout vec3 xe){vec2 p=vec2(l.x,l.y-1.25);float ax=abs(p.x),arm=smoothstep(.20,.215,ax);vec3 c=A;
 if(k==1)c=mix(A,B,max(smoothstep(.125,.13,ax)*(1.-arm),smoothstep(.325,.33,ax)));
 else if(k==2)c=mix(A,B,step(.5,fract(p.y*8.5)));
 else if(k==3)c=mix(A,B,(1.-smoothstep(.042,.046,abs(p.x*.72+p.y*.70+.0)))*(1.-arm));
 else if(k==4)c=p.x>0.?A:B;
 else if(k==5)c=mix(B,A,smoothstep(-.30,.16,p.y));
 else if(k==6){float d=p.y-ax*.75;c=mix(A,B,(1.-arm)*(1.-smoothstep(.030,.034,abs(d-.02))));c=mix(c,C,(1.-arm)*(1.-smoothstep(.012,.015,abs(d+.045))));}
 else if(k==7)c=mix(A,B,1.-smoothstep(.0035,.0055,abs(fract(p.x/.045)-.5)*.045));
 else if(k==8){vec2 g=vec2(p.x*7.+p.y*5.,p.x*7.-p.y*5.);c=mix(A,B,mod(floor(g.x)+floor(g.y),2.));}
 else if(k==9){float n_=fbm(l.xy*9.+l.z*4.);c=n_>.58?B:(n_>.47?C:A);}
 else if(k==10){vec2 g=vec2(p.x*7.,p.y*7.+l.z*3.);vec2 i=floor(g),f=fract(g)-.5+.35*(vec2(h21(i),h21(i+4.))-.5);float a_=atan(f.y,f.x),d=length(f);float bl=.24+.07*cos(a_*5.+h21(i)*6.);c=mix(A,mix(B,C,step(.5,h21(i+9.))),1.-smoothstep(bl-.02,bl+.01,d));c=mix(c,vec3(1.,.85,.2),1.-smoothstep(.05,.07,d));}
 else if(k==11){c=A;if(l.z<0.){float v_=ax-(p.y+.18)*.34;float re=smoothstep(.004,.0,abs(v_)-.018);c=mix(c,vec3(.93),step(v_,0.)*step(-.18,p.y)*(1.-arm));c=mix(c,B,re*step(-.18,p.y)*(1.-arm));if(abs(p.y-.175)<.026&&ax<.05&&abs(p.y-.175)<.008+ax*.42)c=B;if(ax<.006&&fract(p.y*14.)<.25&&p.y<.12&&p.y>-.17)c=vec3(.05);}}
 else if(k==12){float y=p.y*3.2+.62+.35*fbm(vec2(p.x*9.,p.y*4.-uT*.9));c=mix(mix(vec3(1.,.8,.2),B,smoothstep(.15,.45,y)),A,smoothstep(.45,.62,y));xe=c*(1.-smoothstep(.40,.60,y))*.55;}
 else if(k==13){float g=0.;for(int i=0;i<3;i++){float f=float(i);float z=floor(uT*5.+f*2.7);float e=abs(p.x-.16*(h21(vec2(z,f))-.5)-(fbm(vec2(p.y*9.+z*3.,f*7.))-.42)*.24);g+=.0022/(e+.002);}xe=B*min(g,1.6);c=A+B*.05;}
 else if(k==14){float n_=fbm(l.xy*6.+l.z*3.+uT*.03);float st=step(.982,h21(floor(l.xy*150.)+floor(l.z*40.)));c=mix(A,B,n_*n_*1.6);xe=B*pow(n_,3.)*.9+st*(.5+.5*sin(uT*2.+h21(floor(l.xy*150.))*40.))*.9;}
 else if(k==15){float h=p.x*2.2+p.y*3.+l.z*2.+uT*.12;c=mix(A,rb(h),.8);xe=rb(h)*.16;}
 else if(k==16){vec2 q=vec2(l.x*24.+l.z*9.,l.y*20.);float re=regen(q,uT*1.2);xe=B*zeichen(q*.8,uT)*re*1.6;}
 else if(k==17){float y=fract(p.y*3.-uT*.35);xe=B*pow(1.-y,7.)*1.3;c=A;}
 else if(k==18){vec2 g=abs(fract(l.xy*vec2(9.,9.))-.5);float e=max(g.x,g.y);c=mix(A,B,smoothstep(.40,.46,e));xe=B*smoothstep(.40,.47,e)*.9;}
 // Rückennummer
 if(uNr>=0&&l.z>.03&&k!=11){int n1=uNr/10,n0=uNr%10;vec2 q=vec2(l.x,l.y-1.235)/vec2(.0195,.0225);float z=0.;if(n1>0){z=max(ziffer(n1,q-vec2(-3.5,-.0)),ziffer(n0,q-vec2(.5,0.)));}else z=ziffer(n0,q-vec2(-1.5,0.));float he=dot(A,vec3(.3,.6,.1));c=mix(c,he>.45?vec3(.03):vec3(.95),z);xe*=1.-z;}
 return c;}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;vec4 A=uA[vI],B=uB[vI];vec3 al=A.rgb,xe=vec3(0);float r=A.a,m=B.x,em=B.z,al4=1.;int t=int(B.y+.5);
 vec2 fl=uArt==1?vec2(atan(vL.z,vL.x)/1.5708,(vL.y+.032)/.042):(uArt==2?vec2(vL.x,vL.y-1.25)/.19:vL.xy/.128);
 if(t==65){ // Besaitung: feines Gitter, in der Ferne gleichmäßig halb durchsichtig; Muster färben die Saiten
  vec2 g=vL.xy/.0078,f=abs(fract(g)-.5),w=fwidth(g);float br=.075;vec2 l=smoothstep(.5-br-w,.5-br+w*.2,f);float a=max(l.x,l.y),fe=clamp(max(w.x,w.y)*1.3,0.,1.);al4=mix(a,.26,fe);int b=int(uSatt+.5);if(b>=34){al=belag(b,fl,v,n,al,r,m,xe);al4=max(al4,clamp(dot(xe,vec3(.4)),0.,.8)*.8);}else if(b>0){float d=0.;vec2 q=vL.xy;if(b==1)d=step(length(q),.045)*step(.030,length(q));else if(b==2){vec2 s=vec2(abs(q.x),q.y*1.05+.008);float k=length(s-vec2(.021,.018))-.024;float e=(s.x*.76+abs(s.y-.010)*.62*step(s.y,.010)-.035);d=step(min(k,s.y<.014?max(e,s.y-.014):9.),0.);}else if(b==3)d=step(abs(q.x)*.9+abs(q.y)*.7,.045);else if(b==4){float a_=atan(q.x,q.y),s=cos(floor(.5+a_/1.2566)*1.2566-a_)*length(q);d=step(s,.022+.0*a_);}else if(b==5)d=step(abs(q.y+.4*abs(q.x)-.01),.010)+step(abs(q.y+.4*abs(q.x)+.022),.010);else if(b==6)d=step(.5,fract((q.x+q.y)*14.));al=mix(al,uBc,clamp(d,0.,1.));al4=max(al4,d*.72);}
  xe*=em;if(b<34)xe=al*em;al4=clamp(al4*(uArt==0?1.:1.),0.,1.);}
 else if(t==64){float s=fract(vL.y*46.+atan(vL.z,vL.x)/6.283);al*=.72+.4*smoothstep(.0,.16,s)*smoothstep(1.,.86,s);al*=.92+.16*vn(vL.xy*900.);}
 else if(t==70)al=trikot(int(uSatt+.5),vL,al,uBc,uBd,xe);
 else if(t==71){al=mix(al,uBc,smoothstep(.150,.153,abs(vL.x))*step(vL.y,.98)*step(.5,B.w));al*=.95+.1*vn(vL.xy*300.);}
 else if(t==21){al*=.78+.42*fbm(vec2(vL.x*260.,vL.y*9.));}
 else if(t==22){vec2 g=floor(vL.xy*420.);al*=.55+.9*mod(g.x+g.y,2.)*step(.5,fract(vL.x*210.+vL.y*210.));}
 else if(t==24)al=mix(al,uBc,step(.5,fract((vL.x+vL.y)*26.)));
 else if(t==28){float n_=fbm(vL.xy*32.+vL.z*20.);al=mix(al,uBc,n_>.55?1.:(n_>.46?.45:0.));}
 else if(t==60){al=mix(rb(h21(vQ*731.)),vec3(1.),.12);}
 else if(t==61){al*=.8+.4*fbm(vL.xy*60.);}
 else if(t==62){float d=length(vL);al=mix(al,uBc,.5+.5*sin(d*2100.))*(.8+.3*vn(vec2(d*4000.,1.)));}
 else if(t==63){vec3 c=floor(vN*9.);float h=h21(c.xy+c.z*3.1);al=mix(al,rb(h),.35);xe=rb(h)*pow(max(0.,sin(uT*2.+h*50.)),8.)*2.;}
 else if(t>=34&&t<60)al=belag(t,fl,v,n,al,r,m,xe);
 vec3 ec=t==65||t==70?xe:(t==61?al*em*(.65+.5*sin(uT*1.8+h21(vQ*77.)*6.28)):(t>=34&&t<60||t==63?xe*em:al*em*(1.+.2*sin(uT*3.))));
 vec3 f0=mix(vec3(.045),al,m),c=al*(1.-m)*mix(uGnd,uSky,n.y*.5+.5);
 for(int i=0;i<4;i++){vec3 d=uLp[i]-vP;vec3 l=normalize(d);float k=1./(1.+dot(d,d)*.03);float dl=uArt==1?max(dot(n,l)*.6+.4,0.):max(dot(n,l),0.);c+=(al*(1.-m)*dl*.62+ggx(n,v,l,f0,max(r,.09))*.8)*uLc[i]*k;}
 vec3 rd=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);c+=mix(uGnd,uSky,smoothstep(-.25,.5,rd.y))*(f0+(1.-r)*fr)*(m>.5?1.6:.6);if(t==65)c=min(c,vec3(1.))*.62;
 if(uArt==2)c+=uSky*fr*.35*(1.-r*.5);
 if(uWeg.w>0.){float d=1.-smoothstep(uWeg.w*.30,uWeg.w,distance(vP,uWeg.xyz));al4*=d*d*sqrt(d);if(al4<.002)discard;}o=vec4(c+ec,uFade*al4);}`;
const VS_NET=`#version 300 es
layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec4 uHit;uniform vec3 uDell;out vec2 u;out vec3 p;
void main(){u=a;float q=a.x*2.-1.;p=vec3(q*3.04,.79+a.y*(.734+.026*q*q),0);float hx=abs(p.x-uHit.x),ht=uHit.w,fest=1.-pow(abs(q),6.),an=smoothstep(0.,.018,ht);
// Welle läuft vom Treffer nach außen, die Oberkante gibt nach unten nach und schwingt aus
p.z+=uHit.z*2.2*an*fest*exp(-hx*1.6)*exp(-ht*5.)*cos(ht*30.-hx*5.)*sin(3.14*min(.62,a.y*.62+.06));p.z+=.012*sin(uHit.w*.0+a.x*9.)*(1.-a.y)*fest;
p.y-=abs(uHit.z)*.7*an*fest*a.y*a.y*exp(-hx*hx*5.)*exp(-ht*7.)*cos(ht*34.-hx*5.);float e=p.x-uDell.x,g=exp(-e*e*160.);p.y-=uDell.y*g*a.y*a.y;p.z+=uDell.z*g*a.y;gl_Position=uVP*vec4(p,1);}`;
const FS_NET=`#version 300 es
precision highp float;in vec2 u;in vec3 p;out vec4 o;uniform vec3 uSky;uniform float uK,uT;uniform vec4 uNca[4],uNta[4];
${NOISE}
const int BU[11]=int[11](0xF8E888,0xF8E88F,0xE9999E,0xF8E88F,0xE99EA9,0x88888F,0xF8E88F,0xF6666F,0x698896,0x99F999,0xF66666);
float schrift(vec2 q){float i=floor(q.x/5.),x=mod(q.x,5.);int k=int(mod(i,14.));if(k>10||x>=4.||q.y<0.||q.y>=6.)return 0.;int b=(5-int(q.y))*4+int(x);return float((BU[k]>>(23-b))&1);}
void main(){float nx=(u.x-.5)*1.83;int qi=(nx<0.?2:0)+(abs(nx)<.4575?1:0);vec4 uNc=uNca[qi],uNt=uNta[qi];vec2 g=vec2(u.x*6.08,u.y*.76)/.0205;vec2 f=abs(fract(g)-.5),w=fwidth(g);vec2 l=smoothstep(.5-.07-w,.5-.07+w*.3,f);float a=max(l.x,l.y);float far=clamp(max(w.x,w.y)*1.4,0.,1.);a=mix(a,.34,far);
 vec3 c=uNc.rgb*(uNc.a>0.?uNc.a:1.);float tape=smoothstep(.9,.905,u.y);float bot=1.-smoothstep(.02,.03,u.y);vec3 tc=uNt.rgb;int k=int(uNt.a+.5);float X=u.x*1.83;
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
const VS_SHD=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uVP,uM;uniform float uExt;void main(){gl_Position=uVP*uM*vec4(aP*uExt,1);}`;
const VS_FX=`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec4 c;layout(location=2)in vec2 s;uniform mat4 uVP;uniform float uH;out vec4 vC;flat out float vS;
void main(){gl_Position=uVP*vec4(a,1);gl_PointSize=clamp(s.x*uH/gl_Position.w,1.,220.);vC=c;vS=s.y;}`;
const FS_FX=`#version 300 es
precision highp float;in vec4 vC;flat in float vS;uniform int uTri;out vec4 o;
void main(){if(uTri==1){o=vC;return;}vec2 p=gl_PointCoord*2.-1.;float a;int s=int(vS+.5);if(s==0){float d=dot(p,p);if(d>1.)discard;a=pow(1.-d,2.);}else if(s==1){float t=vS*0.+vC.a*17.;float c=cos(t),q=sin(t);p=mat2(c,q,-q,c)*p;if(abs(p.x)>.7||abs(p.y)>.42)discard;a=1.;}
 else if(s==2){if(max(abs(p.x),abs(p.y))>.8)discard;a=1.;}else if(s==3){float d=length(p),k=abs(atan(p.y,p.x));a=smoothstep(.05,0.,abs(p.x*p.y))*smoothstep(1.,.0,d);}else if(s==4){float d=length(p);a=smoothstep(.10,.0,abs(d-.86));}
 else if(s==5){vec2 q=vec2(abs(p.x),-p.y*1.05+.15);float d=length(q-vec2(.38,.32))-.42;float e=(q.x*.76+abs(q.y-.22)*.62*step(q.y,.22)-.60);a=smoothstep(.06,-.02,min(d,q.y<.34?max(e,q.y-.34):9.));}
 else if(s==6){float t=vC.a*9.+vC.r*20.;mat2 R=mat2(cos(t),sin(t),-sin(t),cos(t));vec2 q=R*p;q.y*=1.+1.2*abs(sin(t*1.7));float d=length(q*vec2(1.7,1.))-.8;d=max(d,.16-length(q-vec2(0.,.86)));a=smoothstep(.06,-.06,d);}
 else if(s==7){float d=length(p);a=pow(max(0.,1.-d),1.4)*.55;}
 else if(s==8){float f=abs(sin(vC.a*34.+vC.g*9.));vec2 q=vec2(abs(p.x)/(.35+.65*f),-p.y);float o1=length((q-vec2(.44,.28))*vec2(1.,1.25))-.42,o2=length((q-vec2(.33,-.36))*vec2(1.,1.1))-.30;float k=min(o1,o2);a=smoothstep(.05,-.03,k);if(abs(p.x)<.05&&abs(p.y)<.6)a=1.;if(a<.05)discard;o=vec4(vC.rgb*(k>-.10||abs(p.x)<.05?.18:1.),min(1.,vC.a*3.)*a);return;}
 else if(s==9){vec2 q=vec2(p.x,-p.y);float d=length((q-vec2(-.26,-.52))*vec2(.85,1.15)+vec2(0.,(q.x+.26)*-.35))-.27;d=min(d,max(abs(q.x-.02)-.055,abs(q.y-.12)-.62));d=min(d,max(abs(q.x-.22)-.24,abs(q.y-.62+(q.x-.02)*.9)-.13));a=smoothstep(.05,-.03,d);}
 else{float f=cos(vC.a*21.+vC.b*30.);vec2 q=vec2(p.x/max(abs(f),.10),p.y);float d=length(q);if(d>.86)discard;float k=d>.66?1.25:.85+.5*step(abs(q.x),.12)*step(abs(q.y),.38);o=vec4(vC.rgb*k*(.55+.75*abs(f)),1);return;}
 o=vec4(vC.rgb,min(1.,vC.a*1.6)*a);}`;
const VS_Q=`#version 300 es
out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0,1);}`;
const FS_DOWN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float th;
void main(){vec3 c=vec3(0);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);vec3 s=min(texture(t,u+vec2(x,y)*px).rgb,vec3(24));c+=s*w;}c/=16.;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-th,0.)/max(l,1e-4);}o=vec4(c,1);}`;
const FS_OUT=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t,b0,b1,b2,b3;uniform float ex,uT,vig;uniform vec3 tint;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(t,u).rgb;c+=texture(b0,u).rgb*.22+texture(b1,u).rgb*.20+texture(b2,u).rgb*.18+texture(b3,u).rgb*.16;c*=ex*tint;c=aces(c);vec2 p=u-.5;c*=1.-vig*dot(p,p);
 c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;o=vec4(c,1);}`;

// Aufwendige Muster stehen zwischen //< und //>. Ein Programm enthält nur die gebrauchten: das spart unter Windows Sekunden beim Laden
const nur=(src,ids)=>{let an=0,jetzt=-1;return src.split('\n').filter(z=>{if(z.startsWith('//<')){an=1;return false}if(z.startsWith('//>')){an=0;return false}if(!an)return true;const m=/^ if\([kt]==(\d+)\)/.exec(z);if(m)jetzt=+m[1];return ids.includes(jetzt)}).join('\n')};
const MAPS={
 halle:{name:'Sporthalle',room:{x:9.3,z0:13,z1:10.5},ex:.92,lm:1,sky:[.92,.94,1.0],gnd:[.46,.34,.24],vig:.35,mirror:1,schatt:.55,dyn:.27,feld:[-1,0,0],netK:1,sonne:[.8,.5,-.2],
  L:[[0,8,-4],[0,8,4],[-5,8,0],[9,6,-3]],C:[[17,16.5,15.5],[17,16.5,15.5],[9,8.8,8.4],[20,21,23]],tex:{},rect:{9:[3.13,4.27,3.3,1.76]},accent:[1.2,.9,.2]},
 arena:{name:'Turnierarena',room:{x:16,z0:19,z1:16},ex:1.0,lm:1,sky:[.42,.48,.60],gnd:[.10,.16,.15],vig:.65,mirror:1,schatt:.62,dyn:.42,feld:[.018,.150,.112],netK:1.3,sonne:[0,1,0],
  L:[[-3.6,9.8,-3],[3.6,9.8,-3],[-9,7,-6],[9,7,-6]],C:[[30,30,29],[30,30,29],[26,10,3],[3,16,28]],tex:{9:'screen_arena'},rect:{9:[-6.2,5.85,12.4,5]},accent:[1.5,1.1,.25]},
 garten:{name:'Sommergarten',room:{x:9.6,z0:14,z1:13},ex:.98,lm:1.9,lin:1.9,sky:[.70,.60,.80],gnd:[.24,.26,.12],vig:.45,mirror:0,schatt:.50,dyn:.42,feld:[-1,0,0],netK:.9,sonne:[-.585,.259,-.765],
  L:[[-14,7,-18],[-3,5,-7],[4,5,2],[0,12,6]],C:[[70,36,15],[8,5.2,2.4],[8,5.2,2.4],[12,13,20]],tex:{},rect:{},accent:[1.4,.8,.3]},
 dach:{name:'Dachterrasse',room:{x:9,z0:13,z1:12},ex:1.05,lm:1,sky:[.34,.30,.52],gnd:[.10,.10,.17],vig:.6,mirror:1,schatt:.55,dyn:.36,feld:[.030,.075,.200],netK:1.2,sonne:[0,1,0],
  L:[[-7.2,6.2,8.6],[7.2,6.2,8.6],[-7.3,6.2,-8.2],[4,5,-11.5]],C:[[24,24.5,26],[24,24.5,26],[22,22.5,24],[20,4,14]],tex:{30:'graffiti'},rect:{30:[-5.78,1.0,1.16,1.5]},accent:[1.4,.25,.8]}
};
class Renderer{
  constructor(cv){
    this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');
    this.hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
    const par=gl.getExtension('KHR_parallel_shader_compile');
    // Übersetzen anstoßen, ohne zu warten; fertig() prüft und holt die Uniforms
    const starte=(v,f)=>{const p=gl.createProgram(),h=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);return h});gl.linkProgram(p);return{p,h,u:null}};
    const fertig=(o,warte)=>{if(o.u)return true;if(!warte&&par&&!gl.getProgramParameter(o.p,par.COMPLETION_STATUS_KHR))return false;const{p}=o;if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(o.h.map(h=>gl.getShaderInfoLog(h)).join(' ')+gl.getProgramInfoLog(p));
      const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}o.u=u;o.h.forEach(h=>gl.deleteShader(h));return true};
    const P=starte,basis=[];this.varianten={};
    // Programm mit genau diesen Mustern; solange es übersetzt, zeichnet das Grundprogramm weiter
    this.wahl=(art,ids)=>{const[v,f,b]={S:[VS_STATIC,FS_STATIC,this.pS],D:[VS_DYN,FS_DYN,this.pD],G:[VS_FIG,FS_DYN,this.pG],N:[VS_NET,FS_NET,this.pN]}[art];if(!ids.length)return b;const k=art+ids.join('_');let o=this.varianten[k];if(!o)o=this.varianten[k]=starte(v,nur(f,ids));if(o.kaputt)return b;try{return fertig(o,this.warten)?o:b}catch(e){console.error(e);o.kaputt=1;return b}};
    this.pS=P(VS_STATIC,nur(FS_STATIC,[]));this.pD=P(VS_DYN,nur(FS_DYN,[]));this.pN=P(VS_NET,nur(FS_NET,[]));this.pG=P(VS_FIG,nur(FS_DYN,[]));this.pY=P(VS_FIGS,'#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(1);}');this.pZ=P(VS_SHD,'#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(1);}');this.pF=P(VS_FX,FS_FX);this.pB=P(VS_Q,FS_DOWN);this.pO=P(VS_Q,FS_OUT);
    for(const n of['pS','pD','pG','pN','pZ','pY','pF','pB','pO'])fertig(this[n],1);
    this.maps={};this.scale=1;this.vaoQ=gl.createVertexArray();
    // Netz
    const nv=[];for(let y=0;y<5;y++)for(let x=0;x<=160;x++)nv.push(x/160,y/4);const ni=[];for(let y=0;y<4;y++)for(let x=0;x<160;x++){const a=y*161+x;ni.push(a,a+1,a+161,a+1,a+162,a+161)}
    this.net={vao:gl.createVertexArray(),n:ni.length};gl.bindVertexArray(this.net.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(nv),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ni),gl.STATIC_DRAW);
    // Ball
    {const N=28,H=18,pv=new DataView(new ArrayBuffer((N+1)*(H+1)*16)),ix=[];let k=0;for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){const a=i/N*6.28319,b=j/H*Math.PI,d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];d.forEach((x,c)=>{pv.setInt16(k+c*2,Math.round(x*32767),true);pv.setInt8(k+6+c,Math.round(x*127))});k+=16;if(i<N&&j<H){const s=j*(N+1)+i;ix.push(s,s+1,s+N+1,s+1,s+N+2,s+N+1)}}this.ball=this.mesh(new Uint8Array(pv.buffer),new Uint32Array(ix),.05)}
    // Partikel
    this.fxMax=6000;this.fx=new Float32Array(this.fxMax*9);this.fxB=gl.createBuffer();this.fxV=gl.createVertexArray();gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);gl.bufferData(gl.ARRAY_BUFFER,this.fx.byteLength,gl.DYNAMIC_DRAW);[[0,3,0],[1,4,12],[2,2,28]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
    // Schattenkarte
    this.shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,2048);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    this.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    this.shVP=mat4.mul(mat4.ortho(-4.6,4.6,-8.8,8.8,.1,14),mat4.look([.5,12,.4],[0,0,0],[0,0,-1]));
    this.hit=[0,0,0,0];this.dell=[0,0,0];this.ti=new Float32Array(16).fill(-1); // Delle, wo der Ball gerade auf der Netzkante liegt: x, Tiefe, Schub in z
    this.T=0;this.pulse=0;this.tA=new Float32Array(16);this.tB=new Float32Array(16);this.tL=new Float32Array(12).fill(.80);this.jubel=0;this.netC=new Float32Array(16);this.netT=new Float32Array(16);this.teil=0;for(let i=0;i<4;i++){this.tA[i*4+3]=-1;this.netC.set([.012,.02,.03,0],i*4);this.netT.set([.86,.86,.86,0],i*4)}
  }
  mesh(vb,ib,ext){const gl=this.gl,vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,16,6);gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,1,gl.UNSIGNED_BYTE,16,9);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.UNSIGNED_SHORT,true,16,10);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ib,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:ib.length,ext}}
  lathe(prof,N=40){const V=(N+1)*prof.length,dv=new DataView(new ArrayBuffer(V*16)),ix=[],ext=Math.max(...prof.map(p=>Math.max(p[0],Math.abs(p[1]))));let k=0;
    prof.forEach((p,j)=>{const a=prof[Math.max(0,j-1)],b=prof[Math.min(prof.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nr=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;for(let i=0;i<=N;i++){const t=i/N*6.28319,c=Math.cos(t),s=Math.sin(t);[p[0]*c,p[1],p[0]*s].forEach((x,q)=>dv.setInt16(k+q*2,Math.round(x/ext*32767),true));[nr*c,ny,nr*s].forEach((x,q)=>dv.setInt8(k+6+q,Math.round(x*127)));dv.setUint8(k+9,p[2]||0);k+=16;if(i<N&&j<prof.length-1){const u=j*(N+1)+i;ix.push(u,u+1,u+N+1,u+1,u+N+2,u+N+1)}}});
    return this.mesh(new Uint8Array(dv.buffer),new Uint32Array(ix),ext)}
  parse(ab){const hl=new DataView(ab).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl))),o=4+hl;const m=this.mesh(new Uint8Array(ab,o,h.v*16),new Uint32Array(ab.slice(o+h.v*16,o+h.v*16+h.i*4)),h.ext);m.mats=h.mats;m.s=h.s;m.slot={};h.mats.forEach((x,i)=>m.slot[x[0]]=i);return m}
  tex2d(img,srgb,aniso=1){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
  async loadMap(id,prog=()=>{}){
    if(this.maps[id])return this.maps[id];const gl=this.gl,D=MAPS[id];
    const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(Error(u));i.src=u});let done=0;const names=Object.entries(D.tex),tot=2+names.length,tick=x=>{prog(++done/tot);return x};
    const[ab,lm,...ts]=await Promise.all([getBin(id).then(tick),img('./'+id+'.jpg').then(tick),...names.map(([k,n])=>img('./'+n+'.jpg').then(tick,()=>tick(null)))]);
    const m=this.parse(ab);m.lm=this.tex2d(lm);m.lay=new Int32Array(34).fill(-1);
    m.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,m.tex);const S=1024;gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.SRGB8_ALPHA8,S,S,Math.max(1,names.length));const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
    names.forEach(([k,n],i)=>{if(!ts[i])return;g.drawImage(ts[i],0,0,S,S);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,c);m.lay[k]=i});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D_ARRAY,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
    m.A=new Float32Array(160);m.B=new Float32Array(160);m.mats.forEach((x,i)=>{m.A.set([...x[1],x[2]],i*4);m.B.set([x[3],x[4],x[5],0],i*4)});m.rect=new Float32Array(136);for(const k in D.rect)m.rect.set(D.rect[k],k*4);m.def=D;m.id=id;return this.maps[id]=m}
  size(){const gl=this.gl,cv=this.cv,d=Math.min(devicePixelRatio||1,2)*this.scale,w=Math.max(2,Math.round(cv.clientWidth*d)),h=Math.max(2,Math.round(cv.clientHeight*d));if(this.w==w&&this.h==h)return;
    this.w=cv.width=w;this.h=cv.height=h;for(const t of this.trash||[])t();const tr=this.trash=[];const IF=this.hdr?gl.RGBA16F:gl.RGBA8;
    const tgt=(w,h,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,mip?Math.floor(Math.log2(Math.max(w,h)))+1:1,IF,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);tr.push(()=>{gl.deleteTexture(t);gl.deleteFramebuffer(f)});return{t,f,w,h}};
    this.res=tgt(w,h);const s=Math.min(4,gl.getInternalformatParameter(gl.RENDERBUFFER,IF,gl.SAMPLES)[0]||0);
    const ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);const rb=gl.createRenderbuffer(),rd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,IF,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb);gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd);this.ms=ms;tr.push(()=>{gl.deleteRenderbuffer(rb);gl.deleteRenderbuffer(rd);gl.deleteFramebuffer(ms)});
    const rw=Math.max(2,w>>1),rh=Math.max(2,h>>1);this.mir=tgt(rw,rh,true);gl.bindFramebuffer(gl.FRAMEBUFFER,this.mir.f);const md=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,md);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,rw,rh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,md);tr.push(()=>gl.deleteRenderbuffer(md));
    this.bl=[1,2,3,4].map(i=>tgt(Math.max(1,w>>(i+0)),Math.max(1,h>>(i+0))));gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  lights(u,D,eye,k=1){const gl=this.gl;gl.uniform3fv(u.uLp,D.L.flat());gl.uniform3fv(u.uLc,D.C.flat().map(x=>x*k));gl.uniform3fv(u.uSky,D.sky);gl.uniform3fv(u.uGnd,D.gnd);gl.uniform3fv(u.uEye,eye)}
  // welche aufwendigen Muster in den vier Vierteln vorkommen
  muster(a,ab){return[...new Set([3,7,11,15].map(i=>Math.round(a[i])).filter(k=>k>=ab))].sort((a,b)=>a-b)}
  drawStatic(m,vp,eye,mir){const gl=this.gl,{p,u}=this.wahl('S',this.muster(this.tA,14));gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uSh,false,this.shVP);gl.uniform1f(u.uExt,m.ext);gl.uniform4fv(u.uA,m.A);gl.uniform4fv(u.uB,m.B);gl.uniform1iv(u.uLay,m.lay);gl.uniform4fv(u.uRect,m.rect);gl.uniform1f(u.uT,this.T);gl.uniform1f(u.uMir,mir?1:0);gl.uniform1f(u.uPulse,this.pulse);gl.uniform1f(u.uJubel,this.jubel);gl.uniform1f(u.uSchatt,m.def.schatt);gl.uniform3fv(u.uFeld,m.def.feld);gl.uniform3fv(u.uSonne,norm(m.def.sonne));gl.uniform3fv(u.uAccent,m.def.accent);gl.uniform1f(u.uLmK,m.def.lm);gl.uniform4fv(u.uTa,this.tA);gl.uniform4fv(u.uTi,this.ti);gl.uniform4fv(u.uTb,this.tB);gl.uniform3fv(u.uTl,m.def.lin?this.tL.map(x=>x*m.def.lin):this.tL);gl.uniform1f(u.uTeil,this.teil);gl.uniform2f(u.uRes,this.w,this.h);this.lights(u,m.def,eye);
    [[u.uLM,m.lm,gl.TEXTURE_2D],[u.uShd,this.shT,gl.TEXTURE_2D],[u.uRef,mir||!m.def.mirror?this.bl[3].t:this.mir.t,gl.TEXTURE_2D],[u.uTex,m.tex,gl.TEXTURE_2D_ARRAY]].forEach(([l,t,k],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(k,t);gl.uniform1i(l,i)});gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
  // Objekt: {mesh,A,B,M | bo (Knochen),art 0 Schläger/sonstiges 1 Ball 2 Figur,mark,mark2,muster,nr,fade}. Schläger mit Bespannung (mesh.s) kommen in zwei Teilen
  drawDyn(list,vp,eye,D,teil=0){const gl=this.gl;let q=null,u=null;const L=list.map(o=>{let k=o.mu;if(!k){k=[];for(let i=1;i<40;i+=4){const t=Math.round(o.B[i]);if(t>=34&&t<60&&!k.includes(t))k.push(t)}if(o.muster>=34&&o.art!=2&&!k.includes(o.muster))k.push(o.muster);k.sort((a,b)=>a-b);o.mu=k}return[this.wahl(o.bo?'G':'D',k),o]});
    for(const[pr,o]of L){if(pr!=q){q=pr;u=pr.u;gl.useProgram(pr.p);gl.uniformMatrix4fv(u.uVP,false,vp);this.lights(u,D,eye,D.dyn);gl.uniform1f(u.uT,this.T)}if(o.bo)gl.uniformMatrix4fv(u.uBo,false,o.bo);else gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform1f(u.uExt,o.mesh.ext);gl.uniform4fv(u.uA,o.A);gl.uniform4fv(u.uB,o.B);gl.uniform1i(u.uArt,o.art||0);gl.uniform1i(u.uNr,o.nr??-1);gl.uniform1f(u.uSatt,o.muster||0);gl.uniform1f(u.uFade,o.fade??1);gl.uniform4fv(u.uWeg,o.weg||[0,0,0,0]);gl.uniform3fv(u.uBc,o.mark||[.1,.2,.5]);gl.uniform3fv(u.uBd,o.mark2||[1,1,1]);gl.bindVertexArray(o.mesh.vao);
      const s=o.mesh.s,a=teil?s:0,n=teil?o.mesh.n-s:s??o.mesh.n;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,a*4)}}
  // sc: {map,eye,at,fov,ox,dyn:[...],fx:Array,tri:Array}
  render(sc){
    this.size();const gl=this.gl,m=this.maps[sc.map];if(!m)return;const D=m.def,asp=this.w/this.h;
    const P=mat4.persp(sc.fov,asp,.05,260,sc.ox||0,sc.oy||0),VW=mat4.look(sc.eye,sc.at),vp=this.vp=mat4.mul(P,VW);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
    // Schatten
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,1024,2048);gl.clear(gl.DEPTH_BUFFER_BIT);for(const pr of[this.pZ,this.pY]){const{p,u}=pr;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,this.shVP);for(const o of sc.dyn){if(o.noShadow||!o.bo!=(pr==this.pZ))continue;if(o.bo)gl.uniformMatrix4fv(u.uBo,false,o.bo);else gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform1f(u.uExt,o.mesh.ext);gl.bindVertexArray(o.mesh.vao);gl.drawElements(gl.TRIANGLES,o.mesh.n,gl.UNSIGNED_INT,0)}}
    // Spiegelbild für glänzende Böden
    if(D.mirror){const mv=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]),mvp=mat4.mul(vp,mv),me=[sc.eye[0],-sc.eye[1],sc.eye[2]];gl.bindFramebuffer(gl.FRAMEBUFFER,this.mir.f);gl.viewport(0,0,this.mir.w,this.mir.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.drawStatic(m,mvp,me,true);this.drawDyn(sc.dyn.filter(o=>!o.noShadow&&o.fade==null),mvp,me,D);gl.bindTexture(gl.TEXTURE_2D,this.mir.t);gl.generateMipmap(gl.TEXTURE_2D)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.ms);gl.viewport(0,0,this.w,this.h);gl.clearColor(.01,.01,.012,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    this.drawStatic(m,vp,sc.eye,false);this.drawDyn(sc.dyn.filter(o=>o.fade==null),vp,sc.eye,D);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);{const f=sc.dyn.filter(o=>o.fade!=null&&!o.weg);if(f.length)this.drawDyn(f,vp,sc.eye,D)}
    // Durchsichtiges von hinten nach vorn: Bespannungen hinter dem Netz, Netz, Bespannungen davor
    const sa=sc.dyn.filter(o=>o.mesh.s!=null).sort((a,b)=>a.M[14]-b.M[14]),vorn=o=>(o.M[14]>0)==(sc.eye[2]>0);gl.depthMask(false);this.drawDyn(sa.filter(o=>!vorn(o)),vp,sc.eye,D,1);gl.depthMask(true);
    {const {p,u}=this.wahl('N',this.muster(this.netT,5));gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);const k=this.hit;gl.uniform4f(u.uHit,k[0],k[1],k[2],k[3]);const dl=this.dell;gl.uniform3f(u.uDell,dl[0],dl[1],dl[2]);gl.uniform3fv(u.uSky,D.sky);gl.uniform1f(u.uK,D.netK||1);gl.uniform1f(u.uT,this.T);gl.uniform4fv(u.uNca,this.netC);gl.uniform4fv(u.uNta,this.netT);gl.bindVertexArray(this.net.vao);gl.drawElements(gl.TRIANGLES,this.net.n,gl.UNSIGNED_SHORT,0)}
    gl.depthMask(false);this.drawDyn(sa.filter(vorn),vp,sc.eye,D,1);
    // Der eigene Arm läuft weich aus: erst nur die Tiefe, dann die Farbe, damit keine Rückseiten durchscheinen. Nach dem Netz, sonst fehlt es dahinter
    {const w=sc.dyn.filter(o=>o.weg);if(w.length){gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.colorMask(false,false,false,false);this.drawDyn(w,vp,sc.eye,D);gl.colorMask(true,true,true,true);this.drawDyn(w,vp,sc.eye,D);gl.depthFunc(gl.LESS)}}
    // Effekte
    gl.depthMask(false);const{p,u}=this.pF;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform1f(u.uH,this.h/Math.tan(sc.fov/2)*.5);gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);
    for(const[a,tri,add]of[[sc.triA,1,1],[sc.pt,0,0],[sc.ptA,0,1]]){if(!a||!a.length)continue;const n=Math.min(this.fxMax*9,a.length);for(let i=0;i<n;i++)this.fx[i]=a[i];gl.bufferSubData(gl.ARRAY_BUFFER,0,this.fx,0,n);gl.uniform1i(u.uTri,tri);gl.blendFuncSeparate(gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.drawArrays(tri?gl.TRIANGLES:gl.POINTS,0,n/9)}
    gl.depthMask(true);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.res.f);gl.blitFramebuffer(0,0,this.w,this.h,0,0,this.w,this.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.vaoQ);gl.useProgram(this.pB.p);let src=this.res;this.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(this.pB.u.px,1.3/src.w,1.3/src.h);gl.uniform1f(this.pB.u.th,i?0:(this.hdr?1.7:.9));gl.drawArrays(gl.TRIANGLES,0,3);src=b});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.w,this.h);const O=this.pO;gl.useProgram(O.p);[this.res,...this.bl].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t)});gl.activeTexture(gl.TEXTURE0);['t','b0','b1','b2','b3'].forEach((n,i)=>gl.uniform1i(O.u[n],i));gl.uniform1f(O.u.ex,D.ex);gl.uniform1f(O.u.uT,this.T);gl.uniform1f(O.u.vig,D.vig);gl.uniform3f(O.u.tint,1,1,1);gl.drawArrays(gl.TRIANGLES,0,3)}
}
const _bin={};const getBin=n=>_bin[n]??=fetch('./'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json()}).then(j=>{const s=atob(j[0].b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer});
