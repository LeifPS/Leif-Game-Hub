// Bildaufbau: Schattenkarte, Szene, Nachbearbeitung (Tuschelinien, Glühen, Lichtbahnen, Papier)
import * as THREE from 'three';
import { U } from './mat.js';
export class Bild {
  constructor(canvas, o = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.foto }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; THREE.ColorManagement.enabled = false;
    this.sz = o.schatten || 2048; this.rtS = new THREE.WebGLRenderTarget(this.sz, this.sz, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); U.uShadow.value = this.rtS.texture; this.rtF = this.rtS.clone();
    this.kamS = new THREE.OrthographicCamera(-20, 20, 20, -20, 1, 120); this.werfer = []; this.skala = o.skala || 1; this.papier = o.papier;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { samples: o.msaa ?? 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    const kl = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); this.b1 = kl(); this.b2 = kl();
    const q = new THREE.PlaneGeometry(2, 2), v = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', m = (f, un) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
    this.hell = m('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*px;c+=clamp(texture2D(t,u+o).rgb,vec3(0.),vec3(3.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.82,1.5,l),1.);}', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.weich = m('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float w=.16*exp(-float(i*i)*.09)*1.05;c+=(texture2D(t,u+d*float(i)).rgb+texture2D(t,u-d*float(i)).rgb)*w;}gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.ende = m(`varying vec2 u;uniform sampler2D t,z,g,pa,uStroke;uniform vec2 px,nf,sp;uniform float tu,uTime,strahl,vig;uniform vec3 uFam,uSunCol;
      float L(vec2 q){float d=texture2D(z,q).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
      void main(){float d=L(u);vec2 o=px*1.15;float a=L(u+vec2(o.x,0.)),b=L(u-vec2(o.x,0.)),c=L(u+vec2(0.,o.y)),e=L(u-vec2(0.,o.y));float k=max(max(a+b-2.*d,c+e-2.*d),0.);
       vec4 c4=texture2D(t,u);vec3 col=c4.rgb;float st=texture2D(uStroke,u*vec2(3.1,1.9)).r;float ink=smoothstep(.10,.55,k/(.35+d*.012))*(.45+.75*st)*smoothstep(54.,22.,d)*tu*smoothstep(.84,.99,c4.a);col=mix(col,col*vec3(.44,.34,.52),clamp(ink,0.,.8));
       col+=texture2D(g,u).rgb*.85;
       vec2 r=u-sp;float w=atan(r.x,-r.y);float bahn=texture2D(uStroke,vec2(w*.55+uTime*.004,.3)).r*texture2D(uStroke,vec2(w*1.7-uTime*.006,.7)).r;col+=uSunCol*smoothstep(.22,.5,bahn)*strahl*smoothstep(1.25,.1,length(r));
       vec3 p=texture2D(pa,gl_FragCoord.xy/256.).rgb;col*=1.+(p.r-.5)*.085;
       float v=smoothstep(.45,1.05,length((u-.5)*vec2(1.05,1.)));col=mix(col,col*uFam*1.25,v*vig);
       col=col/(1.+max(max(col.r,max(col.g,col.b))-.82,0.)*.75);gl_FragColor=vec4(col,1.);}`,
      { t: { value: null }, z: { value: null }, g: { value: null }, pa: { value: null }, uStroke: U.uStroke, uTime: U.uTime, uFam: U.uFam, uSunCol: U.uSunCol, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, sp: { value: new THREE.Vector2(.1, 1.1) }, tu: { value: 1 }, strahl: { value: .10 }, vig: { value: .55 } });
    // Kantenglättung nach den Tuschelinien, damit feine Linien beim Laufen nicht flimmern
    this.rtE = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.glatt = m(`varying vec2 u;uniform sampler2D t;uniform vec2 px;
      float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
      void main(){vec3 M=texture2D(t,u).rgb;float m=l(M),nw=l(texture2D(t,u+vec2(-px.x,px.y)).rgb),ne=l(texture2D(t,u+px).rgb),sw=l(texture2D(t,u-px).rgb),se=l(texture2D(t,u+vec2(px.x,-px.y)).rgb);
       float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.028,hi*.09)){gl_FragColor=vec4(M,1.);return;}
       vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,.0078125),k=1./(min(abs(d.x),abs(d.y))+r);d=clamp(d*k,vec2(-7.),vec2(7.))*px;d.y=-d.y;
       vec3 A=.5*(texture2D(t,u+d*(1./3.-.5)).rgb+texture2D(t,u+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,u-d*.5).rgb+texture2D(t,u+d*.5).rgb);float b=l(B);gl_FragColor=vec4(b<lo||b>hi?A:B,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(q, this.hell); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qk = new THREE.Camera();
  }
  groesse(w, h, dpr) { this.r.setPixelRatio(1); const W = Math.round(w * dpr * this.skala), H = Math.round(h * dpr * this.skala); this.r.setSize(W, H, false); this.r.domElement.style.width = w + 'px'; this.r.domElement.style.height = h + 'px'; this.rt.setSize(W, H); this.rtE.setSize(W, H); this.b1.setSize(W >> 2, H >> 2); this.b2.setSize(W >> 2, H >> 2); this.W = W; this.H = H; }
  pass(m, ziel) { this.qm.material = m; this.r.setRenderTarget(ziel); this.r.render(this.qs, this.qk); }
  // Schatten: Die Landschaft wird nur neu gezeichnet, wenn sie sich ändert, und liegt sonst als Vorlage bereit. Figuren kommen in JEDEM Bild frisch dazu.
  // Alles sitzt auf ganzen Schattenpunkten und die Sonne wandert in winzigen Schritten: So stehen Schattenkanten still.
  schatten(sz, mitte, weite, fest) {
    const r = this.r, k = this.kamS, S = U.uSun.value, f = this.sF || (this.sF = { m: new THREE.Vector3(1e9, 0, 0), s: new THREE.Vector3(), w: 0, v: -1, X: new THREE.Vector3(), Y: new THREE.Vector3(), Z: new THREE.Vector3(), c: new THREE.Vector3() }), v = fest.userData.v || 0;
    const neu = f.m.distanceToSquared(mitte) > 4 || f.s.dot(S) < .99999 || f.w !== weite || f.v !== v; const zeig = (o, art) => { if (!o.isMesh && !o.isPoints) return; art.push(o, o.material, o.visible); if (o.userData.sm) o.material = o.userData.sm; else o.visible = false; }, zurueck = (L) => { for (let i = 0; i < L.length; i += 3) { L[i].material = L[i + 1]; L[i].visible = L[i + 2]; } }, rest = sz.children.filter((o) => o !== fest && o.visible);
    if (neu) {
      f.m.copy(mitte); f.w = weite; f.v = v; if (f.s.dot(S) < .99999) f.s.copy(S); const W = weite + 2, t = W * 2 / this.sz; k.left = -W; k.right = W; k.top = W; k.bottom = -W; k.updateProjectionMatrix(); const m = f.c.copy(mitte); k.position.copy(m).addScaledVector(f.s, 60); k.up.set(0, 0, -1); k.lookAt(m); k.updateMatrixWorld(); k.matrixWorld.extractBasis(f.X, f.Y, f.Z);
      const a = m.dot(f.X), b = m.dot(f.Y); m.addScaledVector(f.X, Math.round(a / t) * t - a).addScaledVector(f.Y, Math.round(b / t) * t - b); k.position.copy(m).addScaledVector(f.s, 60); k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert(); U.uShadowM.value.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse);
      const L = [], z = U.uTime.value; fest.traverse((o) => zeig(o, L)); for (const o of rest) o.visible = false; U.uTime.value = 0; r.setRenderTarget(this.rtF); r.setClearColor(0xffffff, 1); r.clear(); r.render(sz, k); U.uTime.value = z; for (const o of rest) o.visible = true; zurueck(L);
    }
    // Vorlage hinüberkopieren, Bewegtes darüber
    r.setRenderTarget(this.rtS); const g = r.getContext(), p = r.properties; r.state.bindFramebuffer(g.READ_FRAMEBUFFER, p.get(this.rtF).__webglFramebuffer); r.state.bindFramebuffer(g.DRAW_FRAMEBUFFER, p.get(this.rtS).__webglFramebuffer); g.blitFramebuffer(0, 0, this.sz, this.sz, 0, 0, this.sz, this.sz, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT, g.NEAREST); r.state.bindFramebuffer(g.READ_FRAMEBUFFER, null); r.setRenderTarget(this.rtS);
    const L = []; for (const o of rest) o.traverse((q) => zeig(q, L)); fest.visible = false; r.render(sz, k); fest.visible = true; zurueck(L);
  }
  zeichne(sz, kam, mitte, weite, fest) {
    this.schatten(sz, mitte, weite, fest); const r = this.r;
    r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.render(sz, kam);
    this.hell.uniforms.t.value = this.rt.texture; this.hell.uniforms.px.value.set(1.5 / this.W, 1.5 / this.H); this.pass(this.hell, this.b1);
    this.weich.uniforms.t.value = this.b1.texture; this.weich.uniforms.d.value.set(5.5 / this.W, 0); this.pass(this.weich, this.b2); this.weich.uniforms.t.value = this.b2.texture; this.weich.uniforms.d.value.set(0, 5.5 / this.H); this.pass(this.weich, this.b1);
    const u = this.ende.uniforms; u.t.value = this.rt.texture; u.z.value = this.rt.depthTexture; u.g.value = this.b1.texture; u.pa.value = this.papier; u.px.value.set(Math.max(1, this.H / 900) / this.W, Math.max(1, this.H / 900) / this.H); u.nf.value.set(kam.near, kam.far); this.pass(this.ende, this.rtE); this.glatt.uniforms.t.value = this.rtE.texture; this.glatt.uniforms.px.value.set(1 / this.W, 1 / this.H); this.pass(this.glatt, null);
  }
}
