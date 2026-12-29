# ---------- counters
CF=1.22
def base(x0,x1,n):
    box('carcass','cab',x0,x1,CF+.02,D2,.1,.86); box('toekick','cab',x0,x1,CF+.09,D2,0,.1,0)
    w=(x1-x0)/n
    for i in range(n):
        a,b=x0+i*w+.004,x0+(i+1)*w-.004; panel('dr','cab',a,b,.112,.68,CF+.02); panel('dw','cab',a,b,.69,.852,CF+.02,inset=.03)
        handle(b-.04 if i%2==0 else a+.04,.58,CF); handle((a+b)/2,.77,CF,False)
base(-1.32,-.2,2); base(.4,W2,3)
box('top1','top',-1.335,-.185,CF-.02,D2,.86,.9,.006); c=raw('top2',.385,W2,CF-.02,D2,.86,.9); cut(c,raw('c',.95,1.5,1.33,1.7,.8,1)); finish(c,'top',.004)
k=raw('sink',.945,1.505,1.325,1.705,.72,.902); bm=bmesh.new(); bm.from_mesh(k.data); f=max(bm.faces,key=lambda f:f.calc_center_median().z); bmesh.ops.inset_individual(bm,faces=[f],thickness=.014)
bmesh.ops.translate(bm,verts=bmesh.ops.extrude_discrete_faces(bm,faces=[f])['faces'][0].verts,vec=(0,0,-.165)); bm.to_mesh(k.data); bm.free(); finish(k,'steel',.006,3)
tube('faucet','steel',[(1.22,1.75,.9),(1.22,1.75,1.08),(1.22,1.68,1.16),(1.22,1.58,1.1)],.011); box('tap','steel',1.12,1.32,1.735,1.765,.9,.925,.008)
box('splash','tile',-1.34,W2,D2-.008,D2,.9,1.45,0)
def upper(x0,x1,n):
    box('ucar','cab',x0,x1,D2-.31,D2,1.45,2.2); w=(x1-x0)/n
    for i in range(n):
        a,b=x0+i*w+.003,x0+(i+1)*w-.003; panel('udr','cab',a,b,1.455,2.195,D2-.31); handle(b-.04 if i%2==0 else a+.04,1.56,D2-.33)
upper(-1.32,-.2,3); upper(.4,1.96,4)
# fridge
FX=(-2.06,-1.36); box('fbody','enamel',*FX,1.13,D2-.03,.05,1.72,.02,4)
box('fd1','enamel',*FX,1.06,1.125,.09,1.16,.022,4); box('fd2','enamel',*FX,1.06,1.125,1.175,1.715,.022,4); box('fkick','rubber',FX[0]+.03,FX[1]-.03,1.15,1.17,.045,.09,0)
handle(FX[1]-.06,.98,1.06,l=.28); handle(FX[1]-.06,1.36,1.06,l=.24)
for x in(FX[0]+.06,FX[1]-.06):
    for y in(1.18,1.7): box('foot','rubber',x-.02,x+.02,y-.02,y+.02,0,.052,.002)
prop('electric_stove',(.1,1.5,.035)); 
for x in(-.1,.3):
    for y in(1.24,1.68): box('sfoot','rubber',x-.015,x+.015,y-.015,y+.015,0,.04,.002)
prop('dining_table',(0,-.55,0),0,.84); TT=.75; C.view_layer.update()
prop('painted_wooden_chair_01',(-1.12,-.5,0),P/2+.25); prop('painted_wooden_chair_01',(1.12,-.72,0),-P/2-.35); prop('painted_wooden_chair_01',(.35,-1.25,0),P+.1)
prop('WoodenTable_03',(-W2+.31,-1.08,0),P/2)
prop('metal_trash_can',(1.05,-1.49,0),0,.62,['rust'],rot=Matrix.Translation((.31,0,0))) if 0 else prop('metal_trash_can',(1.35,-1.5,0),0,.62,['rust'])
prop('trashbag',(.36,-1.56,0),.5,.75); prop('cardboard_box_01',(-.72,-1.5,.005),.35)
prop('plastic_broom',(1.93,-1.6,.02),0,1,rot=Matrix.Rotation(-P/2,4,'Z')@Matrix.Rotation(.0,4,'X'),dec=.5) if 0 else None
prop('vintage_microwave',(-.95,1.52,.9),0,.5); prop('vintage_electric_kettle',(-.05,1.62,.87),.6,.75,dec=.6); prop('pot_enamel_01',(.22,1.4,.87),.4,.9)
prop('wooden_cutting_board',(.66,1.42,.9),.1); prop('hamburger_buns',(.66,1.42,.941),.3,.8,['01','02'],dec=.4); prop('croissant',(-.42,1.4,.9),.8)
prop('yellow_onion',(1.72,1.5,.9),0,1,dec=.4); prop('lemon',(1.85,1.42,.936),1,1,rot=Matrix.Rotation(1.5,4,'X'),dec=.4); prop('food_apple_01',(1.8,1.62,.9),dec=.35)
settle(prop('carrot_cake',(-.28,-.5,TT),dec=.5)); settle(prop('strawberry_chocolate_cake',(.55,-.42,TT),.4,.9,dec=.35))

for k in(['cup_small_01','saucer_circular_04'],['sugar'],['teapot']): settle(prop('tea_set_01',(.12,-.78,TT),.2,.95,k,dec=.6))
settle(prop('bananas',(-.9,-.78,TT),.3,1,['bunch'],dec=.2)); prop('long_life_food',(-1.85,-.85,.832),P/2+.2,.95); prop('wine_bottles_01',(-1.86,-1.62,.832),P/2,.95,['alsace','bordeaux'],dec=.5)
prop('all_purpose_cleaner',(1.98,-.35,0),1.9,1,dec=.6); prop('multi_cleaner_bottle',(1.97,-.17,0),2.4,1,dec=.5); prop('can_rusted',(.05,-1.68,.062),0,1,rot=Matrix.Rotation(1.3,4,'Z')@Matrix.Rotation(P/2,4,'X'),dec=.5)
prop('potted_plant_04',(W2-.03,.82,1.08),0,.8,collide=False); prop('wicker_basket_01',(-.75,1.62,2.2),0,1,dec=.35,collide=False) if 0 else None
prop('wall_clock',(-.2,-D2+.0,1.85),P,1)
