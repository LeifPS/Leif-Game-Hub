"""Schnelle Ansicht der erzeugten Modelle: python3 zeig.py ziel.png name1 name2 ... (rendert mit Cycles)"""
import bpy, sys, json, base64, struct, numpy as np, os
from netz3d import OUT
def lade(name, ordner=OUT, farben=None):
    d = base64.b64decode(json.load(open(os.path.join(ordner, name + '.json')))[0]['b64']); hl = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + hl]); o = 4 + hl
    V = np.frombuffer(d, dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('u', '<u2', 2), ('x', '<u2')], count=h['v'], offset=o); I = np.frombuffer(d, '<u4', h['i'], o + h['v'] * 16).reshape(-1, 3)
    p = V['p'] / 32767 * h['ext']; me = bpy.data.meshes.new(name); I = I[np.unique(np.sort(I, 1), axis=0, return_index=True)[1]]; me.from_pydata((p[:, [0, 2, 1]] * [1, -1, 1]).tolist(), [], I.tolist()); me.update()
    for x in h['mats']:
        q = bpy.data.materials.new(name + x[0]); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; c = (farben or {}).get(x[0], x[1]); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = x[2]; b.inputs['Metallic'].default_value = x[3]; b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = x[5]; b.inputs['Alpha'].default_value = .35 if x[4] == 65 else 1; me.materials.append(q)
    me.polygons.foreach_set('material_index', V['m'][I[:, 0]].astype(int)); me.polygons.foreach_set('use_smooth', np.ones(len(I), bool)); n = V['n'] / 127.; me.normals_split_custom_set_from_vertices((n[:, [0, 2, 1]] * [1, -1, 1]).tolist())
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
def szene(w, h, spp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.device = 'CPU'; s.render.resolution_x = w; s.render.resolution_y = h; s.view_settings.view_transform = 'AgX'; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .42, .5, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = .8; return s
def licht(p, e, g=1, c=(1, 1, 1), ziel=(0, 0, 0)):
    from mathutils import Vector
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = g; l.color = c; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); return o
def kamera(p, ziel, ortho=None, lens=50):
    from mathutils import Vector
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = p; o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; c.lens = lens
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    return o
if __name__ == '__main__':
    ziel, *N = sys.argv[1:]; sp = min(len(N), 9); ze = -(-len(N) // sp); szene(sp * 200, ze * 300, 16)
    for i, n in enumerate(N):
        o = lade(n); d = np.array([v.co for v in o.data.vertices]); g = np.abs(d).max(0); m = (d.max(0) + d.min(0)) / 2; k = .9 / max((d.max(0) - d.min(0))[0], (d.max(0) - d.min(0))[2] / 1.4); o.scale = (k,) * 3; o.location = (i % sp - m[0] * k, 0, -(i // sp) * 1.5 - m[2] * k)
        if n[:3] in ('bad','ten','tt_'): o.rotation_euler = (0, 0, .35)
        if n.startswith('ball'): from mathutils import Euler, Matrix; o.rotation_euler = Euler((-.5, .6, 0)); o.location = (i % sp + .1, 0, -(i // sp) * 1.5 + .2)
    licht((-3, -6, 5), 900, 3, ziel=(sp / 2, 0, -ze / 2)); licht((sp + 2, -4, 2), 300, 2, (1, .85, .7), ziel=(sp / 2, 0, -ze / 2)); kamera(((sp - 1) / 2, -10, -(ze - 1) * .75), ((sp - 1) / 2, 0, -(ze - 1) * .75), max(sp, ze * 1.5)); bpy.context.scene.render.filepath = os.path.abspath(ziel); bpy.ops.render.render(write_still=True)
