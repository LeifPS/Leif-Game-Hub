// Kleiner WebGL2-Renderer: Sprites, Bänder, weiche Papierschatten (über Mip-Stufen) und Bloom.
const GL = (() => {
  let gl, cv, prog, blurP, compP, vbo, vao, quad, data, n = 0, curTex = null, U = {}, bU = {}, cU = {};
  let W = 0, H = 0, main, b1 = [], b2 = [], hdr = false;
  const MAXV = 6 * 6000, F = 9;
  const VS = `#version 300 es
  in vec2 p;in vec2 uv;in vec4 c;in float lod;uniform vec2 r;out vec2 v;out vec4 k;out float l;
  void main(){v=uv;k=c;l=lod;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0,1);}`;
  // c.a > 0: normal deckend, c.a = 0 mit Farbe: additiv (vormultipliziert); lod<0: Schatten
  const FS = `#version 300 es
  precision highp float;in vec2 v;in vec4 k;in float l;uniform sampler2D t;out vec4 o;
  void main(){if(l>.5){vec2 e=smoothstep(vec2(0.),vec2(.08),v)*smoothstep(vec2(0.),vec2(.08),1.-v);float a=textureLod(t,v,l).a*e.x*e.y;o=vec4(k.rgb*a*k.a,a*k.a);}else{vec4 s=texture(t,v);o=vec4(s.rgb*k.rgb,s.a*k.a);}}`;
  const QV = `#version 300 es
  in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
  const BF = `#version 300 es
  precision highp float;in vec2 v;uniform sampler2D t;uniform vec2 d;uniform float th;out vec4 o;
  void main(){vec3 s=vec3(0);float w[5]=float[](.227,.1946,.1216,.054,.0162);
  for(int i=-4;i<=4;i++){vec3 q=texture(t,v+d*float(i)).rgb;float m=max(q.r,max(q.g,q.b));if(th>0.)q*=smoothstep(th,th+.45,m);s+=q*w[abs(i)];}o=vec4(s,1);}`;
  const CF = `#version 300 es
  precision highp float;in vec2 v;uniform sampler2D t,a,b;uniform float bl,ab,vg,sat,time,dark;uniform vec3 fl;uniform vec2 res;out vec4 o;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 c=v-.5;vec2 e=c*ab;vec3 q=vec3(texture(t,v+e).r,texture(t,v).g,texture(t,v-e).b);
  q+=(texture(a,v).rgb*.75+texture(b,v).rgb*1.05)*bl;q+=fl;
  float asp=res.x/res.y;vec2 g=c*vec2(min(asp,1.5),1.);q*=1.-vg*smoothstep(.35,.95,length(g));
  float y=dot(q,vec3(.3,.59,.11));q=mix(vec3(y),q,sat);q*=dark;
  q=q/(1.+max(q-.8,0.)*.75);q+=(h(floor(v*res)+fract(time)*61.)-.5)*.028;o=vec4(q,1);}`;
  function sh(a, b) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p;
  }
  function init(c) {
    cv = c; gl = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    hdr = !!(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'));
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) hdr = false;
    prog = sh(VS, FS); blurP = sh(QV, BF); compP = sh(QV, CF);
    U.r = gl.getUniformLocation(prog, 'r');
    for (const k of ['d', 'th']) bU[k] = gl.getUniformLocation(blurP, k);
    for (const k of ['t', 'a', 'b', 'bl', 'ab', 'vg', 'sat', 'time', 'dark', 'fl', 'res']) cU[k] = gl.getUniformLocation(compP, k);
    data = new Float32Array(MAXV * F); vbo = gl.createBuffer(); vao = gl.createVertexArray();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    let o = 0; for (const [k, s] of [['p', 2], ['uv', 2], ['c', 4], ['lod', 1]]) {
      const l = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, F * 4, o * 4); o += s;
    }
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
  }
  function target(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (hdr && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { hdr = false; gl.deleteTexture(t); gl.deleteFramebuffer(f); return target(w, h); }
    return { t, f, w, h };
  }
  const kill = x => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } };
  function resize(w, h) {
    if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h;
    kill(main); b1.concat(b2).forEach(kill); main = target(w, h);
    const q = k => target(Math.max(2, w / k | 0), Math.max(2, h / k | 0)); b1 = [q(4), q(4)]; b2 = [q(12), q(12)];
  }
  function tex(c) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const r = { t, w: c.width, h: c.height }; c.width = c.height = 1; return r;
  }
  function begin(r, g, b) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, main.f); gl.viewport(0, 0, W, H); gl.clearColor(r, g, b, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog); gl.uniform2f(U.r, W, H); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); n = 0; curTex = null;
  }
  function flush() {
    if (!n) return; gl.bindTexture(gl.TEXTURE_2D, curTex.t); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * F)); gl.drawArrays(gl.TRIANGLES, 0, n); n = 0;
  }
  function use(t, k) { if (t !== curTex || n + k > MAXV) { flush(); curTex = t; } }
  function v(x, y, u, w, r, g, b, a, l) { const i = n++ * F; data[i] = x; data[i + 1] = y; data[i + 2] = u; data[i + 3] = w; data[i + 4] = r; data[i + 5] = g; data[i + 6] = b; data[i + 7] = a; data[i + 8] = l; }
  // Viereck aus 4 Punkten [x,y]*4 im Uhrzeigersinn ab links oben; c0 oben, c1 unten = [r,g,b,a]
  function quad4(t, p, uv, c0, c1, lod = 0) {
    use(t, 6); const [u0, v0, u1, v1] = uv; const a = c0, b = c1;
    v(p[0], p[1], u0, v0, a[0], a[1], a[2], a[3], lod); v(p[2], p[3], u1, v0, a[0], a[1], a[2], a[3], lod); v(p[4], p[5], u1, v1, b[0], b[1], b[2], b[3], lod);
    v(p[0], p[1], u0, v0, a[0], a[1], a[2], a[3], lod); v(p[4], p[5], u1, v1, b[0], b[1], b[2], b[3], lod); v(p[6], p[7], u0, v1, b[0], b[1], b[2], b[3], lod);
  }
  function floorQ(t, p, u, a, b) { // p/u: 4 Punkte, a oben, b unten
    use(t, 6); const q = (i, c) => v(p[i * 2], p[i * 2 + 1], u[i * 2], u[i * 2 + 1], c[0], c[1], c[2], c[3], 0); q(0, a); q(1, a); q(2, b); q(0, a); q(2, b); q(3, b);
  }
  function frei(t) { gl.deleteTexture(t.t); }
  function repeat(t) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); }
  function pass(p, src, dst, f) {
    gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); f(); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function end(o) {
    flush(); gl.disable(gl.BLEND); gl.bindVertexArray(quad);
    const B = (s, d, x, y, th) => pass(blurP, s, d, () => { gl.uniform2f(bU.d, x, y); gl.uniform1f(bU.th, th); });
    B(main, b1[0], 1.4 / b1[0].w, 0, .72); B(b1[0], b1[1], 0, 1.4 / b1[0].h, 0);
    B(b1[1], b2[0], 1.3 / b2[0].w, 0, 0); B(b2[0], b2[1], 0, 1.3 / b2[0].h, 0); B(b2[1], b2[0], 2.4 / b2[0].w, 0, 0); B(b2[0], b2[1], 0, 2.4 / b2[0].h, 0);
    pass(compP, main, null, () => {
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b1[1].t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, b2[1].t); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(cU.t, 0); gl.uniform1i(cU.a, 1); gl.uniform1i(cU.b, 2); gl.uniform1f(cU.bl, o.bloom); gl.uniform1f(cU.ab, o.ab); gl.uniform1f(cU.vg, o.vig);
      gl.uniform1f(cU.sat, o.sat); gl.uniform1f(cU.dark, o.dark); gl.uniform1f(cU.time, o.time); gl.uniform3fv(cU.fl, o.flash); gl.uniform2f(cU.res, W, H);
    });
  }
  return { init, resize, tex, begin, end, quad4, floorQ, repeat, frei, get W() { return W; }, get H() { return H; }, get gl() { return gl; } };
})();
