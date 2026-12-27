// Materialien der gemalten Welt
import * as THREE from 'three';
import { U, LICHT, WIND, TIEFE, mat } from './mat.js';
export const UW = { value: .5 };
// centroid: An Kanten zählt nur, was wirklich auf der Fläche liegt. Sonst entstehen dort einzelne falsch gefärbte Punkte.
const V0 = `centroid varying vec3 vW,vN;centroid varying vec3 vC;`;
export const SHADOWV = `${V0}varying vec2 vUv2;`;
export const boden = () => mat({ def: { GRUND: 1 },
  v: `attribute vec3 color;attribute vec4 aW;centroid varying vec4 vA;${V0}void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vA=aW;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `centroid varying vec4 vA;${V0}${LICHT}uniform vec3 uWeg,uFels2;
  void main(){fenster(vW);if(vA.w>.5&&vA.y>.5){float s=texture2D(uStrokeV,vec2(vW.x+vW.z,-vW.y-uTime*2.2)*vec2(.16,.07)).r;vec3 c=mix(uShade*vec3(.8,1.,1.15)+uFog*.2,mix(uFog,vec3(1.),.4),smoothstep(.36,.64,s));gl_FragColor=vec4(luft(c,vW),.3);return;}vec3 n=nrm(vN);vec3 s1=striche(vW,n,.115),s2=striche(vW+7.3,n,.31);vec3 st=mix(s1,s2,.4);vec3 c=vC;float ao=1.;
   float gross=texture2D(uStroke,vW.xz*.021).r;
   if(vA.w>.5){ // Fels
     float lagen=texture2D(uStrokeV,vec2(vW.x+vW.z,vW.y*1.6)*.06).g;
     c=mix(vC*.80,vC*1.22,smoothstep(.3,.7,s1.r*.7+lagen*.3));c=mix(c,uFels2,smoothstep(.55,.75,s2.g)*.35);
     if(vA.y>.15){vec2 g=vec2((vW.x+vW.z)*.40,vW.y*.98)+(s1.rg-.5)*.10;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float fu=smoothstep(.42,.48,max(f.x,f.y)),hz=fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5);c*=(.84+.32*hz)*mix(vec3(1.),vec3(.62,.58,.72),fu);}
     float haeng=(vA.y>.15?.02:.20)+.75*pow(texture2D(uStrokeV,vec2(vW.x+vW.z*1.3,3.)*.09).r,2.)+.25*(s2.r-.5);
     float gr=smoothstep(.06,-.06,vA.x-haeng);vec3 moos=mix(mix(vec3(.34,.42,.27),vC*1.12,smoothstep(.12,.16,min(vC.r-vC.b,(vC.r-vC.g)*2.))),vec3(.84,.86,.96),smoothstep(.13,.19,vC.b-vC.r))*(.75+.5*s2.r);c=mix(c,moos,gr);
     c=mix(c,moos*.9,smoothstep(.5,.0,vA.z+(s1.r-.5)*.9)*(vA.y>.15?.25:.75));
     ao=.55+.45*smoothstep(0.,1.5,vA.z);ao*=.75+.25*smoothstep(.15,.9,vA.x+gr);
   }else{
     float w=smoothstep(.42,.60,vA.y+(s1.r-.5)*.55+(s2.r-.5)*.3);
     c*=.86+.30*smoothstep(.35,.7,gross);float schnee=smoothstep(-.02,.07,min(vC.b-vC.r,vC.b-vC.g+.01)),sand=smoothstep(.04,.08,vC.r-vC.g);c=mix(c,c*mix(vec3(1.10,1.05,.82),vec3(.90,.95,1.02),max(schnee,sand*.0)),smoothstep(.52,.7,s1.g)*(.6-.35*sand));if(sand>.01){vec2 dq=vec2(vW.x*.8+vW.z*.35,vW.z*.9-vW.x*.3);float ri=texture2D(uStroke,vec2(dq.x*.07,dq.y*.42+texture2D(uStroke,vW.xz*.03).g*.5)).r;c*=1.+(smoothstep(.40,.62,ri)-.45)*.20*sand;}c=mix(c,c*vec3(.80,.92,1.06),smoothstep(.5,.3,s1.g)*.55);
     if(vA.w>.1){vec2 g=vW.xz*.62+(s1.rg-.5)*.13;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float fu=smoothstep(.41,.475,max(f.x,f.y)),hz=fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5),ka=smoothstep(.30,.46,gross+s2.r*.25);c=mix(c,c*(.80+.38*hz)*mix(vec3(1.),vec3(.62,.58,.70),fu),ka);}
     vec3 weg=mix(uWeg,vec3(.60,.62,.76),schnee)*(.86+.32*s2.r);c=mix(c,weg,w);float kante=smoothstep(.25,.45,vA.y+(s1.r-.5)*.5)*(1.-w);c*=1.-.22*kante;
     float fuss=clamp(vA.z-1.+(s1.r-.5)*.35*step(1.02,vA.z),0.,1.);c*=mix(vec3(1.),vec3(.36,.38,.66),fuss*.80);c*=1.+.30*smoothstep(.42,.04,vA.z+(s1.g-.5)*.12);
   }
   vec3 o=malen(c,n,vW,st,ao,.25);gl_FragColor=vec4(luft(o,vW),1.);}`,
  u: { uWeg: { value: new THREE.Color(.72, .60, .50) }, uFels2: { value: new THREE.Color(.62, .50, .62) } } });
export const halm = () => mat({ side: THREE.DoubleSide,
  v: `attribute vec4 iP;attribute vec4 iC;attribute float hoch;${V0}centroid varying float vH;uniform vec3 uHero;${LICHT.split('float unpackD')[0]}${WIND}
  void main(){float r=iP.w,sc=iC.w;vec3 p=position*sc;float c=cos(r),s=sin(r);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);vec3 w=iP.xyz+p;
   vec3 wi=wehen(iP.xyz,1.);w+=wi*.16*hoch*hoch*sc;vec2 d=w.xz-uHero.xz;float q=length(d);float k=smoothstep(.75,.1,q)*step(abs(w.y-uHero.y),1.2);w.xz+=d/max(q,.01)*k*.35*hoch;w.y-=k*.25*hoch*sc;
   vW=w;vN=normalize(vec3(wi.x*.25,1.,wi.z*.25)+normal*.16);vC=iC.rgb;vH=hoch;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `${V0}centroid varying float vH;${LICHT}void main(){vec3 n=nrm(vN);vec3 st=texture2D(uStroke,vW.xz*.12).rgb;vec3 c=vC*(.86+.36*vH);c=mix(c,c*vec3(1.12,1.07,.86),vH*vH*.6);vec3 o=malen(c,n,vW,st,.75+.25*vH,.25);gl_FragColor=vec4(luft(o,vW),.05);}` });
// Laub, Nadeln und Wolken: Kartenbüschel mit Kugelnormalen
export const laub = (karte, o = {}) => mat({ side: THREE.DoubleSide, u: { uKarte: { value: karte } }, def: o.wolke ? { WOLKE: 1 } : {},
  v: `attribute vec4 iP;attribute vec4 iN;attribute vec4 iC;varying vec2 vQ;centroid varying float vAO;${V0}${LICHT.split('float unpackD')[0]}${WIND}
  void main(){float a=iN.w*6.283;float v=floor(fract(iN.w*7.77)*4.);vec2 q=position.xy;vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));
   #ifndef WOLKE
   vec3 c=iP.xyz+wehen(iP.xyz,.07*iP.w);
   #else
   vec3 c=iP.xyz;
   #endif
   vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),O=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
   vec3 w=c+(R*r.x+O*r.y)*iP.w*smoothstep(1.6,5.4,distance(cameraPosition,c));vW=w;vN=normalize(iN.xyz+(R*r.x+O*r.y)*.55+vec3(0.,1e-4,0.));vC=iC.rgb;vAO=iC.w;vQ=vec2((q.x+.5+v)*.25,q.y+.5);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `varying vec2 vQ;centroid varying float vAO;${V0}${LICHT}uniform sampler2D uKarte;
  void main(){fenster(vW);vec4 t=texture2D(uKarte,vQ);if(t.a<.45)discard;vec3 n=nrm(vN);vec3 st=vec3(t.r,texture2D(uStroke,vW.xz*.05+vW.y*.04).g,t.r);vec3 c=vC;
   #ifdef WOLKE
   float nl=dot(n,uSun)*.6+n.y*.45;float l=smoothstep(-.05,.55,nl+(t.r-.5)*.55);vec3 o=mix(uShade*.75+uAmb*2.2+uFogHi*.35,uSunCol*.82+uFog*.22,l);o+=uRim*.5*smoothstep(.6,1.,nl+(t.r-.5)*.4);
   float d=distance(cameraPosition,vW);o=mix(o,uFog,smoothstep(uFogP.x*1.5,uFogP.y*2.2,d)*.75);gl_FragColor=vec4(o,1.);
   #else
   vec3 o=malen(c*(.80+.42*t.r),n,vW,st,.45+.55*vAO,.4);{float g=clamp(dot(normalize(vW-cameraPosition),uSun),0.,1.);o+=c*uSunCol*g*g*.25*vAO;}gl_FragColor=vec4(luft(o,vW),.12);
   #endif
  }` });
// Feste Dinge und Figuren (mit Knochen, wenn vorhanden)
const SK = `\n#include <skinning_pars_vertex>\n`;
export const ding = (o = {}) => mat({ side: o.side, def: o.def, u: { uTon: { value: new THREE.Color(1, 1, 1) }, uGlut: { value: 0 }, uGlutF: { value: new THREE.Color(1.6, 1.3, .8) }, uWarm: UW, uBlass: { value: 0 }, uZeit: { value: 0 } },
  v: `attribute vec3 color;${V0}varying vec3 vL;${SK}
  void main(){vec3 transformed=position;vec3 objectNormal=normal;
   #ifdef USE_SKINNING
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   #endif
   vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
   #endif
   w=modelMatrix*w;vW=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*n);vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `${V0}varying vec3 vL;${LICHT}uniform vec3 uTon,uGlutF;uniform float uGlut,uWarm,uBlass,uZeit;
  void main(){
   #ifndef FIGUR
   fenster(vW);
   #endif
   vec3 n=nrm(vN);
   #ifdef FIGUR
   vec3 st=mix(vec3(.5),striche(vL*3.,n,.35),.55);
   #else
   vec3 st=mix(striche(vW,n,.16),striche(vW+3.1,n,.42),.45);
   #endif
   vec3 c=vC*uTon;float gl2=max(max(c.r,max(c.g,c.b))-1.12,0.);vec3 o=malen(min(c,vec3(1.1)),n,vW,st,.72+.28*smoothstep(-.6,.5,n.y),1.);o=mix(o,c*(1.05+uWarm*.35),clamp(gl2*3.,0.,1.)*(.35+.65*uWarm));
   #ifdef FIGUR
   if(uBlass>.001){float kante=smoothstep(.0,.25,uBlass*1.5-.25-vL.y*.25+(st.r-.5)*.6);float g=dot(o,vec3(.3,.5,.2));vec3 b=mix(vec3(.62,.60,.86),vec3(.93,.92,1.02),smoothstep(.12,.75,g));b*=.42+.62*dot(uSunCol,vec3(.33));float fr=clamp(1.-dot(n,normalize(cameraPosition-vW)),0.,1.);fr*=fr;o=mix(o,b+fr*.25,kante);o+=vec3(1.3,1.,.5)*smoothstep(.0,.5,kante)*smoothstep(1.,.5,kante)*step(uBlass,.98);}
   #endif
   o=mix(o,uGlutF,uGlut);
   #ifdef ZART
   gl_FragColor=vec4(luft(o*1.10,vW),.5);
   #else
   gl_FragColor=vec4(luft(o,vW),1.);
   #endif
  }` });
export const tusche = (dick = .011, def) => mat({ def: def || { TUSCHE: 1 }, side: THREE.BackSide, u: { uDick: { value: dick } },
  v: `uniform float uDick;varying vec3 vW;${SK}
  void main(){vec3 transformed=position;vec3 objectNormal=normal;
   #ifdef USE_SKINNING
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   #endif
   vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
   #endif
   w=modelMatrix*w;n=normalize(mat3(modelMatrix)*n);float d=distance(cameraPosition,w.xyz);w.xyz+=n*uDick*(.55+.045*d)*(.75+.5*sin(position.x*9.+position.y*7.));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;if(dot(normal,normal)<.45)gl_Position=vec4(0.,0.,2.,1.);}`,
  f: `varying vec3 vW;${LICHT}void main(){
   #ifndef FIGUR
   fenster(vW);
   #endif
   vec3 c=mix(vec3(.21,.12,.27),uShade*.45,.35);gl_FragColor=vec4(luft(c,vW),1.);}` });
export const auge = () => mat({ u: { uLid: { value: 0 }, uIris: { value: new THREE.Color(.45, .25, .2) }, uHaut: { value: new THREE.Color(.95, .8, .7) } },
  v: `attribute vec2 aE;varying vec2 vE;${V0}${SK}
  void main(){vec3 transformed=position;vec3 objectNormal=normal;
   #ifdef USE_SKINNING
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   #endif
   vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vE=aE;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec2 vE;${V0}${LICHT}uniform float uLid;uniform vec3 uIris,uHaut;
  void main(){vec2 e=vE;vec3 dunkel=vec3(.10,.06,.15);vec3 c=mix(dunkel,uIris,smoothstep(.15,-.85,e.y)*smoothstep(1.,.6,length(e))*.85);
   c=mix(c,vec3(1.),smoothstep(.34,.26,length((e-vec2(-.30,.36))*vec2(1.,.9))));c=mix(c,vec3(.95,.93,1.),smoothstep(.17,.11,length(e-vec2(.32,-.36)))*.85);
   float l=smoothstep(.04,-.04,e.y-(1.05-2.1*max(uLid,0.)));if(uLid<-.01){l=smoothstep(.20,.12,abs(e.y-(.34-e.x*e.x*.95)))*smoothstep(1.02,.90,abs(e.x));c=dunkel;}vec3 st=vec3(.5);vec3 h=malen(uHaut,nrm(vN),vW,st,1.,.3);c=mix(h,c*(.55+.45*uSunCol),l);gl_FragColor=vec4(luft(c,vW),1.);}` });
export const wasser = () => mat({ trans: true,
  v: `attribute float aT;attribute vec2 aFl;varying float vT;varying vec2 vF;${V0}void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=vec3(0.,1.,0.);vT=aT;vF=aFl;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying float vT;varying vec2 vF;${V0}${LICHT}uniform vec3 uSky1,uSky2,uSky3;
  void main(){vec3 V=normalize(cameraPosition-vW);vec2 fl=vF;float t=uTime*.62;
   vec2 q=vW.xz;vec2 a=q*vec2(.055,.16)-fl*fract(t)*.15,b=q*vec2(.055,.16)-fl*fract(t+.5)*.15+.37;float m=abs(fract(t)*2.-1.);
   float s=mix(texture2D(uStroke,a).r,texture2D(uStroke,b).r,m);float s2=mix(texture2D(uStroke,a*2.3+.2).g,texture2D(uStroke,b*2.3+.2).g,m);
   float sh=schatten(vW,vec3(0.,1.,0.),s);
   vec3 tief=mix(uShade*vec3(.62,.82,1.05),uSky1*.75,.45);vec3 flach=mix(tief,vec3(.55,.68,.62)*uSunCol*.8,.45);
   vec3 c=mix(flach,tief,smoothstep(.05,.7,vT));c=mix(c,mix(uSky2,uSky3,.35),smoothstep(.50,.62,s)*.55);c=mix(c,c*.78,smoothstep(.45,.33,s)*.6);
   c=mix(c*vec3(.70,.70,.88),c,.4+.6*sh);
   float glanz=smoothstep(.66,.74,s2*.6+s*.4);c+=uSunCol*glanz*.35*sh;
   float sch=smoothstep(.16,.06,vT+(s-.5)*.22)+smoothstep(.02,.0,abs(vT-.24-.05*sin(uTime*1.2+vW.x*2.)+(s2-.5)*.2))*.5;c=mix(c,mix(uFog,vec3(1.),.35)*(.55+.45*sh),clamp(sch,0.,1.)*.8);
   for(int i=0;i<6;i++){float d=distance(uL[i].xyz,vW);float f=max(0.,1.-d/uL[i].w);c+=uLC[i]*f*f*(.25+.6*smoothstep(.5,.6,s2));}
   gl_FragColor=vec4(luft(c,vW),smoothstep(-.01,.05,vT)*mix(.80,.96,smoothstep(0.,.6,vT)));}` });
export const fall = () => mat({ trans: true, side: THREE.DoubleSide,
  v: `varying vec2 vQ;${V0}void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vQ=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec2 vQ;${V0}${LICHT}uniform vec3 uSky1,uSky2;void main(){float s=texture2D(uStrokeV,vec2(vW.x+vW.z,vQ.y*2.2-uTime*1.1)*vec2(.22,.16)).r,s2=texture2D(uStrokeV,vec2(vW.x+vW.z,vQ.y*2.2-uTime*1.7)*vec2(.5,.2)+.3).r;
   vec3 c=mix(uShade*vec3(.8,1.,1.15)+uSky1*.18,mix(uFog,vec3(1.),.45),smoothstep(.40,.62,s*.6+s2*.4+vQ.y*.10-.02));float r=min(vQ.x,1.-vQ.x);float a=smoothstep(.0,.10,r+(s-.5)*.16);gl_FragColor=vec4(luft(c,vW),a*.93);}` });
export const himmel = () => mat({ side: THREE.BackSide, dw: false,
  v: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  f: `varying vec3 vD;uniform float uTime,uStars;uniform vec3 uSky1,uSky2,uSky3,uSun,uSunCol,uFog;uniform sampler2D uStroke;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.2)))*43758.5);}
  void main(){vec3 d=normalize(vD);float y=d.y;vec2 q=vec2(atan(d.x,d.z),y);float s=texture2D(uStroke,vec2(q.x*.47746,y*2.4)).r,s2=texture2D(uStroke,vec2(q.x*.31831+uTime*.0015,y*5.+q.x*.31831)).g;
   vec3 c=mix(uSky3,uSky2,smoothstep(-.02,.13,y+(s-.5)*.05));c=mix(c,uSky1,smoothstep(.10,.62,y+(s-.5)*.12));c=mix(c,mix(uSky2,vec3(1.),.35),smoothstep(.58,.70,s2)*smoothstep(.03,.2,y)*smoothstep(.75,.3,y)*.45);
   c=mix(c,uFog,smoothstep(.02,-.10,y));vec3 S=normalize(uSun*vec3(1.,.28,1.));float sd=dot(d,S);c+=uSunCol*(pow(clamp(sd,1e-4,1.),60.)*.35+pow(clamp(sd,1e-4,1.),8.)*.12)*(1.-uStars*.6);c=mix(c,max(c,vec3(1.08,1.04,.96)),smoothstep(.9985,.9989,sd)*(1.-uStars));
   vec2 g=vec2(q.x*26.,y*34.),i=floor(g),f=fract(g)-.5;float r=h(i);if(r>.86){vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7;c+=smoothstep(.07+.05*h(i+1.),.0,length(f-o))*uStars*(.5+.5*sin(uTime*2.+r*90.))*smoothstep(.03,.3,y);}
   if(uStars>.02){vec3 M=vec3(-.415,.47,-.779);float md=dot(d,M);vec3 mx=normalize(cross(vec3(0.,1.,0.),M));vec2 mp=vec2(dot(d,mx),d.y-M.y)*13.;float mt=texture2D(uStroke,mp*.21+.3).r,mr=length(mp+vec2(mt-.5,.5-mt)*.05);float ms=smoothstep(1.02,.97,mr)*step(0.,md);
    c+=vec3(.62,.66,1.05)*(pow(clamp(md,1e-4,1.),160.)*.42+pow(clamp(md,1e-4,1.),16.)*.17)*uStars;vec3 mc=mix(vec3(1.05,1.0,.90),vec3(.80,.78,.96),smoothstep(.44,.66,mt+smoothstep(.2,1.,mp.x*.7-mp.y*.5)*.12));c=mix(c,mc,ms*uStars);}
   gl_FragColor=vec4(c,1.);}` });
// Was man beim Durchblick unter der Erde sieht: dunkle, gemalte Schichten statt eines Lochs
export const erdinneres = () => mat({ side: THREE.DoubleSide, v: `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  f: `varying vec3 vP;uniform sampler2D uStroke;uniform vec3 uShade;void main(){float s=texture2D(uStroke,vP.xz*.13).r,t=texture2D(uStroke,vP.xz*.05+vP.y*.1).g;vec3 c=mix(vec3(.17,.14,.30),vec3(.29,.24,.44),smoothstep(.35,.7,s*.6+t*.4));gl_FragColor=vec4(c*(.75+uShade*.4),1.);}` });
export const tiefe = (art, karte) => { const kopf = `${TIEFE}varying float vZ;`, o = { side: THREE.DoubleSide };
  if (art === 'laub') return mat({ ...o, u: { uKarte: { value: karte }, uLR: { value: new THREE.Vector3(1, 0, 0) }, uLU: { value: new THREE.Vector3(0, 1, 0) } }, v: `attribute vec4 iP;attribute vec4 iN;varying vec2 vQ;varying float vZ;uniform float uTime;${WIND}void main(){float v=floor(fract(iN.w*7.77)*4.);vec2 q=position.xy;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),O=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 w=iP.xyz+wehen(iP.xyz,.07*iP.w)+(R*q.x+O*q.y)*iP.w*.92;vQ=vec2((q.x+.5+v)*.25,q.y+.5);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);vZ=gl_Position.z*.5+.5;}`, f: `${kopf}varying vec2 vQ;uniform sampler2D uKarte;void main(){if(texture2D(uKarte,vQ).a<.5)discard;gl_FragColor=packD(vZ);}` });
  return mat({ ...o, v: `varying float vZ;${SK}void main(){vec3 transformed=position;vec3 objectNormal=normal;
   #ifdef USE_SKINNING
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   #endif
   vec4 w=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;
   #endif
   gl_Position=projectionMatrix*viewMatrix*modelMatrix*w;vZ=gl_Position.z*.5+.5;}`, f: `${kopf}void main(){gl_FragColor=packD(vZ);}` }); };
const kugel = (() => { const s = new THREE.SphereGeometry(1, 16, 12), p = s.attributes.position, a = []; for (let i = 0; i < p.count; i++) a.push(p.getX(i), p.getY(i)); s.setAttribute('aE', new THREE.Float32BufferAttribute(a, 2)); return s; })();
export function augen(m, o = {}) { const E = auge(), L = []; E.uniforms.uIris.value.setRGB(...(m.iris || [.45, .25, .2])); E.uniforms.uHaut.value.setRGB(...(m.haut || [.9, .8, .7])); for (const e of m.aug) for (const s of e.ein ? [1] : [1, -1]) { const k = new THREE.Mesh(kugel, E); k.scale.set(...e.r); k.position.set(e.p[0] * s, e.p[1], e.p[2]); k.rotation.set(-(e.k || 0), e.n * s, 0, 'YXZ'); k.userData.auge = 1; if (o.versatz) k.position.sub(o.versatz); L.push(k); } return L; }
