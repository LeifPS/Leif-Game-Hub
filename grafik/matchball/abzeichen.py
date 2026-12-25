"""Pokale (Siegmodell) und die 22 Rangabzeichen fürs Tennis -> rang/ten_*.webp. Tischtennis und Badminton haben ihre Abzeichen aus Netzkante und Federleicht.
python3 abzeichen.py [pokal] [t_n ...]"""
from netz3d import *
import baelle, sys, os, math
C, S = np.cos, np.sin
def pokal():
    pokal_('sieg_pokal'); pokal_('sieg_pokal_ten')
def pokal_(name):
    N = Netz(); dreh(N, [(0, 0), (.085, 0), (.088, .006), (.088, .034), (.080, .040), (.060, .044)], 1, 40); dreh(N, [(.060, .044), (.030, .056), (.018, .080), (.016, .110), (.026, .128), (.030, .136), (.022, .146), (.040, .166), (.078, .200), (.096, .250), (.100, .300), (.106, .304), (.106, .312), (.098, .314), (.092, .300), (.088, .250), (.070, .205), (.0, .185)], 0, 48)
    for s in (-1, 1): t = np.linspace(0, 1, 18); schlauch(N, np.c_[s * (.092 + .062 * np.sin(np.pi * t) ** .8), .286 - .092 * t, 0 * t], .0085 * (1 - .3 * t), 0, 10)
    M = np.eye(4); M[:3, :3] = np.diag([2.0, -2.0, 2.0]) ; M[1, 1] = 2.0; R = np.eye(4); R[1, 3] = .425
    if name.endswith('ten'): kugel(N, (0, .372, 0), .078, 4, 30); t = np.arange(80) / 80 * TAU; P = np.c_[C(t) + .32 * C(3 * t), 1.06 * S(2 * t), S(t) - .32 * S(3 * t)]; schlauch(N, P / np.linalg.norm(P, axis=1)[:, None] * .0785 + [0, .372, 0], .0036, 5, 6, True)
    q = baelle.F['feder'][0](); mm = [4, 5, 4, 4, 4, 4, 4]; p, n, m, u, i = q.fertig(); T = np.diag([1.9, -1.9, 1.9]); T = np.array([[1.9, 0, 0], [0, -1.9, 0], [0, 0, -1.9]]); name.endswith('ten') or N.add(p @ T.T + [0, .292, 0], n @ np.sign(T).T, i, np.where(m == 1, 5, 4))
    a = np.arange(40) / 40 * TAU; schlauch(N, np.c_[.0985 * C(a), 0 * a + .272, .0985 * S(a)], .004, 3, 8, True); quader(N, (0, .021, .0875), (.040, .010, .003), 0, .002)
    fe, ba = ('#cbe53a', '#f4f6ee') if name.endswith('ten') else ('#fbfaf5', '#1f7a4d'); schreibe(name, N, [['gold', lin('#f0b32c'), .2, 1, 0, 0, 0], ['sockel', lin('#17181c'), .3, .1, 0, 0, 0], ['x', lin('#ffffff'), .4, 0, 0, 0, 0], ['zier', lin('#d6202c'), .3, .3, 0, 0, 0], ['feder', lin(fe), .6, 0, 0, 0, 0], ['band', lin(ba), .4, 0, 0, 0, 0]])
# ---- Abzeichen ----
RANG = [('#eab083', '#b06a38', '#4a2816', '#d98a52'), ('#f4f7fa', '#aab6c4', '#2f3a47', '#dfe6ee'), ('#ffe28a', '#e9ae2c', '#6e3a0a', '#ffd766'), ('#b9fff2', '#45bfb0', '#0f4a48', '#8af0e0'), ('#cfe6ff', '#5b9dff', '#15306e', '#a8ceff'), ('#ffc1d3', '#df3f74', '#5a0f30', '#ff8ab0'), ('#ffe0a8', '#ff6a2b', '#5a1212', '#ffc23a')]
def umriss(t, r=1.):
    if t == 0: a = np.arange(72) / 72 * TAU; return np.c_[C(a), S(a)] * r
    P = {1: [(.0, 1.05), (.92, .62), (.92, -.52), (0, -1.05), (-.92, -.52), (-.92, .62)], 2: [(-.95, .78), (0, 1.05), (.95, .78), (.88, -.30), (0, -1.10), (-.88, -.30)], 3: [(-.62, 1.0), (.62, 1.0), (1.05, .30), (.72, -.72), (0, -1.15), (-.72, -.72), (-1.05, .30)], 4: [(0, 1.18), (.66, .80), (1.10, .28), (.78, -.55), (0, -1.22), (-.78, -.55), (-1.10, .28), (-.66, .80)],
         5: [(0, 1.02), (.55, 1.08), (1.02, .70), (.94, -.12), (.52, -.80), (0, -1.22), (-.52, -.80), (-.94, -.12), (-1.02, .70), (-.55, 1.08)], 6: [(C(np.pi / 2 + k * TAU / 16) * (1.18 if k % 2 == 0 else .98), S(np.pi / 2 + k * TAU / 16) * (1.18 if k % 2 == 0 else .98)) for k in range(16)]}[t]
    import schlaeger; return schlaeger.runder(np.array(P) * r, .10 * r, 96)
def bild(t, n, ziel):
    import bpy; from zeig import szene, licht, kamera, lade; from mathutils import Matrix, Euler
    s = szene(384, 384, 56); s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.world.node_tree.nodes['Background'].inputs[1].default_value = .9; f = RANG[t] if t >= 0 else ('#c2cbd2', '#7d8a94', '#2a333b', '#c2cbd2')
    mt = {}
    def mat(h, rauh=.3, met=.0, gl=0):
        k = (h, rauh, met, gl)
        if k not in mt: q = bpy.data.materials.new('m'); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(h), 1); b.inputs['Roughness'].default_value = rauh; b.inputs['Metallic'].default_value = met; b.inputs['Emission Color'].default_value = (*lin(h), 1); b.inputs['Emission Strength'].default_value = gl; mt[k] = q
        return mt[k]
    def koerper(U, tief, z, m, bev=.03):
        U = np.asarray(U); U = U if flaeche(U) > 0 else U[::-1]; k = len(U); me = bpy.data.meshes.new('k'); me.from_pydata([(x, -z, y) for x, y in U] + [(x, -(z + tief), y) for x, y in U], [], [list(range(k)), list(range(2 * k - 1, k - 1, -1))] + [[(i + 1) % k, i, k + i, k + (i + 1) % k] for i in range(k)]); me.materials.append(m); o = bpy.data.objects.new('k', me); bpy.context.collection.objects.link(o)
        import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); w = o.modifiers.new('b', 'BEVEL'); w.width = bev; w.segments = 3; w.limit_method = 'ANGLE'; w.angle_limit = .6; [setattr(p, 'use_smooth', True) for p in me.polygons]; w2 = o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
    def rohr(P, r, m, zu=True):
        N = Netz(); schlauch(N, P, r, 0, 12, zu); p, _, _, _, i = N.fertig(); me = bpy.data.meshes.new('r'); me.from_pydata([(a, -c, b) for a, b, c in p], [], i.tolist()); me.materials.append(m); [setattr(q, 'use_smooth', True) for q in me.polygons]; o = bpy.data.objects.new('r', me); bpy.context.collection.objects.link(o); return o
    metall = mat(f[1], .26, .85 if t in (1, 2, 6) else .45); hell = mat(f[0], .3, .35); dunkel = mat(f[2], .55); stufe = max(0, t)
    # Flügel aus Federn: je Rang mehr, je Stufe länger
    anz = 0 if t < 1 else min(5, 1 + t) + (n - 1) // 2
    if t == 0: anz = n - 1
    for s_ in (-1, 1):
        for k in range(anz):
            w = 1.06 - k * .26; l = (.60 + .07 * n + .016 * stufe) * (1 - .07 * k); c = np.array([s_ * (.66 + .03 * k), .50 - k * .17]); d = np.array([s_ * C(w), S(w)]); q = np.array([-d[1], d[0]]); u = np.linspace(0, 1, 16); b = .118 * np.sqrt(np.clip(S(np.pi * np.minimum(1, u * .90 + .07)), 0, 1)); mi = c + d * ((.12 + u * l)[:, None]) - np.array([0, .10]) * (u ** 2)[:, None]
            koerper(np.vstack([mi + q * b[:, None], (mi - q * b[:, None])[::-1]]), .045, -.16 + .022 * (k % 2) - .02 * k, hell if k % 2 == 0 else metall, .018); rohr(np.c_[mi[1:-2], np.full(13, -.108 + .022 * (k % 2) - .02 * k)], .010, mat(f[2], .5), False)
    T = max(t, 0); koerper(umriss(T, .90), .16, -.12, metall, .05); koerper(umriss(T, .765), .05, .035, dunkel, .02); rohr(np.c_[umriss(T, .765), np.full(len(umriss(T)), .055)], .026, hell)
    if t >= 3: rohr(np.c_[umriss(T, .655), np.full(len(umriss(T)), .087)], .010, mat(f[3], .3, .5, .5))
    # Schläger und Ball
    def ding(name, p, k, r, farben): o = lade(name, farben={a: lin(b) for a, b in farben.items()}); o.location = (p[0], -p[2], p[1]); o.scale = (k,) * 3; o.rotation_euler = Euler((0, r, 0)); return o
    def tball(c, r, farbe):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=(c[0], -c[2], c[1])); o = bpy.context.object; o.data.materials.append(mat(farbe, .85)); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
        u = np.arange(90) / 90 * TAU; P = np.c_[C(u) + .32 * C(3 * u), 1.06 * S(2 * u), S(u) - .32 * S(3 * u)]; P = P / np.linalg.norm(P, axis=1)[:, None]; a, b = .7, .5; P = P @ np.array([[C(a), 0, S(a)], [0, 1, 0], [-S(a), 0, C(a)]]) @ np.array([[C(b), S(b), 0], [-S(b), C(b), 0], [0, 0, 1]]); rohr(P * r * 1.002 + np.array(c), r * .045, mat('#f4f6ee', .7))
    if t >= 0:
        L = [(.0, .62)] if t < 2 else [(-.66, .62), (.66, -.62)][::1]
        F1 = dict(rahmen=f[3], rahmenB='#ffffff', schaft='#dfe4ea', griff='#14161a', kappe=f[1], saiten='#ffffff')
        if t < 2: ding('ten_iso', (.12, .02, .16), 2.30, .62, F1)
        else: ding('ten_iso', (-.25, .08, .15), 1.95, -.62, F1); ding('ten_iso', (.25, .08, .20), 1.95, .62, F1)
        bx, by, bk = ((-.30, .20, 4.4) if t < 2 else (0, .46, 4.2)); tball((bx + (.02 if t < 2 else 0), by - .06, .34), .155 if t < 2 else .150, '#cbe53a')
    else:
        tball((0, 0, .20), .40, '#a8b2ba')
    # Schild mit Stufe
    if t >= 0:
        y0 = -.80; koerper([(-.47, y0 + .17), (.47, y0 + .17), (.58, y0), (.47, y0 - .17), (-.47, y0 - .17), (-.58, y0)], .12, .06, metall, .03); koerper([(-.41, y0 + .115), (.41, y0 + .115), (.49, y0), (.41, y0 - .115), (-.41, y0 - .115), (-.49, y0)], .03, .165, dunkel, .012)
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = ['III', 'II', 'I'][n - 1]; cu.size = .27; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .02; cu.bevel_depth = .006; cu.offset = .008; cu.space_character = 1.25; o = bpy.data.objects.new('t', cu); o.location = (0, -.215, y0 - .003); o.rotation_euler = (math.pi / 2, 0, 0); cu.materials.append(mat(f[0], .3, .2, .25)); bpy.context.collection.objects.link(o)
        if t >= 3:
            for s_ in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(radius=.052, location=(s_ * .345, -.205, y0)); o = bpy.context.object; o.data.materials.append(mat(f[3], .1, .1, .7)); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    if t >= 5:
        o = lade('sieg_krone', farben={'gold': lin('#f0b32c' if t == 6 else f[0]), 'samt': lin(f[2]), 'rubin': lin(f[1]), 'saphir': lin(f[3])}); o.scale = (1.75 + .12 * n,) * 3; o.location = (0, -.02, .93); o.rotation_euler = Euler((.30, 0, .2))
    elif t in (3, 4): P = np.array([(0, .16), (.12, .03), (0, -.15), (-.12, .03)]) * (1 + .1 * n) + [0, 1.0]; koerper(P, .10, -.03, mat(f[3], .08, .2, .55), .03)
    licht((-2.6, -4.2, 3.8), 330, 1.6); licht((3.2, -3.4, .6), 110, 1.2, (1, .92, .82)); licht((0, 2.2, 3), 160, 1.6); kamera((0, -9, .06), (0, 0, .06), 3.16); s.render.filepath = '/tmp/abz.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image; Image.open('/tmp/abz.png').save(ziel, quality=88, method=6)
if __name__ == '__main__':
    a = sys.argv[1:]
    if 'pokal' in a: pokal()
    for t in range(-1, 7):
        for n in ((1,) if t < 0 else (1, 2, 3)):
            k = 'ohne' if t < 0 else f'{t}_{n}'
            if not a or k in a: bild(t, n, os.path.join(OUT, '..', 'rang', f'ten_{k}.webp')); print(k, flush=True)
