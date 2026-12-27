// 3D-Kontext holen. iPhone und iPad liefern manchmal einen, der schon beim Anlegen verloren ist:
// Dann hilft nur eine frische Leinwand und etwas Geduld.
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
export const sichtbar = () => (!document.hidden ? Promise.resolve() : new Promise((r) => { const f = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', f); r(); }; document.addEventListener('visibilitychange', f); }));
export const lebt = (g) => { try { return !!g && !g.isContextLost() && !!g.getShaderPrecisionFormat(g.VERTEX_SHADER, g.HIGH_FLOAT); } catch (e) { void e; return false; } };
export async function holeKontext(id, foto, wartet) {
  const PAUSE = [250, 600, 1200, 2000, 3000]; let kam = 0;
  for (let v = 0; v <= PAUSE.length; v++) {
    await sichtbar(); let c = document.getElementById(id); if (v) { const n = c.cloneNode(false); c.width = c.height = 1; c.replaceWith(n); c = n; }
    let g = null; try { g = c.getContext('webgl2', { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: !!foto, powerPreference: v < 2 ? 'high-performance' : 'default' }); } catch (e) { void e; }
    if (lebt(g)) return { c, g }; if (g) kam = 1; if (v === PAUSE.length) break; if (!g && !kam && v > 1) break; if (v) wartet?.(); await warte(PAUSE[v]);
  }
  throw Object.assign(new Error(kam ? 'Kontext verloren' : 'kein WebGL 2'), { grafik: kam ? 'verloren' : 'fehlt' });
}
