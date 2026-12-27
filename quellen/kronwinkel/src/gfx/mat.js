// Gemeinsame Beleuchtung im Gouache-Look: zwei Tonstufen mit Pinselkante, violette Schatten, Luftperspektive
import * as THREE from 'three';
export const U = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.5, .7, .3).normalize() }, uSunCol: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uRim: { value: new THREE.Color() },
  uFog: { value: new THREE.Color() }, uFogHi: { value: new THREE.Color() }, uFogP: { value: new THREE.Vector4(18, 90, -2, .12) }, uFam: { value: new THREE.Color() }, uFamK: { value: .3 },
  uStroke: { value: null }, uStrokeV: { value: null }, uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowOn: { value: 1 },
  uL: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLC: { value: Array.from({ length: 6 }, () => new THREE.Color(0, 0, 0)) },
  uHero: { value: new THREE.Vector3() }, uWind: { value: 1 }, uSky1: { value: new THREE.Color() }, uSky2: { value: new THREE.Color() }, uSky3: { value: new THREE.Color() }, uStars: { value: 0 }, uFahlT: { value: null }, uFahlB: { value: new THREE.Vector4(0, 0, 1, 1) }, uHeldS: { value: new THREE.Vector4(0, 0, 100, 0) }, uCut: { value: 0 }, uCutY: { value: 0 }, uBunt: { value: new THREE.Vector4(0, 0, 0, 0) }, uNass: { value: 0 },
};
export const LICHT = /* glsl */`
uniform float uTime,uFamK,uShadowOn;uniform vec3 uSun,uSunCol,uShade,uAmb,uRim,uFog,uFogHi,uFam;uniform vec4 uFogP;
uniform sampler2D uStroke,uStrokeV,uShadow;uniform mat4 uShadowM;uniform vec4 uL[6];uniform vec3 uLC[6];uniform sampler2D uFahlT;uniform vec4 uFahlB,uHeldS,uBunt;uniform float uCut,uCutY;
vec3 nrm(vec3 v){return v*inversesqrt(max(dot(v,v),1e-7));}
float unpackD(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
// Sichtfenster: was zwischen Kamera und Figur steht, wird körnig durchsichtig
void fenster(vec3 w){if(uCut<.01||w.y<uCutY)return;float d=distance(cameraPosition,w);
#ifdef TUSCHE
if(d>uHeldS.w+3.)return; // Die dunkle Umrisshülle liegt HINTER dem Ding: ohne das bliebe sie als schwarzer Fleck stehen
#else
if(d>uHeldS.w-1.3)return;
#endif
float q=length((gl_FragCoord.xy-uHeldS.xy)*vec2(1.,.85))/uHeldS.z+(texture2D(uStroke,(gl_FragCoord.xy-uHeldS.xy)/uHeldS.z*.21).r-.5)*.34;float a=uCut*(1.-smoothstep(.76,.86,q));
#ifdef GRUND
a*=.66;
#endif
ivec2 b=ivec2(gl_FragCoord.xy)&3;int k=b.x+b.y*4;float m=float((k*7+(b.y&1)*5)&15)/16.;if(a>m+.03)discard;}
float schatten(vec3 w,vec3 n,float br){
  vec4 p=uShadowM*vec4(w+n*.09,1.);vec3 q=p.xyz*.5+.5;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;
  float s=0.;vec2 o=(vec2(br,fract(br*7.3))-.5)*.0016;
  for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*.0011+o;s+=step(q.z-.0016,unpackD(texture2D(uShadow,q.xy+d)));}
  vec2 e=min(q.xy,1.-q.xy);return mix(1.,s*.25,uShadowOn*smoothstep(.01,.12,min(e.x,e.y)));
}
// weiche Dreiflächen-Abtastung der Pinselstriche
vec3 striche(vec3 w,vec3 n,float s){vec3 a=n*n;a*=a;a/=max(a.x+a.y+a.z,1e-4);return texture2D(uStroke,w.xz*s).rgb*a.y+texture2D(uStrokeV,vec2(w.x,-w.y)*s).rgb*a.z+texture2D(uStrokeV,vec2(w.z,-w.y)*s).rgb*a.x;}
vec3 malen(vec3 alb,vec3 n,vec3 w,vec3 st,float ao,float rimK){
  vec3 V=normalize(cameraPosition-w);float nl=dot(n,uSun),k=(st.r-.5);
  float sh=schatten(w,n,st.b);
  float l=smoothstep(-.10,.30,nl+k*.55)*smoothstep(.15,.75,sh+k*.35);
  float hi=smoothstep(.62,.92,nl*sh+k*.5);
  vec3 a=alb*(1.+k*.34);a=mix(a,a*vec3(1.1,.96,1.06),(st.g-.5)*1.1);
  vec3 dark=a*uShade+uAmb*(.55+.45*n.y)*(.6+.8*dot(a,vec3(.333)));dark*=mix(vec3(.62,.58,.80),vec3(1.),ao);
  vec3 c=mix(dark,a*uSunCol,l*mix(.75,1.,ao));c+=a*uSunCol*hi*.22;
  float fr=clamp(1.-dot(n,V),0.,1.);fr*=fr*fr;c+=uRim*fr*rimK*(.35+.65*l)*(.7+.6*st.r);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*uFam*1.9,uFamK);
  vec3 lz=vec3(0.);for(int i=0;i<6;i++){vec3 d=uL[i].xyz-w;float r=uL[i].w,q=length(d);float f=max(0.,1.-q/r);f*=f;float ln=.45+.55*max(0.,dot(n,d/max(q,.01)));f*=ln;f=mix(f,smoothstep(.02,.5,f+k*.22)*.8,.55)*step(q,r);lz+=uLC[i]*f;}
  lz=lz/(1.+max(lz.r,max(lz.g,lz.b))*.55);c+=(a*.92+.05)*lz*(1.05-.55*clamp(dot(c,vec3(.333)),0.,1.));
  return c;
}
vec3 luft(vec3 c,vec3 w){
  float d=distance(cameraPosition,w);float f=smoothstep(uFogP.x,uFogP.y,d);f=f*f*.4+f*.6;
  vec4 fa=texture2D(uFahlT,(w.xz-uFahlB.xy)*uFahlB.zw);float f0=fa.r;fa.r*=smoothstep(uBunt.z*.45,uBunt.z+.01,length(w.xz-uBunt.xy)+(texture2D(uStroke,w.xz*.31).r-.5)*2.2);float kb=(f0-fa.r)*step(.4,f0);
#ifdef FIGUR
kb*=.3;
#endif
float gl=dot(c,vec3(.32,.5,.18));c=mix(c,gl*vec3(.99,.90,1.30)*.94+vec3(.045,.035,.075),fa.r*.90);c=mix(c,(c*.72+gl*.34)*vec3(1.42,1.08,.62),kb*.72);c+=vec3(1.5,1.1,.55)*fa.g*(.25+gl);
  float h=clamp((uFogP.z-w.y)*uFogP.w,0.,1.);vec3 fc=mix(uFog,uFogHi,clamp(h,0.,1.));
  return clamp(mix(c,fc,clamp(max(f*.92,h),0.,1.)),vec3(0.),vec3(40.));
}
`;
export const WIND = /* glsl */`uniform float uWind;vec3 wehen(vec3 w,float k){float t=uTime;float a=sin(w.x*.35+w.z*.22+t*1.3)+.5*sin(w.x*.9-w.z*.7+t*2.3);return vec3(a*.6+.35,0.,a*.25)*k*uWind;}`;
const alle = [];
export function mat(o) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, vertexShader: o.v, fragmentShader: o.f, side: o.side ?? THREE.FrontSide, transparent: !!o.trans, depthWrite: o.dw ?? true, vertexColors: false, blending: o.blend ?? THREE.NormalBlending, defines: o.def || {} });
  alle.push(m); return m;
}
// Tiefenbild für den Schattenwurf
export const TIEFE = `vec4 packD(float v){vec4 e=vec4(1.,255.,65025.,16581375.)*v;e=fract(e);e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}`;
const T = (o) => ({ rim: [.45, .40, .34], stars: 0, fp: [34, 130, -4, .10], famK: .16, strahl: .10, warm: .5, ...o });
export const pal = {
  morgen: T({ sun: [1.10, .96, .84], shade: [.50, .50, .76], amb: [.12, .11, .18], fog: [.90, .84, .84], fogHi: [.80, .74, .84], fam: [.62, .55, .58], sky: [[.46, .62, .80], [.86, .82, .84], [1.0, .84, .74]], dir: [-.60, .74, .30], strahl: .16, warm: .4 }),
  tag: T({ sun: [1.13, 1.03, .88], shade: [.54, .55, .78], amb: [.12, .12, .18], fog: [.80, .86, .92], fogHi: [.82, .82, .92], fam: [.56, .56, .54], famK: .10, sky: [[.30, .56, .82], [.66, .82, .92], [.96, .93, .86]], dir: [-.60, .74, .30], strahl: .05, warm: .15 }),
  gold: T({ sun: [1.17, .98, .74], shade: [.54, .49, .74], amb: [.12, .105, .17], rim: [.52, .42, .28], fog: [.92, .81, .72], fogHi: [.82, .69, .76], fam: [.62, .53, .48], famK: .22, sky: [[.36, .60, .76], [.88, .82, .72], [1.0, .82, .58]], dir: [-.60, .74, .30], strahl: .13, warm: .6 }),
  daemmer: T({ sun: [.92, .66, .66], shade: [.36, .33, .60], amb: [.085, .075, .16], rim: [.52, .34, .36], fog: [.66, .52, .66], fogHi: [.60, .50, .70], fam: [.50, .42, .60], famK: .32, sky: [[.24, .27, .50], [.62, .50, .68], [1.0, .66, .56]], stars: .4, dir: [-.60, .74, .30], strahl: .08, warm: 1 }),
  nacht: T({ sun: [.70, .74, 1.08], shade: [.31, .33, .57], amb: [.07, .075, .15], rim: [.30, .32, .56], fog: [.36, .36, .60], fogHi: [.44, .42, .66], fam: [.40, .41, .64], famK: .33, sky: [[.09, .11, .25], [.30, .31, .54], [.70, .53, .62]], stars: 1, dir: [-.60, .74, .30], strahl: .07, warm: 1 }),
};
export const S = { ...JSON.parse(JSON.stringify(pal.gold)) };
export function mischeP(a, b, t) { const o = {}; for (const k in a) { const x = a[k], y = b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => (Array.isArray(v) ? v.map((q, j) => q + (y[i][j] - q) * t) : v + (y[i] - v) * t)) : x + (y - x) * t; } return o; }
export function stimmung(p) { Object.assign(S, p); const s = (u, a) => u.value.setRGB(...a); s(U.uSunCol, p.sun); s(U.uShade, p.shade); s(U.uAmb, p.amb); s(U.uRim, p.rim); s(U.uFog, p.fog); s(U.uFogHi, p.fogHi); s(U.uFam, p.fam); U.uFamK.value = p.famK; s(U.uSky1, p.sky[0]); s(U.uSky2, p.sky[1]); s(U.uSky3, p.sky[2]); U.uStars.value = p.stars; U.uSun.value.set(...p.dir).normalize(); U.uFogP.value.set(...p.fp); }
{ const d = new Uint8Array(4), t = new THREE.DataTexture(d, 1, 1); t.needsUpdate = true; U.uFahlT.value = t; }
