// Der gemalte Stil: gemeinsame Werte, Farbstimmungen und Licht für alle Oberflächen
import * as THREE from 'three';
const C = (r = 0, g = 0, b = 0) => ({ value: new THREE.Color(r, g, b) }), V4 = (a, b, c, d) => ({ value: new THREE.Vector4(a, b, c, d) });
export const LICHTER = 10;
export const U = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.5, .7, .3).normalize() }, uSunCol: C(), uShade: C(), uAmb: C(), uRim: C(), uFog: C(), uFogSun: C(), uFogHi: C(), uFogP: V4(60, 700, 6, .05), uFam: C(), uFamK: { value: .2 },
  uSky1: C(), uSky2: C(), uSky3: C(), uStars: { value: 0 }, uWind: { value: 1 }, uWarm: { value: 0 },
  uStroke: { value: null }, uStrokeV: { value: null }, uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowOn: { value: 1 }, uWolkS: { value: 1 },
  uL: { value: Array.from({ length: LICHTER }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLC: { value: Array.from({ length: LICHTER }, () => new THREE.Color(0, 0, 0)) },
};
export const WIND = /* glsl */`uniform float uWind;
vec4 wehen(vec3 w){float t=uTime;float boe=sin(w.x*.11+w.z*.08-t*.9)*.5+.5;boe*=boe;float a=sin(w.x*.6+w.z*.4-t*1.7)*.35+.35*sin(w.x*1.3-w.z*.9-t*2.9)*.5+boe*1.15+.18;return vec4(vec3(a,0.,a*.45)*uWind,boe);}
`;
export const LICHT = /* glsl */`
uniform float uTime,uFamK,uShadowOn,uWolkS,uWarm;uniform vec3 uSun,uSunCol,uShade,uAmb,uRim,uFog,uFogSun,uFogHi,uFam;uniform vec4 uFogP;
uniform sampler2D uStroke,uStrokeV;uniform highp sampler2DShadow uShadow;uniform mat4 uShadowM;uniform vec4 uL[${LICHTER}];uniform vec3 uLC[${LICHTER}];
vec3 gSch=vec3(1.);
vec3 nrm(vec3 v){return v*inversesqrt(max(dot(v,v),1e-7));}
float schatten(vec3 w,vec3 n,float br){
  float wo=mix(1.,.45+.55*smoothstep(.40,.56,texture2D(uStroke,w.xz*.0042+vec2(uTime*.0030,uTime*.0012)).r*.7+.3*texture2D(uStroke,w.xz*.013+uTime*.002).r),uWolkS);
  vec4 p=uShadowM*vec4(w+n*.05,1.);vec3 q=p.xyz*.5+.5;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.||uShadowOn<.01)return wo;
  float s=0.;vec2 o=(vec2(br,fract(br*7.3))-.5)*.0016;for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*.0010+o;s+=texture(uShadow,vec3(q.xy+d,q.z-.0011));}
  vec2 e=min(q.xy,1.-q.xy);return min(wo,mix(1.,s*.25,uShadowOn*smoothstep(.01,.08,min(e.x,e.y))));
}
vec3 striche(vec3 w,vec3 n,float s){vec3 a=n*n;a*=a;a/=max(a.x+a.y+a.z,1e-4);return texture2D(uStroke,w.xz*s).rgb*a.y+texture2D(uStrokeV,vec2(w.x,-w.y)*s).rgb*a.z+texture2D(uStrokeV,vec2(w.z,-w.y)*s).rgb*a.x;}
vec3 lichter(vec3 a,vec3 n,vec3 w,float k,vec3 c){vec3 lz=vec3(0.);for(int i=0;i<${LICHTER};i++){vec3 d=uL[i].xyz-w;float r=uL[i].w,q=length(d);if(q>r)continue;float f=1.-q/r;f*=f;f*=.45+.55*max(0.,dot(n,d/max(q,.01)));f=mix(f,smoothstep(.02,.5,f+k*.22)*.8,.55);lz+=uLC[i]*f;}
  lz=lz/(1.+max(lz.r,max(lz.g,lz.b))*.55);return c+(a*.92+.05)*lz*(1.05-.55*clamp(dot(c,vec3(.333)),0.,1.));}
vec3 malen(vec3 alb,vec3 n,vec3 w,vec3 st,float ao,float rimK){
  vec3 V=normalize(cameraPosition-w);float nl=dot(n,uSun),k=st.r-.5,sh=schatten(w,n,st.b);
  float l=smoothstep(-.10,.34,nl+k*.55)*smoothstep(.12,.78,sh+k*.34),hi=smoothstep(.60,.94,nl*sh+k*.5);
  vec3 a=alb*(1.+k*.34);a=mix(a,a*vec3(1.1,.96,1.06),(st.g-.5)*1.1);
  float lu=dot(a,vec3(.33,.45,.22));vec3 dark=mix(a,vec3(lu),.20)*uShade*gSch*1.06+uAmb*(.62+.45*n.y)*(.7+.9*lu);dark*=mix(vec3(.64,.60,.84),vec3(1.),ao);dark=max(vec3(0.),mix(vec3(dot(dark,vec3(.3,.45,.25))),dark,1.18));
  vec3 c=mix(dark,a*uSunCol,l*mix(.72,1.,ao));c+=a*uSunCol*hi*.20;
  float fr=clamp(1.-dot(n,V),0.,1.);fr*=fr*fr;c+=uRim*fr*rimK*(.35+.65*l)*(.7+.6*st.r);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*uFam*1.9,uFamK);
  return lichter(a,n,w,k,c);
}
vec3 luft(vec3 c,vec3 w){
  vec3 D=w-cameraPosition;float d=length(D);D/=max(d,.01);
  float f=1.-exp(-pow(max(d-uFogP.x,0.)/uFogP.y,1.25));float su=pow(clamp(dot(normalize(D+vec3(0.,-D.y*.7,0.)),normalize(vec3(uSun.x,uSun.y*.25,uSun.z))),0.,1.),5.);
  vec3 fc=mix(uFog,uFogSun,su);float m=clamp((uFogP.z-w.y)*uFogP.w,0.,1.);
  c=mix(c,mix(uFogHi,fc,.35),m*m*.92);return mix(c,fc,clamp(f,0.,.985));
}
`;
export function mat(o) { return new THREE.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, vertexShader: o.v, fragmentShader: o.f, side: o.side ?? THREE.FrontSide, transparent: !!o.trans, depthWrite: o.dw ?? true, depthTest: o.dt ?? true, blending: o.blend ?? THREE.NormalBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, defines: o.def || {} }); }
// ---------- Tageszeiten ----------
const T = (o) => ({ rim: [.46, .41, .34], stars: 0, famK: .10, strahl: .5, warm: 0, wolk: .8, ...o });
export const STIMMUNG = {
  morgen: T({ sun: [1.14, .98, .80], shade: [.55, .52, .74], amb: [.12, .11, .18], fog: [.92, .84, .85], fogSun: [1.06, .94, .74], fogHi: [.93, .87, .92], fam: [.62, .55, .56], famK: .10, sky: [[.42, .62, .76], [.78, .84, .83], [1.02, .91, .72]], dir: [-.66, .54, .42], strahl: .5, warm: .3 }),
  tag: T({ sun: [1.14, 1.06, .91], shade: [.56, .56, .74], amb: [.12, .125, .19], fog: [.78, .85, .94], fogSun: [.98, .95, .86], fogHi: [.88, .92, .99], fam: [.56, .56, .54], famK: .04, sky: [[.26, .52, .80], [.56, .77, .92], [.92, .93, .88]], dir: [-.50, .78, .42], strahl: .2, warm: 0 }),
  gold: T({ sun: [1.20, .99, .70], shade: [.57, .49, .71], amb: [.125, .105, .175], rim: [.56, .43, .27], fog: [.92, .79, .76], fogSun: [1.12, .92, .58], fogHi: [.95, .83, .84], fam: [.62, .53, .47], famK: .10, sky: [[.34, .57, .75], [.80, .80, .72], [1.06, .84, .52]], dir: [.70, .48, .34], strahl: .6, warm: .6 }),
  daemmer: T({ sun: [1.06, .76, .70], shade: [.48, .42, .72], amb: [.115, .095, .20], rim: [.52, .36, .40], fog: [.64, .54, .73], fogSun: [1.0, .68, .58], fogHi: [.70, .60, .80], fam: [.50, .43, .60], famK: .16, sky: [[.25, .29, .54], [.53, .48, .70], [1.0, .68, .58]], stars: .35, dir: [.76, .40, .26], strahl: .5, warm: 1, wolk: .4 }),
  nacht: T({ sun: [.64, .68, 1.06], shade: [.32, .33, .62], amb: [.085, .085, .175], rim: [.34, .36, .62], fog: [.34, .34, .60], fogSun: [.50, .48, .76], fogHi: [.44, .43, .70], fam: [.40, .40, .66], famK: .20, sky: [[.075, .095, .235], [.20, .22, .45], [.52, .42, .60]], stars: 1, dir: [-.48, .70, .36], strahl: .3, warm: 1, wolk: .4 }),
};
// Länder färben die Tageszeit um
export const LANDFARBE = {
  gruenmark: {}, herbstforst: { sun: [1.05, .98, .90], shade: [.98, .94, 1.0], fog: [1.06, .94, .86] }, frostmark: { sun: [.95, 1.0, 1.08], shade: [.94, 1.04, 1.12], fog: [.94, 1.02, 1.08] }, glutfels: { sun: [1.06, .94, .84], shade: [1.02, .90, .94], fog: [1.08, .82, .72] }, bucht: { sun: [1.06, 1.03, .96], shade: [.98, 1.02, 1.06], fog: [.94, 1.05, 1.08] }, sternenhain: { sun: [.92, 1.06, 1.12], shade: [1.0, 1.10, 1.12], fog: [.94, 1.02, 1.12] },
};
export function mischeP(a, b, t) { const o = {}; for (const k in a) { const x = a[k], y = b[k] ?? x; o[k] = Array.isArray(x) ? x.map((v, i) => (Array.isArray(v) ? v.map((q, j) => q + (y[i][j] - q) * t) : v + (y[i] - v) * t)) : x + (y - x) * t; } return o; }
export function faerbe(p, land) { const f = LANDFARBE[land] || {}, o = { ...p }, m = (a, b) => (b ? a.map((v, i) => v * b[i]) : a); o.sun = m(p.sun, f.sun); o.shade = m(p.shade, f.shade); for (const k of ['fog', 'fogSun', 'fogHi']) o[k] = m(p[k], f.fog); return o; }
export function setzeStimmung(p) { const s = (u, a) => u.value.setRGB(a[0], a[1], a[2]); s(U.uSunCol, p.sun); s(U.uShade, p.shade); s(U.uAmb, p.amb); s(U.uRim, p.rim); s(U.uFog, p.fog); s(U.uFogSun, p.fogSun); s(U.uFogHi, p.fogHi); s(U.uFam, p.fam); U.uFamK.value = p.famK; s(U.uSky1, p.sky[0]); s(U.uSky2, p.sky[1]); s(U.uSky3, p.sky[2]); U.uStars.value = p.stars; U.uSun.value.set(...p.dir).normalize(); U.uWolkS.value = p.wolk; U.uWarm.value = p.warm; }
