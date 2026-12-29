box('cboard','board',-1.25,1.05,1.775,1.79,1.0,2.05,.002)
for s in((-1.29,1.09,1.77,1.8,2.05,2.09),(-1.29,1.09,1.77,1.8,.96,1.0),(-1.29,-1.25,1.77,1.8,1.0,2.05),(1.05,1.09,1.77,1.8,1.0,2.05)): box('cframe','door',*s)
box('ctray','door',-1.2,1.0,1.69,1.775,.965,.98); [box('chalk','chalk',x,x+.07,1.715,1.727,.98,.992,.003) for x in(-.9,-.6,.35,.5)]; box('eraser','denim',.7,.84,1.7,1.75,.98,1.015,.005)
text('Insects','chalk',(-1.1,1.7735,1.8),.17); text('1. six legs','chalk',(-1.08,1.7735,1.6),.1); text('2. two antennae','chalk',(-1.08,1.7735,1.45),.1); text('3. never come alone','chalk',(-1.08,1.7735,1.3),.1); text('2 + 2 = 4','chalk',(.25,1.7735,1.75),.12)
# a chalk cockroach
bx,bz=.55,1.35; tube('nc_ck','chalk',[(bx+.16*math.cos(t),1.7735,bz+.06*math.sin(t)) for t in [i/10*2*P for i in range(11)]],.0025,5)
for i in(-1,0,1):
    for s_ in(-1,1): tube('nc_ck','chalk',[(bx+i*.07,1.7735,bz+s_*.05),(bx+i*.1,1.7735,bz+s_*.1),(bx+i*.14-.02,1.7735,bz+s_*.13)],.002,4)
for s_ in(-1,1): tube('nc_ck','chalk',[(bx+.155,1.7735,bz+s_*.015),(bx+.22,1.7735,bz+s_*.05),(bx+.3,1.7735,bz+s_*.04)],.002,5)
prop('WoodenTable_03',(-.45,.98,0),P); D=.83; C.view_layer.update()
settle(prop('vintage_microscope',(-.85,1.0,D),2.4,.9,dec=.4)); settle(prop('book_encyclopedia_set_01',(-.6,1.05,D),.2,.85,['book01','book02','book03','book04'],dec=.12)); settle(prop('food_apple_01',(-.15,.88,D),0,.9,dec=.4)); settle(prop('stationery_supplies',(-.35,.85,D+.05),0,1,['pen','penc'],rot=Matrix.Rotation(.6,4,'Z')@Matrix.Rotation(-P/2,4,'X'))); box('regist','paper',-.05,.13,.98,1.2,D,D+.012,.002)
for x in(-.35,1.05):
    for y in(.12,-.88): prop('SchoolDesk_01',(x,y,0)); prop('SchoolChair_01',(x+.03*(1 if y>0 else -1),y-.36,0),P+(.12 if x>0 else -.08),.95)
C.view_layer.update(); D=.88
for x,y in((-.45,.12),(1.1,-.88)): settle(prop('book_encyclopedia_set_01',(x,y,D),.4,.75,['book05'],dec=.15))
for i,(x,y,r) in enumerate(((-.3,-.9,.2),(1.0,.12,-.3))): settle(prop('binder_notebook',(x-.1,y,D),r,.8,dec=.5))
settle(prop('magnifying_glass_01',(.95,-.8,D+.02),0,.9,rot=Matrix.Rotation(1,4,'Z')@Matrix.Rotation(-P/2,4,'X')))
for x in(-1.55,-1.0,-.45): prop('painted_wooden_shelves',(x,-1.792,0),P)
C.view_layer.update(); settle(prop('chemistry_set',(-1.25,-1.62,1.13),0,.8,dec=.35)); settle(prop('filmstrip_projector_8mm',(-.45,-1.6,1.13),P/2,.8,dec=.3)); [settle(prop('book_encyclopedia_set_01',(x+.2,-1.6,z),P,.8,['book0'+str(k) for k in range(1,8)],dec=.1)) for x,z in((-1.55,.42),(-1.0,.75),(-.45,.42))]
prop('standing_chalkboard_01',(1.62,1.32,0),-.55,.95); loft('bin','steel',[oval(-1.55,1.45,z,r,r,2) for z,r in((.0,.1),(.004,.105),(.3,.14),(.304,.14),(.3,.135),(.012,.1),(.01,.02))])
for i,(x,y,z) in enumerate(((-1.56,1.45,.02),(-1.5,1.42,.1),(-1.35,1.2,0),(.4,-.3,0),(.3,.62,0),(1.65,-.45,0))): crumple('paper',x,y,z,.033,i+3)
bm=bmesh.new(); v=[bm.verts.new(p) for p in((0,.14,.012),(-.06,-.08,.03),(-.008,-.08,.03),(0,-.08,.0),(.008,-.08,.03),(.06,-.08,.03))]; [bm.faces.new([v[i] for i in f]) for f in((0,1,2),(0,2,3),(0,3,4),(0,4,5))]; me=bpy.data.meshes.new('plane'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('nc_plane',me); o.location=(.38,-.95,.002); o.rotation_euler=(0,0,.7); S.collection.objects.link(o); C.view_layer.update(); me.transform(o.matrix_world); o.matrix_world=Matrix(); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.0012; C.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='s'); finish(o,'paper')
box('poster','chalk',.15,.85,-D2+.002,-D2+.004,1.25,2.15,0); text('ALPHABET','red',(.78,-D2+.0055,2.0),.1,(P/2,0,P)); [text(t,'ink',(.78,-D2+.0055,1.82-.13*i),.1,(P/2,0,P)) for i,t in enumerate(('A B C D E','F G H I J','K L M N O','P Q R S T','U V W X Y Z'))]
prop('fancy_picture_frame_01',(1.45,-D2+.004,1.6),P,.7) if 0 else None; prop('wall_clock',(1.2,-D2,1.95),P,1); blind(8)
