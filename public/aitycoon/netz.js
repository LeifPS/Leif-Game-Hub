// Gemeinsame Welt: zwei Wege, gleiche Schnittstelle.
// 1. Cloudflare-Server unter /api (wenn das Spiel dort läuft)   2. Datenbank des Claude-Artefakts
const zeitlimit = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('Zeit')), ms))]);
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
export async function packe(o) { const t = JSON.stringify(o); if (typeof CompressionStream === 'undefined') return 'j' + b64(new TextEncoder().encode(t)); const r = new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))); return 'g' + b64(new Uint8Array(await r.arrayBuffer())); }
export async function entpacke(c) { c = c.trim(); const u = Uint8Array.from(atob(c.slice(1)), q => q.charCodeAt(0)); if (c[0] === 'j') return JSON.parse(new TextDecoder().decode(u)); return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); }

/* ---------- Weg 1: eigener Server ---------- */
const API = globalThis.AITY?.api || '/api/'; // im Leif Game Hub liegt die Welt unter einem eigenen Pfad
class Server {
  constructor() { this.art = 'server'; try { this.ich = JSON.parse(localStorage.getItem('aityc3d-konto') || 'null'); } catch { this.ich = null; } }
  async ruf(weg, daten) { const r = await zeitlimit(fetch(API + weg, { method: daten ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(this.ich ? { 'x-id': this.ich.id, 'x-schluessel': this.ich.schluessel } : {}) }, body: daten ? JSON.stringify(daten) : undefined }), 9000); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).fehler || 'Server ' + r.status); return r.json(); }
  async start() { const r = await this.ruf('hallo'); if (!r.aityc) throw new Error('kein Server'); if (!this.ich) { this.ich = await this.ruf('neu', {}); localStorage.setItem('aityc3d-konto', JSON.stringify(this.ich)); } this.id = this.ich.id; this.darf = true; return true; }
  firmen() { return this.ruf('firmen'); } karte(k, g) { return this.ruf('karte', { karte: k, grundriss: g }); } grundriss(id) { return this.ruf('grundriss?id=' + encodeURIComponent(id)); }
  handel() { return this.ruf('handel'); } biete(a) { return this.ruf('biete', a); } nimm(id, name) { return this.ruf('nimm', { id, name }); } loesche(id) { return this.ruf('handelweg', { id }); }
  buendnisse() { return this.ruf('buendnisse'); } gruende(name, ich) { return this.ruf('gruende', { name, ich }); } trete(id, ich) { return this.ruf('trete', { id, ich }); } verlasse(id) { return this.ruf('verlasse', { id }); } beitrag(id, wert, ich) { return this.ruf('beitrag', { id, wert, ich }); }
  gruss(an, text, name) { return this.ruf('gruss', { an, text, name }); } post() { return this.ruf('post'); }
  welt(tag) { return this.ruf('welt', { tag }); } aktion(a) { return this.ruf('aktion', a); }
  /* Leitung zur Welt: Neuigkeiten kommen sofort. Bricht sie ab, wird sie nach und nach neu aufgebaut. */
  live(hoer) {
    this.hoer = hoer; const auf = () => { let s; try { s = new WebSocket(new URL(API + 'live', location.href).href.replace(/^http/, 'ws')); } catch { return; } this.ws = s; s.onopen = () => { this.versuch = 0; s.send(JSON.stringify({ t: 'ich', id: this.ich.id, schluessel: this.ich.schluessel })); }; s.onmessage = e => { try { this.hoer(JSON.parse(e.data)); } catch (f) { console.warn('Nachricht', f); } }; s.onclose = e => { if (this.ws !== s) return; this.ws = null; this.hoer({ t: 'weg' }); if (e.code !== 4001) setTimeout(auf, Math.min(60000, 1500 * 2 ** (this.versuch = (this.versuch || 0) + 1))); }; }; auf();
  }
  get verbunden() { return this.ws?.readyState === 1; } sag(o) { if (this.verbunden) { this.ws.send(JSON.stringify(o)); return true; } return false; }
}
/* ---------- Weg 2: Artefakt ---------- */
class Artefakt {
  constructor(db, id) { this.art = 'artefakt'; this.db = db; this.id = id; }
  async start() { this.darf = true; return true; }
  async alle(c) { const s = await zeitlimit(this.db.collection(c).limit(300).get(), 10000); return s.docs.map(d => ({ id: d.id, ...d.data() })); }
  firmen() { return this.alle('firmen'); } async karte(k, g) { await this.db.doc('firmen/' + this.id).set({ ...k, zeit: Date.now() }); const p = await packe(g); if (p !== this.letzter) { this.letzter = p; await this.db.doc('grundrisse/' + this.id).set({ p }); } return { ok: 1 }; }
  async grundriss(id) { const s = await zeitlimit(this.db.doc('grundrisse/' + id).get(), 10000); return s.exists ? entpacke(s.data().p) : null; }
  handel() { return this.alle('handel'); } async biete(a) { const r = await this.db.collection('handel').add({ ...a, von: this.id, stand: 'offen', zeit: Date.now() }); return { id: r.id }; }
  async nimm(id, name) { const d = this.db.doc('handel/' + id), a = await d.acquire({ holder: this.id, ttlMs: 8000 }); if (!a.acquired) throw new Error('Gerade nimmt es jemand anderes'); const s = await d.get(); if (!s.exists || s.data().stand !== 'offen') throw new Error('Schon weg'); await d.update({ stand: 'verkauft', kaeufer: this.id, kname: name }); return { id, ...s.data() }; }
  loesche(id) { return this.db.doc('handel/' + id).delete(); }
  buendnisse() { return this.alle('buendnisse'); } async gruende(name, ich) { const r = await this.db.collection('buendnisse').add({ name, chef: this.id, mitglieder: { [this.id]: { name: ich, wert: 0 } } }); return { id: r.id }; }
  trete(id, ich) { return this.db.doc('buendnisse/' + id).update({ mitglieder: { [this.id]: { name: ich, wert: 0 } } }); } async verlasse(id) { const d = this.db.doc('buendnisse/' + id), s = await d.get(); if (!s.exists) return; const q = structuredClone(s.data()); delete q.mitglieder[this.id]; return Object.keys(q.mitglieder).length ? d.set(q) : d.delete(); }
  beitrag(id, wert, ich) { return this.db.doc('buendnisse/' + id).update({ mitglieder: { [this.id]: { name: ich, wert } } }); }
  gruss(an, text, name) { return this.db.collection('post').add({ an, text, name, von: this.id, zeit: Date.now() }); } async post() { const s = await this.db.collection('post').where('an', '==', this.id).get(); const l = s.docs.map(d => ({ id: d.id, ...d.data() })); for (const p of l) this.db.doc('post/' + p.id).delete().catch(() => 0); return l; }
  async sichere(code, zeit) { await this.db.doc('data/users/' + this.id + '/spiel').set({ code, zeit }); } async stand() { const s = await zeitlimit(this.db.doc('data/users/' + this.id + '/spiel').get(), 10000); return s.exists ? s.data() : null; }
}

export async function verbinde() {
  if (/^https?:$/.test(location.protocol) && !window.claude) { try { const s = new Server(); await s.start(); return s; } catch { /* kein Server hier */ } }
  if (window.claude?.use) { try { const [db, user] = await zeitlimit(Promise.all([window.claude.use('db'), window.claude.use('user')]), 20000); if (db && user) { const id = await user.id(); if (id) { const a = new Artefakt(db, id); await a.start(); a.darf = (await user.can?.('data.write').catch(() => null)) !== false; return a; } } } catch { /* allein spielen */ } }
  return null;
}
