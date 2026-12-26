import bpy, bmesh, json
from pathlib import Path

out = Path("tools/models")
report = {}
for path in Path("assets/models/estudios/early-ps2").glob("*.glb"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    obj, = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    # Join coincident UV splits for inspection only.
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=1e-6)
    seen = set()
    parts = []
    for v in bm.verts:
        if v in seen: continue
        stack = [v]
        start = len(seen)
        while stack:
            cur = stack.pop()
            if cur in seen: continue
            seen.add(cur)
            stack.extend(e.other_vert(cur) for e in cur.link_edges)
        parts.append(len(seen)-start)
    image, = [i for i in bpy.data.images if i.source == 'FILE' and i.type == 'IMAGE' and i.packed_file]
    size = 512 if path.stem.startswith('Me') else 256
    report[path.stem] = dict(tris=len(obj.data.polygons), parts=sorted(parts,reverse=True), boundary=sum(e.is_boundary for e in bm.edges), nonmanifold=sum(not e.is_manifold for e in bm.edges), degenerate=sum(f.calc_area()<1e-10 for f in bm.faces), original=image.size[0], size=size)
    bm.free()
    image.scale(size,size)
    image.file_format='PNG'
    image.filepath_raw=str((out/(path.stem+'.png')).resolve())
    image.save()
(out/'mallas.json').write_text(json.dumps(report,indent=2))
