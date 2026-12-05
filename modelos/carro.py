"""Modela o carro da página inicial e exporta em GLB.

    blender -b --factory-startup -P modelos/carro.py

Cada peça clicável tem o nome começando pela parte do carro que ela representa
(motor_, arrefecimento_, freios_, pneus_, eletrica_, escapamento_); a página usa
esse prefixo para saber o que o usuário clicou.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'public', 'models')
sc = bpy.context.scene
for o in list(sc.objects):
    bpy.data.objects.remove(o)


def mat(name, color, rough=0.5, metal=0.0, emissao=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*color, 1)  # cor na prévia do workbench
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emissao:
        b.inputs['Emission Color'].default_value = (*emissao, 1)
        b.inputs['Emission Strength'].default_value = 1.0
    return m


pintura = mat('Pintura', (0.012, 0.07, 1.0), 0.28, 0.35)
vidro = mat('Vidro', (0.015, 0.025, 0.05), 0.06, 0.2)
borracha = mat('Borracha', (0.018, 0.018, 0.02), 0.85)
aro = mat('Aro', (0.75, 0.77, 0.8), 0.25, 1.0)
disco = mat('Disco', (0.35, 0.36, 0.38), 0.4, 1.0)
pinca = mat('Pinca', (1.0, 0.25, 0.015), 0.4)
grade = mat('Grade', (0.02, 0.025, 0.035), 0.5, 0.4)
farol = mat('Farol', (0.9, 0.95, 1.0), 0.1, 0.0, (0.6, 0.75, 1.0))
lanterna = mat('Lanterna', (0.8, 0.02, 0.02), 0.2, 0.0, (0.6, 0.0, 0.0))
escape = mat('Escape', (0.6, 0.6, 0.62), 0.3, 1.0)
plastico = mat('Plastico', (0.03, 0.035, 0.05), 0.6)


def objeto(name, me, m, smooth=True, angulo=40):
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    bm = bmesh.new()
    bm.from_mesh(me)
    for f in bm.faces:
        f.smooth = smooth
    # arestas vivas continuam vivas mesmo com sombreamento suave
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(angulo):
            e.smooth = False
    bm.to_mesh(me)
    bm.free()
    return o


def retangulo(meia_l, meia_a, r, n=4):
    """Retângulo de cantos arredondados (largura x altura), centrado na origem."""
    pts = []
    for cx, cy, a0 in ((meia_l - r, meia_a - r, 0), (-meia_l + r, meia_a - r, 90), (-meia_l + r, -meia_a + r, 180), (meia_l - r, -meia_a + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def loft(name, aneis, m, **kw):
    """Liga anéis de pontos 3D com o mesmo número de vértices e fecha as pontas."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [[bm.verts.new(p) for p in anel] for anel in aneis]
    n = len(vs[0])
    for a, b in zip(vs, vs[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(vs[0][::-1])
    bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return objeto(name, me, m, **kw)


def cilindro(name, r, h, loc, m, eixo='Y', seg=32, r2=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if eixo == 'Y':
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Vector((1, 0, 0)).to_track_quat('Z', 'Y').to_matrix().to_4x4() if False else __import__('mathutils').Matrix.Rotation(math.pi / 2, 4, 'X'), verts=bm.verts)
    elif eixo == 'X':
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=bm.verts)
    bmesh.ops.translate(bm, vec=loc, verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    return objeto(name, me, m)


def caixa(name, tam, loc, m, chanfro=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=tam, verts=bm.verts)
    if chanfro:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=chanfro, segments=3, affect='EDGES', profile=0.5)
    bmesh.ops.translate(bm, vec=loc, verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    return objeto(name, me, m)


# ---------------- carroceria ----------------
# seções ao longo do comprimento (x): meia largura, base, topo e raio do canto
secoes = [
    (-2.15, 0.80, 0.46, 1.02, 0.22),
    (-2.05, 0.88, 0.38, 1.10, 0.26),
    (-1.70, 0.92, 0.34, 1.14, 0.28),
    (0.90, 0.92, 0.34, 1.12, 0.28),
    (1.55, 0.91, 0.35, 1.00, 0.26),
    (1.98, 0.86, 0.38, 0.86, 0.22),
    (2.12, 0.78, 0.44, 0.78, 0.16),
]
aneis = []
for x, ml, base, topo, r in secoes:
    meia_a = (topo - base) / 2
    meio = (topo + base) / 2
    aneis.append([(x, y, meio + z) for y, z in retangulo(ml, meia_a, min(r, meia_a - 0.01), 5)])
corpo = loft('Carroceria', aneis, pintura, angulo=50)

# caixas de roda: corta o corpo com cilindros e aplica
EIXOS = (1.32, -1.35)
RODA_R, RODA_Z = 0.36, 0.36
for i, x in enumerate(EIXOS):
    cortador = cilindro(f'corte{i}', RODA_R + 0.07, 2.4, (x, 0, RODA_Z), plastico, seg=40)
    mod = corpo.modifiers.new('arco', 'BOOLEAN')
    mod.operation = 'DIFFERENCE'
    mod.object = cortador
    mod.solver = 'EXACT'
    bpy.context.view_layer.objects.active = corpo
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cortador)

# capô um pouco acima da carroceria, para ser clicável sozinho
capo_aneis = []
for x, ml, topo in ((0.95, 0.80, 1.125), (1.55, 0.80, 1.012), (1.96, 0.74, 0.878)):
    capo_aneis.append([(x, y, topo + z) for y, z in retangulo(ml, 0.012, 0.011, 2)])
loft('motor_capo', capo_aneis, pintura, angulo=50)

# cabine: anéis horizontais que afinam para cima
cab = []
for z, x0, x1, ml in ((1.10, -1.95, 0.95, 0.86), (1.45, -1.80, 0.25, 0.80), (1.68, -1.55, -0.12, 0.70)):
    cx, hl = (x0 + x1) / 2, (x1 - x0) / 2
    cab.append([(cx + px, py, z) for px, py in retangulo(hl, ml, 0.22, 5)])
loft('Cabine', cab, vidro, angulo=50)
teto = []
for z, ml_x, ml in ((1.675, 0.70, 0.69), (1.74, 0.64, 0.64)):
    teto.append([(-0.84 + px, py, z) for px, py in retangulo(ml_x, ml, 0.2, 5)])
loft('Teto', teto, pintura)

# frente e traseira
caixa('arrefecimento_grade', (0.06, 0.9, 0.2), (2.12, 0, 0.6), grade, 0.03)
for lado, y in (('e', 0.55), ('d', -0.55)):
    caixa(f'eletrica_farol_{lado}', (0.08, 0.34, 0.11), (2.02, y, 0.8), farol, 0.035)
    caixa(f'eletrica_lanterna_{lado}', (0.06, 0.3, 0.13), (-2.13, y, 0.88), lanterna, 0.03)
caixa('Parachoque_f', (0.16, 1.66, 0.14), (2.08, 0, 0.42), plastico, 0.05)
caixa('Parachoque_t', (0.16, 1.66, 0.16), (-2.1, 0, 0.44), plastico, 0.05)
cilindro('escapamento_ponteira', 0.055, 0.32, (-2.12, -0.5, 0.3), escape, eixo='X', seg=20)
caixa('Retrovisor_e', (0.16, 0.16, 0.1), (0.78, 0.94, 1.17), pintura, 0.03)
caixa('Retrovisor_d', (0.16, 0.16, 0.1), (0.78, -0.94, 1.17), pintura, 0.03)

# ---------------- rodas ----------------
for i, x in enumerate(EIXOS):
    for lado, s in (('e', 1), ('d', -1)):
        nome = f'{"d" if i == 0 else "t"}{lado}'
        y = s * 0.78
        cilindro(f'pneus_pneu_{nome}', RODA_R, 0.26, (x, y, RODA_Z), borracha, seg=40)
        cilindro(f'pneus_aro_{nome}', RODA_R * 0.64, 0.28, (x, y, RODA_Z), aro, seg=28)
        cilindro(f'freios_disco_{nome}', RODA_R * 0.44, 0.30, (x, y, RODA_Z), disco, seg=28)
        caixa(f'freios_pinca_{nome}', (0.07, 0.04, 0.13), (x + 0.1, y + s * 0.15, RODA_Z + 0.07), pinca, 0.02)


def exportar(nome):
    for o in sc.objects:
        o.select_set(True)
    caminho = os.path.join(OUT, f'{nome}.glb')
    bpy.ops.export_scene.gltf(filepath=caminho, use_selection=True, export_format='GLB', export_yup=True)
    print(nome, os.path.getsize(caminho))


os.makedirs(OUT, exist_ok=True)
exportar('carro')

# prévia opcional: blender -b ... -P carro.py -- previa.png
if '--' in sys.argv:
    destino = sys.argv[sys.argv.index('--') + 1]
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    cam.location = (5.2, 4.6, 2.6)
    cam.rotation_euler = (Vector((0, 0, 0.75)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    sol.data.energy = 4
    sol.rotation_euler = (0.7, 0.2, 0.8)
    sc.collection.objects.link(sol)
    sc.world = bpy.data.worlds.new('mundo')
    sc.world.color = (0.6, 0.65, 0.75)
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'
    sc.display.shading.color_type = 'MATERIAL'
    sc.render.resolution_x, sc.render.resolution_y = 900, 560
    sc.render.filepath = destino
    bpy.ops.render.render(write_still=True)
