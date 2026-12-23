// ===== WebGL2-Renderer: gebackenes Licht aus Blender + bewegte Schatten, Spiegelboden, HDR und Bloom =====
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
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1)*.25+vn(p*4.3)*.13+vn(p*8.7)*.07;}`;
const PBR=`
vec3 ggx(vec3 n,vec3 v,vec3 l,vec3 f0,float r){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),nh=max(dot(n,h),0.),a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159*d*d),k=(r+1.)*(r+1.)/8.,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return min(D*G,60.)*nl*(f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.));}
uniform vec3 uLp[4],uLc[4],uSky,uGnd,uEye;`;
const VS_STATIC=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uint aS;layout(location=3)in vec2 aU;
uniform mat4 uVP,uSh;uniform float uExt;uniform vec4 uClip;out vec3 vP,vN;out vec2 vU;out vec3 vS;flat out int vM;
void main(){vP=aP*uExt;vN=aN;vU=aU;vM=int(aS);vS=(uSh*vec4(vP,1)).xyz*.5+.5;gl_Position=uVP*vec4(vP,1);}`;
const FS_STATIC=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN;in vec2 vU;in vec3 vS;flat in int vM;out vec4 o;
uniform vec4 uA[40],uB[40];uniform sampler2D uLM,uShd,uRef;uniform sampler2DArray uTex;uniform int uLay[34];uniform vec4 uRect[34];
uniform float uT,uMir,uPulse;uniform vec4 uTa,uTb;uniform vec3 uTl;uniform vec2 uRes;uniform vec3 uAccent;uniform float uLmK;
${NOISE}${PBR}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o2=vec2(h21(i+g),h21(i+g+7.7));float d=length(g+o2-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
// Tischmuster: Rückgabe Farbe, gl = Leuchtanteil
vec3 tab(vec2 p,int k,vec3 A,vec3 B,out float gl){gl=0.;float w=fwidth(p.x)+.0005;
 if(k==1)return mix(A,B,step(0.,p.y));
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
void main(){
 if(uMir>.5&&vP.y<.02)discard;
 vec3 n=normalize(vN),v=normalize(uEye-vP);vec4 A=uA[vM],B=uB[vM];vec3 al=A.rgb;float r=A.a,m=B.x,em=B.z;int t=int(B.y+.5);
 vec3 an=abs(n);vec2 q=an.y>.6?vP.xz:(an.x>an.z?vP.zy:vP.xy);bool has=t<34&&uLay[t]>=0;float refl=0.;vec3 xg=vec3(0);
 if(t==1){ if(n.y>.5){vec2 p=abs(vP.xz);float w=fwidth(vP.x)+.0004,wz=fwidth(vP.z)+.0004;
   float e=max(smoothstep(.7625-.02-w,.7625-.02+w,p.x),smoothstep(1.37-.02-wz,1.37-.02+wz,p.y));e=max(e,1.-smoothstep(.0015,.0015+max(w,.0012),p.x));
   vec3 ln=vec3(.86);if(uTa.a>=0.){float g2;al=tab(vP.xz,int(uTa.a+.5),uTa.rgb,uTb.rgb,g2);ln=uTl;xg=uTb.rgb*g2*uTb.a*(1.-e);}al=mix(al*(.94+.12*vn(vP.xz*900.)),ln,e);r=.5;} else al=al*.5;}
 else if(t==2){ if(has){al=tx(2,vP.zx/vec2(2.2,2.2));}else{vec2 g=vec2(vP.x/.07,vP.z/.9+floor(vP.x/.07)*.37);al*=.8+.35*h21(floor(g));al*=1.-.35*step(.96,fract(g.x));}r=.28;refl=.5;}
 else if(t==3){al*=.9+.16*vn(vP.xz*160.);vec2 p=abs(vP.xz);float w=fwidth(vP.x)*.7;float l=(1.-smoothstep(.022,.022+w,abs(p.x-3.4)))*step(p.y,7.22)+(1.-smoothstep(.022,.022+w,abs(p.y-7.2)))*step(p.x,3.42);al=mix(al,vec3(.8),clamp(l,0.,1.));refl=.10;}
 else if(t==4){ if(has)al=tx(4,q/2.6)*mix(1.,A.r*2.2,.4);else al*=.72+.5*fbm(q*2.);r=.42;refl=an.y>.6?.12:0.;}
 else if(t==5){ if(has)al=tx(5,vec2(q.x/1.9,-q.y/1.9));else{vec2 g=vec2(q.x/.25,q.y/.075);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);float mo=step(.05,f.x)*step(.14,f.y);al=mix(vec3(.45),al*(.7+.6*h21(floor(g))),mo);}}
 else if(t==6){ if(has){float lum=dot(tx(6,(an.y>.6?vP.zx:q)/1.5),vec3(.35,.5,.15));al*=.35+lum*2.6;}else{al*=.75+.5*fbm(vec2(q.x*22.,q.y*1.6));}}
 else if(t==7){al*=.82+.36*vn(q*420.);}
 else if(t==8){vec2 f=fract(q/.05)-.5;al*=1.-.75*(1.-smoothstep(.10,.16,length(f)));}
 else if(t==9){vec2 g=(vP.xy-uRect[9].xy)/uRect[9].zw;if(an.x>.6)g=vec2((2.98-vP.z)*1.9,(vP.y-.64)*2.6);
   vec3 c;if(has){vec2 u2=vec2(g.x,1.-g.y);c=tx(9,u2);float sw=smoothstep(.16,0.,abs(fract(g.x*.5+g.y*.12-uT*.10)-.5));c*=1.+sw*.9;c+=uPulse*uAccent*(.35+.65*smoothstep(.5,0.,abs(g.x-.5)));}
   else{float a=sin(g.x*9.+uT)+sin(g.y*7.-uT*.8);c=mix(vec3(.02,.10,.32),vec3(.10,.42,.55),.5+.25*a);c+=.5*smoothstep(.03,.0,abs(length(g-vec2(.5+.3*sin(uT*.9),.4+.3*abs(sin(uT*2.1))))-.05));}
   float px=.85+.15*step(.25,fract(gl_FragCoord.x*.25))*1.;al=vec3(0.);o=vec4(c*em*px,1);return;}
 else if(t==10){al*=.93+.1*fbm(q*7.);}
 else if(t==11){vec2 f=abs(fract(vP.xz/1.25)-.5);al*=1.-.5*smoothstep(.49,.497,max(f.x,f.y));r=.12+.15*fbm(vP.xz*3.);refl=.75;}
 else if(t==12){al*=.88+.14*vn(vec2(q.x*8.,q.y*260.));}
 else if(t==13){ if(has){vec2 g=(vP.xz-uRect[13].xy)/uRect[13].zw;al=tx(13,g)*.95;}else{vec2 p=abs(vP.xz)/vec2(2.2,3.2);float b=step(.86,max(p.x,p.y));al=mix(al,vec3(.05,.07,.16),b);}al*=.8+.35*vn(vP.xz*300.);}
 else if(t==14){vec2 p=vP.xz;vec2 s=vec2(1.,1.732);p*=2.6;vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float d=max(dot(g,vec2(.5,.866)),g.x);float w=fwidth(p.x);al*=1.-.45*smoothstep(.47-w,.49,d);r=.24;refl=.45;}
 else if(t>=30){ if(has){vec2 g=(vP.xy-uRect[t].xy)/uRect[t].zw;al=tx(t,vec2(g.x,1.-g.y));}}
 vec3 L=texture(uLM,vU).rgb;L=L*L*6.*uLmK;
 // bewegte Schatten von Ball und Schlägern
 float sh=0.;if(n.y>.4&&uMir<.5&&all(greaterThan(vS.xy,vec2(0)))&&all(lessThan(vS.xy,vec2(1)))){vec2 tz=vec2(1./1024.);
   for(int i=0;i<12;i++){float a=float(i)*2.4+h21(gl_FragCoord.xy)*6.28;vec2 of=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*3.2*tz;sh+=step(texture(uShd,vS.xy+of).r+.0012,vS.z);}sh/=12.;}
 L*=1.-.62*sh;
 vec3 c=al*L*(1.-m);vec3 f0=mix(vec3(.04),al,m);float occ=clamp(dot(L,vec3(.33))*1.4,0.,1.);vec3 sp=vec3(0);
 for(int i=0;i<4;i++){vec3 d=uLp[i]-vP;float k=1./(1.+dot(d,d)*.12);sp+=ggx(n,v,normalize(d),f0,max(r,.12))*uLc[i]*k;}
 float fr=pow(1.-max(dot(n,v),0.),5.);vec3 rd=reflect(-v,n);vec3 env=mix(uGnd,uSky,smoothstep(-.3,.6,rd.y));
 c+=sp*occ*.55+env*(f0+(1.-r)*(1.-f0)*fr)*occ*(m>.5?1.1:.5);
 if(refl>0.&&uMir<.5&&vP.y<.03){vec2 s=gl_FragCoord.xy/uRes;s+=(fbm(vP.xz*18.)-.45)*.004;vec3 R=textureLod(uRef,s,1.5+r*5.).rgb;c+=R*refl*(.10+.9*fr);}
 c+=A.rgb*em+xg;o=vec4(c,1);}`;
const VS_DYN=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uint aS;
uniform mat4 uVP,uM;uniform float uExt;out vec3 vP,vN,vL;flat out int vI;
void main(){vL=aP*uExt;vec4 w=uM*vec4(vL,1);vP=w.xyz;vN=mat3(uM)*aN;vI=int(aS);gl_Position=uVP*w;}`;
const FS_DYN=`#version 300 es
precision highp float;precision highp int;in vec3 vP,vN,vL;flat in int vI;out vec4 o;
uniform vec4 uA[10],uB[10];uniform int uBall;uniform float uFade,uT;uniform vec3 uBc;
${NOISE}${PBR}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);vec3 al;float r,m,em;vec3 ec=vec3(0);
 if(uBall>0){vec3 l=normalize(vL);al=uA[0].rgb;r=uA[0].a;m=uB[0].x;em=uB[0].z;if(uBall==2&&l.y>0.)al=uA[1].rgb;float lo=atan(l.z,l.x);
  if(uBall==3&&mod(floor(lo*1.2732+4.)+floor(acos(l.y)*1.9098),2.)<1.)al=uA[1].rgb;if(uBall==4&&fract(lo*.4775+l.y*.8)<.5)al=uA[1].rgb;
  if(uBall==5){float n=fbm(l.xy*3.+l.z*2.);al=mix(al,uA[1].rgb,smoothstep(.35,.65,n));al+=step(.965,h21(floor(l.xy*22.+l.z*9.)))*.9;}
  if(uBall==6){vec2 q=fract(vec2(lo*1.5915,l.y*3.))-.5;if(length(q)<.28)al=uA[1].rgb;}
  float s=smoothstep(.02,.0,abs(l.y)-.012);al=mix(al,al*.72,s);vec2 g=l.xz*3.2;float d=length(g);float mk=(1.-smoothstep(.5,.56,d))*step(.0,l.y);mk*=step(.36,d)+step(d,.18);al=mix(al,uBc,clamp(mk,0.,1.)*.85);ec=al*em;}
 else{vec4 A=uA[vI],B=uB[vI];al=A.rgb;r=A.a;m=B.x;em=B.z;int t=int(B.y+.5);
  if(t==20){al*=.93+.10*vn(vL.xy*1400.);float d=length(vL.xy/vec2(.075,.078));al*=1.-.12*smoothstep(.2,.9,vn(vL.xy*38.)*d);}
  else if(t==21){al*=.78+.42*fbm(vec2(vL.x*260.,vL.y*9.));}
  else if(t==22){vec2 g=floor(vL.xy*420.);al*=.55+.9*mod(g.x+g.y,2.)*step(.5,fract(vL.x*210.+vL.y*210.));}
  else if(t==23){al*=.6+.8*h21(floor(vL.xy*2600.));}
  else if(t>=24){vec2 q=vL.xy;float k=0.;
   if(t==24)k=step(.5,fract((q.x+q.y)*26.));else if(t==25)k=smoothstep(.02,-.02,q.y+.01+.05*fbm(vec2(q.x*46.,q.y*14.-uT*.7))-.025*sin(q.x*70.));
   else if(t==26){k=pow(fbm(q*24.+3.),2.)*1.8;al*=.5+fbm(q*40.);al+=step(.982,h21(floor(q*620.)))*.8;}
   else if(t==27){vec2 g=q*62.,s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5;vec2 h=abs(dot(a,a)<dot(b,b)?a:b);k=smoothstep(.41,.46,max(dot(h,vec2(.5,.866)),h.x));}
   else if(t==28){float n=fbm(q*32.);k=n>.55?1.:(n>.46?.45:0.);}else if(t==29)k=step(.5,fract(length(q)*32.));else if(t==30)k=step(0.,q.x+q.y*.4);
   else if(t==31){k=1.-smoothstep(.2,.24,length(fract(q*42.)-.5));}else if(t==33){float d=length(q*vec2(1.,1.08)+.012*vec2(sin(q.y*70.),cos(q.x*60.)));k=1.-smoothstep(.046,.0475,d);float y=length(q-vec2(.004,.002));if(y<.021){al=vec3(.95,.42,.02)*(1.+.25*smoothstep(.021,0.,y));k=0.;}}else if(t==32)k=1.-smoothstep(.10,.16,abs(fract(q.y*22.+.35*sin(q.x*90.))-.5));
   al=mix(al,uBc,clamp(k,0.,1.));}
  ec=al*em*(1.+.25*sin(uT*3.));}
 vec3 f0=mix(vec3(.045),al,m),c=al*(1.-m)*mix(uGnd,uSky,n.y*.5+.5);
 for(int i=0;i<4;i++){vec3 d=uLp[i]-vP;vec3 l=normalize(d);float k=1./(1.+dot(d,d)*.12);c+=(al*(1.-m)*max(dot(n,l),0.)*.62+ggx(n,v,l,f0,max(r,.09))*.8)*uLc[i]*k;}
 vec3 rd=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);c+=mix(uGnd,uSky,smoothstep(-.25,.5,rd.y))*(f0+(1.-r)*fr)*(m>.5?1.6:.6);
 o=vec4(c+ec,uFade);}`;
const VS_NET=`#version 300 es
layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec4 uHit;uniform vec3 uDell;out vec2 u;out vec3 p;
void main(){u=a;p=vec3((a.x-.5)*1.83,.762+a.y*.1525,0);float d=distance(p.xy,uHit.xy);p.z+=uHit.z*exp(-d*d*28.)*sin(3.14*min(1.,.25+a.y))*(1.-pow(abs(a.x*2.-1.),6.));float e=p.x-uDell.x,g=exp(-e*e*240.);p.y-=uDell.y*g*a.y*a.y;p.z+=uDell.z*g*a.y;gl_Position=uVP*vec4(p,1);}`;
const FS_NET=`#version 300 es
precision highp float;in vec2 u;in vec3 p;out vec4 o;uniform vec3 uSky;uniform float uK,uT;uniform vec4 uNc,uNt;
void main(){vec2 g=vec2(u.x*1.83,u.y*.1525)/.0125;vec2 f=abs(fract(g)-.5),w=fwidth(g);vec2 l=smoothstep(.5-.07-w,.5-.07+w*.3,f);float a=max(l.x,l.y);float far=clamp(max(w.x,w.y)*1.4,0.,1.);a=mix(a,.34,far);
 vec3 c=uNc.rgb*(uNc.a>0.?uNc.a:1.);float tape=smoothstep(.9,.905,u.y);float bot=1.-smoothstep(.02,.03,u.y);vec3 tc=uNt.rgb;int k=int(uNt.a+.5);float X=u.x*1.83;
 if(k==1)tc=mix(tc,uNc.rgb,step(.5,fract(X/.12)));if(k==2)tc=mix(tc,vec3(.02),step(.5,fract(X/.03+floor((u.y-.9)*20.)*.5)));if(k==3)tc=.5+.5*cos(6.283*(X*.9-uT*.15+vec3(0.,.33,.67)));
 vec3 lt=k==4?vec3(5.):uSky*uK;c=mix(c,tc*.9*lt,tape);a=max(a,max(tape,bot));o=vec4(c,a*.96);}`;
const VS_SHD=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uVP,uM;uniform float uExt;void main(){gl_Position=uVP*uM*vec4(aP*uExt,1);}`;
const VS_FX=`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec4 c;layout(location=2)in vec2 s;uniform mat4 uVP;uniform float uH;out vec4 vC;flat out float vS;
void main(){gl_Position=uVP*vec4(a,1);gl_PointSize=clamp(s.x*uH/gl_Position.w,1.,220.);vC=c;vS=s.y;}`;
const FS_FX=`#version 300 es
precision highp float;in vec4 vC;flat in float vS;uniform int uTri;out vec4 o;
void main(){if(uTri==1){o=vC;return;}vec2 p=gl_PointCoord*2.-1.;float a;int s=int(vS+.5);if(s==0){float d=dot(p,p);if(d>1.)discard;a=pow(1.-d,2.);}else if(s==1){float t=vS*0.+vC.a*17.;float c=cos(t),q=sin(t);p=mat2(c,q,-q,c)*p;if(abs(p.x)>.7||abs(p.y)>.42)discard;a=1.;}
 else if(s==2){if(max(abs(p.x),abs(p.y))>.8)discard;a=1.;}else if(s==3){float d=length(p),k=abs(atan(p.y,p.x));a=smoothstep(.05,0.,abs(p.x*p.y))*smoothstep(1.,.0,d);}else{float d=length(p);a=smoothstep(.10,.0,abs(d-.86));}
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

const MAPS={
 halle:{name:'Turnierhalle',room:{x:9.3,z0:12.5,z1:8.8},ex:.78,lm:1,sky:[1.05,1.02,.98],gnd:[.42,.24,.22],vig:.35,mirror:1,
  L:[[-1.8,6.4,0],[1.8,6.4,-4],[1.8,6.4,4],[-1.8,6.4,-8]],C:[[22,21,20],[14,13.6,13],[14,13.6,13],[8,8,8]],tex:{9:'screen_halle'},rect:{9:[-3,4.01,6,2.57]},accent:[.2,.5,1.4]},
 garage:{name:'Garage',room:{x:3.2,z0:4.6,z1:5.1},ex:.85,lm:1,sky:[1.05,.98,.88],gnd:[.42,.38,.34],vig:.55,mirror:0,
  L:[[-1.25,2.75,-.35],[1.25,2.75,-.35],[-1.25,2.75,2.1],[0,2.2,-4.4]],C:[[4.2,3.9,3.4],[4.2,3.9,3.4],[3,2.8,2.4],[2.2,2.7,3.2]],tex:{},rect:{},accent:[1,.6,.2]},
 keller:{name:'Partykeller',room:{x:3.3,z0:4.7,z1:4.9},ex:1.0,lm:1,sky:[.62,.47,.32],gnd:[.30,.17,.12],vig:.75,mirror:0,
  L:[[0,2.2,-1],[0,2.2,1],[3,2.3,0],[-3,2.3,0]],C:[[5.4,4.2,2.7],[5.4,4.2,2.7],[.8,.55,.3],[.8,.55,.3]],tex:{13:'teppich',30:'poster1',31:'poster2',32:'poster3'},rect:{13:[-2.2,-3.2,4.4,6.4],30:[-1.33,1.31,.66,.88],31:[-.4,1.45,.6,.6],32:[.47,1.31,.66,.88]},accent:[1,.5,.1]},
 arena:{name:'Esports-Arena',room:{x:7,z0:9,z1:9},ex:.92,lm:1,sky:[.55,.62,.74],gnd:[.10,.11,.15],vig:.7,mirror:1,
  L:[[-1.25,5.3,0],[1.25,5.3,0],[-3.6,4.6,-1],[3.6,4.6,-1]],C:[[12,12,12],[12,12,12],[9,3.2,1],[1,6.5,9]],tex:{9:'screen_arena'},rect:{9:[-5.3,.83,10.6,4.54]},accent:[1.6,.7,.2]}
};
class Renderer{
  constructor(cv){
    this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');
    this.hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
    const P=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
    this.pS=P(VS_STATIC,FS_STATIC);this.pD=P(VS_DYN,FS_DYN);this.pN=P(VS_NET,FS_NET);this.pZ=P(VS_SHD,'#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(1);}');this.pF=P(VS_FX,FS_FX);this.pB=P(VS_Q,FS_DOWN);this.pO=P(VS_Q,FS_OUT);
    this.maps={};this.scale=1;this.vaoQ=gl.createVertexArray();
    // Netz
    const nv=[];for(let y=0;y<5;y++)for(let x=0;x<=160;x++)nv.push(x/160,y/4);const ni=[];for(let y=0;y<4;y++)for(let x=0;x<160;x++){const a=y*161+x;ni.push(a,a+1,a+161,a+1,a+162,a+161)}
    this.net={vao:gl.createVertexArray(),n:ni.length};gl.bindVertexArray(this.net.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(nv),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ni),gl.STATIC_DRAW);
    // Ball
    {const N=28,H=18,pv=new DataView(new ArrayBuffer((N+1)*(H+1)*16)),ix=[];let k=0;for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){const a=i/N*6.28319,b=j/H*Math.PI,d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];d.forEach((x,c)=>{pv.setInt16(k+c*2,Math.round(x*32767),true);pv.setInt8(k+6+c,Math.round(x*127))});k+=16;if(i<N&&j<H){const s=j*(N+1)+i;ix.push(s,s+1,s+N+1,s+1,s+N+2,s+N+1)}}this.ball=this.mesh(new Uint8Array(pv.buffer),new Uint32Array(ix),.02)}
    // Partikel
    this.fxMax=6000;this.fx=new Float32Array(this.fxMax*9);this.fxB=gl.createBuffer();this.fxV=gl.createVertexArray();gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);gl.bufferData(gl.ARRAY_BUFFER,this.fx.byteLength,gl.DYNAMIC_DRAW);[[0,3,0],[1,4,12],[2,2,28]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
    // Schattenkarte
    this.shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    this.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    this.shVP=mat4.mul(mat4.ortho(-2.3,2.3,-3.4,3.4,.1,7),mat4.look([.35,5.2,.25],[0,.4,0],[0,0,-1]));
    this.hit=[0,0,0,0];this.dell=[0,0,0]; // Delle, wo der Ball gerade auf der Netzkante liegt: x, Tiefe, Schub in z
    this.T=0;this.pulse=0;this.tA=[0,0,0,-1];this.tB=[0,0,0,0];this.tL=[.8,.8,.8];this.netC=[.012,.02,.03,0];this.netT=[.86,.86,.86,0];
  }
  mesh(vb,ib,ext){const gl=this.gl,vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,16,6);gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,1,gl.UNSIGNED_BYTE,16,9);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.UNSIGNED_SHORT,true,16,10);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ib,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:ib.length,ext}}
  lathe(prof,N=40){const V=(N+1)*prof.length,dv=new DataView(new ArrayBuffer(V*16)),ix=[],ext=Math.max(...prof.map(p=>Math.max(p[0],Math.abs(p[1]))));let k=0;
    prof.forEach((p,j)=>{const a=prof[Math.max(0,j-1)],b=prof[Math.min(prof.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nr=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;for(let i=0;i<=N;i++){const t=i/N*6.28319,c=Math.cos(t),s=Math.sin(t);[p[0]*c,p[1],p[0]*s].forEach((x,q)=>dv.setInt16(k+q*2,Math.round(x/ext*32767),true));[nr*c,ny,nr*s].forEach((x,q)=>dv.setInt8(k+6+q,Math.round(x*127)));dv.setUint8(k+9,p[2]||0);k+=16;if(i<N&&j<prof.length-1){const u=j*(N+1)+i;ix.push(u,u+1,u+N+1,u+1,u+N+2,u+N+1)}}});
    return this.mesh(new Uint8Array(dv.buffer),new Uint32Array(ix),ext)}
  parse(ab){const hl=new DataView(ab).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl))),o=4+hl;const m=this.mesh(new Uint8Array(ab,o,h.v*16),new Uint32Array(ab.slice(o+h.v*16,o+h.v*16+h.i*4)),h.ext);m.mats=h.mats;m.slot={};h.mats.forEach((x,i)=>m.slot[x[0]]=i);return m}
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
  lights(u,D,eye){const gl=this.gl;gl.uniform3fv(u.uLp,D.L.flat());gl.uniform3fv(u.uLc,D.C.flat());gl.uniform3fv(u.uSky,D.sky);gl.uniform3fv(u.uGnd,D.gnd);gl.uniform3fv(u.uEye,eye)}
  drawStatic(m,vp,eye,mir){const gl=this.gl,{p,u}=this.pS;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uSh,false,this.shVP);gl.uniform1f(u.uExt,m.ext);gl.uniform4fv(u.uA,m.A);gl.uniform4fv(u.uB,m.B);gl.uniform1iv(u.uLay,m.lay);gl.uniform4fv(u.uRect,m.rect);gl.uniform1f(u.uT,this.T);gl.uniform1f(u.uMir,mir?1:0);gl.uniform1f(u.uPulse,this.pulse);gl.uniform3fv(u.uAccent,m.def.accent);gl.uniform1f(u.uLmK,m.def.lm);gl.uniform4fv(u.uTa,this.tA);gl.uniform4fv(u.uTb,this.tB);gl.uniform3fv(u.uTl,this.tL);gl.uniform2f(u.uRes,this.w,this.h);this.lights(u,m.def,eye);
    [[u.uLM,m.lm,gl.TEXTURE_2D],[u.uShd,this.shT,gl.TEXTURE_2D],[u.uRef,mir||!m.def.mirror?this.bl[3].t:this.mir.t,gl.TEXTURE_2D],[u.uTex,m.tex,gl.TEXTURE_2D_ARRAY]].forEach(([l,t,k],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(k,t);gl.uniform1i(l,i)});gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
  drawDyn(list,vp,eye,D){const gl=this.gl,{p,u}=this.pD;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);this.lights(u,D,eye);gl.uniform1f(u.uT,this.T);
    for(const o of list){gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform1f(u.uExt,o.mesh.ext);gl.uniform4fv(u.uA,o.A);gl.uniform4fv(u.uB,o.B);gl.uniform1i(u.uBall,o.ball||0);gl.uniform1f(u.uFade,o.fade??1);gl.uniform3fv(u.uBc,o.mark||[.1,.2,.5]);gl.bindVertexArray(o.mesh.vao);gl.drawElements(gl.TRIANGLES,o.mesh.n,gl.UNSIGNED_INT,0)}}
  // sc: {map,eye,at,fov,ox,dyn:[...],fx:Array,tri:Array}
  render(sc){
    this.size();const gl=this.gl,m=this.maps[sc.map];if(!m)return;const D=m.def,asp=this.w/this.h;
    const P=mat4.persp(sc.fov,asp,.05,60,sc.ox||0,sc.oy||0),VW=mat4.look(sc.eye,sc.at),vp=this.vp=mat4.mul(P,VW);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
    // Schatten
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);{const{p,u}=this.pZ;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,this.shVP);for(const o of sc.dyn){if(o.noShadow)continue;gl.uniformMatrix4fv(u.uM,false,o.M);gl.uniform1f(u.uExt,o.mesh.ext);gl.bindVertexArray(o.mesh.vao);gl.drawElements(gl.TRIANGLES,o.mesh.n,gl.UNSIGNED_INT,0)}}
    // Spiegelbild für glänzende Böden
    if(D.mirror){const mv=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]),mvp=mat4.mul(vp,mv),me=[sc.eye[0],-sc.eye[1],sc.eye[2]];gl.bindFramebuffer(gl.FRAMEBUFFER,this.mir.f);gl.viewport(0,0,this.mir.w,this.mir.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.drawStatic(m,mvp,me,true);this.drawDyn(sc.dyn.filter(o=>!o.noShadow),mvp,me,D);gl.bindTexture(gl.TEXTURE_2D,this.mir.t);gl.generateMipmap(gl.TEXTURE_2D)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.ms);gl.viewport(0,0,this.w,this.h);gl.clearColor(.01,.01,.012,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    this.drawStatic(m,vp,sc.eye,false);this.drawDyn(sc.dyn,vp,sc.eye,D);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);
    {const{p,u}=this.pN;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);const k=this.hit;gl.uniform4f(u.uHit,k[0],k[1],k[2]*Math.cos(k[3]*26)*Math.exp(-k[3]*5),0);const dl=this.dell;gl.uniform3f(u.uDell,dl[0],dl[1],dl[2]);gl.uniform3fv(u.uSky,D.sky);gl.uniform1f(u.uK,D.netK||1);gl.uniform1f(u.uT,this.T);gl.uniform4fv(u.uNc,this.netC);gl.uniform4fv(u.uNt,this.netT);gl.bindVertexArray(this.net.vao);gl.drawElements(gl.TRIANGLES,this.net.n,gl.UNSIGNED_SHORT,0)}
    // Effekte
    gl.depthMask(false);const{p,u}=this.pF;gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform1f(u.uH,this.h/Math.tan(sc.fov/2)*.5);gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);
    for(const[a,tri,add]of[[sc.triA,1,1],[sc.pt,0,0],[sc.ptA,0,1]]){if(!a||!a.length)continue;const n=Math.min(this.fxMax*9,a.length);for(let i=0;i<n;i++)this.fx[i]=a[i];gl.bufferSubData(gl.ARRAY_BUFFER,0,this.fx,0,n);gl.uniform1i(u.uTri,tri);gl.blendFuncSeparate(gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.drawArrays(tri?gl.TRIANGLES:gl.POINTS,0,n/9)}
    gl.depthMask(true);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.res.f);gl.blitFramebuffer(0,0,this.w,this.h,0,0,this.w,this.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.vaoQ);gl.useProgram(this.pB.p);let src=this.res;this.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(this.pB.u.px,1.3/src.w,1.3/src.h);gl.uniform1f(this.pB.u.th,i?0:(this.hdr?1.7:.9));gl.drawArrays(gl.TRIANGLES,0,3);src=b});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.w,this.h);const O=this.pO;gl.useProgram(O.p);[this.res,...this.bl].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t)});gl.activeTexture(gl.TEXTURE0);['t','b0','b1','b2','b3'].forEach((n,i)=>gl.uniform1i(O.u[n],i));gl.uniform1f(O.u.ex,D.ex);gl.uniform1f(O.u.uT,this.T);gl.uniform1f(O.u.vig,D.vig);gl.uniform3f(O.u.tint,1,1,1);gl.drawArrays(gl.TRIANGLES,0,3)}
}
const _bin={};const getBin=n=>_bin[n]??=fetch('./'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json()}).then(j=>{const s=atob(j[0].b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer});
