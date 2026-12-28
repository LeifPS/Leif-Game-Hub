// Bausteine: Zufall, Rauschen, Figur, Zusammenfassen von Geometrie
import * as THREE from 'three';

export const zufall = (s = 1) => () => {
  s |= 0; s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const klemm = (x, a, b) => Math.min(b, Math.max(a, x));
export const weich = (a, b, x) => { x = klemm((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Wert-Rauschen in JS (für Gelände)
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function rauschen(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = weich(0, 1, x - xi), v = weich(0, 1, y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export const GLSL_RAUSCHEN = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s/.9375;}
`;

export function leinwand(w, h, malen) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function leuchtpunkt(farbe = '255,255,255') {
  return leinwand(128, 128, (g) => {
    const v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    v.addColorStop(0, `rgba(${farbe},1)`); v.addColorStop(.25, `rgba(${farbe},.45)`);
    v.addColorStop(.6, `rgba(${farbe},.1)`); v.addColorStop(1, `rgba(${farbe},0)`);
    g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  });
}

const KUGEL = new THREE.SphereGeometry(1, 9, 6), KOPF = new THREE.SphereGeometry(1, 16, 11);
const kapsel = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8);

// Figur, blickt nach +z. o.mat(farbe) liefert das Material des jeweiligen Stils.
export function figur(o) {
  const M = o.mat, root = new THREE.Group(), leib = new THREE.Group(); root.add(leib);
  const teil = (p, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = !o.ohneSchatten; p.add(m); return m;
  };
  const haut = M(o.haut ?? 0xe8b48f), haar = M(o.haar ?? 0x3a2a24), jacke = M(o.jacke ?? 0xd8553a),
    hose = M(o.hose ?? 0x2f3d55), schuh = M(o.schuh ?? 0xf2ece0), dunkel = M(o.auge ?? 0x1d1a1f);
  const H = .86;
  const bein = s => {
    const g = new THREE.Group(), k = new THREE.Group(); g.position.set(s * .098, H, 0); k.position.y = -.4;
    teil(g, kapsel(.088, .26), hose, 0, -.19); teil(k, kapsel(.073, .26), hose, 0, -.16);
    teil(k, KUGEL, schuh, 0, -.4, .045, .08, .062, .145);
    g.add(k); leib.add(g); return { g, k };
  };
  const L = bein(1), R = bein(-1);
  const rumpf = new THREE.Group(); rumpf.position.y = H; leib.add(rumpf);
  const profil = (o.mantel
    ? [[.0, -.4], [.27, -.42], [.255, -.2], [.19, .1], [.19, .28], [.215, .46], [.18, .56], [.08, .63], [0, .64]]
    : [[.0, -.09], [.17, -.09], [.196, -.02], [.18, .16], [.2, .38], [.205, .47], [.17, .56], [.08, .63], [0, .64]]
  ).map(p => new THREE.Vector2(...p));
  const torso = teil(rumpf, new THREE.LatheGeometry(new THREE.SplineCurve(profil).getPoints(9), 14), jacke, 0, 0, 0, 1, 1, .74);
  torso.material.side = THREE.DoubleSide;
  const arm = s => {
    const g = new THREE.Group(), k = new THREE.Group(); g.position.set(s * .225, .5, 0); k.position.y = -.27; g.rotation.z = s * .12;
    teil(g, kapsel(.066, .17), jacke, 0, -.12); teil(k, kapsel(.057, .17), jacke, 0, -.1); teil(k, KUGEL, haut, 0, -.26, .01, .052, .064, .052);
    g.add(k); rumpf.add(g); return { g, k };
  };
  const AL = arm(1), AR = arm(-1);
  // Kapuze / Kragen
  if (!o.mantel) { const kz = teil(rumpf, new THREE.TorusGeometry(.115, .05, 6, 14), jacke, 0, .59, -.03); kz.rotation.x = 1.25; }
  else { const kr = teil(rumpf, new THREE.CylinderGeometry(.115, .1, .12, 20, 1, true), jacke, 0, .64, -.01); kr.material.side = THREE.DoubleSide; }
  if (o.schal) {
    const s = M(o.schal), r = teil(rumpf, new THREE.TorusGeometry(.105, .042, 10, 24), s, 0, .645, 0); r.rotation.x = 1.5;
    root.userData.schal = teil(rumpf, new THREE.BoxGeometry(.09, .36, .025), s, .08, .47, -.17);
  }
  if (o.rucksack) {
    const s = M(o.rucksack); teil(rumpf, kapsel(.125, .16), s, 0, .3, -.2, 1.1, 1, .75);
    teil(rumpf, kapsel(.07, .08), M(o.rucksack2 ?? o.rucksack), 0, .22, -.29, 1.2, .8, .6);
    for (const x of [-.12, .12]) { const b = teil(rumpf, new THREE.TorusGeometry(.17, .018, 8, 20, Math.PI * 1.2), s, x, .38, -.03); b.rotation.set(0, Math.PI / 2, 0); }
  }
  // Kopf
  const kopf = new THREE.Group(); kopf.position.y = .66; kopf.scale.setScalar(o.kopf ?? 1); rumpf.add(kopf);
  teil(kopf, new THREE.CylinderGeometry(.05, .058, .1, 8), haut, 0, .02);
  teil(kopf, KOPF, haut, 0, .19, 0, .158, .178, .164);
  teil(kopf, KUGEL, haut, 0, .165, .162, .02, .02, .02);
  for (const s of [-1, 1]) {
    teil(kopf, KUGEL, haut, s * .155, .18, -.01, .025, .04, .032);
    teil(kopf, KUGEL, dunkel, s * .06, .195, .148, .017, .028, .012);
    teil(kopf, KUGEL, haar, s * .062, .248, .148, .03, .007, .012);
  }
  const kappe = teil(kopf, new THREE.SphereGeometry(1, 16, 9, 0, Math.PI * 2, 0, Math.PI * .56), haar, 0, .2, -.012, .178, .192, .184); kappe.rotation.x = -.42;
  const r = zufall(o.saat ?? 7);
  for (let i = 0; i < 7; i++) { // Pony
    const a = (i / 6 - .5) * 2.1, m = teil(kopf, KUGEL, haar, Math.sin(a) * .135, .315 - Math.abs(a) * .03, Math.cos(a) * .128, .046, .062, .034);
    m.rotation.set(.3, a, (r() - .5) * .9);
  }
  if (o.frisur === 'zopf') {
    const z = new THREE.Group(); z.position.set(0, .27, -.17); kopf.add(z);
    teil(z, KUGEL, haar, 0, 0, -.03, .06); for (let i = 0; i < 4; i++) teil(z, KUGEL, haar, 0, -.07 - i * .075, -.075 - Math.sin(i) * .012, .062 - i * .008, .07, .055 - i * .007);
    root.userData.zopf = z;
  } else if (o.frisur === 'bob') {
    teil(kopf, KOPF, haar, 0, .15, -.05, .185, .17, .15);
  } else for (let i = 0; i < 9; i++) { // Strubbel hinten
    const a = Math.PI + (r() - .5) * 2.6, h = .12 + r() * .2;
    teil(kopf, KUGEL, haar, Math.sin(a) * .15, h, Math.cos(a) * .15, .05, .068, .04).rotation.set(-.3, a, (r() - .5));
  }
  if (o.chibi) { leib.scale.set(1.25, .82, 1.25); kopf.scale.set(1.75, 2.45, 1.75); kopf.position.y = .6; }

  let ph = r() * 6, v = 0, t = r() * 9;
  root.userData.lauf = (dt, tempo, art) => {
    v += (tempo - v) * Math.min(1, dt * 9); t += dt; const a = klemm(v / 3.2, 0, 1.15);
    ph += dt * (v > .05 ? 3.2 + v * 1.75 : 0);
    const s = Math.sin(ph), c = Math.cos(ph), atmen = Math.sin(t * 1.9) * .012;
    leib.position.y = Math.abs(s) * .035 * a; rumpf.rotation.x = .1 * a; rumpf.rotation.y = s * .1 * a; rumpf.position.y = H + atmen * .3;
    if (art === 'sitzen') {
      for (const b of [L, R]) { b.g.rotation.x = -1.5; b.k.rotation.x = 1.45; } leib.position.y = -.38;
      AL.g.rotation.x = -.75; AR.g.rotation.x = -.75; AL.k.rotation.x = -.8 + Math.sin(t * 11) * .06; AR.k.rotation.x = -.8 + Math.sin(t * 13 + 1) * .06;
      kopf.rotation.x = .12 + Math.sin(t * .7) * .04; kopf.rotation.y = Math.sin(t * .43) * .18; return;
    }
    L.g.rotation.x = -s * .62 * a; R.g.rotation.x = s * .62 * a;
    L.k.rotation.x = Math.max(0, c) * .95 * a + .04; R.k.rotation.x = Math.max(0, -c) * .95 * a + .04;
    if (art === 'tippen') { AL.g.rotation.x = AR.g.rotation.x = -.7; AL.k.rotation.x = -.8 + Math.sin(t * 9) * .08; AR.k.rotation.x = -.8 + Math.sin(t * 11) * .08; }
    else {
      AL.g.rotation.x = s * .6 * a + atmen; AR.g.rotation.x = -s * .6 * a + atmen;
      AL.k.rotation.x = -.18 - .55 * a; AR.k.rotation.x = -.18 - .55 * a;
    }
    kopf.rotation.x = -.06 * a + atmen; kopf.rotation.y = a < .05 ? Math.sin(t * .5) * .22 : 0;
    if (root.userData.zopf) root.userData.zopf.rotation.x = -.25 * a + s * .12 * a + Math.sin(t * 1.3) * .03;
    if (root.userData.schal) { root.userData.schal.rotation.x = .25 + .75 * a + Math.sin(t * 5) * .08; root.userData.schal.position.z = -.17 - .1 * a; }
  };
  root.userData.lauf(0, 0);
  return root;
}

// Sammelt viele kleine Teile je Materialklasse in einer einzigen Geometrie (wenige Zeichenaufrufe)
const nm = new THREE.Matrix3(), v3 = new THREE.Vector3(), fc = new THREE.Color();
export class Sammler {
  constructor() { this.k = {}; }
  dazu(geo, klasse, farbe, m) {
    const z = this.k[klasse] ??= { p: [], n: [], u: [], c: [], i: [], anz: 0 }, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, a = P.count;
    const p = new Float32Array(a * 3), n = new Float32Array(a * 3), c = new Float32Array(a * 3), u = new Float32Array(a * 2); nm.getNormalMatrix(m); fc.set(farbe);
    for (let i = 0; i < a; i++) { v3.fromBufferAttribute(P, i).applyMatrix4(m).toArray(p, i * 3); v3.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(n, i * 3); fc.toArray(c, i * 3); if (U) { u[i * 2] = U.getX(i); u[i * 2 + 1] = U.getY(i); } }
    const I = geo.index, ni = I ? I.count : a, ix = new Uint32Array(ni); for (let i = 0; i < ni; i++) ix[i] = (I ? I.getX(i) : i) + z.anz;
    z.p.push(p); z.n.push(n); z.u.push(u); z.c.push(c); z.i.push(ix); z.anz += a;
  }
  bauen(materialien, eltern) {
    const eins = (l, T) => { const o = new T(l.reduce((s, x) => s + x.length, 0)); let q = 0; for (const x of l) { o.set(x, q); q += x.length; } return o; }, aus = {};
    for (const [k, z] of Object.entries(this.k)) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(eins(z.p, Float32Array), 3)); g.setAttribute('normal', new THREE.BufferAttribute(eins(z.n, Float32Array), 3)); g.setAttribute('uv', new THREE.BufferAttribute(eins(z.u, Float32Array), 2)); g.setAttribute('color', new THREE.BufferAttribute(eins(z.c, Float32Array), 3)); g.setIndex(new THREE.BufferAttribute(eins(z.i, Uint32Array), 1));
      const m = new THREE.Mesh(g, materialien[k]); if (!materialien[k]) console.error('Material fehlt: ' + k); m.castShadow = !materialien[k].transparent && k !== 'schirm'; m.receiveShadow = true; m.userData.keinAO = !!materialien[k].transparent; eltern.add(m); aus[k] = m;
    }
    this.k = {}; return aus;
  }
}
// Fasst alle Einzelteile einer Figur je Gelenk zusammen
export function verdichte(root, mat) {
  const gr = []; root.traverse(o => { if (o.isGroup) gr.push(o); });
  for (const g of gr) { const ms = g.children.filter(c => c.isMesh); if (!ms.length) continue; const s = new Sammler(); for (const m of ms) { m.updateMatrix(); s.dazu(m.geometry, 'x', m.material.color, m.matrix); g.remove(m); } s.bauen({ x: mat }, g); }
  return root;
}
