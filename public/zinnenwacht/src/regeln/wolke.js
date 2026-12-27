// Gleicht den Spielstand mit dem Konto ab, damit Tablet und PC denselben haben. Ohne Konto bleibt alles auf dem Gerät.
const { max } = Math, TAKT = 15000;
// Zwei Spielstände zusammenführen: der neuere führt, gesammelte Dinge gehen nie verloren
export function vereine(a, b) {
  if ((a.reset || 0) !== (b.reset || 0)) return (a.reset || 0) > (b.reset || 0) ? a : b; const [n, o] = (a.zeit || 0) >= (b.zeit || 0) ? [a, b] : [b, a], d = JSON.parse(JSON.stringify(n));
  for (const k in o.karten) { const x = d.karten[k], y = o.karten[k]; if (!x || y.st > x.st || (y.st === x.st && y.n > x.n)) d.karten[k] = { ...y }; } for (const k in o.kosm) d.kosm[k] = [...new Set([...(d.kosm[k] || []), ...o.kosm[k]])]; for (const k in o.schim || {}) d.schim[k] = [...new Set([...(d.schim[k] || []), ...o.schim[k]])];
  for (const f of ['erfolge', 'gesehen', 'einf', 'kombis', 'pruef', 'zauber', 'ehre', 'sagen']) for (const k in o[f] || {}) (d[f] ||= {})[k] = max(+d[f][k] || 0, +o[f][k] || 0) || o[f][k]; for (const k in o.stat) d.stat[k] = max(d.stat[k] || 0, o.stat[k]); for (const k in o.laender) { const x = d.laender[k] ||= { beste: 0, krone: 0, siege: 0 }, y = o.laender[k]; for (const q in y) x[q] = max(x[q] || 0, y[q]); } for (const f of ['runden', 'tage', 'tag', 'siege', 'kroneMax', 'erledigt', 'gez']) d[f] = max(d[f] || 0, o[f] || 0); return d;
}
// Spielerlisten zusammenführen: neue Spieler von beiden Geräten bleiben, gelöschte bleiben weg
export function vereineP(a, b) { const [n, o] = (a.zeit || 0) >= (b.zeit || 0) ? [a, b] : [b, a], weg = [...new Set([...(n.weg || []), ...(o.weg || [])])], L = [...n.L, ...o.L.filter((q) => !n.L.some((x) => x.id === q.id))].filter((q) => !weg.includes(q.id)); return { ...n, L: L.length ? L : a.L, weg }; }
export class Wolke {
  constructor(app) { this.a = app; this.an = false; this.schreibt = 0; this.dran = 0; this.war = {}; }
  async start() {
    try { if (!window.claude?.use) return; const db = await window.claude.use('db'), user = await window.claude.use('user'); if (!db || !user) return; const id = await user.id(); if (!id) return; this.db = db; this.w = 'data/users/' + id + '/'; const p = await this.doc('spieler').get(); if (p.metadata?.fromCache && !p.exists) return; this.an = true; if (p.exists) this.nimmP(p.data()); await this.lies(); this.schreibe(); setInterval(() => this.schreibe(), TAKT); document.addEventListener('visibilitychange', () => { if (document.hidden) this.schreibe(); else this.hole(); }); } catch (e) { console.warn('kein Abgleich', e?.message || e); }
  }
  doc(n) { return this.db.doc(this.w + n); } get zus() { const p = this.a.stand.P.akt; return p === '0' ? '' : '-' + p; }
  async lies() { const z = this.zus, [s, r] = await Promise.all([this.doc('stand' + z).get(), this.doc('runde' + z).get()]); if (z === this.zus) this.nimm(s.exists ? s.data() : null, r.exists ? r.data() : null, z); }
  async hole(jetzt) { if (!this.an || (!jetzt && Date.now() - this.dran < 20000)) return; this.dran = Date.now(); try { const p = await this.doc('spieler').get(); if (p.exists) this.nimmP(p.data()); await this.lies(); } catch (e) { void e; } }
  nimmP(q) { const st = this.a.stand; try { const f = JSON.parse(q.s); if (!f?.L?.length) return; const akt = st.P.akt, neu = vereineP(st.P, f); neu.akt = neu.L.some((x) => x.id === akt) ? akt : neu.L[0].id; const anders = JSON.stringify(neu.L) !== JSON.stringify(st.P.L); st.P = neu; st.sichereP(1); if (neu.akt !== akt && this.a.modus !== 'spiel') { st.oeffneSpieler(); this.a.kosmetikAn(); } if (anders) this.zeige(); } catch (e) { void e; } }
  zeige() { const a = this.a; if (a.modus === 'titel' && ['titel', 'spieler'].includes(a.menue.seite) && !a.menue.modal.classList.contains('da')) a.menue.zeige(a.menue.seite); }
  nimm(s, r, z) { const a = this.a, st = a.stand; let frisch = 0; if (s?.s) { try { const f = JSON.parse(s.s); if (f?.v === 1 && f.karten && s.s !== this.war['stand' + z]) { const e = st.d.einst, neu = vereine(st.d, f); if ((f.zeit || 0) > (st.d.zeit || 0) || JSON.stringify(neu.karten) !== JSON.stringify(st.d.karten)) { st.d = st.pruefe(neu); st.d.einst = { ...neu.einst, guete: e.guete }; st.sichere(1); a.kosmetikAn(); frisch = 1; } } } catch (e) { void e; } } if (r && a.modus !== 'spiel') { if ((r.zeit || 0) > st.rundeZeit()) { try { st.runde(r.s ? JSON.parse(r.s) : null, r.zeit); this.war['runde' + z] = r.s || ''; frisch = 1; } catch (e) { void e; } } } if (frisch) this.zeige(); }
  async schreibe() {
    if (!this.an || this.schreibt) return; this.schreibt = 1; const st = this.a.stand, z = this.zus, L = [['stand' + z, JSON.stringify(st.d), st.d.zeit || 0], ['runde' + z, st.rundeRoh() || '', st.rundeZeit()], ['spieler', JSON.stringify({ L: st.P.L, weg: st.P.weg || [], zeit: st.P.zeit }), st.P.zeit]];
    try { for (const [n, s, zeit] of L) { if (s === this.war[n] || (!zeit && n !== 'spieler') || (n === 'spieler' && !zeit)) continue; await this.doc(n).set({ s, zeit }); this.war[n] = s; } } catch (e) { this.fehl = (this.fehl || 0) + 1; if (this.fehl > 4) this.an = false; } this.schreibt = 0;
  }
}
