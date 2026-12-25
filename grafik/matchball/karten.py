"""Die vier Maps: Geometrie bauen, Licht mit Cycles in eine Lightmap backen, entrauschen und für render.js speichern.
Aufruf: python3 karten.py halle [Samples] [Größe]. Koordinaten wie im Spiel (y oben), Blender bekommt (x, -z, y).
Muster-Nummern (Spalte 5 der Materialien) stehen in render.js bei FS_STATIC."""
import bpy, bmesh, math, sys, os, numpy as np
from mathutils import Vector, Matrix
from netz3d import OUT, lin, Netz, schreibe
import figur as FI
R = np.random.default_rng(11)
B = lambda p: (p[0], -p[2], p[1])
class Karte:
    def __init__(s, name): s.name = name; s.m = []; s.mi = {}; s.v = []; s.f = []; s.fm = []; s.fern = []; s.uvf = []; s.lamp = []; bpy.ops.wm.read_factory_settings(use_empty=True)
    def mat(s, n, farbe, rauh=.6, metall=0, muster=0, leucht=0, back=None):
        """back = Leuchtstärke beim Backen, falls anders als im Spiel"""
        if n not in s.mi: s.mi[n] = len(s.m); s.m.append([n, lin(farbe) if isinstance(farbe, str) else list(farbe), rauh, metall, muster, leucht, leucht if back is None else back])
        return s.mi[n]
    def roh(s, v, f, m, fern=None):
        """fern = (u,v) je Fläche oder True: bekommt kein gebackenes Licht, uv frei nutzbar"""
        o = len(s.v); s.v += [tuple(map(float, p)) for p in v]; m = s.mi[m] if isinstance(m, str) else m
        for i, q in enumerate(f): s.f.append([o + k for k in q]); s.fm.append(m); s.fern.append(fern is not None); s.uvf.append(((0, 0),) * len(q) if fern is None or fern is True else (fern[i] if isinstance(fern, list) else (fern,) * len(q)))
    def bm(s, b, m, M=None, fern=None):
        if M is not None: bmesh.ops.transform(b, matrix=M, verts=b.verts)
        b.verts.index_update(); s.roh([v.co[:] for v in b.verts], [[v.index for v in f.verts] for f in b.faces], m, fern); b.free()
    def q(s, c, h, m, r=0, rot=None, fern=None, ohne=()):  # Quader; ohne = weggelassene Seiten, z. B. '-y'
        b = bmesh.new(); bmesh.ops.create_cube(b, size=2); 
        if ohne:
            W = {'-x': (-1, 0, 0), '+x': (1, 0, 0), '-y': (0, -1, 0), '+y': (0, 1, 0), '-z': (0, 0, -1), '+z': (0, 0, 1)}; b.normal_update(); bmesh.ops.delete(b, geom=[f for f in b.faces if any(f.normal.dot(Vector(W[k])) > .9 for k in ohne)], context='FACES')
        bmesh.ops.transform(b, matrix=Matrix.Diagonal((*h, 1)), verts=b.verts)
        if r: bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=2, affect='EDGES', profile=.5)
        s.bm(b, m, Matrix.Translation(c) @ (Matrix() if rot is None else rot), fern)
    def z(s, a, b_, r, m, r2=None, seg=12, deckel=True, fern=None):  # Zylinder von a nach b
        a, b_ = Vector(a), Vector(b_); d = b_ - a; b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=deckel, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length); s.bm(b, m, Matrix.Translation((a + b_) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), fern)
    def k(s, c, r, m, seg=14, fern=None):
        b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=max(4, seg // 2), radius=1); r = (r,) * 3 if np.isscalar(r) else r; s.bm(b, m, Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), fern)
    def flach(s, p, m, fern=None): s.roh(p, [list(range(len(p)))], m, fern)  # ein Vieleck
    def rohr(s, P, r, m, seg=8, zu=False, fern=None):
        from netz3d import schlauch; N = Netz(); schlauch(N, P, r, 0, seg, zu, oben=(0, 1, 0) if abs(np.gradient(np.asarray(P, float), axis=0)[:, 1]).max() < 1e-3 + 9 * (abs(np.asarray(P)[0][1] - np.asarray(P)[-1][1]) < 1e-3) else (0, 0, 1)); p, n, _, _, t = N.fertig(); W = np.asarray(P, float); q = p[t].mean(1); w = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); d = q - W[np.argmin(((q[:, None] - W[None]) ** 2).sum(2), 1)]; t = t[:, ::-1] if (w * d).sum() < 0 else t; s.roh(p, t.tolist(), m, fern)
    def netz(s, N, m, M=None, fern=None): p, n, mm, _, t = N.fertig(); p = p if M is None else np.asarray([Matrix(M) @ Vector(x) for x in p]); s.roh(p, t.tolist(), m, fern)
    def text(s, t, c, h, m, tief=.02, dreh=0, rohr=None):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = h; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
        if rohr: cu.fill_mode = 'NONE'; cu.bevel_depth = rohr; cu.bevel_resolution = 1; cu.resolution_u = 4
        else: cu.extrude = tief; cu.resolution_u = 4
        o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); b = bmesh.new(); b.from_mesh(me); s.bm(b, m, Matrix.Translation(c) @ Matrix.Rotation(dreh, 4, 'Y')); bpy.data.objects.remove(o)
    def licht(s, p, ziel, w, g, farbe=(1, 1, 1), art='AREA', winkel=None): s.lamp.append((p, ziel, w, g, farbe, art, winkel))
    # ---- backen ----
    def fertig(s, spp=96, gr=2048, welt=((0, 0, 0), 0), rand=3):
        me = bpy.data.meshes.new(s.name); me.from_pydata([B(p) for p in s.v], [], s.f); me.update(); ob = bpy.data.objects.new(s.name, me); bpy.context.collection.objects.link(ob)
        ld = bpy.data.images.new('lm', gr, gr, alpha=False, float_buffer=True)
        for n, c, r, mt, mu, le, ba in s.m:
            q = bpy.data.materials.new(n); q.use_nodes = True; T = q.node_tree; b = T.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*[min(.9, x) for x in c], 1); b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = ba; i = T.nodes.new('ShaderNodeTexImage'); i.image = ld; T.nodes.active = i; me.materials.append(q)
            if n == 'himmel': g = T.nodes.new('ShaderNodeBsdfTransparent'); T.links.new(g.outputs[0], T.nodes['Material Output'].inputs['Surface'])  # Himmelskuppel lässt Sonne und Himmelslicht durch
        me.polygons.foreach_set('material_index', s.fm); fern = np.array(s.fern)
        # doppelte Ecken zusammenlegen, weiche Kanten unter 35 Grad
        b = bmesh.new(); b.from_mesh(me); fl = b.faces.layers.int.new('fern'); nr = b.faces.layers.int.new('nr'); b.faces.ensure_lookup_table()
        for i, f in enumerate(b.faces): f[fl] = int(fern[i]); f[nr] = i
        bmesh.ops.remove_doubles(b, verts=[v for v in b.verts if not any(f[fl] for f in v.link_faces)], dist=1e-5)
        pu = s.mi.get('publikum', -1)
        for e in b.edges: e.smooth = len(e.link_faces) == 2 and (e.calc_face_angle(3) < math.radians(35) or e.link_faces[0].material_index == pu)
        for f in b.faces: f.smooth = True
        b.to_mesh(me); b.free(); me.update(); uv = me.uv_layers.new(name='lm'); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        fern = np.array([a.value for a in me.attributes['fern'].data]).astype(bool); nummer = np.array([a.value for a in me.attributes['nr'].data])
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT'); me.polygons.foreach_set('select', ~fern); bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=0); bpy.ops.uv.average_islands_scale(); wichtig(s, me); bpy.ops.uv.pack_islands(margin=rand / gr, margin_method='FRACTION', rotate=True, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
        U = np.empty(len(me.loops) * 2); me.uv_layers['lm'].data.foreach_get('uv', U); U = U.reshape(-1, 2); U = .004 + U * .992
        fe = [p for p in range(len(me.polygons)) if fern[p]]
        ech = U.copy()
        for p in fe:
            P = me.polygons[p]
            for j, l in enumerate(P.loop_indices): ech[l] = s.uvf[nummer[p]][j % len(s.uvf[nummer[p]])]; U[l] = (-2 - j, -2)  # außerhalb: wird nicht gebacken
        me.uv_layers['lm'].data.foreach_set('uv', U.reshape(-1)); me.update()
        for p, ziel, w, g, c, art, win in s.lamp:
            l = bpy.data.lights.new('l', art); l.energy = w; l.color = c
            if art == 'AREA': l.shape = 'RECTANGLE'; l.size, l.size_y = (g, g) if np.isscalar(g) else g
            elif art == 'SUN': l.angle = math.radians(g)
            else: l.shadow_soft_size = g
            if art == 'SPOT': l.spot_size = math.radians(win); l.spot_blend = .6
            o = bpy.data.objects.new('l', l); o.location = B(p); o.rotation_euler = (Vector(B(ziel)) - Vector(B(p))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
        S = bpy.context.scene; W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[0].default_value = (*welt[0], 1); bg.inputs[1].default_value = welt[1]
        S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = spp; S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 5; S.cycles.sample_clamp_indirect = 8; S.cycles.use_adaptive_sampling = False
        S.render.bake.use_pass_direct = True; S.render.bake.use_pass_indirect = True; S.render.bake.use_pass_color = False; S.render.bake.margin = rand; S.render.bake.margin_type = 'EXTEND'
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        # Weit entfernte Flächen beim Backen ausblenden wäre möglich, sie stören aber nicht
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=rand, use_clear=True)
        P = np.empty(gr * gr * 4, 'f4'); ld.pixels.foreach_get(P); P = P.reshape(gr, gr, 4)[:, :, :3].copy(); np.save('/tmp/lm_%s.npy' % s.name, P)
        P = entrausche(P); import cv2
        J = np.sqrt(np.clip(P / 6, 0, 1)); J = (np.clip(J, 0, 1) * 255 + .5).astype(np.uint8)[::-1]  # Zeile 0 im JPG = oben, das Spiel liest uv.y von oben
        cv2.imwrite(os.path.join(OUT, s.name + '.jpg'), J[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88]); q = P.reshape(-1, 3).max(1); q = q[q > .001]; print('Licht Median %.2f, 95 %% %.2f, max %.1f' % (np.median(q), np.percentile(q, 95), q.max()))
        # ausgeben
        me.calc_loop_triangles(); nT = len(me.loop_triangles); L = np.empty(nT * 3, 'i4'); me.loop_triangles.foreach_get('loops', L); V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]
        vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); NN = np.array([c.vector for c in me.corner_normals])[:, [0, 2, 1]] * [1, 1, -1]; pm = np.empty(nT, 'i4'); me.loop_triangles.foreach_get('material_index', pm)
        ech[:, 1] = np.where(np.isin(np.arange(len(ech)), np.concatenate([list(me.polygons[p].loop_indices) for p in fe]) if fe else []), ech[:, 1], 1 - ech[:, 1])
        mats = [[a, c, r, mt, mu, le] for a, c, r, mt, mu, le, _ in s.m]; assert len(mats) <= 40, len(mats)
        schreibe(s.name, (V[vi[L]], NN[L], np.repeat(pm, 3), ech[L], np.arange(nT * 3).reshape(-1, 3)), mats)
def wichtig(s, me):  # Flächen mit mehr oder weniger Bildpunkten im Lichtbild: K.fein = {Material: Faktor}
    if not getattr(s, 'fein', None): return
    bpy.ops.object.mode_set(mode='OBJECT'); U = np.empty(len(me.loops) * 2); me.uv_layers['lm'].data.foreach_get('uv', U); U = U.reshape(-1, 2)
    for p in me.polygons:
        f = s.fein.get(s.m[p.material_index][0])
        if f: U[list(p.loop_indices)] *= f
    me.uv_layers['lm'].data.foreach_set('uv', U.reshape(-1)); me.update(); bpy.ops.object.mode_set(mode='EDIT')
def entrausche(P):
    import pyoidn as o
    d = o.Device(); d.commit(); f = o.Filter(d, o.OIDN_FILTER_TYPE_RT_LIGHTMAP) if False else o.Filter(d, 'RTLightmap'); A = np.ascontiguousarray(P, 'f4'); C = np.zeros_like(A); f.set_image('color', A, o.OIDN_FORMAT_FLOAT3, A.shape[1], A.shape[0]); f.set_image('output', C, o.OIDN_FORMAT_FLOAT3, A.shape[1], A.shape[0]); f.commit(); f.execute(); print('Entrauschen:', d.get_error()); return C
# ---- gemeinsame Teile ----
def pfosten(K, m='pfosten'):
    for s in (-1, 1):
        K.z((s * 3.05, 0, 0), (s * 3.05, 1.565, 0), .020, m, seg=16); K.z((s * 3.05, 1.565, 0), (s * 3.05, 1.580, 0), .024, m, seg=16); K.q((s * 3.16, .035, 0), (.17, .035, .20), m, .015); K.q((s * 3.24, .11, 0), (.07, .045, .14), 'gewicht', .012)
def sitzer(ziel=130):  # ziel < 100: ganz grob für weit entfernte Ränge
    """sitzende Person als grobes Netz, Teile: 0 Trikot, 1 Haut, 2 Haar, 3 Hose"""
    import fast_simplification as fs; F = FI; L = []
    def t(f, lo, hi, teil, n, h=.03):
        N = Netz(); F.netz(N, f, lo, hi, 0, h, n); p, _, _, _, tr = N.fertig(); p, tr = p.astype('f4'), tr.astype('i4')
        for _ in range(6):
            if len(tr) <= n * 1.2: break
            p, tr = fs.simplify(p, tr, target_reduction=max(.05, 1 - n / len(tr)), agg=9)
        L.append((p.astype(float), tr, teil))
    g = .55 if ziel < 100 else 1; t_ = t; t = lambda f, lo, hi, teil, n, h=.03: t_(f, lo, hi, teil, max(10, int(n * g)), h)
    t(F.ver(.05, F.ell((0, .34, 0), (.17, .28, .12)), F.kap((-.16, .50, 0), (.16, .50, 0), .07), F.kap((.19, .48, 0), (.20, .22, -.10), .05), F.kap((-.19, .48, 0), (-.20, .22, -.10), .05)), (-.32, 0, -.2), (.32, .64, .18), 0, 34); t(F.ell((0, .76, -.01), (.085, .115, .10)), (-.12, .6, -.14), (.12, .92, .12), 1, 20, .025); t(F.schnitt(F.ell((0, .785, .015), (.10, .12, .11)), F.eb((0, -.6, -.8), -.48)), (-.13, .62, -.15), (.13, .95, .16), 2, 16, .025)
    t(F.dazu(F.kap((.09, .10, 0), (.10, .08, -.42), .075, .06), F.kap((-.09, .10, 0), (-.10, .08, -.42), .075, .06), F.kap((.10, .06, -.42), (.10, -.36, -.40), .055, .045), F.kap((-.10, .06, -.42), (-.10, -.36, -.40), .055, .045)), (-.2, -.42, -.52), (.2, .2, .1), 3, 34); return L
def leute(K, plaetze, m='publikum', ziel=130):
    T = sitzer(ziel)
    for x, y, z, w in plaetze:
        u = float(R.random()); c, s = math.cos(w), math.sin(w); g = R.uniform(.92, 1.06)
        for p, tr, teil in T: q = np.c_[p[:, 0] * c + p[:, 2] * s, p[:, 1], -p[:, 0] * s + p[:, 2] * c] * g + [x, y, z]; K.roh(q, tr.tolist(), m, fern=(u, (teil + .5) / 4))
def stuhl(K, x, z, w, sitz='sitzblau', bein='stahl', y=0):
    c, s = math.cos(w), math.sin(w); T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a)); Rt = Matrix.Rotation(w, 4, 'Y'); K.q(f((0, .45, 0)), (.21, .018, .20), sitz, .015, Rt); K.q(f((0, .72, .20)), (.20, .16, .015), sitz, .012, Rt @ Matrix.Rotation(-.12, 4, 'X'))
    for a in (-1, 1):
        for b in (-1, 1): K.z(f((a * .19, .45, b * .17)), f((a * .20, 0, b * .19)), .011, bein, seg=6)
        K.z(f((a * .19, .45, .17)), f((a * .19, .80, .215)), .011, bein, seg=6)
def schiri(K, x, z, dreh=0, m='stahl', sitz='sitzblau'):
    s = 1 if x > 0 else -1
    for a in (-1, 1):
        for b in (-1, 1): K.z((x + a * .38, 0, z + b * .36), (x + a * .22, 1.45, z + b * .22), .022, m, seg=8)
        for y in (.35, .70, 1.05): t = y / 1.45; K.z((x - s * (.38 - .16 * t), y, z - .36 + .14 * t), (x - s * (.38 - .16 * t), y, z + .36 - .14 * t), .015, m, seg=6)
    K.q((x, 1.46, z), (.25, .022, .26), sitz, .015); K.q((x + s * .24, 1.80, z), (.018, .28, .25), sitz, .015); K.q((x - s * .05, 1.72, z - .27), (.20, .015, .02), m, .008); K.q((x - s * .05, 1.72, z + .27), (.20, .015, .02), m, .008); K.q((x - s * .30, 1.76, z), (.13, .012, .22), m, .008)
def tasche(K, x, z, w, m): Rt = Matrix.Rotation(w, 4, 'Y'); K.q((x, .15, z), (.38, .14, .15), m, .05, Rt); K.q((x, .30, z), (.12, .012, .012), 'gewicht', .006, Rt); K.q((x, .155, z), (.386, .02, .156), 'streif', .01, Rt)

def halle():
    K = Karte('halle'); M = K.mat
    M('boden', '#c98f55', .30, 0, 2); M('prall', '#d8b483', .55, 0, 6); M('putz', '#e9e6de', .9, 0, 10); M('decke', '#d9dbdc', .8, 0, 12); M('binder', '#b8834c', .6, 0, 6); M('rahmen', '#5c646e', .5, .3); M('fenster', '#dcecff', .4, 0, 25, 2.6, 9); M('lampe', '#fff6e6', .4, 0, 0, 5.5, 16); M('lampeng', '#cfd3d8', .5, .3)
    M('holz', '#b27a42', .5, 0, 6); M('dunkel', '#23272e', .5, 0, 10); M('stahl', '#8d949d', .35, .8); M('pfosten', '#1d5f8f', .35, .2); M('gewicht', '#23272e', .6); M('matte', '#1f55a5', .7, 0, 7); M('leder', '#6b3d20', .5, 0, 7); M('sitzblau', '#2459a8', .5); M('streif', '#ffffff', .6); M('tascher', '#c8232e', .7, 0, 7); M('taschee', '#1d2026', .7, 0, 7)
    M('korb', '#e8622a', .45); M('weiss', '#f0f1ee', .5); M('gruen', '#1c9b52', .5, 0, 0, 1.6); M('tafel', '#101318', .4, 0, 9, 1.5); M('b1', '#d8a020', .6); M('b2', '#d14a1c', .6); M('b3', '#3a7bd0', .5); M('seil', '#c9b48a', .9, 0, 7); M('tor', '#a9b0b8', .5, .5, 12); M('wuergruen', '#2a6b4c', .8, 0, 10)
    X, Z0, Z1, H = 9.3, -13., 10.5, 9.0
    K.flach([(-X, 0, Z1), (X, 0, Z1), (X, 0, Z0), (-X, 0, Z0)], 'boden')
    # Wände: unten Prallwand aus Holz, oben Putz
    for s in (-1, 1): K.flach([(s * X, 0, s * Z1 if s > 0 else Z0), (s * X, 0, Z0 if s > 0 else Z1), (s * X, 2.7, Z0 if s > 0 else Z1), (s * X, 2.7, Z1 if s > 0 else Z0)][::1 if s > 0 else 1], 'prall'); K.q((s * (X - .03), 2.74, (Z0 + Z1) / 2), (.03, .04, (Z1 - Z0) / 2), 'rahmen')
    for z, s in ((Z0, 1), (Z1, -1)): K.flach([(-s * X, 0, z), (s * X, 0, z), (s * X, 2.7, z), (-s * X, 2.7, z)], 'prall'); K.flach([(-s * X, 2.7, z), (s * X, 2.7, z), (s * X, H, z), (-s * X, H, z)], 'putz'); K.q((0, 2.74, z + s * .03), (X, .04, .03), 'rahmen')
    # rechte Wand oben: Fensterband mit fünf Feldern, links: Putz mit Oberlichtband
    for s, (u, o) in ((1, (3.9, 7.7)), (-1, (6.2, 7.7))):
        f = lambda a, b, y0, y1, m: K.flach([(s * X, y0, a if s > 0 else b), (s * X, y0, b if s > 0 else a), (s * X, y1, b if s > 0 else a), (s * X, y1, a if s > 0 else b)][::-1], m)
        f(Z0, Z1, 2.7, u, 'putz'); f(Z0, Z1, o, H, 'putz'); W = [Z0 + .7 + k * 4.55 for k in range(5)]
        for k, w in enumerate(W):
            f(w, w + 4.0, u, o, 'fenster'); f(w + 4.0, w + 4.55 if k < 4 else Z1, u, o, 'putz')
            for t in (0, 1, 2, 3, 4): K.q((s * (X - .03), (u + o) / 2, w + t), (.035, (o - u) / 2, .035), 'rahmen')
            for y in np.linspace(u, o, 3 if s < 0 else 4): K.q((s * (X - .03), y, w + 2), (.035, .035, 2.0), 'rahmen')
        f(Z0, W[0], u, o, 'putz')
    K.flach([(-X, H, Z0), (X, H, Z0), (X, H, Z1), (-X, H, Z1)], 'decke')
    for z in np.arange(-11, 10, 4.2): K.q((0, H - .42, z), (X, .40, .13), 'binder', 0, None, None, ('-x', '+x', '+y'))
    for x in (-5.4, 0, 5.4):
        for z in np.arange(-8.9, 9, 4.2): K.q((x, H - .62, z), (1.15, .05, .30), 'lampeng', .02); K.flach([(x - 1.08, H - .675, z - .24), (x + 1.08, H - .675, z - .24), (x + 1.08, H - .675, z + .24), (x - 1.08, H - .675, z + .24)], 'lampe'); [K.z((x + a, H, z), (x + a, H - .57, z), .008, 'stahl', seg=5) for a in (-.9, .9)]
    # Sprossenwand links
    for k in range(5):
        z = -8.5 + k * 1.15
        for a in (0, 1.0): K.q((-X + .10, 1.35, z + a), (.055, 1.35, .022), 'holz', .006)
        for y in np.linspace(.18, 2.55, 14): K.z((-X + .10, y, z), (-X + .10, y, z + 1.0), .019, 'holz', seg=7)
    # Basketballkorb hinten
    K.q((0, 3.35, Z0 + 1.35), (.90, .53, .015), 'weiss', .01); [K.q((x, y, Z0 + 1.367), h, 'korb') for x, y, h in ((0, 3.40, (.30, .018, .003)), (0, 3.03, (.30, .018, .003)), (-.29, 3.215, (.018, .20, .003)), (.29, 3.215, (.018, .20, .003)))]
    a = np.arange(24) / 24 * TAU_; K.rohr(np.c_[.225 * np.cos(a), 0 * a + 3.05, Z0 + 1.62 + .225 * np.sin(a)], .012, 'korb', 7, True); [K.z((s_ * .5, y, Z0), (s_ * .5, 3.5, Z0 + 1.33), .035, 'stahl', seg=8) for s_ in (-1, 1) for y in (3.0, 4.6)]
    for k in range(12): w = k / 12 * TAU_; v = w + .26; K.z((.22 * math.cos(w), 3.04, Z0 + 1.62 + .22 * math.sin(w)), (.12 * math.cos(v), 2.62, Z0 + 1.62 + .12 * math.sin(v)), .004, 'weiss', seg=4); K.z((.22 * math.cos(v), 3.04, Z0 + 1.62 + .22 * math.sin(v)), (.12 * math.cos(w), 2.62, Z0 + 1.62 + .12 * math.sin(w)), .004, 'weiss', seg=4)
    # Geräteraumtor, Tür, Uhr, Anzeigetafel, Fluchtweg
    K.q((-5.6, 1.35, Z0 + .03), (1.75, 1.35, .03), 'tor'); K.q((-5.6, 2.72, Z0 + .05), (1.85, .07, .05), 'rahmen'); [K.q((-5.6 + s_ * 1.80, 1.36, Z0 + .05), (.05, 1.36, .05), 'rahmen') for s_ in (-1, 1)]
    for x in (4.3, 5.25): K.q((x, 1.08, Z0 + .03), (.465, 1.08, .03), 'wuergruen', .01); K.q((x + (.36 if x < 5 else -.36), 1.05, Z0 + .08), (.012, .16, .02), 'stahl', .008)
    K.q((4.78, 2.46, Z0 + .06), (.30, .14, .04), 'gruen', .01); K.q((4.78, 5.15, Z0 + .09), (1.75, .98, .09), 'dunkel', .02); K.flach([(3.13, 4.27, Z0 + .185), (6.43, 4.27, Z0 + .185), (6.43, 6.03, Z0 + .185), (3.13, 6.03, Z0 + .185)], 'tafel')
    K.z((-3.0, 5.4, Z0), (-3.0, 5.4, Z0 + .08), .36, 'dunkel', seg=32); K.z((-3.0, 5.4, Z0 + .08), (-3.0, 5.4, Z0 + .085), .325, 'weiss', seg=32)
    for k in range(12): w = k / 12 * TAU_; K.q((-3 + .275 * math.sin(w), 5.4 + .275 * math.cos(w), Z0 + .088), (.008, .030, .002), 'dunkel', 0, Matrix.Rotation(-w, 4, 'Z'))
    K.q((-3 + .055, 5.4 + .07, Z0 + .092), (.010, .10, .002), 'dunkel', 0, Matrix.Rotation(-.66, 4, 'Z')); K.q((-3 - .09, 5.4 + .06, Z0 + .094), (.007, .13, .002), 'dunkel', 0, Matrix.Rotation(1.0, 4, 'Z'))
    # Turngeräte: Kasten, Matten, Bänke, Ballwagen, Seile
    for k in range(4): b = .36 - k * .035; K.q((6.6, .13 + k * .24, -11.2), (.78 - k * .03, .115, b), 'holz', .012); K.q((6.6, .13 + k * .24, -11.2 + b + .004), (.16, .025, .006), 'dunkel', .003)
    K.q((6.6, 1.10, -11.2), (.70, .075, .25), 'leder', .05)
    for k in range(5): K.q((-7.9 + R.uniform(-.05, .05), .10 + k * .165, 5.6 + R.uniform(-.06, .06)), (1.0, .078, 1.45), 'matte' if k != 2 else 'tascher', .02)
    K.q((-8.95, 1.05, -1.0), (.14, 1.05, 1.0), 'matte', .04, Matrix.Rotation(-.10, 4, 'Z'))
    for z in (-7.2, -2.6, 2.0):
        x = 7.9; K.q((x, .33, z), (.13, .018, 1.9), 'holz', .008); K.q((x, .10, z), (.04, .035, 1.85), 'holz', .006); [K.q((x, .16, z + a), (.15, .155, .045), 'holz', .008) for a in (-1.5, 1.5)]
    tasche(K, 7.35, -4.7, 1.35, 'tascher'); tasche(K, 7.4, .1, 1.8, 'taschee'); [K.z((7.88, .35, z), (7.88, .58, z), .034, m, seg=12) or K.z((7.88, .58, z), (7.88, .62, z), .016, 'weiss', seg=10) for z, m in ((-3.3, 'b3'), (-3.05, 'gruen'), (1.2, 'b3'))]; K.q((7.88, .358, -1.7), (.10, .012, .28), 'weiss', .008)
    bx, bz = 3.1, -11.9; K.q((bx, .30, bz), (.55, .02, .36), 'stahl', .01); K.q((bx, .95, bz), (.57, .015, .015), 'stahl'); [K.z((bx + a * .54, .12, bz + b * .35), (bx + a * .54, .95, bz + b * .35), .014, 'stahl', seg=6) for a in (-1, 1) for b in (-1, 1)]; [K.q((bx, y, bz + b * .35), (.54, .010, .010), 'stahl') for y in (.5, .72, .95) for b in (-1, 1)]
    for k in range(13): c = (bx - .40 + (k % 5) * .20 + R.uniform(-.02, .02), .46 + .19 * (k // 5), bz + (-.16 if k % 2 else .14)); K.k(c, .118, ('b2', 'b1', 'b3', 'weiss')[k % 4], 16)
    for k in range(5): x = -7.9 + k * .20; K.z((x, H - .8, -12.3), (x, .55, -12.3), .017, 'seil', seg=6); K.k((x, .5, -12.3), (.035, .06, .035), 'dunkel', 8)
    schiri(K, 4.15, 0); pfosten(K); stuhl(K, -4.5, -4.2, -math.pi / 2, y=0); stuhl(K, -4.5, 3.4, -math.pi / 2)
    # zweites Feld im Hintergrund nur als zusammengerolltes Netz am Rand
    K.z((8.4, .12, -9.6), (8.4, .12, -8.0), .11, 'dunkel', seg=14)
    K.licht((22, 13, -4), (0, 1, -1), 3.4, 3, (1., .93, .82), 'SUN'); K.fertig(*ARG, welt=((.75, .85, 1), .5))
TAU_ = 2 * math.pi

def arena():
    K = Karte('arena'); M = K.mat
    M('boden', '#15171d', .22, 0, 11); M('matte', '#0f6b52', .75, 0, 1); M('mattenrand', '#0b4437', .8, 0, 7); M('dunkel', '#14161c', .7, 0, 10); M('stufe', '#262a33', .85, 0, 4); M('sitz', '#7a1f2c', .6, 0, 0); M('sitz2', '#1f3a66', .6, 0, 0); M('publikum', '#ffffff', .9, 0, 16); M('bande', '#0a0d14', .5, 0, 22, 1.7, .55); M('schirm', '#4a5f8a', .4, 0, 9, 1.5, 1.4)
    M('traverse', '#9aa1ab', .3, .9); M('strahler', '#1b1d22', .4, .5); M('linse', '#fff8ea', .3, 0, 0, 14, 30); M('gold', '#ff9a3c', .4, 0, 27, 4.5, 5); M('blau', '#3cc8ff', .4, 0, 27, 4.5, 5); M('pfosten', '#e8ecef', .3, .4); M('gewicht', '#23272e', .6); M('stahl', '#aab1ba', .3, .9); M('sitzblau', '#d8dde4', .5); M('streif', '#ffffff', .6); M('tascher', '#c8232e', .7, 0, 7); M('taschee', '#1d5fae', .7, 0, 7); M('gelaender', '#5a616c', .35, .8); M('weiss', '#f0f1ee', .5); M('tuch', '#0c0d11', .95, 0, 7); M('kiste', '#1c1f26', .5, .1, 8); M('gelb', '#f4c52a', .5)
    M('tunnel', '#ffffff', .4, 0, 0, 3, 5); M('haut', '#c98f68', .7); M('hemd', '#1b2a52', .8); M('hosed', '#16181d', .8); M('haare', '#2a1a12', .8)
    X, Z0, Z1, H = 16., -19., 16., 14.
    K.flach([(-X, 0, Z1), (X, 0, Z1), (X, 0, Z0), (-X, 0, Z0)], 'boden'); K.q((0, .006, 0), (3.85, .006, 7.65), 'matte', 0, None, None, ('-y',)); K.q((0, .003, 0), (4.35, .003, 8.15), 'mattenrand', 0, None, None, ('-y',))
    for z, s in ((Z0, 1), (Z1, -1)): K.flach([(-s * X, 0, z), (s * X, 0, z), (s * X, H, z), (-s * X, H, z)], 'dunkel')
    for s in (-1, 1): K.flach([(s * X, 0, Z0 if s < 0 else Z1), (s * X, 0, Z1 if s < 0 else Z0), (s * X, H, Z1 if s < 0 else Z0), (s * X, H, Z0 if s < 0 else Z1)][::-1], 'dunkel')
    K.flach([(-X, H, Z0), (X, H, Z0), (X, H, Z1), (-X, H, Z1)], 'dunkel')
    # LED-Banden rund ums Feld
    def bande(x0, z0, x1, z1):
        n = max(1, round(math.hypot(x1 - x0, z1 - z0) / 2.4)); d = np.array([x1 - x0, 0, z1 - z0]); L = np.linalg.norm(d); d /= L; q = np.array([-d[2], 0, d[0]]); a = np.array([x0, 0, z0]); w = math.atan2(-d[2], d[0]); c = a + d * L / 2
        K.q(c + [0, .40, 0] - q * .05, (L / 2, .40, .045), 'kiste', .01, Matrix.Rotation(w, 4, 'Y')); f = q * .001
        K.flach([a + [0, .05, 0] + f, a + d * L + [0, .05, 0] + f, a + d * L + [0, .76, 0] + f, a + [0, .76, 0] + f], 'bande')
        for k in range(n): p = a + d * L * (k + .5) / n - q * .28; K.q(p + [0, .16, 0], (.03, .16, .22), 'strahler', .01, Matrix.Rotation(w, 4, 'Y'))
    bande(-6.6, -10.2, 6.6, -10.2); bande(6.6, -9.4, 6.6, -1.6); bande(6.6, 1.6, 6.6, 9.4); bande(-6.6, -1.6, -6.6, -9.4); bande(-6.6, 9.4, -6.6, 1.6)
    # Tribünen hinten und an den Seiten
    P = []
    def rang(ox, oz, w, breite, n, luecke=None, m='sitz', y0=1.0):
        T = Matrix.Translation((ox, 0, oz)) @ Matrix.Rotation(w, 4, 'Y'); Rt = Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a)); K.q(f((0, y0 / 2 - .02, .42)), (breite / 2, y0 / 2 + .02, .02), 'tuch', 0, Rt); K.q(f((0, y0 + .85, .45)), (breite / 2, .022, .022), 'gelaender', 0, Rt); [K.z(f((x, y0, .45)), f((x, y0 + .85, .45)), .016, 'gelaender', seg=6) for x in np.linspace(-breite / 2, breite / 2, max(2, int(breite / 1.6)))]
        for k in range(n):
            y = y0 + k * .46; z = -k * .84; K.q(f((0, y - .25, z)), (breite / 2, .25, .42), 'stufe', 0, Rt, None, ('-y',))
            for x in np.arange(-breite / 2 + .35, breite / 2 - .2, .56):
                if any(abs(x - g) < .55 for g in (luecke or ())): continue
                K.q(f((x, y + .40, z + .02)), (.22, .035, .20), m if (int(x * 1.8 + 40) // 5 + k // 3) % 3 else 'sitz2', 0, Rt, None, ('-y',)); K.q(f((x, y + .64, z - .20)), (.22, .20, .025), m if (int(x * 1.8 + 40) // 5 + k // 3) % 3 else 'sitz2', 0, Rt, None, ('-y',))
                if R.random() < .80: p = f((x, y + .40, z - .06)); P.append((*p, w + math.pi + R.uniform(-.25, .25)))
    rang(-5.2, -12.3, 0, 9.0, 6, (0,)); rang(5.2, -12.3, 0, 9.0, 6, (0,)); rang(-9.0, 0, math.pi / 2, 17.5, 6, (-4.5, 4.5)); rang(9.0, 0, -math.pi / 2, 17.5, 6, (-4.5, 4.5)); print('Publikum', len(P)); leute(K, P)
    # Tunnel in der Mitte hinten
    for k in range(4):
        z = -12.0 - k * 1.35; K.q((-.58, 1.35, z), (.035, 1.35, .04), 'gold' if k % 2 == 0 else 'blau', .01); K.q((.58, 1.35, z), (.035, 1.35, .04), 'gold' if k % 2 == 0 else 'blau', .01); K.q((0, 2.70, z), (.615, .035, .04), 'gold' if k % 2 == 0 else 'blau', .01)
    # Leinwände
    K.q((0, 8.35, -18.3), (6.35, 2.65, .12), 'kiste', .03); K.flach([(-6.2, 5.85, -18.17), (6.2, 5.85, -18.17), (6.2, 10.85, -18.17), (-6.2, 10.85, -18.17)], 'schirm')
    for s in (-1, 1): K.z((s * 8.6, 0, -15.5), (s * 8.6, 11, -15.5), .06, 'traverse', seg=8); [K.q((s * (7.6 + k * .55), 7.4, -17.2 + k * .25), (.05, 3.0, .05), 'gold' if s < 0 else 'blau', .02) for k in range(4)]
    # Traversen mit Strahlern über dem Feld
    def trav(a, b):
        a, b = np.array(a, float), np.array(b, float); d = (b - a); L = np.linalg.norm(d); d /= L; q = np.cross(d, [0, 1, 0]); E = [q * .17 + [0, .17, 0], -q * .17 + [0, .17, 0], -q * .17 - [0, .17, 0], q * .17 - [0, .17, 0]]
        for e in E: K.z(a + e, b + e, .024, 'traverse', seg=6)
        n = int(L / .62)
        for k in range(n):
            p, r = a + d * L * k / n, a + d * L * (k + 1) / n
            for i in range(4): K.z(p + E[i], r + E[(i + 1) % 4], .011, 'traverse', seg=4, deckel=False)
    for x in (-4.4, 4.4): trav((x, 10.4, -8.6), (x, 10.4, 8.6))
    for z in (-8.6, 0, 8.6): trav((-4.4, 10.4, z), (4.4, 10.4, z))
    for s in (-1, 1):
        for z in np.linspace(-7.6, 7.6, 7):
            p = np.array([s * 4.4, 10.0, z]); d = np.array([-s * 1.6, -9.5, 0]); d /= np.linalg.norm(d); K.z(p, p + d * .34, .105, 'strahler', .135, seg=14); K.z(p + d * .342, p + d * .347, .120, 'linse', seg=14); K.licht(tuple(p + d * .42), (s * 1.5, 0, z * .86), 900, .10, (1, .97, .92), 'SPOT', 58)
    for s, c in ((-1, (1, .48, .14)), (1, (.16, .62, 1))):
        for z in (-13.5, -6, 1.5, 9): K.licht((s * 6.8, 9.8, z), (s * 13.5, 1.5, z), 900, .4, c, 'SPOT', 90)
    K.licht((0, 11.8, 0), (0, 0, 0), 900, 10, (.75, .82, 1))
    # Schiedsrichter, Linienrichter, Bänke, Kamera
    schiri(K, 4.95, 0); schiri_p = (5.0, 1.47, 0)
    def person(x, y, z, w):
        for (p, tr, teil), m in zip(sitzer(500), ('hemd', 'haut', 'haare', 'hosed')): c, s = math.cos(w), math.sin(w); q = np.c_[p[:, 0] * c + p[:, 2] * s, p[:, 1], -p[:, 0] * s + p[:, 2] * c] + [x, y, z]; K.roh(q, tr.tolist(), m)
    person(5.0, 1.48, 0, math.pi / 2)
    for x, z, w in ((-4.95, -6.9, -math.pi / 2), (4.95, -6.9, math.pi / 2), (-1.55, -8.9, math.pi), (1.55, -8.9, math.pi), (-4.95, 6.9, -math.pi / 2)): stuhl(K, x, z, w, 'sitzblau'); person(x, .46, z, w if abs(x) > 2 else math.pi)
    for s in (-1, 1): stuhl(K, s * 5.6, -3.0, s * math.pi / 2); stuhl(K, s * 5.6, 3.0, s * math.pi / 2); tasche(K, s * 5.55, -2.2, 1.57, 'tascher' if s < 0 else 'taschee'); K.q((s * 5.6, .20, 2.2), (.18, .20, .18), 'kiste', .03); [K.z((s * 5.6 + a, .40, 2.2 + a), (s * 5.6 + a, .60, 2.2 + a), .032, 'blau' if a > 0 else 'weiss', seg=10) for a in (-.07, .07)]
    pfosten(K); K.fertig(*ARG, welt=((.3, .4, .7), .05), rand=2)

def blob(K, c, r, m, n=2, sig=.18, seed=0, fern=None):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=n, radius=1); g = np.random.default_rng(seed); F = g.normal(size=(5, 3)) * 1.7; H = g.random(5) * 6; r = np.array((r,) * 3 if np.isscalar(r) else r)
    for v in b.verts: p = np.array(v.co); v.co = Vector(p * r * (1 + sig * np.mean(np.sin(F @ p + H)) * 2) + np.array(c))
    s = [v.co[:] for v in b.verts]; b.verts.index_update(); K.roh(s, [[v.index for v in f.verts] for f in b.faces], m, fern); b.free()
def baum(K, x, z, h, r, seed, m='laub', n=2):
    g = np.random.default_rng(seed); K.z((x, -.05, z), (x + g.uniform(-.2, .2), h * .55, z), .17 * r / 2, 'rinde', .10 * r / 2, 9)
    for k in range(4): w = k * 1.6 + g.random(); K.z((x, h * .42, z), (x + math.cos(w) * r * .55, h * .68, z + math.sin(w) * r * .55), .07 * r / 2, 'rinde', .03, 6)
    for k in range(9): w = k * 2.4 + g.random(); q = 0 if k == 0 else r * g.uniform(.40, .62); y = h * (.92 if k == 0 else g.uniform(.58, .86)); blob(K, (x + math.cos(w) * q, y, z + math.sin(w) * q), r * g.uniform(.42, .60), m if k % 3 else 'laub2', n, .24, seed * 10 + k)

def garten():
    K = Karte('garten'); M = K.mat
    M('rasen', '#4f8a2f', .95, 0, 15); M('zaun', '#9c6b41', .8, 0, 6); M('hecke', '#3c7a2e', .95, 0, 17); M('ferne', '#5d5a72', 1, 0, 28); M('laub', '#4d8a30', .95, 0, 17); M('laub2', '#6fa03a', .95, 0, 17); M('rinde', '#5a4030', .95, 0, 10); M('himmel', '#ffffff', 1, 0, 18, 1, 0); M('wand', '#ecdcc0', .9, 0, 10); M('ziegel', '#a5482e', .8, 0, 26); M('scheibe', '#ffd48a', .3, 0, 25, 2.0, 3.0); M('rahmen', '#f4f1ea', .5); M('deck', '#a8764a', .7, 0, 6); M('birne', '#ffd58a', .4, 0, 0, 9, 40); M('kabel', '#1c1a18', .8)
    M('pfosten', '#e9e4d8', .5, 0, 0); M('gewicht', '#4a4f58', .7); M('stahl', '#3a3f47', .4, .7); M('tisch', '#7a5030', .6, 0, 6); M('stoffr', '#d8452e', .85, 0, 7); M('stoffw', '#f6f0e2', .85, 0, 7); M('stoffb', '#2f8fb0', .85, 0, 7); M('gelb', '#f2c230', .6); M('rosa', '#ff8fb4', .5); M('wasser', '#3fb8d8', .08, 0, 24); M('erde', '#4a3526', .95, 0, 10); M('stein', '#a9a49a', .9, 0, 4); M('grill', '#1a1b1e', .35, .3); M('glut', '#ff6a1c', .6, 0, 0, 4, 8); M('weiss', '#fbfaf5', .5); M('zwerg', '#c8232e', .6); M('haut', '#e8b08a', .7); M('blau', '#3a5fc0', .6); M('blatt', '#3f7a2a', .9)
    # Himmel und Rasen
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=20, radius=80); bmesh.ops.rotate(b, matrix=Matrix.Rotation(math.pi / 2, 3, 'X'), verts=b.verts); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.y < -14], context='VERTS'); bmesh.ops.reverse_faces(b, faces=b.faces); K.bm(b, 'himmel', None, True)
    X, Z0, Z1 = 9.6, -14., 13.; K.flach([(-X, 0, Z1), (X, 0, Z1), (X, 0, Z0), (-X, 0, Z0)], 'rasen'); K.flach([(-78, -.05, 78), (78, -.05, 78), (78, -.05, -78), (-78, -.05, -78)], 'ferne', True); [blob(K, (62 * math.sin(k * .449), -1.5, -62 * math.cos(k * .449)), (18, 7.5 + 3 * math.sin(k * 2.3), 14), 'ferne', 2, .1, 60 + k, True) for k in range(14)]
    # Zaun rundum
    def zaun(a, b, h=1.7):
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; w = math.atan2(-d[2], d[0]); n = int(L / .17); Rt = Matrix.Rotation(w, 4, 'Y')
        for k in range(n): p = a + d * (k + .5) * L / n; hh = h + R.uniform(-.02, .02); K.q(p + [0, hh / 2 + .04, 0], (.070, hh / 2, .011), 'zaun', 0, Rt, None, ('-y',))
        q = np.array([-d[2], 0, d[0]])
        for y in (.40, h - .30): K.q((a + b) / 2 + [0, y, 0] + q * .035, (L / 2, .040, .020), 'zaun', 0, Rt)
        for k in range(int(L / 2.4) + 1): K.q(a + d * min(L, k * 2.4) + [0, h / 2 + .06, 0] + q * .07, (.045, h / 2 + .06, .045), 'zaun', .008, Rt)
    zaun((-3.2, 0, Z0), (X, 0, Z0)); zaun((X, 0, Z0), (X, 0, Z1)); zaun((-X, 0, Z1), (-X, 0, -5.2)); zaun((X, 0, Z1), (-X, 0, Z1))
    # Haus hinten links mit Terrasse
    hx0, hx1, hz = -X - 3.5, -3.2, Z0 + 1.0; K.q(((hx0 + hx1) / 2, 1.75, hz - 3), ((hx1 - hx0) / 2, 1.75, 3), 'wand', 0, None, None, ('-y',)); d = 1.05
    cx = (hx0 + hx1) / 2; w2 = (hx1 - hx0) / 2 + .45; K.roh([(cx - w2, 3.35, hz + .5), (cx + w2, 3.35, hz + .5), (cx + w2, 6.0, hz - 3), (cx - w2, 6.0, hz - 3), (cx - w2, 3.23, hz + .5), (cx + w2, 3.23, hz + .5)], [[0, 1, 2, 3], [4, 5, 1, 0]], 'ziegel'); K.roh([(cx - w2, 3.23, hz + .5), (cx + w2, 3.23, hz + .5), (cx + w2, 3.23, hz - .1), (cx - w2, 3.23, hz - .1)][::-1], [[0, 1, 2, 3]], 'rahmen'); K.roh([(hx1, 3.5, hz), (hx1, 3.5, hz - 6), (hx1, 5.9, hz - 3)], [[0, 1, 2]], 'wand'); K.q((cx - 2.2, 5.9, hz - 2.6), (.35, .9, .35), 'ziegel', .02)
    K.z((cx - w2, 3.26, hz + .56), (cx + w2, 3.26, hz + .56), .06, 'stahl', seg=8); K.z((hx1 + .1, 3.2, hz + .5), (hx1 + .1, .1, hz + .08), .04, 'stahl', seg=8)
    def fenster(x, y, b, h, tuer=0): K.q((x, y, hz + .02), (b + .07, h + .07, .035), 'rahmen', .01); K.flach([(x - b, y - h, hz + .058), (x + b, y - h, hz + .058), (x + b, y + h, hz + .058), (x - b, y + h, hz + .058)], 'scheibe'); K.q((x, y, hz + .065), (.025, h, .012), 'rahmen'); (K.q((x, y + .1, hz + .065), (b, .02, .012), 'rahmen'), K.q((x, y - h - .10, hz + .10), (b + .12, .025, .10), 'stein', .01), [K.k((x - b + .1 + i * .2, y - h + .02, hz + .14), (.10, .11, .08), ('rosa', 'zwerg', 'blatt', 'gelb')[i % 4], 7) for i in range(int(b * 10))]) if not tuer else None
    fenster(-8.2, 1.75, .75, .62); fenster(-5.3, 1.22, .95, 1.12, 1); K.q((-6.4, .09, hz + 1.5), (3.2, .09, 1.5), 'deck', .01, None, None, ('-y',)); K.z((-3.75, 2.35, hz + .10), (-3.75, 2.35, hz + .2), .07, 'stahl', seg=10); K.k((-3.75, 2.28, hz + .22), .075, 'birne', 10)
    # Bäume, Hecke, Beete
    baum(K, 6.9, -11.3, 6.3, 2.5, 3, n=3); baum(K, 12.5, -6.5, 7.5, 3.1, 4, n=3); baum(K, -12.4, -1.5, 7.4, 3.0, 5, n=3); baum(K, 13.0, 5, 6.6, 2.7, 6); baum(K, 1.5, -18.5, 8.4, 3.4, 7); baum(K, -12.8, 8.0, 6.8, 2.8, 8); baum(K, 9.5, -19., 9, 3.6, 9); baum(K, 15.5, -14., 8, 3.3, 10); baum(K, 6, 17, 7, 3, 12); baum(K, -5, 17, 7.5, 3, 13)
    for k in range(9): blob(K, (-2.0 + k * .88, .55, Z0 + .75), (.62, .68 + .1 * (k % 2), .46), 'hecke', 2, .16, 40 + k)
    for k in range(34):
        x = X - .55 + R.uniform(-.25, .2); z = -9 + k * .47; K.z((x, 0, z), (x + R.uniform(-.06, .06), .38 + .25 * R.random(), z), .010, 'blatt', seg=4); K.k((x, .42 + .28 * R.random(), z), (.075, .055, .075), ('rosa', 'gelb', 'weiss', 'zwerg', 'blau')[k % 5], 8); K.k((x, .16, z), (.18, .16, .16), 'blatt', 7)
    # Lichterketten quer über den Garten
    def kette(a, b, durch, n):
        a, b = np.array(a, float), np.array(b, float); t = np.linspace(0, 1, 26); P = a + (b - a) * t[:, None]; P[:, 1] -= durch * 4 * t * (1 - t); K.rohr(P, .007, 'kabel', 4)
        for k in range(n): u = (k + .5) / n; p = a + (b - a) * u; p[1] -= durch * 4 * u * (1 - u); K.z(p, p - [0, .06, 0], .014, 'kabel', seg=5); K.k(p - [0, .10, 0], (.038, .048, .038), 'birne', 8); K.licht(tuple(p - [0, .2, 0]), (p[0], 0, p[2]), 16, .05, (1, .72, .38), 'POINT')
    for x, z in ((-7.8, 9.2), (7.8, 9.2), (-7.9, -3.2), (7.9, -3.4)): K.z((x, 0, z), (x, 4.9, z), .05, 'zaun', seg=8)
    kette((-6.5, 3.6, hz + .5), (6.9, 4.9, -11.0), .7, 13); kette((-7.9, 4.8, -3.2), (6.9, 4.9, -11.0), .8, 13); kette((-7.9, 4.8, -3.2), (7.9, 4.8, -3.4), .55, 0 + 14); kette((-7.8, 4.8, 9.2), (-7.9, 4.8, -3.2), .6, 10); kette((7.8, 4.8, 9.2), (7.9, 4.8, -3.4), .6, 10); kette((-7.8, 4.8, 9.2), (7.8, 4.8, 9.2), .6, 12)
    # Wimpelkette am Zaun
    a = np.array([-3.0, 2.15, Z0 + .3]); b = np.array([6.2, 2.5, Z0 + .3]); t = np.linspace(0, 1, 24); P = a + (b - a) * t[:, None]; P[:, 1] -= .35 * 4 * t * (1 - t); K.rohr(P, .006, 'stoffw', 4)
    for k in range(22): p = (P[k] + P[k + 1]) / 2; K.roh([p + [-.13, 0, 0], p + [.13, 0, 0], p + [0, -.30, .01], p + [-.13, 0, -.004], p + [.13, 0, -.004], p + [0, -.30, .006]], [[2, 1, 0], [3, 4, 5]], ('stoffr', 'gelb', 'stoffb', 'rosa')[k % 4])
    # Tisch mit Getränken, Stühle, Grill, Liegestühle, Planschbecken, Gartenzwerg
    tx, tz = -6.6, hz + 1.5; K.q((tx, .92, tz), (.75, .025, .45), 'tisch', .01); [K.q((tx + a * .65, .55, tz + b * .36), (.035, .37, .035), 'tisch') for a in (-1, 1) for b in (-1, 1)]; [K.z((tx + x, .945, tz + z), (tx + x, 1.08, tz + z), .032, m, seg=10) for x, z, m in ((-.4, .1, 'stoffr'), (-.1, -.2, 'gelb'), (.35, .15, 'stoffb'), (.15, .25, 'rosa'))]; K.z((tx + .05, .945, tz), (tx + .05, 1.22, tz), .06, 'wasser', seg=14)
    stuhl(K, tx - 1.1, tz, math.pi / 2, 'stoffw', y=.18); stuhl(K, tx + 1.1, tz + .1, -math.pi / 2, 'stoffw', y=.18); stuhl(K, tx + .2, tz + .85, math.pi, 'stoffr', y=.18)
    gx, gz = -4.05, hz + 2.45; K.k((gx, .98, gz), (.33, .22, .33), 'grill', 20); K.z((gx, 1.0, gz), (gx, 1.02, gz), .325, 'glut', seg=20); [K.z((gx + .24 * math.cos(w), .18, gz + .24 * math.sin(w)), (gx + .12 * math.cos(w), .86, gz + .12 * math.sin(w)), .013, 'stahl', seg=6) for w in (0, 2.1, 4.2)]
    def liege(x, z, w, m): T = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a)); [K.z(f((s_ * .30, .05, -.55)), f((s_ * .30, .95, .55)), .020, 'deck', seg=6) or K.z(f((s_ * .27, .05, .60)), f((s_ * .27, .62, -.35)), .020, 'deck', seg=6) for s_ in (-1, 1)]; t = np.linspace(0, 1, 9); V = [f((s_ * .27, .90 - .62 * u - .16 * math.sin(math.pi * u), .50 - .95 * u)) for u in t for s_ in (-1, 1)]; K.roh(V + [tuple(np.array(v) - [0, .008, 0]) for v in V], [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(8)] + [[18 + 2 * i + 2, 18 + 2 * i + 3, 18 + 2 * i + 1, 18 + 2 * i] for i in range(8)], m)
    liege(7.9, -8.3, -.7 + math.pi, 'stoffr'); liege(7.6, -6.6, -1.0 + math.pi, 'stoffb'); a = np.arange(36) / 36 * TAU_; px, pz = -7.6, -7.6
    for y, m in ((.11, 'stoffb'), (.29, 'stoffw'), (.47, 'stoffb')): K.rohr(np.c_[px + 1.05 * np.cos(a), 0 * a + y, pz + 1.05 * np.sin(a)], .11, m, 10, True)
    K.flach([(px + .98 * math.cos(w), .42, pz - .98 * math.sin(w)) for w in a], 'wasser'); K.k((px + .3, .50, pz + .2), (.14, .09, .11), 'gelb', 12); K.k((px + .20, .63, pz + .16), .065, 'gelb', 10); K.k((px + .135, .625, pz + .135), (.03, .016, .024), 'stoffr', 6)
    zx, zz = 5.4, -12.9; K.z((zx, 0, zz), (zx, .34, zz), .13, 'blau', .09, 12); K.k((zx, .42, zz), .085, 'haut', 12); K.z((zx, .46, zz), (zx + .02, .74, zz), .092, 'zwerg', .004, 12); K.k((zx, .36, zz + .055), (.075, .10, .05), 'weiss', 10); K.k((zx, .42, zz + .088), .02, 'rosa', 6); [K.k((zx + s_ * .06, .02, zz + .06), (.05, .035, .08), 'erde', 8) for s_ in (-1, 1)]
    for k in range(5): K.z((-2.6 + k * .95 + R.uniform(-.1, .1), -.01, -10.9 + .5 * math.sin(k)), (-2.6 + k * .95, .025, -10.9 + .5 * math.sin(k)), .34, 'stein', seg=9)
    K.k((8.3, .11, 1.6), .11, 'stoffr', 14); tasche_ = None; K.q((7.7, .30, 3.4), (.55, .03, .75), 'stoffb', .01); K.q((7.7, .33, 3.4), (.55, .004, .10), 'weiss'); schiri(K, 4.6, 0, 0, 'deck', 'stoffw'); pfosten(K)
    K.licht((-26, 11.5, -34), (0, 0, 0), 13, 2.5, (1, .60, .30), 'SUN'); K.fertig(*ARG, welt=((.62, .60, .85), 2.1), rand=2)

def dach():
    K = Karte('dach'); M = K.mat
    M('boden', '#2b3140', .62, 0, 23); M('mauer', '#6a4436', .85, 0, 5); M('beton', '#767a82', .85, 0, 4); M('kappe', '#8d9199', .7, 0, 10); M('himmel', '#ffffff', 1, 0, 19, 1, 0); M('stadt', '#ffffff', .9, 0, 20, 1, 0); M('stahl', '#6d747e', .4, .8); M('dunkel', '#1b1e25', .6, .3); M('klima', '#b9bdc2', .5, .3, 12); M('gitter', '#4a5059', .5, .5, 8); M('holz', '#6b4b34', .85, 0, 6); M('fluter', '#f2f6ff', .3, 0, 0, 12, 34); M('neonp', '#ff2f8a', .4, 0, 27, 6, 9); M('neonc', '#22d8ff', .4, 0, 27, 6, 9); M('neong', '#ffc23a', .4, 0, 27, 6, 9); M('tuer', '#3a6a72', .5, .2, 10); M('warm', '#ffc98a', .4, 0, 25, 2.2, 5)
    M('pfosten', '#e8ecef', .3, .4); M('gewicht', '#23272e', .6); M('sitzblau', '#e4572e', .5); M('streif', '#ffffff', .6); M('tascher', '#c8232e', .7, 0, 7); M('palette', '#a87c4c', .8, 0, 6); M('kissen', '#2f8fb0', .9, 0, 7); M('kissen2', '#e0a030', .9, 0, 7); M('blatt', '#2f6a35', .95, 0, 17); M('topf', '#a5553a', .8); M('rot', '#ff3020', .4, 0, 0, 7, 0); M('graffiti', '#ffffff', .8, 0, 30); M('zaun', '#5a616c', .4, .8); M('birne', '#ffd58a', .4, 0, 0, 7, 26); M('kabel', '#15161a', .8); M('rohr', '#a9adb3', .35, .8)
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=150); bmesh.ops.rotate(b, matrix=Matrix.Rotation(math.pi / 2, 3, 'X'), verts=b.verts); bmesh.ops.reverse_faces(b, faces=b.faces); K.bm(b, 'himmel', None, True)
    X, Z0, Z1 = 9.0, -13., 12.; K.flach([(-X, 0, Z1), (X, 0, Z1), (X, 0, Z0), (-X, 0, Z0)], 'boden')
    # Brüstung und Zaun
    for x, z, a, c in ((0, Z0, X, .15), (0, Z1, X, .15)): K.q((x, .45, z), (a + .15, .45, c), 'mauer', 0, None, None, ('-y',)); K.q((x, .93, z), (a + .22, .035, c + .06), 'kappe', .01)
    for x in (-X, X): K.q((x, .45, (Z0 + Z1) / 2), (.15, .45, (Z1 - Z0) / 2), 'mauer', 0, None, None, ('-y',)); K.q((x, .93, (Z0 + Z1) / 2), (.21, .035, (Z1 - Z0) / 2 + .2), 'kappe', .01)
    for z in (Z0,):
        for x in np.linspace(-X, X, 8): K.z((x, .95, z), (x, 3.1, z), .032, 'zaun', seg=8)
        for y in (1.1, 2.05, 3.08): K.z((-X, y, z), (X, y, z), .020, 'zaun', seg=6)
        for x in np.arange(-X + .16, X, .32): K.z((x, 1.1, z), (x, 3.08, z), .0065, 'zaun', seg=4, deckel=False)
    # Stadt: Hochhäuser ringsum, uv.x = Zufall, uv.y = Art
    def haus(x, z, b, t, y1, y0=-70):
        u = float(R.random()); v = float(R.random()); K.q((x, (y0 + y1) / 2, z), (b, (y1 - y0) / 2, t), 'stadt', 0, None, (u, v), ('-y',))
        if R.random() < .5: K.q((x + R.uniform(-.3, .3) * b, y1 + 1.2, z), (b * .35, 1.2, t * .35), 'stadt', 0, None, (u, v), ('-y',))
        if y1 > 16: K.z((x, y1, z), (x, y1 + R.uniform(4, 10), z), .16, 'stadt', seg=4, fern=(u, .01)); K.q((x, y1 + .4, z), (.3, .3, .3), 'rot', 0, None, True)
    for k in range(86):
        w = k * 2.39996 + R.uniform(-.1, .1); r = 24 + 72 * math.sqrt((k + .5) / 86); x, z = r * math.sin(w), -r * math.cos(w) - 4; g = R.random(); haus(x, z, R.uniform(3, 6.5), R.uniform(3, 6.5), (-9 + g * 14 if r < 42 else -6 + g ** 2 * 44) * (1 if z < 10 else .5))
    # Treppenhaus mit Tür, Leuchtschrift und Wasserturm
    K.q((-6.1, 1.55, -11.1), (1.9, 1.55, 1.35), 'mauer', 0, None, None, ('-y',)); K.q((-6.1, 3.16, -11.1), (2.05, .07, 1.5), 'kappe', .01); K.q((-6.9, 1.05, -9.73), (.48, 1.05, .03), 'tuer', .01); K.q((-6.55, 1.05, -9.69), (.02, .07, .03), 'stahl', .008); K.q((-6.9, 2.35, -9.68), (.16, .09, .07), 'warm', .02); K.licht((-6.9, 2.2, -9.4), (-6.9, 0, -9), 30, .1, (1, .75, .45), 'POINT')
    K.q((-5.2, 1.75, -9.735), (.62, .80, .01), 'dunkel', .005); K.flach([(-5.78, 1.0, -9.72), (-4.62, 1.0, -9.72), (-4.62, 2.5, -9.72), (-5.78, 2.5, -9.72)], 'graffiti')
    K.q((3.9, 4.35, -12.3), (3.15, .05, .05), 'stahl'); K.q((3.9, 5.75, -12.3), (3.15, .05, .05), 'stahl'); [K.z((3.9 + a * 2.9, .9, -12.35), (3.9 + a * 2.9, 5.9, -12.35), .055, 'stahl', seg=8) for a in (-1, 0, 1)]; K.text('SMASH', (2.95, 5.05, -12.15), 1.42, 'neonp', rohr=.030)
    # Federball als Neonröhre neben der Schrift
    fx, fy, fz = 6.75, 5.0, -12.15; a = np.linspace(-.3, math.pi + .3, 14); K.rohr([(fx + .16 * math.cos(t) - .35, fy + .16 * math.sin(t) * 0 - .16 * math.sin(t) - .25, fz) for t in a], .024, 'neonc', 6)
    for q in (-1, -.35, .35, 1): K.rohr([(fx - .35 + q * .15, fy - .22, fz), (fx - .35 + q * .36, fy + .52, fz)], .020, 'neonc', 6)
    for y, r in ((.02, .215), (.26, .285)): K.rohr([(fx - .35 - r, fy + y, fz), (fx - .35 + r, fy + y, fz)], .018, 'neonc', 6)
    wx, wz = 7.0, -9.6; [K.z((wx + a * .75, 0, wz + b_ * .75), (wx + a * .62, 2.6, wz + b_ * .62), .05, 'stahl', seg=6) for a in (-1, 1) for b_ in (-1, 1)]; K.q((wx, 2.62, wz), (.95, .05, .95), 'holz'); K.z((wx, 2.66, wz), (wx, 4.35, wz), .92, 'holz', seg=22); K.z((wx, 4.35, wz), (wx, 5.0, wz), 1.0, 'dunkel', .02, 22); [K.z((wx, y, wz), (wx, y + .05, wz), .935, 'stahl', seg=22) for y in (2.9, 3.5, 4.1)]
    for a in (-1, 1): K.z((wx - .75, .3 if a < 0 else 2.4, wz + .75), (wx + .75, 2.4 if a < 0 else .3, wz + .75), .018, 'stahl', seg=5)
    # Klimageräte, Rohre, Schüssel
    for x, z, w in ((7.4, -4.6, 0), (7.4, -2.9, 0), (-7.6, -6.6, 0)):
        K.q((x, .62, z), (.62, .50, .62), 'klima', .03); K.q((x, .06, z), (.55, .06, .55), 'dunkel'); K.z((x, 1.12, z), (x, 1.20, z), .46, 'dunkel', seg=22); K.z((x, 1.20, z), (x, 1.21, z), .44, 'gitter', seg=22); K.q((x - (.625 if x > 0 else -.625), .62, z), (.01, .36, .48), 'gitter')
    K.rohr([(7.4, .25, -2.2), (7.4, .25, 1.6), (8.4, .25, 1.9), (8.5, .25, 5.5)], .07, 'rohr', 9); [K.q((7.4, .09, z), (.11, .09, .05), 'dunkel') for z in (-1.4, 0, 1.2)]; K.z((8.2, 0, 7.4), (8.2, 1.5, 7.4), .16, 'rohr', seg=12); K.z((8.2, 1.5, 7.4), (8.2, 1.62, 7.4), .24, 'rohr', .10, 12)
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=20, v_segments=12, radius=.75); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z > -.45], context='VERTS'); bmesh.ops.solidify(b, geom=b.faces[:], thickness=.02); K.bm(b, 'klima', Matrix.Translation((-7.9, 4.0, -11.4)) @ Matrix.Rotation(-2.2, 4, 'X') @ Matrix.Rotation(.5, 4, 'Y')); K.z((-7.6, 3.2, -11.4), (-7.75, 3.7, -11.5), .04, 'stahl', seg=6)
    # Flutlichtmasten in den Ecken
    for x, z in ((-7.2, -6.0 + 14.6), (7.2, 8.6), (-7.3, -8.2), (5.3, -11.0)):
        h = 6.4; K.z((x, 0, z), (x, h, z), .06, 'stahl', seg=10); K.q((x, .06, z), (.22, .06, .22), 'beton'); d = Vector((-x, -h, -z * .7)).normalized(); K.z((x - .55, h, z), (x + .55, h, z), .035, 'stahl', seg=6)
        for a in (-.36, .36): Rt = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4(); c = Vector((x + a, h - .05, z)); K.q(c, (.25, .19, .06), 'dunkel', .015, Rt); K.q(c + d * .062, (.215, .155, .004), 'fluter', 0, Rt)
        K.licht((x + d.x * .35, h + d.y * .35, z + d.z * .35), (x * .12, 0, z * .22), 1500, .45, (.93, .96, 1), 'SPOT', 110)
    # Lounge: Paletten, Kissen, Pflanzen, Lichterkette
    lx, lz = -7.4, -2.6
    for k in range(2): K.q((lx, .14 + k * .15, lz), (.62, .065, 1.35), 'palette', .008)
    K.q((lx, .44, lz), (.60, .085, 1.32), 'kissen', .05); K.q((lx - .52, .78, lz), (.10, .26, 1.32), 'kissen', .06, Matrix.Rotation(.12, 4, 'Z')); [K.q((lx - .28, .70, lz + a), (.09, .20, .20), 'kissen2', .06, Matrix.Rotation(.3, 4, 'Z')) for a in (-.8, .5)]; K.q((lx + 1.15, .16, lz), (.36, .16, .5), 'palette', .008); K.z((lx + 1.15, .32, lz + .1), (lx + 1.15, .52, lz + .1), .033, 'neong', seg=10)
    for x, z, s_ in ((-8.1, -.4, 1), (-8.1, -4.9, 1.2), (7.9, 3.4, 1.1), (-3.6, -12.2, 1.3), (-8.0, 5.4, 1.1)): K.z((x, 0, z), (x, .42 * s_, z), .19 * s_, 'topf', .26 * s_, 14); [blob(K, (x + .13 * math.cos(k * 2.1), (.62 + .17 * k) * s_, z + .13 * math.sin(k * 2.1)), .27 * s_, 'blatt', 2, .3, int(x * 10 + z + k) % 97 + 100) for k in range(4)]
    def kette(a, b, durch, n):
        a, b = np.array(a, float), np.array(b, float); t = np.linspace(0, 1, 22); P = a + (b - a) * t[:, None]; P[:, 1] -= durch * 4 * t * (1 - t); K.rohr(P, .007, 'kabel', 4)
        for k in range(n): u = (k + .5) / n; p = a + (b - a) * u; p[1] -= durch * 4 * u * (1 - u); K.k(p - [0, .07, 0], (.036, .046, .036), 'birne', 8); K.licht(tuple(p - [0, .17, 0]), (p[0], 0, p[2]), 5, .05, (1, .72, .38), 'POINT')
    kette((-7.3, 5.6, -8.2), (-7.2, 5.6, 8.6), .8, 14); kette((-7.3, 5.6, -8.2), (5.3, 5.8, -11.0), .6, 12); schiri(K, 4.3, 0, 0, 'stahl', 'sitzblau'); tasche(K, 5.6, 2.8, 1.4, 'tascher'); stuhl(K, 5.7, -5.2, math.pi / 2); pfosten(K)
    K.licht((-40, 40, -30), (0, 0, 0), .10, 1, (.55, .68, 1), 'SUN'); K.fertig(*ARG, welt=((.20, .16, .42), .35), rand=2)
if __name__ == '__main__':
    ARG = (int(sys.argv[2]) if len(sys.argv) > 2 else 96, int(sys.argv[3]) if len(sys.argv) > 3 else 2048); import time; t = time.time(); globals()[sys.argv[1]](); print('%.0f s' % (time.time() - t))
