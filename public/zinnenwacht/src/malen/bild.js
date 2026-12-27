// Bildaufbau: Schatten, Szene, danach Lichtstrahlen, Glühen, Pinselkanten, Papier
import * as THREE from 'three'; import { U } from './stil.js';
export const GUETE = { // Stufen für verschiedene Geräte
  prachtvoll: { px: 2, msaa: 4, schatten: 4096, schattenJede: 1, gras: 1, pinsel: 1, umriss: 1, glanz: 1 },
  hoch: { px: 1.5, msaa: 4, schatten: 2048, schattenJede: 1, gras: .7, pinsel: 1, umriss: 1, glanz: 1 },
  mittel: { px: 1.2, msaa: 4, schatten: 1536, schattenJede: 2, gras: .4, pinsel: .9, umriss: 1, glanz: 1 },
  niedrig: { px: .9, msaa: 0, schatten: 1024, schattenJede: 3, gras: .18, pinsel: .6, umriss: 0, glanz: 0 },
};
export class Bild {
  constructor(canvas, o = {}) {
    THREE.ColorManagement.enabled = false; const r = this.r = new THREE.WebGLRenderer({ canvas, context: o.gl, depth: false, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.foto }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.info.autoReset = false;
    this.papier = o.papier; this.kamS = new THREE.OrthographicCamera(-20, 20, 20, -20, 1, 260); this.n = 0;
    const kl = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.b1 = kl(); this.b2 = kl(); this.g1 = kl(); this.g2 = kl(); this.rtE = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const v = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', m = (f, un) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
    this.hell = m('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*px;c+=clamp(texture2D(t,u+o).rgb,vec3(0.),vec3(3.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.90,1.45,l),1.);}', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.weich = m('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float w=.16*exp(-float(i*i)*.09)*1.05;c+=(texture2D(t,u+d*float(i)).rgb+texture2D(t,u-d*float(i)).rgb)*w;}gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
    // Lichtstrahlen: nur der freie Himmel leuchtet, von der Sonne weg verwischt
    this.himm = m('varying vec2 u;uniform sampler2D t,z;uniform vec2 sp;uniform float as;void main(){float d=texture2D(z,u).r;vec3 c=min(texture2D(t,u).rgb,vec3(1.6));float r=length((u-sp)*vec2(as,1.));float l=dot(c,vec3(.33));gl_FragColor=vec4(c*step(.99999,d)*smoothstep(.78,1.15,l)*smoothstep(.62,.0,r),1.);}', { t: { value: null }, z: { value: null }, sp: { value: new THREE.Vector2() }, as: { value: 1 } });
    this.strahl = m('varying vec2 u;uniform sampler2D t;uniform vec2 sp;uniform float k;void main(){vec2 d=(u-sp)*k/14.;vec3 c=vec3(0.);vec2 p=u;float w=1.,s=0.;for(int i=0;i<14;i++){c+=texture2D(t,clamp(p,vec2(0.),vec2(1.))).rgb*w;s+=w;w*=.93;p-=d;}gl_FragColor=vec4(c/s,1.);}', { t: { value: null }, sp: { value: new THREE.Vector2() }, k: { value: .3 } });
    this.ende = m(`varying vec2 u;uniform sampler2D t,z,g,gr,pa,uStroke;uniform vec2 px,nf,sp;uniform float tu,uTime,strahl,vig,as,pin,blitz,blende;uniform vec3 uFam,uSunCol,uFogSun,blendeF;
      float L(vec2 q){float d=texture2D(z,q).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
      void main(){vec2 sq=u*vec2(as,1.);vec3 s1=texture2D(uStroke,sq*2.3).rgb,s2=texture2D(uStroke,sq*5.1+.4).rgb;vec2 q=u+(vec2(s1.r+s2.g,s1.g+s2.r)-1.)*px*2.6*pin;
       float d=L(q);vec2 o=px*1.1;float a=L(q+vec2(o.x,0.)),b=L(q-vec2(o.x,0.)),c=L(q+vec2(0.,o.y)),e=L(q-vec2(0.,o.y));float k=max(max(a+b-2.*d,c+e-2.*d),0.);
       vec4 c4=texture2D(t,q);vec3 col=c4.rgb;float ink=smoothstep(.55,.98,c4.a)*smoothstep(.12,.7,k/(.30+d*.030))*(.35+.65*s1.r)*smoothstep(70.,18.,d)*tu;col=mix(col,col*vec3(.52,.42,.60),clamp(ink,0.,.7));
       col+=texture2D(g,u).rgb*.60;vec2 r=(u-sp)*vec2(as,1.);float w=atan(r.x,-r.y);float ba=texture2D(uStroke,vec2(w*.9+uTime*.003,.3)).r*.6+texture2D(uStroke,vec2(w*2.6-uTime*.004,.7)).r*.4;col+=texture2D(gr,u).rgb*strahl*(.35+1.3*smoothstep(.36,.62,ba));
       vec3 p=texture2D(pa,gl_FragCoord.xy/256.).rgb;col*=1.+(p.r-.5)*.075+(s2.b-.5)*.035*pin;
       float v=smoothstep(.42,1.05,length((u-.5)*vec2(1.05,1.)));col=mix(col,col*uFam*1.35,v*vig);col=mix(col,vec3(1.25,1.18,1.05),blitz);
       col=col/(1.+max(max(col.r,max(col.g,col.b))-.84,0.)*.72);
       if(blende>.001){float bw=texture2D(uStroke,sq*.55).r*.6+texture2D(uStroke,sq*1.7+.3).r*.25+(1.-u.x)*.15;col=mix(col,blendeF,smoothstep(bw-.08,bw+.08,blende*1.25-.10));}
       gl_FragColor=vec4(col,1.);}`,
      { t: { value: null }, z: { value: null }, g: { value: null }, gr: { value: null }, pa: { value: null }, uStroke: U.uStroke, uTime: U.uTime, uFam: U.uFam, uSunCol: U.uSunCol, uFogSun: U.uFogSun, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, sp: { value: new THREE.Vector2(.1, 1.1) }, tu: { value: 1 }, strahl: { value: 0 }, vig: { value: .5 }, as: { value: 1.7 }, pin: { value: 1 }, blitz: { value: 0 }, blende: { value: 0 }, blendeF: { value: new THREE.Color(.11, .085, .19) } });
    this.glatt = m(`varying vec2 u;uniform sampler2D t;uniform vec2 px;float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
      void main(){vec3 M=texture2D(t,u).rgb;float m=l(M),nw=l(texture2D(t,u+vec2(-px.x,px.y)).rgb),ne=l(texture2D(t,u+px).rgb),sw=l(texture2D(t,u-px).rgb),se=l(texture2D(t,u+vec2(px.x,-px.y)).rgb);float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.03,hi*.10)){gl_FragColor=vec4(M,1.);return;}
       vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,.0078125),k=1./(min(abs(d.x),abs(d.y))+r);d=clamp(d*k,vec2(-6.),vec2(6.))*px;d.y=-d.y;vec3 A=.5*(texture2D(t,u+d*(1./3.-.5)).rgb+texture2D(t,u+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,u-d*.5).rgb+texture2D(t,u+d*.5).rgb);float b=l(B);gl_FragColor=vec4(b<lo||b>hi?A:B,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.hell); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qk = new THREE.Camera(); this.setzeGuete(o.guete || 'hoch');
  }
  setzeGuete(n) {
    this.guete = n; const q = this.q = GUETE[n]; this.rtS?.dispose(); this.rt?.dispose();
    const dt = new THREE.DepthTexture(q.schatten, q.schatten, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter; this.rtS = new THREE.WebGLRenderTarget(q.schatten, q.schatten, { depthTexture: dt }); U.uShadow.value = dt; this.frisch = 1; this.r.setRenderTarget(this.rtS); this.r.clear(); this.r.setRenderTarget(null);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { samples: q.msaa, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.ende.uniforms.pin.value = q.pinsel; if (this.w) this.groesse(this.w, this.h, this.dpr);
  }
  groesse(w, h, dpr) { Object.assign(this, { w, h, dpr }); const p = Math.min(dpr, this.q.px), W = Math.max(2, Math.round(w * p)), H = Math.max(2, Math.round(h * p)); this.r.setPixelRatio(1); this.r.setSize(W, H, false); const s = this.r.domElement.style; s.width = w + 'px'; s.height = h + 'px'; this.rt.setSize(W, H); this.rtE.setSize(W, H); for (const b of [this.b1, this.b2, this.g1, this.g2]) b.setSize(Math.max(1, W >> 2), Math.max(1, H >> 2)); this.W = W; this.H = H; }
  pass(m, ziel) { this.qm.material = m; this.r.setRenderTarget(ziel); this.r.render(this.qs, this.qk); }
  schatten(sz, mitte, weite) {
    const k = this.kamS, S = U.uSun.value, t = weite * 2 / this.q.schatten; k.left = -weite; k.right = weite; k.top = weite; k.bottom = -weite; k.near = 1; k.far = 260; k.updateProjectionMatrix(); k.up.set(0, 0, -1); k.position.copy(mitte).addScaledVector(S, 130); k.lookAt(mitte); k.updateMatrixWorld(); const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); k.matrixWorld.extractBasis(X, Y, Z); const a = k.position.dot(X), b = k.position.dot(Y); k.position.addScaledVector(X, Math.round(a / t) * t - a).addScaledVector(Y, Math.round(b / t) * t - b); k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert(); U.uShadowM.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse);
    const L = []; sz.traverse((o) => { if (!o.isMesh && !o.isPoints) return; L.push(o, o.material, o.visible); const sm = o.userData.schatten; if (sm) o.material = sm; else o.visible = false; }); this.r.setRenderTarget(this.rtS); this.r.clear(); this.r.render(sz, k); for (let i = 0; i < L.length; i += 3) { L[i].material = L[i + 1]; L[i].visible = L[i + 2]; }
  }
  zeichne(sz, kam, o) { // o: {mitte, weite, spiegelY, ohne, strahl}
    const r = this.r, q = this.q; r.info.reset(); this.n++; if (o.mitte && (this.n % q.schattenJede === 0 || o.neu || this.frisch)) { this.frisch = 0; this.schatten(sz, o.mitte, o.weite || 46); }
    r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.render(sz, kam);
    const h = this.hell.uniforms; h.t.value = this.rt.texture; h.px.value.set(1.5 / this.W, 1.5 / this.H); this.pass(this.hell, this.b1); const we = this.weich.uniforms; we.t.value = this.b1.texture; we.d.value.set(5.5 / this.W, 0); this.pass(this.weich, this.b2); we.t.value = this.b2.texture; we.d.value.set(0, 5.5 / this.H); this.pass(this.weich, this.b1);
    const S = new THREE.Vector3().copy(U.uSun.value); S.y *= 1; S.multiplyScalar(500).add(kam.position).project(kam); const vorn = new THREE.Vector3(0, 0, -1).applyQuaternion(kam.quaternion).dot(U.uSun.value), sx = S.x * .5 + .5, sy = S.y * .5 + .5, e = this.ende.uniforms, st = Math.max(0, Math.min(1, (vorn - .15) * 2.2)) * (o.strahl ?? .5); e.sp.value.set(vorn > 0 ? sx : .1, vorn > 0 ? sy : 1.15); e.as.value = this.W / this.H;
    if (st > .01 && q.glanz) { const a = this.himm.uniforms; a.t.value = this.rt.texture; a.z.value = this.rt.depthTexture; a.sp.value.set(sx, sy); a.as.value = this.W / this.H; this.pass(this.himm, this.g1); const b = this.strahl.uniforms; b.sp.value.set(sx, sy); b.t.value = this.g1.texture; b.k.value = .30; this.pass(this.strahl, this.g2); b.t.value = this.g2.texture; b.k.value = .75; this.pass(this.strahl, this.g1); }
    e.strahl.value = q.glanz ? st : 0; e.gr.value = this.g1.texture; e.t.value = this.rt.texture; e.z.value = this.rt.depthTexture; e.g.value = this.b1.texture; e.pa.value = this.papier; const f = Math.max(1, this.H / 900); e.px.value.set(f / this.W, f / this.H); e.nf.value.set(kam.near, kam.far); this.pass(this.ende, this.rtE); this.glatt.uniforms.t.value = this.rtE.texture; this.glatt.uniforms.px.value.set(1 / this.W, 1 / this.H); this.pass(this.glatt, null);
  }
}
