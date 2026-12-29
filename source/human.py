# Turns one Microsoft Rocketbox person (MIT licence) into a small GLB with bone names the game uses.
# args: <avatar folder> <out.glb> [view.png]
import bpy,sys,os,glob,numpy as np
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; D,OUT=A[:2]; n=os.path.basename(D.rstrip('/'))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{D}/{n}.fbx',use_anim=False)
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); ms=[o for o in bpy.data.objects if o.type=='MESH']
hi=[o for o in ms if 'hipoly' in o.name.lower()] or ms; me=max(hi,key=lambda o:len(o.data.vertices))
print('MESHES',[(o.name,len(o.data.vertices)) for o in ms])
for o in list(bpy.data.objects):
    if o not in(arm,me): bpy.data.objects.remove(o)
B={'Pelvis':'pelvis','Spine':'spine_01','Spine1':'spine_02','Spine2':'spine_03','Neck':'neck_01','Head':'head'}
for s,t in(('L','l'),('R','r')):
    for a,b in(('Clavicle','clavicle'),('UpperArm','upperarm'),('Forearm','lowerarm'),('Hand','hand'),('Thigh','thigh'),('Calf','calf'),('Foot','foot'),('Toe0','ball')): B[f'{s} {a}']=f'{b}_{t}'
    for i,f in enumerate(('thumb','index','middle','ring','pinky')):
        for j,e in enumerate(('','1','2')): B[f'{s} Finger{i}{e}']=f'{f}_0{j+1}_{t}'
for b in arm.data.bones:
    k=b.name.replace('Bip01 ',''); b.name=B.get(k,'f_'+k)
arm.name='rig'; me.name='person'
for m in me.data.materials:
    nt=m.node_tree if m.use_nodes else (setattr(m,'use_nodes',True),m.node_tree)[1]; nt.nodes.clear(); part=next((q for q in('body','head','glasses','opacity') if q in m.name.lower()),m.name); pre=m.name.split('_')[0]
    o=nt.nodes.new('ShaderNodeOutputMaterial'); p=nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(p.outputs[0],o.inputs[0]); op='opacity' in part or 'glasses' in part
    F=lambda k:([f for f in sorted(glob.glob(f'{D}/*{part}*{k}.tga'))+sorted(glob.glob(f'{D}/*{part}*{k}_a.tga')) if part=='glasses' or 'glasses' not in f] or [None])[0]
    def tex(k,size,nc,fn=None):
        f=F(k)
        if not f: return None
        i=bpy.data.images.load(f,check_existing=False); i.name=f'{part}_{k}'
        if nc: i.colorspace_settings.name='Non-Color'
        if i.size[0]>size: i.scale(size,int(size*i.size[1]/i.size[0]))
        if fn: a=np.empty(len(i.pixels),np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4); fn(a); i.pixels.foreach_set(a.ravel())
        i.update(); i.pack(); t=nt.nodes.new('ShaderNodeTexImage'); t.image=i; return t
    c=tex('color',2048,0) or tex('opacity_color',1024,0)
    if c: nt.links.new(c.outputs[0],p.inputs['Base Color']); 
    if op and c: nt.links.new(c.outputs[1],p.inputs['Alpha'])
    def rough(a): s=a[:,:3].mean(1); a[:,0]=1; a[:,2]=0; a[:,1]=np.clip(.86-.75*s,.28,.9); a[:,3]=1
    r=tex('specular',1024,1,rough)
    if r: s=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(r.outputs[0],s.inputs[0]); nt.links.new(s.outputs[1],p.inputs['Roughness'])
    q=tex('normal',2048 if part=='head' else 1024,1)
    if q: nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(q.outputs[0],nm.inputs['Color']); nt.links.new(nm.outputs[0],p.inputs['Normal'])
    p.inputs['Metallic'].default_value=0; m.name=part; print('MAT',part,bool(c),bool(r),bool(q),op)
if len(A)>2:
    from math import radians
    S=bpy.context.scene; S.render.engine='BLENDER_EEVEE'; S.render.resolution_x=900; S.render.resolution_y=900; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.25,.27,.3,1)
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA')); l.data.energy=90; l.data.size=1; l.location=(.8,-1.5,2.5); l.rotation_euler=(Vector((0,0,1))-l.location).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(l)
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c
    for i,(a,b,f) in enumerate((((.25,-2.9,.12),(0,0,.95),30),((.1,-.75,1.45),(0,0,1.58),45))): c.location=a; c.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler(); c.data.lens=f; S.render.filepath=A[2].replace('.png',f'_{i}.png'); bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); me.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=82,export_yup=True,export_animations=False,export_skins=True,export_rest_position_armature=True)
print('OUT',os.path.getsize(OUT))
