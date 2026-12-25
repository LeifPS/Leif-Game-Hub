"""Rendert das Hub-Icon von Matchball (Tischtennisball, Federball und Tennisball auf ihren drei Belägen). Aufruf: python3 hub.py"""
import bpy, os, math, cv2, numpy as np
from mathutils import Matrix, Vector
from zeig import lade, szene, licht, kamera
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'screens', 'matchball-icon.webp')
def matte(n, c, r=.5):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; return m
def saiten(ob, p=.0098, w=.105):
    m = next(m for m in ob.data.materials if 'saiten' in m.name); t = m.node_tree; N, L = t.nodes, t.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (.95, .96, .93, 1); g = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Object'], s.inputs[0]); A = []
    for a in ('X', 'Z'):
        q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = 1 / p; L.new(s.outputs[a], q.inputs[0]); f = N.new('ShaderNodeMath'); f.operation = 'FRACT'; L.new(q.outputs[0], f.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'LESS_THAN'; c.inputs[1].default_value = w; L.new(f.outputs[0], c.inputs[0]); A.append(c)
    x = N.new('ShaderNodeMath'); x.operation = 'MAXIMUM'; L.new(A[0].outputs[0], x.inputs[0]); L.new(A[1].outputs[0], x.inputs[1]); L.new(x.outputs[0], b.inputs['Alpha'])
def ebene(m, x, z, bx, bz, y, w=0):
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.scale = (bx, bz, 1); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(w, 4, 'Y') @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((bx, bz, 1, 1)); o.data.materials.append(m)
szene(1024, 1024, 48); s = bpy.context.scene; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'
W = math.radians(-28); d = Vector((math.cos(W), 0, -math.sin(W))); n = Vector((math.sin(W), 0, math.cos(W))); weiss = matte('linie', (.92, .93, .9), .6); B = .172
for i, c in ((1, (.012, .075, .36)), (0, (.012, .235, .095)), (-1, (.50, .105, .028))):
    q = n * (i * B + (.6 - B / 2) * i); ebene(matte('f%d' % i, c, .62), q.x, q.z, 3, B if i == 0 else 1.2, .055, W)
for i in (-1, 1): q = n * i * B / 2; ebene(weiss, q.x, q.z, 3, .0115, .0540, W)
def kugel(o, r, m, seg=96):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=o, segments=seg, ring_count=seg // 2); k = bpy.context.object; bpy.ops.object.shade_smooth(); k.data.materials.append(m); return k
kugel((-.098, -.02, .112), .069, matte('tt', (.95, .94, .90), .35))
f = matte('filz', (.66, .86, .045), .95); N, L = f.node_tree.nodes, f.node_tree.links; t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 420; bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .002; L.new(t.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], N['Principled BSDF'].inputs['Normal'])
o = Vector((.095, -.03, -.112)); R = .078; kugel(o, R, f); M = Matrix.Rotation(.9, 3, 'Z') @ Matrix.Rotation(.55, 3, 'X') @ Matrix.Rotation(.5, 3, 'Y'); cu = bpy.data.curves.new('naht', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0036; sp = cu.splines.new('POLY'); sp.points.add(239); sp.use_cyclic_u = True
for i in range(240): t = i / 240 * math.tau; v = M @ Vector((.75 * math.cos(t) + .25 * math.cos(3 * t), .75 * math.sin(t) - .25 * math.sin(3 * t), .866 * math.sin(2 * t))) * (R - .0016) + o; sp.points[i].co = (*v, 1)
nh = bpy.data.objects.new('naht', cu); bpy.context.collection.objects.link(nh); cu.materials.append(matte('nahtm', (.93, .95, .88), .8))
b = lade('ball_feder'); ax = Vector((-.62, .28, -.66)).normalized(); b.matrix_world = Matrix.Translation((.020, -.10, .020)) @ Vector((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4() @ Matrix.Scale(2.0, 4)
licht((-.9, -1.5, 1.3), 85, .35, (1, .97, .92)); licht((1.4, -1.1, .3), 22, .8, (.75, .88, 1)); licht((0, -2, -1), 16, 2)
s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .66, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = .6
kamera((.012, -3, .012), (.012, 0, .012), .43); s.render.filepath = '/tmp/icon.png'; bpy.ops.render.render(write_still=True)
i = cv2.resize(cv2.imread('/tmp/icon.png')[:, :, :3], (512, 512), interpolation=cv2.INTER_AREA); f = (i / 255.) ** 1.45 * 1.1; g = f.mean(2, keepdims=True); i = (np.clip(g + (f - g) * 1.22, 0, 1) * 255).astype(np.uint8); cv2.imwrite(Z, i, [cv2.IMWRITE_WEBP_QUALITY, 90]); cv2.imwrite('/tmp/icon512.jpg', i)
