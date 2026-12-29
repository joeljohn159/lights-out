for s in((-W2,W2,D2-.008,D2,0,1.5),(-W2,W2,-D2,-D2+.008,0,1.5),(-W2,-W2+.008,-D2,-.2,0,1.5),(-W2,-W2+.008,.82,D2,0,1.5)): box('wt','tile',*s,bevel=0)
table('stl','steel','steel',-.85,1.25,1.12,1.78,.9,.03,.28,.045); D=.9
# deck oven
box('oven','steel',-1.98,-1.02,1.02,1.78,.12,1.72,.008); [box('ofoot','dark',x,x+.05,y,y+.05,0,.12,.002) for x in(-1.95,-1.1) for y in(1.05,1.7)]
for z in(.5,1.02): box('odoor','enamel',-1.93,-1.22,.995,1.02,z,z+.42,.006); box('owin','dark',-1.85,-1.3,.988,.997,z+.1,z+.31,.003); tube('ohand','steel',[(-1.88,.995,z+.375),(-1.86,.96,z+.375),(-1.29,.96,z+.375),(-1.27,.995,z+.375)],.009,4)
for i in range(4): z=.62+i*.2; loft('oknob','dark',[[(-1.12+r*math.cos(a/20*2*P),y,z+r*math.sin(a/20*2*P)) for a in range(20)] for r,y in((.024,1.02),(.024,.998),(.019,.99))])
box('ohood','steel',-2.02,-.98,.96,1.79,1.9,2.02,.006); tube('oflue','steel',[(-1.5,1.5,2.0),(-1.5,1.5,2.3),(-1.5,1.5,2.56)],.07)
C.view_layer.update()
settle(prop('wooden_cutting_board',(-.5,1.4,D),.15,1.2)); loft('dough1','dough',[oval(-.52,1.4,z,a,b,2.1) for z,a,b in((.938,.09,.075),(.945,.11,.09),(.97,.105,.085),(.99,.07,.058),(.997,.03,.02))])
def pin(x,y,z,r,l=.2): d=(math.cos(r),math.sin(r)); tube('rpin','top',[(x-d[0]*l,y-d[1]*l,z+.03),(x,y,z+.03),(x+d[0]*l,y+d[1]*l,z+.03)],.027,2); tube('rpin','door',[(x-d[0]*(l+.09),y-d[1]*(l+.09),z+.03),(x,y,z+.03),(x+d[0]*(l+.09),y+d[1]*(l+.09),z+.03)],.012,2)
pin(-.1,1.3,D,.5); settle(prop('carrot_cake',(.35,1.45,D),0,1.1,dec=.5)); settle(prop('strawberry_chocolate_cake',(.72,1.42,D),.4,1.1,dec=.5)); [settle(prop('croissant',(1.05+.02*i,1.25+.14*i,D),.4*i,1)) for i in range(3)]
[settle(prop('cement_bag',(x,1.45,.28),r,.62)) for x,r in((-.5,.1),)] if 0 else None
settle(prop('pot_enamel_01',(-.45,1.45,.28),.3,1.1,dec=.6)); settle(prop('wooden_bowl_01',(.15,1.45,.28),0,.95,dec=.5)); settle(prop('plastic_container',(.8,1.45,.28),0,.62))
# floury table in the middle
table('mid','top','door',-.62,.72,-.32,.32,.86,.055,None,.075); C.view_layer.update(); D=.86
for x,y,r in((.1,.0,.13),(-.3,.12,.09)): loft('flourp','flour',[oval(x,y,D+z,r*k,r*k*.8,2,30) for z,k in((0,1),(.0025,.8),(.004,.4),(.0045,.05))])
for i,(x,y) in enumerate(((-.02,.06),(.12,.04),(.05,-.08),(.2,-.07))): loft('bun','dough',[oval(x,y,D+z,r,r*.94,2,24) for z,r in((.004,.03),(.01,.042),(.028,.04),(.042,.022),(.046,.006))])
settle(prop('hamburger_buns',(.5,.12,D),.5,1.1,dec=.6)); settle(prop('wooden_bowl_02',(-.42,-.12,D),0,1.4)); settle(prop('carved_wooden_plate',(.48,-.14,D),0,.9)); settle(prop('croissant',(.48,-.14,D+.04),1.2,1)); pin(-.3,-.1,D,1.3,.13)
for x in(-1.35,-.7): prop('steel_frame_shelves_02',(x,-1.53,0),P,1)
C.view_layer.update()
for n,x,z,r,k in(('hamburger_buns',-1.35,.55,.1,1.2),('croissant',-1.45,1.05,.3,1.1),('croissant',-1.25,1.05,1.2,1.1),('carrot_cake',-.7,1.05,0,1),('hamburger_buns',-.7,.55,.3,1.2),('brass_pan_01',-.7,1.55,.4,1),('pot_enamel_01',-1.35,1.55,0,1),('wooden_bowl_01',-1.35,.2,0,1),('sweet_potato',-.6,.2,.4,1)): settle(prop(n,(x,-1.52,z),r,k,dec=.6))
# shop counter
box('shopc','cab',.2,1.42,-1.72,-1.3,.08,.92); box('shopk','dark',.23,1.39,-1.7,-1.34,0,.08,0); box('shopt','top',.16,1.46,-1.77,-1.25,.92,.96,.006); [panel('shopp','cab',.22+i*.4,.6+i*.4,.12,.88,-1.28) for i in()] ; C.view_layer.update()
prop('CashRegister_01',(1.15,-1.5,.96),P,.62,dec=.8); settle(prop('strawberry_chocolate_cake',(.45,-1.5,.96),1,.95,dec=.5)); settle(prop('wicker_basket_01',(.72,-1.52,.96),.1,.75,dec=.3)); [settle(prop('croissant',(.7+.05*i,-1.52+.03*i,1.0),.8*i,.85)) for i in range(2)]
# flour sacks
for x,y,z,r in((1.65,1.42,0,.0),(1.62,1.4,.17,.0),(1.72,.95,0,.0)): pillow('sack','sack',x,y,z,.3 if y>1 else .24,.21,.18,3); 
loft('spill','flour',[oval(1.36,1.08,z,a,b,2,30) for z,a,b in((0,.16,.12),(.003,.13,.09),(.012,.05,.04),(.016,.01,.01))]); prop('metal_stool_02',(-1.72,-.75,0),.4,1); prop('wooden_bucket_02',(1.75,.35,0),0,.75); prop('plastic_broom',(1.95,-.3,0),-P/2,.9,dec=.6) if 0 else None
prop('wall_clock',(.35,-D2,1.95),P,1); prop('fancy_picture_frame_01',(.35,D2-.004,1.85),0,1); box('menu','board',.75,1.4,-D2+.008,-D2+.02,1.45,2.15,.002); [box('menuf','door',*q,.002) for q in((.72,1.43,-D2+.008,-D2+.028,1.42,1.45),(.72,1.43,-D2+.008,-D2+.028,2.15,2.18),(.72,.75,-D2+.008,-D2+.028,1.45,2.15),(1.4,1.43,-D2+.008,-D2+.028,1.45,2.15))]
text('Fresh today','chalk',(1.36,-D2+.0215,2.02),.085,(P/2,0,P)); [text(t,'chalk',(1.36,-D2+.0215,1.88-.1*i),.06,(P/2,0,P)) for i,t in enumerate(('bread  2.50','croissant  1.80','buns  1.20','carrot cake  4.00'))]
curtains()
