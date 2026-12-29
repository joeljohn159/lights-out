# Builds one room (kitchen, bathroom or living), bakes its light and exports room.glb + raw lightmaps.
import bpy,bmesh,sys,os,math,time,numpy as np
from mathutils import Vector,Matrix
DL,OUT,MODE,ROOM=sys.argv[sys.argv.index('--')+1:]     # MODE: bake | view | export
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context; S=C.scene; W2,D2,H=2.1,1.8,2.55
# ---------- materials
def img(p,tint=None,nc=False):
    i=bpy.data.images.load(p,check_existing=not tint)
    if nc: i.colorspace_settings.name='Non-Color'
    if tint:
        a=np.empty(len(i.pixels),np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4)
        l=a[:,:3].mean(1,keepdims=True); a[:,:3]=np.clip((l/l.mean())**tint[3]*np.array(tint[:3]),0,1); i.pixels.foreach_set(a.ravel()); i.pack()
    return i
def mat(name,tex=None,scale=1,tint=None,color=(.8,.8,.8),rough=.5,metal=0,emit=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; m['scale']=scale
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=(*emit,1); p.inputs['Emission Strength'].default_value=1
    if tex:
        b=f'{DL}/tex/{tex}_'; T=lambda i:(lambda n:(setattr(n,'image',i),n)[1])(nt.nodes.new('ShaderNodeTexImage'))
        nt.links.new(T(img(b+'d.jpg',tint)).outputs[0],p.inputs['Base Color'])
        s=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(T(img(b+'a.jpg',nc=True)).outputs[0],s.inputs[0]); nt.links.new(s.outputs[1],p.inputs['Roughness'])
        n=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(T(img(b+'n.jpg',nc=True)).outputs[0],n.inputs['Color']); nt.links.new(n.outputs[0],p.inputs['Normal'])
    return m
LOOK=dict(kitchen=(('floor_tiles_06',1.5),(.62,.57,.42,.8)),bathroom=(('marble_mosaic_tiles',1.1),(.5,.62,.62,.7)),living=(('wood_floor_worn',1.6,(.62,.55,.47,.45)),(.4,.52,.5,.75)),
 bedroom=(('herringbone_parquet',1.3),(.62,.5,.5,.7)),office=(('dirty_carpet',1.2,(.27,.31,.38,.6)),(.62,.63,.6,.6)),workshop=(('concrete_floor_worn_001',1.8),(.5,.5,.47,.8)),laundry=(('old_linoleum_flooring_01',1.4),(.5,.6,.68,.7)),
 classroom=(('laminate_floor_02',1.5),(.72,.66,.48,.7)),bakery=(('floor_tiles_08',1.3),(.76,.68,.56,.7)),storeroom=(('garage_floor',2.0),(.5,.53,.5,.8)))[ROOM]
M=dict(floor=mat('floor',*LOOK[0]),wall=mat('wall','painted_plaster_wall',1.6,LOOK[1]),
 porcelain=mat('porcelain',color=(.86,.87,.85),rough=.1),towel=mat('towel','terry_cloth',.35,(.75,.72,.66,1)),mat_=mat('bathmat','terry_cloth',.3,(.2,.36,.42,1)),rug=mat('rug','quatrefoil_jacquard_fabric',.7,(.42,.13,.1,1)),curtain=mat('curtain','wool_boucle',.5,(.62,.52,.36,.6)),shower=mat('showercurtain','cotton_jersey',.4,(.8,.8,.74,.5)),mirror=mat('mirrorglass',color=(.8,.82,.83),rough=.04,metal=1),
 ceil=mat('ceil','painted_plaster_wall',1.6,(.72,.7,.65,.6)),tile=mat('backsplash','long_white_tiles',1.0),
 cab=mat('cabinet','beige_wall_001',.9,(.22,.32,.27,1)),top=mat('counter','oak_veneer_01',.9),trim=mat('trim','beige_wall_001',1.1,(.68,.65,.57,1)),
 door=mat('doorwood','wood_table_001',1.2),enamel=mat('enamel',color=(.78,.79,.76),rough=.22),steel=mat('steel',color=(.62,.63,.64),rough=.28,metal=1),
 dark=mat('dark',color=(.025,.022,.02),rough=.9),rubber=mat('rubber',color=(.04,.04,.045),rough=.6),lamp=mat('lampglass',color=(.9,.9,.88),rough=.4,emit=(1,.93,.8)))
if ROOM not in('kitchen','bathroom','living'):
    M.update(quilt=mat('quilt','floral_jacquard',.6,(.36,.2,.24,.9)),fleece=mat('fleece','knitted_fleece',.3,(.7,.62,.5,.9)),denim=mat('denim','denim_fabric',.35),gingham=mat('gingham','gingham_check',.4),linen=mat('linen','rough_linen',.35,(.75,.72,.64,.8)),sack=mat('sack','hessian_230',.3,(.62,.5,.34,.9)),plyw=mat('plyw','plywood',1.2),
     board=mat('board',color=(.03,.085,.06),rough=.75),chalk=mat('chalk',color=(.82,.82,.78),rough=.95),dough=mat('dough',color=(.82,.68,.46),rough=.62),flour=mat('flour',color=(.88,.86,.82),rough=1),paper=mat('paper',color=(.82,.81,.76),rough=.9),red=mat('redpaint',color=(.42,.035,.025),rough=.35),blue=mat('bluepaint',color=(.05,.13,.3),rough=.4),ink=mat('ink',color=(.03,.05,.12),rough=.6))
stat=[]
def finish(o,m,bevel=0,seg=2):
    o.data.materials.clear(); o.data.materials.append(M[m]); C.view_layer.objects.active=o
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.harden_normals=False
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='b')
    boxuv(o); 
    for p in o.data.polygons: p.use_smooth=True
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=.6)
    stat.append(o); return o
def boxuv(o):
    me=o.data; uv=(me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')).data; s=me.materials[0]['scale']; mw=o.matrix_world
    for p in me.polygons:
        n=(mw.to_3x3()@p.normal); a=max(range(3),key=lambda i:abs(n[i]))
        for li in p.loop_indices:
            v=mw@me.vertices[me.loops[li].vertex_index].co
            uv[li].uv=((v.y,v.z) if a==0 else (v.x,v.z) if a==1 else (v.x,v.y)); uv[li].uv/=s
def raw(name,x0,x1,y0,y1,z0,z1):
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((x0+(v.co.x+.5)*(x1-x0),y0+(v.co.y+.5)*(y1-y0),z0+(v.co.z+.5)*(z1-z0)))
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); return o
def box(name,m,x0,x1,y0,y1,z0,z1,bevel=.003,seg=2): return finish(raw(name,x0,x1,y0,y1,z0,z1),m,bevel,seg)
def cut(o,c):
    b=o.modifiers.new('c','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'; b.solver='EXACT'; C.view_layer.objects.active=o
    bpy.ops.object.modifier_apply(modifier='c'); bpy.data.objects.remove(c)
def panel(name,m,x0,x1,z0,z1,y,t=.02,inset=.055):   # shaker door facing -y
    o=raw(name,x0,x1,y-t,y,z0,z1); bm=bmesh.new(); bm.from_mesh(o.data); f=min(bm.faces,key=lambda f:f.calc_center_median().y)
    r=bmesh.ops.inset_individual(bm,faces=[f],thickness=min(inset,(x1-x0)*.25,(z1-z0)*.25)); 
    e=bmesh.ops.extrude_discrete_faces(bm,faces=[f])['faces'][0]; bmesh.ops.translate(bm,verts=e.verts,vec=(0,.009,0)); bm.to_mesh(o.data); bm.free()
    return finish(o,m,.0025)
def tube(name,m,pts,r,res=8):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; cu.use_fill_caps=True; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for b,p in zip(sp.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    sp.resolution_u=res; o=bpy.data.objects.new(name,cu); S.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH'); return finish(C.object,m)
def oval(cx,cy,z,a,b,n=2.4,c=44):
    r=[]
    for i in range(c):
        t=i/c*2*math.pi; x,y=math.cos(t),math.sin(t); r.append((cx+a*math.copysign(abs(x)**(2/n),x),cy+b*math.copysign(abs(y)**(2/n),y),z))
    return r
def loft(name,m,rings,cap0=True,cap1=True):
    bm=bmesh.new(); vs=[[bm.verts.new(p) for p in r] for r in rings]; c=len(rings[0])
    for a,b in zip(vs,vs[1:]):
        for i in range(c): bm.faces.new((a[i],a[(i+1)%c],b[(i+1)%c],b[i]))
    if cap0: bm.faces.new(vs[0][::-1])
    if cap1: bm.faces.new(vs[-1])
    if not cap0 and not cap1: bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); return finish(o,m)
def drape(name,m,p0,p1,z0,z1,amp=.03,waves=6,t=.004):     # a hanging, wavy curtain between two points
    n=waves*10; d=(Vector(p1)-Vector(p0)); q=Vector((-d.y,d.x,0)).normalized(); bm=bmesh.new(); g=[]
    for j in range(9):
        k=j/8; z=z1+(z0-z1)*k; row=[]
        for s_ in(0,1):
            for i in range(n+1):
                u=i/n; w=math.sin(u*waves*2*math.pi+.5*math.sin(k*3))*amp*(.55+.6*k)+.012*math.sin(u*11+k*2); row.append(bm.verts.new((p0[0]+d.x*u+q.x*(w+s_*t),p0[1]+d.y*u+q.y*(w+s_*t),z)))
        g.append(row)
    N=n+1
    for a,b in zip(g,g[1:]):
        for i in range(n): bm.faces.new((a[i],a[i+1],b[i+1],b[i])); bm.faces.new((a[N+i+1],a[N+i],b[N+i],b[N+i+1]))
        bm.faces.new((a[N],a[0],b[0],b[N])); bm.faces.new((a[n],a[N+n],b[N+n],b[n]))
    for r,f in((g[-1],1),(g[0],0)):
        for i in range(n): bm.faces.new((r[i],r[i+1],r[N+i+1],r[N+i]) if f else (r[i+1],r[i],r[N+i],r[N+i+1]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); return finish(o,m)
def handle(x,z,y,vert=True,l=.12):
    a=l/2; q=[(x,y,z-a),(x,y-.028,z-a+.012),(x,y-.028,z+a-.012),(x,y,z+a)] if vert else [(x-a,y,z),(x-a+.012,y-.028,z),(x+a-.012,y-.028,z),(x+a,y,z)]
    tube('handle','steel',q,.0045,5)
# ---------- shell
t=.12; NY=-1.2
box('floor','floor',-W2-1.6,W2+.02,-D2-.02,D2+.02,-.05,0,0)
box('ceiling','ceil',-W2,W2,-D2,D2,H,H+.05,0)
box('wallN','wall',-W2,W2,D2,D2+t,0,H,0); box('wallS','wall',-W2,W2,-D2-t,-D2,0,H,0)
e=raw('wallE',W2,W2+t,-D2-t,D2+t,0,H); cut(e,raw('c',W2-.1,W2+t+.1,-.05,1.05,1.08,2.08))
def arch(x0,x1):
    c=raw('c',x0,x1,NY-.045,NY+.045,-.01,.042); bm=bmesh.new(); bm.from_mesh(c.data)
    for v in bm.verts:
        if v.co.z>0: v.co.y=NY+(v.co.y-NY)*.62; v.co.z+=.006*math.sin(v.co.y*400)
    bm.to_mesh(c.data); bm.free(); return c
cut(e,arch(W2-.05,W2+t+.05)); finish(e,'wall')
w=raw('wallW',-W2-t,-W2,-D2-t,D2+t,0,H); cut(w,raw('c',-W2-t-.1,-W2+.1,-.12,.74,-.05,2.06)); finish(w,'wall')
bb=raw('baseE',W2-.014,W2,-D2,1.2,0,.09); cut(bb,arch(W2-.05,W2+.05)); finish(bb,'trim',.003)
box('baseS','trim',-W2,W2,-D2,-D2+.014,0,.09); box('baseW1','trim',-W2,-W2+.014,-D2,-.2,0,.09); box('baseW2','trim',-W2,-W2+.014,.82,1.1,0,.09)
for s in((-W2+.0,-W2+.018,-.2,-.12,0,2.14),(-W2,-W2+.018,.74,.82,0,2.14),(-W2,-W2+.018,-.12,.74,2.06,2.14)): box('casing','trim',*s)
for s in((-W2-t,-W2,-.125,-.12,0,2.06),(-W2-t,-W2,.74,.745,0,2.06)): box('jamb','trim',*s,bevel=0)
# nest tunnel
n=raw('nest',W2+t-.005,W2+t+.3,NY-.1,NY+.1,-.004,.08); bm=bmesh.new(); bm.from_mesh(n.data); bmesh.ops.delete(bm,geom=[min(bm.faces,key=lambda f:f.calc_center_median().x)],context='FACES'); bmesh.ops.reverse_faces(bm,faces=bm.faces); bm.to_mesh(n.data); bm.free(); finish(n,'dark')
# hallway
box('hallN','wall',-W2-1.6,-W2-t,1.05,1.1,0,H,0); box('hallS','wall',-W2-1.6,-W2-t,-.5,-.45,0,H,0); box('hallW','wall',-W2-1.65,-W2-1.6,-.5,1.1,0,H,0); box('hallC','ceil',-W2-1.6,-W2,-.5,1.1,H,H+.05,0)
# window
for s in((-.05,.0,1.08,2.08),(1.0,1.05,1.08,2.08),(0,1,1.08,1.13),(0,1,2.03,2.08),(.485,.515,1.13,2.03),(0,1,1.6,1.625)): box('winframe','trim',W2+.03,W2+.075,*s)
box('sill','trim',W2-.1,W2+.05,-.1,1.1,1.05,1.08,.006)
for s in((-.12,-.05,1.08,2.15),(1.05,1.12,1.08,2.15),(-.05,1.05,2.08,2.15)): box('wincase','trim',W2-.016,W2,*s)
# ---------- imported props
def settle(o,lift=0):                                  # drop a prop onto whatever is beneath it
    C.view_layer.update(); c=[Vector(v) for v in o.bound_box]; x=sum(v.x for v in c)/8; y=sum(v.y for v in c)/8; z=min(v.z for v in c); o.hide_set(True); C.view_layer.update(); hs=[]
    for dx in(-.03,0,.03):
        for dy in(-.03,0,.03):
            h=S.ray_cast(C.view_layer.depsgraph,Vector((x+dx,y+dy,z+.03)),Vector((0,0,-1)),distance=.3)
            if h[0]: hs.append(h[1].z)
    o.hide_set(False)
    if hs: d=sorted(hs)[len(hs)*2//3]-z+lift; o.data.transform(Matrix.Translation((0,0,d))); print('SETTLE',o.name,round(d,3))
def prop(n,loc,rz=0,sc=1,keep=None,dec=1,rot=None,collide=True):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{DL}/{'ph' if os.path.exists(f'{DL}/ph/{n}') else 'ph2'}/{n}/{n}.gltf"); new=[o for o in bpy.data.objects if o not in before]
    ms=[o for o in new if o.type=='MESH' and (not keep or any(k in o.name for k in keep))]; T=Matrix.Translation(loc)@(rot or Matrix.Rotation(rz,4,'Z'))@Matrix.Scale(sc,4)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: w=o.matrix_world.copy(); o.parent=None; o.matrix_world=T@w; o.select_set(True)
    C.view_layer.objects.active=ms[0]; bpy.ops.object.make_single_user(object=True,obdata=True)
    if len(ms)>1: bpy.ops.object.join()
    o=C.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for x in new:
        try:
            if x!=o: bpy.data.objects.remove(x)
        except ReferenceError: pass
    if dec<1: d=o.modifiers.new('d','DECIMATE'); d.ratio=dec; bpy.ops.object.modifier_apply(modifier='d')
    for l in list(o.data.uv_layers)[1:]: o.data.uv_layers.remove(l)
    for m in o.data.materials:                             # specular maps are not used in the game
        for k in('Specular IOR Level','Specular Tint'):
            for q in list(m.node_tree.links): 
                if q.to_node.type=='BSDF_PRINCIPLED' and q.to_socket.name==k: m.node_tree.links.remove(q)
    o.data.uv_layers[0].name='UVMap'; o.name=n if collide else 'nc_'+n; stat.append(o); return o
P=math.pi
def cyl(name,m,x,y,z0,z1,r,r1=None,c=28): r1=r if r1 is None else r1; return loft(name,m,[oval(x,y,z,q,q,2,c) for z,q in((z0,r*.96),(z0+.003,r),(z1-.003,r1),(z1,r1*.96))])
def text(body,m,loc,size,rot=(P/2,0,0)):
    cu=bpy.data.curves.new('t','FONT'); cu.body=body; cu.size=size; cu.extrude=.0006; cu.resolution_u=3; o=bpy.data.objects.new('nc_text',cu); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return finish(C.object,m)
def crumple(m,x,y,z,r,seed=1):
    import random; q=random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(x,y,z+r*.75)); o=C.object; o.name='crumple'
    for v in o.data.vertices: v.co*=q.uniform(.72,1.05)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return finish(o,m)
def pillow(name,m,x,y,z,a,b,h,n=3.2): return loft(name,m,[oval(x,y,z+h*k,a*q,b*q,n) for k,q in((0,.8),(.08,.93),(.3,1),(.65,1),(.88,.93),(.97,.8),(1,.5))])
def table(name,m,legs,x0,x1,y0,y1,z,t=.05,shelf=None,lw=.06):
    box(name,m,x0,x1,y0,y1,z-t,z,.004)
    for x in(x0+.03,x1-.03-lw):
        for y in(y0+.03,y1-.03-lw): box(name+'l',legs,x,x+lw,y,y+lw,0,z-t,.004)
    if shelf: box(name+'s',m,x0+.04,x1-.04,y0+.04,y1-.04,shelf-.025,shelf,.003)
def curtains():
    for y0,y1 in((-.32,.0),(1.05,1.37)): drape('curt','curtain' if ROOM!='bedroom' else 'fleece',(2.02,y0),(2.02,y1),.12,2.24,.028,4)
    tube('crail','steel',[(2.02,-.42,2.26),(2.02,.5,2.26),(2.02,1.47,2.26)],.012)
def blind(k=16): 
    for i in range(k): o=box('slat','trim',2.03,2.055,-.08,1.08,2.2-i*.032-.002,2.2-i*.032,0)
    box('blindt','trim',2.02,2.06,-.09,1.09,2.2,2.235)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'room_{ROOM}.py')).read())
box('lampbase','trim',-.55,.55,.22,.5,H-.03,H,.004); box('lampglass','lamp',-.52,.52,.25,.47,H-.075,H-.03,.02,4)
box('nightlight','lamp',1.735,1.775,-D2+.004,-D2+.03,.26,.32,.006,3); box('nlbase','trim',1.725,1.785,-D2,-D2+.012,.24,.335,.004)
# door leaf (dynamic, hinge at origin)
dl=raw('DOOR',0,.852,-.04,0,.012,2.05); bm=bmesh.new(); bm.from_mesh(dl.data); bm.free(); finish(dl,'door',.003); stat.remove(dl)
dk=[]
for y in(-.075,.035):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.027,location=(.79,y,1.0),segments=20,ring_count=12); k=C.object; finish(k,'steel'); stat.remove(k); dk.append(k)
bpy.ops.object.select_all(action='DESELECT'); [k.select_set(True) for k in dk]; dl.select_set(True); C.view_layer.objects.active=dl; bpy.ops.object.join(); dl=C.object; dl.name='DOOR'
dl.location=(-W2-.03,-.116,0); dl.rotation_euler=(0,0,P/2)
print('OBJ',[ (o.name,len(o.data.polygons)) for o in sorted(stat,key=lambda o:-len(o.data.polygons))[:6]]);print('OBJ',len(stat),'TRIS',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in stat))
# ---------- lightmap UVs
t0=time.time(); big={'floor':2.4,'ceiling':.4,'wallN':.6,'hallN':.35,'hallS':.35,'hallW':.35,'hallC':.3,'fbody':.7}
for o in stat:
    l=o.data.uv_layers.new(name='LM'); o.data.uv_layers.active=l
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.2,island_margin=.002); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in stat]; C.view_layer.objects.active=stat[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for o in stat:
    k=big.get(o.name.split('.')[0],1.0 if max(o.dimensions)>.5 else 1.5)
    if k!=1: a=np.empty(len(o.data.loops)*2,np.float32); u=o.data.uv_layers['LM'].data; u.foreach_get('uv',a); u.foreach_set('uv',a*k)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0012,margin_method='FRACTION',shape_method='AABB',rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
print('UV',round(time.time()-t0,1))
# ---------- lights
def light(n,ty,loc,e,col,**k):
    l=bpy.data.lights.new(n,ty); l.energy=e; l.color=col; o=bpy.data.objects.new(n,l); o.location=loc; S.collection.objects.link(o)
    for a,b in k.items(): setattr(l,a,b)
    return o
lamp=light('lamp','AREA',(0,.36,H-.08),62,(1,.9,.74),shape='RECTANGLE',size=1.0,size_y=.2)
moon=light('moon','SUN',(5,0,5),2.2,(.55,.72,1),angle=.012); md=Vector((-1,.06,-.66)).normalized(); moon.rotation_euler=md.to_track_quat('-Z','Y').to_euler()
sky=light('sky','AREA',(W2+.25,.5,1.6),7,(.38,.56,1),shape='RECTANGLE',size=1.0,size_y=1.0); sky.rotation_euler=Vector((-1,0,-.25)).to_track_quat('-Z','Y').to_euler()
hall=light('hall','AREA',(-W2-.95,.3,H-.1),30,(1,.7,.4),shape='DISK',size=.18)
nl=light('nl','POINT',(1.755,-D2+.06,.3),.42,(1,.5,.16),shadow_soft_size=.02)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=0
S.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; S.cycles.device='GPU'
S.cycles.max_bounces=8; S.cycles.diffuse_bounces=6; S.cycles.caustics_reflective=False; S.cycles.sample_clamp_indirect=3
bpy.data.objects['lampglass'].visible_shadow=False
for m in bpy.data.materials:
    if m.use_nodes and m.node_tree.nodes.get('Principled BSDF') and m.name=='lampglass': m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
L=[lamp,moon,sky,hall,nl]
if MODE=='view':
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.lens=20; c.data.clip_start=.001; S.render.resolution_x=800; S.render.resolution_y=460; S.cycles.samples=24; S.cycles.use_denoising=True; S.view_settings.view_transform='AgX'
    for n,loc,to,on,ex in(('a',(1.8,-1.0,.07),(-1.2,.9,.55),lamp,1),('b',(1.75,-1.6,2.2),(-.7,.6,.3),lamp,1),('d',(-1.9,1.5,2.2),(.6,-.9,.3),lamp,1),('c',(-1.2,.35,.06),(2,.4,.8),None,3.5)):
        for l in L: l.hide_render=(l!=on) if on else l in(lamp,hall)
        S.view_settings.exposure=ex; c.location=loc; c.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.render.filepath=f'{OUT}/view_{n}.png'; bpy.ops.render.render(write_still=True)
    sys.exit()
for o in stat: o.data.uv_layers.active=o.data.uv_layers['LM']
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in stat]; C.view_layer.objects.active=stat[0]; bpy.ops.object.duplicate(); bpy.ops.object.join(); ALL=C.object; ALL.name='ALL'
for o in stat: o.hide_render=True
def bake(tag,on,parts,size,spp):
    t=time.time(); im=bpy.data.images.new(tag,size,size,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'
    for l in L: l.hide_render=l not in on
    dl.hide_render=hall in on
    for m in {s.material for o in stat for s in o.material_slots}:
        n=m.node_tree.nodes.get('BK') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name='BK'; n.image=im; m.node_tree.nodes.active=n
    bpy.ops.object.select_all(action='DESELECT'); ALL.select_set(True); C.view_layer.objects.active=ALL; ALL.data.uv_layers.active=ALL.data.uv_layers['LM']; S.cycles.samples=spp
    bpy.ops.object.bake(type='DIFFUSE',pass_filter=parts,margin=6,margin_type='EXTEND',use_clear=True)
    a=np.empty(size*size*4,np.float32); im.pixels.foreach_get(a); np.save(f'{OUT}/{tag}.npy',a.reshape(size,size,4)[:,:,:3].astype(np.float16)); print('BAKE',tag,round(time.time()-t,1),'mean',a.reshape(-1,4)[:,:3].mean(),'max',a.max(),flush=True)
if MODE=='export': bake=lambda *a:None                  # export again without baking (same layout)
bake('moonI',[moon],{'INDIRECT'},2048,256); bake('skyA',[sky,nl],{'DIRECT','INDIRECT'},2048,256); bake('lampI',[lamp],{'INDIRECT'},2048,256); bake('hallI',[hall],{'INDIRECT'},2048,256)
bake('lampD',[lamp],{'DIRECT'},4096,64); bake('moonD',[moon],{'DIRECT'},4096,32); bake('hallD',[hall],{'DIRECT'},4096,48)
# ---------- export: merge by material
bpy.data.objects.remove(ALL)
for m in bpy.data.materials:
    if m.use_nodes and m.node_tree.nodes.get('BK'): m.node_tree.nodes.remove(m.node_tree.nodes['BK'])
for o in stat: o.data.uv_layers.active=o.data.uv_layers['UVMap']; o.data.uv_layers['UVMap'].active_render=True
g={}
for o in stat: g.setdefault(('nc_' if o.name.startswith('nc_') else '')+(o.data.materials[0].name if o.data.materials[0].name in [x.name for x in M.values()] else o.name),[]).append(o)
for k,v in g.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in v]; C.view_layer.objects.active=v[0]
    if len(v)>1: bpy.ops.object.join()
    C.object.name='S_'+k
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in bpy.data.objects if o.type=='MESH']
bpy.ops.export_scene.gltf(filepath=f'{OUT}/room.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_yup=True,export_animations=False); print('EXPORTED')
