"""Rendert das Hub-Icon von Federleicht (Schläger und Federball auf dem Feld). Aufruf: python3 hub.py"""
import bpy, os, math, cv2, numpy as np
from mathutils import Matrix, Vector
from zeig import lade, szene, licht, kamera
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'screens', 'federleicht-icon.webp')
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
ebene(matte('feld', (.012, .235, .095), .62), 0, 0, 3, 3, .055); weiss = matte('linie', (.92, .93, .9), .6); W = math.radians(-24); d = Vector((math.cos(W), 0, -math.sin(W)))
ebene(weiss, -.005, .118, 3, .030, .0545, W); n = Vector((math.sin(W), 0, math.cos(W))); q = Vector((-.005, 0, .118)) + d * .11 - n * .5; ebene(weiss, q.x, q.z, .030, 1.0, .0544, W)
r = lade('racket_iso'); saiten(r); r.matrix_world = Matrix.Translation((.018, 0, -.022)) @ Matrix.Rotation(math.radians(40), 4, 'Y') @ Matrix.Rotation(math.radians(6), 4, 'X') @ Matrix.Scale(1.16, 4)
b = lade('ball_feder'); ax = Vector((-.62, .28, -.66)).normalized()
v = np.array([q.co for q in b.data.vertices]); print('Ball', v.min(0), v.max(0)); r2 = np.array([q.co for q in r.data.vertices]); print('Schläger', r2.min(0), r2.max(0))
b.matrix_world = Matrix.Translation((.048, -.085, .062)) @ Vector((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4() @ Matrix.Scale(1.7, 4)
licht((-.9, -1.5, 1.3), 85, .35, (1, .97, .92)); licht((1.4, -1.1, .3), 22, .8, (.75, .88, 1)); licht((0, -2, -1), 16, 2)
s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .66, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = .6
kamera((.012, -3, .012), (.012, 0, .012), .43); s.render.filepath = '/tmp/icon.png'; bpy.ops.render.render(write_still=True)
i = cv2.resize(cv2.imread('/tmp/icon.png')[:, :, :3], (512, 512), interpolation=cv2.INTER_AREA); f = (i / 255.) ** 1.45 * 1.1; g = f.mean(2, keepdims=True); i = (np.clip(g + (f - g) * 1.22, 0, 1) * 255).astype(np.uint8); cv2.imwrite(Z, i, [cv2.IMWRITE_WEBP_QUALITY, 90]); cv2.imwrite('/tmp/icon512.jpg', i)
