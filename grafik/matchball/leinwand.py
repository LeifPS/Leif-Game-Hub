"""Leinwand im Nachtstadion -> public/matchball/ten/screen_arena.jpg: Tennisball mit Schweif über Platzlinien"""
import bpy, os, numpy as np, math, cv2
from zeig import szene, licht, kamera
from netz3d import *
C, S = np.cos, np.sin
s = szene(1024, 1024, 48); s.view_settings.view_transform = 'Standard'; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.004, .006, .025, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = 1
def mat(h, r=.5, gl=0): q = bpy.data.materials.new('m'); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(h), 1); b.inputs['Roughness'].default_value = r; b.inputs['Emission Color'].default_value = (*lin(h), 1); b.inputs['Emission Strength'].default_value = gl; return q
def netz(P, r, m, zu=True):
    N = Netz(); schlauch(N, P, r, 0, 10, zu); p, _, _, _, i = N.fertig(); me = bpy.data.meshes.new('r'); me.from_pydata([(a, -c, b) for a, b, c in p], [], i.tolist()); me.materials.append(m); [setattr(q, 'use_smooth', True) for q in me.polygons]; o = bpy.data.objects.new('r', me); bpy.context.collection.objects.link(o)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=96, ring_count=48, location=(.35, 0, .12)); o = bpy.context.object; m = mat('#c6e234', .9); T = m.node_tree; n = T.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 45; d = T.nodes.new('ShaderNodeBump'); d.inputs['Strength'].default_value = .35; T.links.new(n.outputs[0], d.inputs['Height']); T.links.new(d.outputs[0], T.nodes['Principled BSDF'].inputs['Normal']); o.data.materials.append(m); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
u = np.arange(140) / 140 * TAU; P = np.c_[C(u) + .32 * C(3 * u), 1.06 * S(2 * u), S(u) - .32 * S(3 * u)]; P /= np.linalg.norm(P, axis=1)[:, None]; a, b = .8, .45; P = P @ np.array([[C(a), 0, S(a)], [0, 1, 0], [-S(a), 0, C(a)]]) @ np.array([[C(b), S(b), 0], [-S(b), C(b), 0], [0, 0, 1]]); netz(P * 1.004 + [.35, .12, 0], .045, mat('#f4f6ee', .8))
g = np.random.default_rng(3)
for k in range(46):  # Schweif
    w = g.uniform(0, TAU); r = math.sqrt(g.random()) * .98; y, z = .12 + r * S(w), r * C(w); l = g.uniform(1.2, 3.2); t = np.linspace(0, 1, 14); netz(np.c_[.1 - t * l, y - .28 * t ** 1.6 * l * .5, np.full(14, z - .3)], .016 * (1 - t) + .001, mat(('#3a7bff', '#8a4dff', '#22c8ff', '#d8f03c')[k % 4], .5, 5), False)
bpy.ops.mesh.primitive_plane_add(size=16, location=(0, 0, -1.25)); bpy.context.object.data.materials.append(mat('#1a3f9c', .35))
for x0, x1, y0, y1 in ((-8, 8, .9, 1.02), (-1.6, -1.48, -8, 8), (2.4, 2.52, -8, 8)): bpy.ops.mesh.primitive_plane_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, -1.245)); o = bpy.context.object; o.scale = (x1 - x0, y1 - y0, 1); o.data.materials.append(mat('#ffffff', .5, .5))
licht((-3, -4, 4), 420, 1.4, (.75, .85, 1)); licht((4, -2, 1), 260, 1, (.75, .4, 1)); licht((1, 3, 3), 300, 1.5, (.4, .7, 1)); kamera((0, -7.4, .5), (0, 0, .02), 2.45 * 1.6, 50)
s.render.pixel_aspect_x = 1; s.render.filepath = '/tmp/lw.png'; bpy.ops.render.render(write_still=True); i = cv2.imread('/tmp/lw.png'); h = i.shape[0]; z = int(h / 2.56); y = int(h * .30); i = cv2.resize(i[y:y + z], (1024, 1024), interpolation=cv2.INTER_CUBIC); cv2.imwrite(os.path.join(OUT, '..', 'ten', 'screen_arena.jpg'), i, [cv2.IMWRITE_JPEG_QUALITY, 88])
