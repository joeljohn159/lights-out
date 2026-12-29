prop('metal_office_desk',(-.3,1.27,0)); D=.79; C.view_layer.update()
prop('classic_laptop',(-.35,1.2,D),0,.85,dec=.6); settle(prop('desk_lamp_arm_01',(-1.0,1.5,D+.09),.6,.8,dec=.25)); settle(prop('modified_thermos',(.52,1.45,D),.7,.9,dec=.5)); settle(prop('vintage_stapler',(.22,1.05,D+.01),.5)); settle(prop('stationery_supplies',(-.85,1.05,D+.05),.35,1,rot=Matrix.Rotation(.35,4,'Z')@Matrix.Rotation(-P/2,4,'X')))
settle(prop('office_notepads',(.65,1.1,D),.1,1,['a4_sta','a4_a'])); settle(prop('office_notepads',(.05,1.42,D),-.1,1,['yellow_pad_a','yellow_pad_s','sticky'])); settle(prop('clipboard',(-.05,1.55,D),.4))
prop('GreenChair_01',(-.35,.42,0),P-.25); prop('drawer_cabinet',(-1.3,-1.53,0),P,dec=.6); settle(prop('binder_notebook',(-1.35,-1.52,1.9),.4,1,dec=.6)); 
prop('CoffeeCart_01',(.5,-1.36,0),P,1,['_cart','_mugs'],dec=.6); C.view_layer.update(); settle(prop('vintage_electric_kettle',(.75,-1.32,1.08),2.4,.9,dec=.6)); settle(prop('croissant',(.45,-1.2,1.08),.6,1))
prop('Shelf_01',(-2.09,-.72,0),P/2,.95); 
for y,z,r in((-.85,.42,P/2),(-.75,.85,P/2),(-.95,1.25,P/2),(-.8,1.62,P/2)): settle(prop('book_encyclopedia_set_01',(-1.95,y,z),r,.85,dec=.1))
prop('mid_century_lounge_chair',(1.42,.42,0),-P/2-.25,.9); prop('potted_plant_02',(1.7,1.45,0),2,1.0,dec=.3,collide=False)
loft('bin','steel',[oval(.98,1.35,z,r,r,2) for z,r in((.0,.1),(.004,.105),(.3,.14),(.304,.14),(.3,.135),(.012,.1),(.01,.02))]); 
for i,(x,y,z) in enumerate(((.95,1.33,.02),(1.02,1.38,.08),(.97,1.38,.15),(1.2,1.12,0),(.8,.98,0),(-.9,.45,0))): crumple('paper',x,y,z,.035,i+1)
tube('cable','rubber',[(-.6,1.6,.78),(-.62,1.77,.5),(-.6,1.72,.02),(-.2,1.62,.008),(.4,1.7,.008),(.85,1.66,.01)],.004); box('strip','paper',.82,1.12,1.63,1.68,0,.03,.006); tube('cable2','rubber',[(1.12,1.655,.012),(1.3,1.7,.008),(1.45,1.78,.05),(1.45,1.795,.25)],.005)
box('cork','sack',-.95,.15,D2-.015,D2-.002,1.3,1.95,0); [box('corkf','door',*q,.002) for q in((-.98,.18,D2-.022,D2,1.27,1.3),(-.98,.18,D2-.022,D2,1.95,1.98),(-.98,-.95,D2-.022,D2,1.3,1.95),(.15,.18,D2-.022,D2,1.3,1.95))]
for i,(x,z,m) in enumerate(((-.85,1.6,'paper'),(-.55,1.42,'chalk'),(-.2,1.62,'paper'),(-.6,1.72,'dough'),(-.12,1.38,'dough'))): box('pin',m,x,x+(.16 if m!='dough' else .08),D2-.0165,D2-.0152,z,z+(.22 if m!='dough' else .08),0); loft('tack','red',[[(x+.06+r*math.cos(a/12*2*P),y,z+(.2 if m!='dough' else .07)+r*math.sin(a/12*2*P)) for a in range(12)] for r,y in((.006,D2-.017),(.007,D2-.024),(.004,D2-.027))])
text('to do:','ink',(-.84,D2-.0175,1.76),.035); text('call pest control','ink',(-.84,D2-.0175,1.71),.018); text('again','ink',(-.84,D2-.0175,1.68),.018)
prop('fancy_picture_frame_01',(.95,D2-.004,1.6),0,.8); prop('wall_clock',(.35,-D2,1.95),P,1); blind(18)
box('note','paper',-1.0,-.8,-.55,-.27,0,.0012,0); box('note','paper',.35,.56,-.4,-.11,0,.0012,0)
