// ===== WebGL2-Renderer: gebackenes Licht aus Blender, bewegte Schatten, Spiegelboden, HDR und Bloom für alle drei Sportarten =====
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
uniform vec4 uA[10],uB[10];uniform int uArt,uNr;uniform float uFade,uT,uSatt,uAbf;uniform int uBall;uniform vec4 uWeg;uniform vec3 uBc,uBd;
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
// Ballmuster ab 7, l = Richtung auf der Kugel
vec3 ballm(int k,vec3 l,vec3 v,vec3 A,vec3 B,inout float r,inout float m,out vec3 xe){xe=vec3(0);float lo=atan(l.z,l.x);
//<
 if(k==7){float f=fbm(l.xy*2.6+l.z*2.+uT*.12),c=1.-smoothstep(.0,.075,abs(f-.45));xe=mix(B,vec3(1.,.85,.4),c)*c;return mix(A*(.5+f),B,c);}
 if(k==8){float j=floor(acos(l.y)*5.4),n=max(4.,floor(17.*sin((j+.5)/5.4)));vec2 id=vec2(floor((lo/6.283+.5)*n),j),f=vec2(fract((lo/6.283+.5)*n),fract(acos(l.y)*5.4));float e=step(.08,f.x)*step(.08,f.y),h=h21(id);m=1.;r=.08;xe=rb(h+uT*.1)*pow(max(0.,sin(uT*3.+h*40.+dot(v,l)*9.)),10.)*e*1.6;return mix(vec3(.05),mix(A,rb(h),.30)*(.6+.5*h),e);}
 if(k==9){float w=.035,g=min(min(abs(l.x),abs(l.y)),abs(abs(l.z)-.62-.18*l.x*l.x));return mix(B,A*(.85+.25*vn(vec2(lo*30.,l.y*50.))),smoothstep(w*.6,w,g));}
 if(k==10){float g=abs(l.y-.62*sin(lo*2.)*sqrt(max(0.,1.-l.y*l.y)));return mix(B,A*(.82+.3*vn(vec2(lo*46.,l.y*60.))),smoothstep(.045,.075,g));}
 if(k==11){vec3 a=abs(l);float p=max(max(dot(a,vec3(0.,.526,.851)),dot(a,vec3(.851,0.,.526))),dot(a,vec3(.526,.851,0.)));vec4 e=vec4(dot(a,vec3(.577)),dot(a,vec3(0.,.934,.357)),dot(a,vec3(.357,0.,.934)),dot(a,vec3(.934,.357,0.)));float m1=max(max(e.x,e.y),max(e.z,e.w));vec4 q=e-step(m1-.0001,e)*9.;float m2=max(max(q.x,q.y),max(q.z,q.w));float s=smoothstep(.012,.022,m1-m2);return p>.935?B:mix(B,A,p>.93?0.:s);}
 if(k==12){float q=abs(l.y),d=length(l.xz);if(d<.46&&q>.5){vec2 g=l.xz*vec2(sign(l.y),1.);float e=min(abs(length(g-vec2(0.,.105))-.085),abs(length(g+vec2(0.,.10))-.105));return e<.034?vec3(.02):vec3(.95);}return A;}
 if(k==13){float d=length(l.xz),g=lo;if(l.y>0.&&d<.62){if(d<.27)return vec3(.01);vec3 c=mix(B,B*.35,smoothstep(.3,.62,d))*(.65+.6*vn(vec2(g*12.,d*5.)));xe=c*.15;return length(l.xz-vec2(.16,.16))<.10?vec3(1):c;}return mix(A,vec3(.8,.12,.1),smoothstep(.70,.8,vn(vec2(g*7.,l.y*6.)))*.7);}
 if(k==14){float g=0.;for(int i=0;i<3;i++){float f=float(i),e=abs(fbm(l.xy*2.3+l.z*1.7+f*5.+floor(uT*9.)*1.3)-.45);g+=.010/(e+.007);}xe=mix(B,vec3(1),clamp(g*.3,0.,1.))*min(g,2.)*.9+B*.10;return A+B*.1;}
 if(k==15){vec2 q=vec2(lo*1.6,l.y*2.6);vec2 w=vor(q*1.7);float c=smoothstep(.12,.34,w.x);return mix(B,A,c)*(.75+.5*fbm(q*3.))*(1.+.25*smoothstep(.40,.34,w.x)*step(.34,w.x));}
 if(k==16){vec2 g=l.z>0.?l.xy:l.xy*vec2(-1.,1.);if(abs(l.z)>.25){float au=min(length((g-vec2(.27,.24))*vec2(1.5,1.)),length((g-vec2(-.27,.24))*vec2(1.5,1.)));float mu=abs(length(g)-.55);if(au<.15||(mu<.05&&g.y<-.12))return B;}return A;}
 if(k==17){float h=dot(l,vec3(.5,.7,.3))+dot(v,l)*.9+uT*.08;m=.6;r=.12;vec3 c=rb(h);xe=c*.22;return mix(A,c,.75);}
 if(k==18){float j=floor(acos(l.y)*4.8),n=max(3.,floor(15.*sin((j+.5)/4.8)));vec2 f=vec2(fract((lo/6.283+.5)*n+.5*mod(j,2.)),fract(acos(l.y)*4.8))-.5;return A*(1.-.42*smoothstep(.40,.20,length(f)));}
//>
 return A;}
// Tennisball: Filz mit der typischen Naht
void filz(inout vec3 al,inout vec3 n){vec3 l=normalize(vL);float a=atan(l.z,l.x),h=l.y-.62*cos(2.*a)*sqrt(max(0.,1.-l.y*l.y)*.62+.12);float w=fwidth(h)+.02;float s=1.-smoothstep(.055,.055+w,abs(h));float f=vn(l.xy*46.+l.z*31.)*.6+vn(l.yz*90.)*.4;al*=.80+.34*f;if(uBall<7)al=mix(al,vec3(.86,.88,.80),s*.9);n=normalize(n+.35*(vec3(vn(l.xy*70.),vn(l.yz*70.+3.),vn(l.zx*70.+7.))-.5));}
vec3 kugel(vec3 v,inout float r,inout float m,inout vec3 xe){vec3 al;vec3 l=normalize(vL);al=uA[0].rgb;r=uA[0].a;m=uB[0].x;if(uBall==2&&l.y>0.)al=uA[1].rgb;float lo=atan(l.z,l.x);
  if(uBall==3&&mod(floor(lo*1.2732+4.)+floor(acos(l.y)*1.9098),2.)<1.)al=uA[1].rgb;if(uBall==4&&fract(lo*.4775+l.y*.8)<.5)al=uA[1].rgb;
  if(uBall==5){float n=fbm(l.xy*3.+l.z*2.);al=mix(al,uA[1].rgb,smoothstep(.35,.65,n));al+=step(.965,h21(floor(l.xy*22.+l.z*9.)))*.9;}
  if(uBall==6){vec2 q=fract(vec2(lo*1.5915,l.y*3.))-.5;if(length(q)<.28)al=uA[1].rgb;}
  if(uBall>=7)al=ballm(uBall,l,v,al,uA[1].rgb,r,m,xe);
  float s=uBall>=7||uArt==4?0.:smoothstep(.02,.0,abs(l.y)-.012);al=mix(al,al*.72,s);vec2 g=l.xz*3.2;float d=length(g);float mk=(1.-smoothstep(.5,.56,d))*step(.0,l.y);mk*=step(.36,d)+step(d,.18);if(uBall<7)al=mix(al,uBc,clamp(mk,0.,1.)*.85);if(uBall<7)xe=al;
return al;}
// Belagmuster 24 bis 33, auf Tischtennisbelägen und in Bespannungen
float beleg(int t,vec2 q,inout vec3 al){float k=0.;
   if(t==24)k=step(.5,fract((q.x+q.y)*26.));else if(t==25)k=smoothstep(.02,-.02,q.y+.01+.05*fbm(vec2(q.x*46.,q.y*14.-uT*.7))-.025*sin(q.x*70.));
   else if(t==26){k=pow(fbm(q*24.+3.),2.)*1.8;al*=.5+fbm(q*40.);al+=step(.982,h21(floor(q*620.)))*.8;}
   else if(t==27){vec2 g=q*62.,s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5;vec2 h=abs(dot(a,a)<dot(b,b)?a:b);k=smoothstep(.41,.46,max(dot(h,vec2(.5,.866)),h.x));}
   else if(t==28){float n=fbm(q*32.);k=n>.55?1.:(n>.46?.45:0.);}else if(t==29)k=step(.5,fract(length(q)*32.));else if(t==30)k=step(0.,q.x+q.y*.4);
   else if(t==31){k=1.-smoothstep(.2,.24,length(fract(q*42.)-.5));}else if(t==33){float d=length(q*vec2(1.,1.08)+.012*vec2(sin(q.y*70.),cos(q.x*60.)));k=1.-smoothstep(.046,.0475,d);float y=length(q-vec2(.004,.002));if(y<.021){al=vec3(.95,.42,.02)*(1.+.25*smoothstep(.021,0.,y));k=0.;}}else if(t==32)k=1.-smoothstep(.10,.16,abs(fract(q.y*22.+.35*sin(q.x*90.))-.5));
   return k;}
// Tischtennisschläger: Beläge und Holz
void kelle(int t,vec3 v,vec3 n,inout vec3 al,inout float r,inout float m,inout vec3 xe){
  if(t==20){al*=.93+.10*vn(vL.xy*1400.);float d=length(vL.xy/vec2(.075,.078));al*=1.-.12*smoothstep(.2,.9,vn(vL.xy*38.)*d);}
  else if(t==21){al*=.78+.42*fbm(vec2(vL.x*260.,vL.y*9.));}
  else if(t==22){vec2 g=floor(vL.xy*420.);al*=.55+.9*mod(g.x+g.y,2.)*step(.5,fract(vL.x*210.+vL.y*210.));}
  else if(t==23){al*=.6+.8*h21(floor(vL.xy*2600.));}
  else if(t==60){al=rb(h21(vQ*731.)*1.0);al=mix(al,vec3(1.),.12);}
  else if(t==61){al*=.8+.4*fbm(vL.xy*60.);}
  else if(t==62){float d=length(vL-vec3(0.,.009,0.));al=mix(al,uBc,.5+.5*sin(d*2100.))*(.8+.3*vn(vec2(d*4000.,1.)));}
  else if(t==63){vec3 c=floor(vN*9.);float h=h21(c.xy+c.z*3.1);al=mix(al,rb(h),.35);xe=rb(h)*pow(max(0.,sin(uT*2.+h*50.)),8.)*2.;}
  else if(t>=34)al=belag(t,(vL.xy-vec2(0.,.009))/.075,v,n,al,r,m,xe);
  else if(t>=24){vec2 q=vL.xy;float k=0.;
   k=beleg(t,q,al);
   al=mix(al,uBc,clamp(k,0.,1.));}
}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;vec4 A=uA[vI],B=uB[vI];vec3 al=A.rgb,xe=vec3(0);float r=A.a,m=B.x,em=B.z,al4=1.;int t=int(B.y+.5);if(uBall>0){A=uA[0];B=uB[0];em=B.z;t=100;al=kugel(v,r,m,xe);if(uArt==4)filz(al,n);}
 vec2 fl=uArt==1?vec2(atan(vL.z,vL.x)/1.5708,(vL.y+.032)/.042):(uArt==2?vec2(vL.x,vL.y-1.25)/.19:vL.xy/.128);
 if(uArt==3)kelle(t,v,n,al,r,m,xe);
 else if(t==65){ // Besaitung: feines Gitter, in der Ferne gleichmäßig halb durchsichtig; Muster färben die Saiten
  vec2 g=vL.xy/.0078,f=abs(fract(g)-.5),w=fwidth(g);float br=.075;vec2 l=smoothstep(.5-br-w,.5-br+w*.2,f);float a=max(l.x,l.y),fe=clamp(max(w.x,w.y)*1.3,0.,1.);al4=mix(a,.26,fe);int b=int(uSatt+.5);if(b>=34){al=belag(b,fl,v,n,al,r,m,xe);al4=max(al4,clamp(dot(xe,vec3(.4)),0.,.8)*.8);}else if(b>0){float d=0.;vec2 q=vL.xy;if(b==1)d=step(length(q),.045)*step(.030,length(q));else if(b==2){vec2 s=vec2(abs(q.x),q.y*1.05+.008);float k=length(s-vec2(.021,.018))-.024;float e=(s.x*.76+abs(s.y-.010)*.62*step(s.y,.010)-.035);d=step(min(k,s.y<.014?max(e,s.y-.014):9.),0.);}else if(b==3)d=step(abs(q.x)*.9+abs(q.y)*.7,.045);else if(b==4){float a_=atan(q.x,q.y),s=cos(floor(.5+a_/1.2566)*1.2566-a_)*length(q);d=step(s,.022+.0*a_);}else if(b==5)d=step(abs(q.y+.4*abs(q.x)-.01),.010)+step(abs(q.y+.4*abs(q.x)+.022),.010);else if(b==6)d=step(.5,fract((q.x+q.y)*14.));else if(b>=24){vec3 a0=al;d=beleg(b,q/(uAbf<.02?1.9:1.6),al);al4=max(al4,.34+.25*step(.02,dot(abs(al-a0),vec3(1.))));xe=mix(al,uBc,clamp(d,0.,1.))*B.z*.35;}al=mix(al,uBc,clamp(d,0.,1.));al4=max(al4,d*(b>=24?.60:.72));}
  if(b>=34)xe*=em;else if(b<24)xe=al*em;al4=clamp(al4*(uArt==0?1.:1.),0.,1.);}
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
 vec3 ec=uBall>0?xe*em:t==65||t==70?xe:(t==61?al*em*(.65+.5*sin(uT*1.8+h21(vQ*77.)*6.28)):(t>=34&&t<60||t==63?xe*em:al*em*(1.+.2*sin(uT*3.))));
 vec3 f0=mix(vec3(.045),al,m),c=al*(1.-m)*mix(uGnd,uSky,n.y*.5+.5);
 for(int i=0;i<4;i++){vec3 d=uLp[i]-vP;vec3 l=normalize(d);float k=1./(1.+dot(d,d)*uAbf);float dl=uArt==1?max(dot(n,l)*.6+.4,0.):max(dot(n,l),0.);c+=(al*(1.-m)*dl*.62+ggx(n,v,l,f0,max(r,.09))*.8)*uLc[i]*k;}
 vec3 rd=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);c+=mix(uGnd,uSky,smoothstep(-.25,.5,rd.y))*(f0+(1.-r)*fr)*(m>.5?1.6:.6);if(t==65)c=min(c,vec3(1.))*.62;
 if(uArt==2)c+=uSky*fr*.35*(1.-r*.5);
 if(uWeg.w>0.){float d=1.-smoothstep(uWeg.w*.30,uWeg.w,distance(vP,uWeg.xyz));al4*=d*d*sqrt(d);if(al4<.002)discard;}o=vec4(c+ec,uFade*al4);}`;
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
    {const N=28,H=18,pv=new DataView(new ArrayBuffer((N+1)*(H+1)*16)),ix=[];let k=0;for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){const a=i/N*6.28319,b=j/H*Math.PI,d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];d.forEach((x,c)=>{pv.setInt16(k+c*2,Math.round(x*32767),true);pv.setInt8(k+6+c,Math.round(x*127))});k+=16;if(i<N&&j<H){const s=j*(N+1)+i;ix.push(s,s+1,s+N+1,s+1,s+N+2,s+N+1)}}this.ball=this.mesh(new Uint8Array(pv.buffer),new Uint32Array(ix),SPORT.kugel)}
    // Partikel
    this.fxMax=6000;this.fx=new Float32Array(this.fxMax*9);this.fxB=gl.createBuffer();this.fxV=gl.createVertexArray();gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);gl.bufferData(gl.ARRAY_BUFFER,this.fx.byteLength,gl.DYNAMIC_DRAW);[[0,3,0],[1,4,12],[2,2,28]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
    // Schattenkarte
    this.shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SPORT.sch[0],SPORT.sch[1]);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    this.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    this.shVP=mat4.mul(mat4.ortho(...SPORT.schO),mat4.look(...SPORT.schL));
    this.hit=[0,0,0,0];this.dell=[0,0,0];this.ti=new Float32Array(16).fill(-1); // Delle, wo der Ball gerade auf der Netzkante liegt: x, Tiefe, Schub in z
    this.T=0;this.pulse=0;this.ab=new Float32Array(48);this.tA=new Float32Array(16);this.tB=new Float32Array(16);this.tL=new Float32Array(12).fill(.80);this.jubel=0;this.netC=new Float32Array(16);this.netT=new Float32Array(16);this.teil=0;for(let i=0;i<4;i++){this.tA[i*4+3]=-1;this.netC.set([.012,.02,.03,0],i*4);this.netT.set([.86,.86,.86,0],i*4)}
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
    const[ab,lm,...ts]=await Promise.all([getBin(SPORT.id+'/'+id).then(tick),img('./'+SPORT.id+'/'+id+'.jpg').then(tick),...names.map(([k,n])=>img('./'+SPORT.id+'/'+n+'.jpg').then(tick,()=>tick(null)))]);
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
  drawStatic(m,vp,eye,mir){const gl=this.gl,{p,u}=this.wahl('S',this.muster(this.tA,14));gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uSh,false,this.shVP);gl.uniform1f(u.uExt,m.ext);gl.uniform4fv(u.uA,m.A);gl.uniform4fv(u.uB,m.B);gl.uniform1iv(u.uLay,m.lay);gl.uniform4fv(u.uRect,m.rect);gl.uniform1f(u.uT,this.T);gl.uniform1f(u.uMir,mir?1:0);gl.uniform1f(u.uPulse,this.pulse);gl.uniform1f(u.uJubel,this.jubel);gl.uniform1f(u.uSchatt,m.def.schatt??.5);gl.uniform3fv(u.uFeld,m.def.feld||[-1,0,0]);gl.uniform3fv(u.uSonne,norm(m.def.sonne||[0,1,0]));gl.uniform3fv(u.uAccent,m.def.accent);gl.uniform1f(u.uLmK,m.def.lm);gl.uniform4fv(u.uTa,this.tA);gl.uniform4fv(u.uTi,this.ti);if(u.uAb)gl.uniform4fv(u.uAb,this.ab);gl.uniform4fv(u.uTb,this.tB);gl.uniform3fv(u.uTl,m.def.lin?this.tL.map(x=>x*m.def.lin):this.tL);gl.uniform1f(u.uTeil,this.teil);gl.uniform2f(u.uRes,this.w,this.h);this.lights(u,m.def,eye);
    [[u.uLM,m.lm,gl.TEXTURE_2D],[u.uShd,this.shT,gl.TEXTURE_2D],[u.uRef,mir||!m.def.mirror?this.bl[3].t:this.mir.t,gl.TEXTURE_2D],[u.uTex,m.tex,gl.TEXTURE_2D_ARRAY]].forEach(([l,t,k],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(k,t);gl.uniform1i(l,i)});gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
  // Objekt: {mesh,A,B,M | bo (Knochen),art 0 Schläger/sonstiges 1 Ball 2 Figur,mark,mark2,muster,nr,fade}. Schläger mit Bespannung (mesh.s) kommen in zwei Teilen
  drawDyn(list,vp,eye,D,teil=0){const gl=this.gl;let q=null,u=null;const L=list.map(o=>{let k=o.mu;if(!k){k=[];if(o.ball>=7)k.push(o.ball);else if(!o.ball)for(let i=1;i<40;i+=4){const t=Math.round(o.B[i]);if(t>=34&&t<60&&!k.includes(t))k.push(t)}if(o.muster>=34&&o.art!=2&&!k.includes(o.muster))k.push(o.muster);k.sort((a,b)=>a-b);o.mu=k}return[this.wahl(o.bo?'G':'D',k),o]});
    for(const[pr,o]of L){if(pr!=q){q=pr;u=pr.u;gl.useProgram(pr.p);gl.uniformMatrix4fv(u.uVP,false,vp);this.lights(u,D,eye,D.dyn??1);gl.uniform1f(u.uT,this.T)}if(o.bo)gl.uniformMatrix4fv(u.uBo,false,o.bo);else gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform1f(u.uExt,o.mesh.ext);gl.uniform4fv(u.uA,o.A);gl.uniform4fv(u.uB,o.B);gl.uniform1i(u.uArt,o.art||0);gl.uniform1i(u.uBall,o.ball||0);gl.uniform1f(u.uAbf,SPORT.abfall);gl.uniform1i(u.uNr,o.nr??-1);gl.uniform1f(u.uSatt,o.muster||0);gl.uniform1f(u.uFade,o.fade??1);gl.uniform4fv(u.uWeg,o.weg||[0,0,0,0]);gl.uniform3fv(u.uBc,o.mark||[.1,.2,.5]);gl.uniform3fv(u.uBd,o.mark2||[1,1,1]);gl.bindVertexArray(o.mesh.vao);
      const s=o.mesh.s,a=teil?s:0,n=teil?o.mesh.n-s:s??o.mesh.n;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,a*4)}}
  // sc: {map,eye,at,fov,ox,dyn:[...],fx:Array,tri:Array}
  render(sc){
    this.size();const gl=this.gl,m=this.maps[sc.map];if(!m)return;const D=m.def,asp=this.w/this.h;
    const P=mat4.persp(sc.fov,asp,.05,260,sc.ox||0,sc.oy||0),VW=mat4.look(sc.eye,sc.at),vp=this.vp=mat4.mul(P,VW);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
    // Schatten
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,...SPORT.sch);gl.clear(gl.DEPTH_BUFFER_BIT);for(const pr of[this.pZ,this.pY]){const{p,u}=pr;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,this.shVP);for(const o of sc.dyn){if(o.noShadow||!o.bo!=(pr==this.pZ))continue;if(o.bo)gl.uniformMatrix4fv(u.uBo,false,o.bo);else gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform1f(u.uExt,o.mesh.ext);gl.bindVertexArray(o.mesh.vao);gl.drawElements(gl.TRIANGLES,o.mesh.n,gl.UNSIGNED_INT,0)}}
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
