// Oberflächen: Boden, Gras, Laub, bewegte Modelle, Nebelmeer, Himmel, Funken, Zeichen auf dem Boden
import * as THREE from 'three'; import { mat, LICHT, WIND, U } from './stil.js';
const VT = 'varying vec3 vW,vN,vC;';
// ---------- Boden: aM = (Gras, Weg, Pflaster, Schattenrand) ----------
export const boden = () => mat({ u: { uWeg: { value: new THREE.Color(.80, .66, .52) }, uStein: { value: new THREE.Color(.70, .66, .72) }, uBunt: { value: 0 } },
  v: `attribute vec3 color;attribute vec4 aM;${VT}varying vec4 vM;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `${VT}varying vec4 vM;${LICHT}uniform vec3 uWeg,uStein;uniform float uBunt;
  void main(){vec3 n=nrm(vN);vec3 s1=texture2D(uStroke,vW.xz*.083).rgb,s2=texture2D(uStroke,vW.xz*.27+.3).rgb,s3=texture2D(uStroke,vW.xz*.021).rgb;vec3 c=vC,st=mix(mix(s3,s1,.6),s2,.38);float ao=vM.w;
   float steil=smoothstep(.80,.60,n.y);
   float gr=vM.x*(1.-steil);c*=mix(1.,.86+.28*smoothstep(.35,.7,s1.g),gr);c=mix(c,c*vec3(1.12,1.06,.84),smoothstep(.52,.72,s3.g)*.7*gr);c=mix(c,c*vec3(.80,.93,1.02),smoothstep(.46,.28,s1.g)*.55*gr);
   // Weg: festgetretene Erde mit Spurrillen und Kieseln
   float w=smoothstep(.40,.62,vM.y+(s1.r-.5)*.62+(s2.r-.5)*.34);float kante=smoothstep(.20,.42,vM.y+(s1.r-.5)*.5)*(1.-w);c*=1.-.24*kante;
   vec3 wg=uWeg;if(uBunt>.5)wg=.66+.36*cos(6.283*(vec3(0.,.33,.67)+(vW.x+vW.z)*.045+(s1.r-.5)*.25-uTime*.05));vec3 weg=wg*(.86+.34*s2.r);weg=mix(weg,weg*vec3(.86,.80,.84),smoothstep(.5,.75,s1.g)*.6);{vec2 g=vW.xz*2.3+(s1.rg-.5)*1.2;vec2 i=floor(g);float h=fract(sin(dot(i,vec2(12.9,78.2)))*437.5);vec2 o=vec2(fract(h*31.),fract(h*57.))*.5+.25;float k=smoothstep(.20,.13,length((fract(g)-o)*vec2(1.,1.3))*(1.+h))*step(.72,h);weg=mix(weg,uStein*(.9+.3*h),k*.85);}c=mix(c,weg,w*(1.-steil));
   // Pflaster der Stadt
   float pf=smoothstep(.36,.60,vM.z+(s1.r-.5)*.5);if(pf>.01){vec2 g=vW.xz*1.55+(s1.rg-.5)*.16;g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=abs(fract(g)-.5);float fu=smoothstep(.38,.47,max(f.x,f.y)),h=fract(sin(dot(i,vec2(12.9,78.2)))*437.5);vec3 ps=mix(uStein,uWeg,.28)*(.84+.32*h)*mix(vec3(1.),vec3(.64,.60,.72),fu);c=mix(c,ps,pf*(1.-steil));}
   // Felswand
   if(steil>.01){vec3 a=striche(vW,n,.12),b=striche(vW+7.,n,.34);vec3 r=mix(a,b,.4);float lage=texture2D(uStrokeV,vec2(vW.x+vW.z,vW.y*2.2)*.09).g;vec3 fe=uStein*mix(vec3(.94,.82,.80),vec3(1.),.4)*mix(.72,1.24,smoothstep(.3,.7,r.r*.6+lage*.4));float hang=smoothstep(.55,.30,fract(vM.w*0.)+.5+(r.g-.5)*.8);fe=mix(fe,vC*.92,hang*.18);c=mix(c,fe,steil);st=mix(st,r,steil);n=nrm(n+vec3((r.r-.5)*.6,0.,(r.g-.5)*.6)*steil);}
   gSch=mix(vec3(1.),vec3(.80,1.0,1.06),gr*(1.-w)*(1.-pf));
   vec3 o=malen(c,n,vW,st,mix(.55,1.,ao),.12);gl_FragColor=vec4(luft(o,vW),1.);}` });
// ---------- Gras und Blumen ----------
export const halm = (blume) => mat({ side: THREE.DoubleSide, def: blume ? { BLUME: 1 } : {},
  v: `attribute vec4 iP,iC;attribute float hoch;attribute float bl;${VT}varying float vH,vB;uniform float uTime;${WIND}
  void main(){float r=iP.w*6.283,s=iC.w,c=cos(r),q=sin(r);vec3 p=position*s;p=vec3(p.x*c-p.z*q,p.y,p.x*q+p.z*c);vec3 w=(modelMatrix*vec4(iP.xyz,1.)).xyz+p;vec4 wi=wehen(w);float k=hoch*hoch;w.xz+=wi.xz*k*s*.34;w.y-=dot(wi.xz,wi.xz)*k*s*.05;vW=w;vH=hoch;vB=wi.w;vN=normalize(vec3(wi.x*.2,1.,wi.z*.2)+normal*.16);vC=iC.rgb;
   #ifdef BLUME
   vC=mix(vec3(.42,.56,.34),iC.rgb,bl);
   #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `${VT}varying float vH,vB;${LICHT}void main(){gSch=vec3(.80,1.0,1.06);vec3 n=nrm(vN),st=texture2D(uStroke,vW.xz*.13).rgb;
   #ifdef BLUME
   vec3 o=malen(vC,n,vW,st,.95,.2);
   #else
   vec3 c=vC*mix(vec3(.84,.88,.90),vec3(1.22,1.18,.98),vH);c*=1.+vB*vH*.22;vec3 o=malen(c,n,vW,st,.76+.24*vH,.2);
   #endif
   gl_FragColor=vec4(luft(o,vW),.03);}` });
// ---------- Laubkarten ----------
export const laub = (karte, reihe, tiefe) => mat({ side: THREE.DoubleSide, u: { uKarte: { value: karte }, uReihe: { value: reihe } }, def: tiefe ? { TIEFE: 1 } : {},
  v: `attribute vec4 iA,iB,iN;${VT}varying vec2 vQ;varying float vAO;uniform float uTime,uReihe;${WIND}
  void main(){vec3 z=(modelMatrix*vec4(iA.xyz,1.)).xyz;vec4 wi=wehen(z);z.xz+=wi.xz*.10*iN.w;float a=iB.x*6.283+wi.x*.09;vec2 q=position.xy;vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*iA.w;
   vec3 Re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),O=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 w=z+Re*r.x+O*r.y+iN.xyz*iA.w*.12;vW=w;vN=iN.xyz;vC=iB.yzw;vAO=iN.w;float art=floor(fract(iB.x*7.77)*4.);
   vec2 e=step(0.,position.xy);vQ=vec2((e.x+mod(art,4.))*.25,1.-((1.-e.y)+uReihe)/3.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `varying vec2 vQ;varying float vAO;${VT}${LICHT}uniform sampler2D uKarte;
  void main(){vec4 t=texture2D(uKarte,vQ);if(t.a<.42)discard;
   #ifdef TIEFE
   gl_FragColor=vec4(1.);
   #else
   vec2 q=t.rg*2.-1.;vec3 Re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),O=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 n=nrm(vN*1.15+(Re*q.x+O*q.y)*.34);gSch=mix(mix(vec3(.76,.88,1.30),vec3(.94,.86,.98),smoothstep(.40,.65,vC.b)),vec3(.72,.97,1.08),smoothstep(-.06,.05,min(vC.g-vC.r,vC.g-vC.b)));
   vec3 st=vec3(t.b,texture2D(uStroke,vW.xz*.09+vW.y*.05).g,t.b);vec3 c=vC*(.80+.50*t.b);vec3 o=malen(c,n,vW,st,.55+.45*vAO,.35);gl_FragColor=vec4(luft(o,vW),.15);
   #endif
  }` });
// ---------- Bewegte Modelle: viele Kopien, jede mit eigener Haltung, Gelenke im Shader ----------
export const GELENKE = 12;
const RIG = /* glsl */`
attribute vec3 aJ;attribute vec4 iP,iS,iA,iF;uniform vec4 uJA[${GELENKE}],uJB[${GELENKE}],uJC[${GELENKE}];uniform vec2 uJP[${GELENKE}];uniform float uTime;
void dreh(inout vec3 p,float ax,float a){float c=cos(a),s=sin(a);if(ax<.5)p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);else if(ax<1.5)p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);else p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void gelenk(int j,inout vec3 p,inout vec3 n){for(int k=0;k<3;k++){if(j<0)return;vec4 A=uJA[j],B=uJB[j],C=uJC[j];float w=B.x*sin(iA.x+B.y)*iA.y+B.z*iA.z+B.w*sin(uTime*C.w+B.y+iP.x*1.7+iP.z)+C.x*uTime+uJP[j].y*iA.x+C.y*iA.w;p-=A.xyz;dreh(p,A.w,w);dreh(n,A.w,w);p+=A.xyz;p.y+=C.z*sin(uTime*1.9+B.y+iP.x);j=int(uJP[j].x);}}
void haltung(inout vec3 p,inout vec3 n){int a=int(aJ.x)-1,b=int(aJ.y)-1;vec3 q=p,m=n;gelenk(a,p,n);if(aJ.z>.01){gelenk(b,q,m);p=mix(p,q,aJ.z);n=mix(n,m,aJ.z);}
 p.y*=iS.y;p.xz*=1./sqrt(max(iS.y,.2));float t=iS.z;if(abs(t)>.001){dreh(p,0.,t);dreh(n,0.,t);}p*=iS.x;dreh(p,1.,iP.w);dreh(n,1.,iP.w);p+=iP.xyz;}
`;
export const schar = (o = {}) => mat({ side: o.side, trans: o.trans, u: { ...o.u }, def: { ...(o.boden ? { WELTSTRICH: 1 } : {}) },
  v: `attribute vec3 color,aE;${VT}varying vec3 vL,vE;varying vec4 vF;varying float vS;${RIG}void main(){vec3 p=position,n=normal;haltung(p,n);vW=p;vN=n;vC=color;vL=position;vE=aE;vF=iF;vS=iS.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  f: o.tiefe ? 'varying float vS;void main(){if(vS<.5)discard;gl_FragColor=vec4(1.);}' : `${VT}varying vec3 vL,vE;varying vec4 vF;varying float vS;${LICHT}
  void main(){if(vS<.99){ivec2 b=ivec2(gl_FragCoord.xy)&3;int k=b.x+b.y*4;if(float((k*7+(b.y&1)*5)&15)/16.+.03>vS)discard;}vec3 n=nrm(vN);
   #ifdef WELTSTRICH
   vec3 st=mix(striche(vL,n,.22),striche(vL+3.1,n,.60),.45);
   #else
   vec3 st=mix(vec3(.5),striche(vL*2.4,n,.35),.52);
   #endif
   vec3 c=vC;
   if(vE.z>.5){vec2 e=vE.xy;vec3 d=vec3(.10,.06,.15);c=mix(d,vC,smoothstep(.15,-.85,e.y)*.85);c=mix(c,vec3(1.),smoothstep(.40,.30,length((e-vec2(-.30,.36))*vec2(1.,.9))));c*=.62+.45*dot(uSunCol,vec3(.33));if(vC.r+vC.g+vC.b>3.)c=vC*(.75+.25*smoothstep(1.,.2,length(e)));c=mix(c,vF.rgb,vF.a*.8);gl_FragColor=vec4(luft(c,vW),1.);return;}
   if(vS>1.5){vec3 V=normalize(cameraPosition-vW);float fr=dot(n,V),h=dot(min(c,vec3(1.1)),vec3(.33));if(vS<2.5)c=mix(c,vec3(1.14,.82,.34)*(.50+.80*h),.80);else if(vS<3.5)c=mix(c,mix(vec3(.62,.86,1.16),vec3(1.0,1.05,1.12),smoothstep(.4,.8,st.r))*(.55+.75*h),.80);else if(vS<4.5)c=mix(c,vec3(.34,.24,.46)*(.6+1.0*h)+vec3(.62,.12,.34)*pow(1.-clamp(fr,0.,1.),2.),.86);else{vec3 r=.62+.40*cos(6.283*(vec3(0.,.33,.67)+fr*.55+vL.y*.42-uTime*.14));c=mix(c,r*(.55+.80*h),.84);}}
   float gl2=max(max(c.r,max(c.g,c.b))-1.12,0.);vec3 a=min(c,vec3(1.1));a=mix(a,a*.35+vF.rgb*.72,vF.a*step(vF.a,.75)*1.2);
   vec3 o=malen(a,n,vW,st,(.70+.30*smoothstep(-.6,.5,n.y))*smoothstep(-.5,.45,vL.y),1.);o=mix(o,c*(1.0+uWarm*.35),clamp(gl2*3.,0.,1.)*(.45+.55*uWarm));
   if(vF.a>.75)o=mix(o,vF.rgb,(vF.a-.75)*4.*(.45+.55*smoothstep(.0,.8,1.-dot(n,normalize(cameraPosition-vW)))));gl_FragColor=vec4(luft(o,vW),1.);}` });
export const tusche = (dick = .016) => mat({ side: THREE.BackSide, u: { uDick: { value: dick } },
  v: `uniform float uDick;attribute vec3 aE;varying vec3 vW;varying float vS;${RIG}void main(){vec3 p=position,n=normal;haltung(p,n);n=normalize(n);float d=distance(cameraPosition,p);p+=n*uDick*(.5+.028*d)*(.75+.5*sin(position.x*9.+position.y*7.))*step(aE.z,.5);vW=p;vS=iS.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  f: `varying vec3 vW;varying float vS;${LICHT}void main(){if(vS<.99)discard;gl_FragColor=vec4(luft(mix(vec3(.20,.12,.27),uShade*.42,.35),vW),1.);}` });
// ---------- Nebelmeer rund um das bekannte Land ----------
export const nebelmeer = () => mat({ u: { uLand: { value: null }, uLandP: { value: new THREE.Vector4(0, 0, 1, 0) } }, v: `varying vec3 vW,vN;varying float vH,vR;uniform float uTime;uniform sampler2D uLand;uniform vec4 uLandP;
float hz(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}
float puff(float n){float k=1.-abs(n*2.-1.);return 1.-k*k;}
float bausch(vec2 p){float a=rz(p*.040+uTime*.012),b=rz(p*.10-uTime*.016+7.),c=rz(p*.24+uTime*.03+3.),d=rz(p*.52-uTime*.05+11.);return a*3.4+puff(b)*2.3+puff(c)*1.15+puff(d)*.42-4.1;}
void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;float e=.35;float h=bausch(w.xz),hx=bausch(w.xz+vec2(e,0.)),hy=bausch(w.xz+vec2(0.,e));float l=texture2D(uLand,(w.xz-uLandP.xy)*uLandP.z+.5).r;vR=l;w.y+=h*(1.-.55*l)-l*2.6;vH=h;vN=normalize(vec3((h-hx)/e,.80,(h-hy)/e));vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `varying vec3 vW,vN;varying float vH,vR;uniform vec3 uSky2;${LICHT}
  void main(){vec3 D=vW-cameraPosition;float d=length(D);D/=d;vec3 N=normalize(vN);float s=texture2D(uStroke,vW.xz*.055+uTime*.002).r*.6+texture2D(uStroke,vW.xz*.19).r*.4-.5;s*=1.-smoothstep(60.,200.,d)*.7;
   vec3 S=normalize(uSun+vec3(0.,.2,0.));float l=dot(N,S)*1.10-.16+s*.50+vH*.075;float a=smoothstep(.10,.88,l),hi=smoothstep(.80,1.10,l);
   vec3 sch=mix(uShade*1.05+uAmb*1.4,uSky2,.42);vec3 li=mix(uSunCol,vec3(dot(uSunCol,vec3(.36,.36,.28))),.30)*.93+uFogSun*.06;vec3 c=mix(sch,li,a);c=mix(c,li*1.07,hi*.55);c=mix(c,c*.90+uShade*.06,vR*.6);gl_FragColor=vec4(luft(lichter(vec3(.8),N,vW,s,c),vW+vec3(0.,40.,0.)),.02);}` });
// ---------- Wasser, Eis und Lava ----------
export const wasser = () => mat({ trans: true, u: { uLava: { value: 0 } },
  v: `attribute float aT;varying float vT;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vT=aT;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying float vT;varying vec3 vW;${LICHT}uniform vec3 uSky1,uSky2,uSky3;uniform float uLava;
  void main(){float t=uTime*(uLava>.5?.18:uLava<-.5?0.:.6);vec2 q=vW.xz;vec2 a=q*vec2(.10,.17)+vec2(t*.05,t*.03),b=q*vec2(.13,.09)+vec2(-t*.04,t*.05)+.37;vec3 s=mix(texture2D(uStroke,a).rgb,texture2D(uStroke,b).rgb,.5);float s2=texture2D(uStroke,a*2.6+.2).g;float sh=schatten(vW,vec3(0.,1.,0.),s.b);vec3 c;
   if(uLava>.5){float k=smoothstep(.36,.62,s.r*.7+s2*.3+.10*sin(uTime*.5+q.x));c=mix(vec3(.42,.12,.14),mix(vec3(1.5,.42,.14),vec3(1.9,1.05,.35),smoothstep(.55,.72,s.r)),k);float r=smoothstep(.20,.02,vT);c=mix(c,vec3(1.9,1.0,.36),r*.7);gl_FragColor=vec4(luft(c,vW),smoothstep(-.02,.03,vT));return;}
   if(uLava<-.5){c=mix(vec3(.62,.80,1.0),vec3(.92,.98,1.08),smoothstep(.44,.62,s.r));c=mix(c,vec3(.48,.66,.92),smoothstep(.10,.5,vT)*.5);c=mix(c,vec3(1.05),smoothstep(.02,.0,abs(s2-.5))*.5);c=malen(c,vec3(0.,1.,0.),vW,s,1.,.2);gl_FragColor=vec4(luft(c,vW),smoothstep(-.02,.04,vT)*.96);return;}
   vec3 tief=mix(uShade*vec3(.50,.86,1.12),uSky1*.80,.45),flach=mix(tief,vec3(.52,.78,.70)*uSunCol*.85,.5);c=mix(flach,tief,smoothstep(.02,.34,vT));c=mix(c,mix(uSky2,uSky3,.35),smoothstep(.50,.62,s.r)*.5);c=mix(c,c*.80,smoothstep(.45,.33,s.r)*.6);c=mix(c*vec3(.70,.70,.88),c,.4+.6*sh);c+=uSunCol*smoothstep(.62,.70,s2*.6+s.r*.4)*.35*sh;
   if(uLava>.1)c=mix(c,mix(vec3(.42,1.02,.98),vec3(.16,.62,.84),smoothstep(.02,.42,vT))*(.78+s.r*.42)*mix(uShade*1.25,uSunCol,sh),.62);
   float sch=smoothstep(.10,.02,vT+(s.r-.5)*.12)+smoothstep(.02,.0,abs(vT-.17-.03*sin(uTime*1.2+q.x*2.)+(s2-.5)*.12))*.5;c=mix(c,mix(uFog,vec3(1.),.45)*(.55+.45*sh),clamp(sch,0.,1.)*.8);c=lichter(vec3(.7),vec3(0.,1.,0.),vW,s2-.5,c);gl_FragColor=vec4(luft(c,vW),smoothstep(-.02,.03,vT)*mix(.82,.96,smoothstep(0.,.3,vT)));}` });
// ---------- Himmel ----------
export const himmel = () => mat({ side: THREE.BackSide, dw: false,
  v: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  f: `varying vec3 vD;uniform float uTime,uStars;uniform vec3 uSky1,uSky2,uSky3,uSun,uSunCol,uFog,uFogSun;uniform sampler2D uStroke;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.2)))*43758.5);}
  void main(){vec3 d=normalize(vD);float y=d.y,az=atan(d.x,d.z);float s=texture2D(uStroke,vec2(az*.4775,y*2.1)).r;vec3 S=normalize(vec3(uSun.x,uSun.y*.42,uSun.z));vec3 Sf=normalize(vec3(S.x,S.y*.25,S.z));float su=pow(clamp(dot(normalize(vec3(d.x,d.y*.4,d.z)),Sf),0.,1.),3.);
   vec3 c=mix(uSky3,uSky2,smoothstep(-.02,.26,y+(s-.5)*.05));c=mix(c,uSky1,smoothstep(.16,.78,y+(s-.5)*.10));c=mix(c,mix(c,uFogSun,.55),su*smoothstep(.55,.0,y));
   vec2 z=d.xz/(y*1.6+.22);float ci=texture2D(uStroke,vec2(z.x*.055+uTime*.0012,z.y*.24+z.x*.05)).r*.62+texture2D(uStroke,vec2(z.x*.13+uTime*.0018,z.y*.62)).g*.38;float ck=smoothstep(.55,.68,ci)*smoothstep(.03,.18,y)*smoothstep(1.05,.45,y);c=mix(c,mix(mix(uSky2,vec3(1.),.45),uSunCol*.92,.35),ck*.62*(1.-uStars*.55));
   c=mix(c,mix(uFog,uFogSun,su),smoothstep(.075,-.03,y));float sd=dot(d,S);c+=uSunCol*(pow(clamp(sd,1e-4,1.),220.)*.55+pow(clamp(sd,1e-4,1.),22.)*.20)*(1.-uStars*.55);float ra=.9984;c=mix(c,mix(vec3(1.35,1.28,1.08),vec3(1.12,1.10,1.02),step(.5,uStars)),smoothstep(ra-.0004,ra+.0002,sd));
   vec2 g=vec2(az*30.,y*40.),i=floor(g),f=fract(g)-.5;float r=h(i);if(r>.80&&uStars>.02){vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7;float gr=.04+.06*h(i+1.)*h(i+5.);c+=vec3(1.,.97,.92)*smoothstep(gr,.0,length(f-o))*uStars*(.55+.45*sin(uTime*1.6+r*90.))*smoothstep(.04,.35,y);}
   gl_FragColor=vec4(c,1.);}` });
// Ferne Berge
export const ferne = () => mat({ side: THREE.DoubleSide, v: `attribute float aH;varying vec3 vW;varying float vH;void main(){vec3 p=position;p.xz+=cameraPosition.xz;vW=p;vH=aH;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  f: `varying vec3 vW;varying float vH;uniform vec3 uShade,uFog,uFogSun,uSun,uSunCol,uSky2;uniform sampler2D uStrokeV;void main(){vec3 D=normalize(vW-cameraPosition);float a=atan(D.x,D.z);float s=texture2D(uStrokeV,vec2(a*2.2+vW.y*.012,vW.y*.010)).r;float su=pow(clamp(dot(normalize(vec3(D.x,0.,D.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.,1.),4.);vec3 f=mix(uFog,uFogSun,su);vec3 c=mix(uShade*1.05,uSky2,.42);c=mix(c,c*1.18+uSunCol*.10,smoothstep(.45,.65,s)*smoothstep(.2,.9,vH));c=mix(f,c,mix(.0,.62,smoothstep(.25,1.,vH)));gl_FragColor=vec4(c,1.);}` });
// ---------- Punkte: 0 Glut, 1 Blatt, 2 Ring, 3 Rauch, 4 Stern, 5 Tropfen ----------
export const punkte = () => mat({ trans: true, dw: false, u: { uPx: { value: 700 } }, blend: THREE.CustomBlending, v: `attribute vec4 iC;attribute vec2 iR;varying vec4 vC;varying vec2 vR;uniform float uPx;void main(){vec4 p=viewMatrix*vec4(position,1.);vC=iC;vR=iR;gl_Position=projectionMatrix*p;gl_PointSize=clamp(iR.x*uPx/max(.1,-p.z),1.,260.);}`,
  f: `varying vec4 vC;varying vec2 vR;uniform sampler2D uStroke;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),w=fract(vR.y)*6.283,art=floor(vR.y),a,add=1.;vec2 p=vec2(q.x*cos(w)-q.y*sin(w),q.x*sin(w)+q.y*cos(w));
   if(art<.5){a=exp(-r*r*5.)*.9-.02+smoothstep(.34,.14,r)*.9;add=.15;}else if(art<1.5){a=smoothstep(1.,.75,length(p*vec2(1.25,2.6))+(texture2D(uStroke,p*.2).r-.5)*.6);}else if(art<2.5){a=smoothstep(.16,.0,abs(r-.80))*.9;add=.2;}else if(art<3.5){a=smoothstep(1.,.35,r+(texture2D(uStroke,q*.16+fract(vR.y)).r-.5)*1.1)*.85;}else if(art<4.5){vec2 u=abs(p);a=smoothstep(.09,.0,u.x*u.y*2.2-.02+r*.05)*smoothstep(1.,.2,r);add=.1;}else{a=smoothstep(.62,.45,r);}
   a=clamp(a,0.,1.)*vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.rgb*a,a*add);}` });
// ---------- Zeichen auf dem Boden: Reichweite, Felder, Einschläge ----------
export const zeichen = (art) => mat({ trans: true, dw: false, blend: THREE.CustomBlending, side: THREE.DoubleSide, u: { uF: { value: new THREE.Color(1, .9, .6) }, uA: { value: 1 } },
  v: `varying vec2 vQ;varying vec3 vW;void main(){vQ=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z-=.0006*gl_Position.w;}`,
  f: `varying vec2 vQ;varying vec3 vW;uniform vec3 uF;uniform float uA,uTime;uniform sampler2D uStroke;void main(){float r=length(vQ),s=texture2D(uStroke,vW.xz*.16).r-.5,w=atan(vQ.y,vQ.x),a;
   ${art === 'kreis' ? 'float e=fwidth(r);a=smoothstep(.05,.0,abs(r-.975+s*.012))*(.55+.45*smoothstep(-.1,.2,s+sin(w*18.+uTime*.7)*.12))+smoothstep(1.,.98,r)*(.10+.12*r*r+s*.08);if(r>1.)discard;e;' : art === 'feld' ? 'vec2 q=abs(vQ);float m=max(q.x,q.y);a=smoothstep(.10,.02,abs(m-.88+s*.05))*.95+step(m,.88)*(.22+s*.15);if(m>.98)discard;' : 'a=smoothstep(1.,.55,r+s*.5)*(.65+s*.5);'}
   a*=uA;gl_FragColor=vec4(uF*a,a*${art === 'fleck' ? '1.' : '.45'});}` });
export const felder = () => mat({ trans: true, dw: false, blend: THREE.CustomBlending, side: THREE.DoubleSide, u: { uA: { value: 1 } },
  v: `attribute vec4 color;varying vec2 vQ;varying vec3 vW;varying vec4 vC;void main(){vQ=uv*2.-1.;vC=color;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.0005*gl_Position.w;}`,
  f: `varying vec2 vQ;varying vec3 vW;varying vec4 vC;uniform float uA,uTime;uniform sampler2D uStroke;void main(){float s=texture2D(uStroke,vW.xz*.16).r-.5;vec2 q=abs(vQ);float m=max(q.x,q.y);if(m>.96)discard;float a=smoothstep(.10,.02,abs(m-.86+s*.05))*.75+step(m,.86)*(.34+s*.22);a*=uA*vC.a*(.88+.12*sin(uTime*2.4+vW.x*.4+vW.z*.4));gl_FragColor=vec4(vC.rgb*a,a*.5);}` });
// Lichtstrahlen, Blitze, Ketten: Band zwischen zwei Punkten, zur Kamera gedreht
export const band = () => mat({ trans: true, dw: false, side: THREE.DoubleSide, blend: THREE.CustomBlending,
  v: `attribute vec4 iA,iB,iC;varying vec2 vQ;varying vec4 vC;varying float vL,vZ;uniform float uTime;void main(){vec3 a=iA.xyz,b=iB.xyz;float t=position.y;vec3 p=mix(a,b,t);vec3 d=normalize(b-a+1e-4),V=normalize(cameraPosition-p),R=normalize(cross(d,V));float L=distance(a,b);float z=iB.w;if(z>.01){float s=floor(uTime*22.)+iA.x;float n=fract(sin(floor(t*9.+.5)*12.9+s*78.2)*437.5)-.5,m=fract(sin(floor(t*9.+.5)*39.3+s*11.7)*437.5)-.5;float k=z*sin(3.1416*t);p+=R*n*k+cross(R,d)*m*k;}p+=R*position.x*iA.w;vQ=vec2(position.x,t);vC=iC;vL=L;vZ=z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  f: `varying vec2 vQ;varying vec4 vC;varying float vL,vZ;uniform sampler2D uStroke;uniform float uTime;void main(){float x=abs(vQ.x),s=texture2D(uStroke,vec2(vQ.y*vL*.08-uTime*.9,vQ.x*.2)).r;float a=smoothstep(1.,.25,x+(s-.5)*.7),k=smoothstep(.38,.10,x);vec3 c=mix(vC.rgb,vec3(1.5,1.45,1.35),k*.8);a*=vC.a;gl_FragColor=vec4(c*a,a*.35);}` });
void U;
