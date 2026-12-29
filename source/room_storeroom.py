prop('steel_frame_shelves_03',(-.6,1.42,0),0,1,None); C.view_layer.update()
def bx(x,y,z,r=0,k=1,dec=.35): return prop('cardboard_box_01',(x,y,z+.01*k),r,k,dec=dec)
for x,z,r,k in((-1.3,1.05,.1,.8),(-.85,1.05,-.1,.7),(.1,1.05,.2,.85),(-1.2,1.65,0,.9),(.3,.6,.1,.8),(-.1,1.7,1.6,.75)): settle(bx(x,1.42,z,r,k))
for n,x,z,k in(('long_life_food',-.35,1.05,1),('russian_food_cans_01',-.5,1.7,1.2),('plastic_crate_03',.4,1.7,1),('oil_tin',-.6,1.7,1),('plastic_crate_01',.4,1.05,1)): settle(prop(n,(x,1.35,z),.1,k,dec=.6))
prop('wooden_crate_02',(1.62,1.12,0),0,1); prop('wooden_crate_02',(1.6,1.14,.46),.06,.95); C.view_layer.update(); settle(bx(1.6,1.3,.92,.3,.9)); 
prop('steel_frame_shelves_02',(-1.76,-1.5,0),P,1); C.view_layer.update()
for n,z,k in(('plastic_crate_02',.2,1),('long_life_food',.75,1),('metal_jerrycan',1.2,1),('multi_cleaner_5_litre',1.65,1)): settle(prop(n,(-1.76,-1.5,z),.1,k,dec=.5))
bx(-1.12,-1.5,0,.05,1.1); bx(-1.1,-1.48,.385,-.12,1); bx(-.62,-1.48,0,-.1,1); bx(-1.12,-1.5,.74,.2,.8); bx(-.6,-1.5,.345,.25,.75)
prop('barrel_03',(-.02,-1.42,0),.3); prop('Barrel_01',(.66,-1.45,0),1); prop('wine_barrel_01',(1.32,-1.4,0),P,.85); C.view_layer.update(); settle(prop('russian_food_cans_01',(.62,-1.4,.88),.6,1.3)); settle(prop('mousetrap',(-.05,-1.4,.94),.5,1.2))
prop('industrial_storage_cart',(.25,.08,0),0,.85,dec=.6); C.view_layer.update(); 
for x,y,z,r,k in((-.05,.1,.5,.1,.9),(.55,.05,.5,-.2,.8)): settle(bx(x,y,z,r,k))
prop('hand_truck',(-1.88,-.62,0),P/2,.95,dec=.7); prop('WetFloorSign_01',(1.42,-.3,0),.5); prop('korean_fire_extinguisher_01',(1.92,1.72,0),0,.85,dec=.7) if 0 else prop('korean_fire_extinguisher_01',(-1.85,1.55,0),P/2,.85,dec=.7)
prop('plastic_crate_01',(1.7,.32,0),.2,1,dec=.5); prop('plastic_crate_02',(1.72,.34,.26),-.1,.9); prop('mousetrap',(-.95,.55,0),.7,1.3); prop('mousetrap',(1.3,.55,0),2.2,1.3); prop('trashbag',(-1.2,.98,0),0,.7) if 0 else None
settle(prop('long_life_food',(-.75,-.62,0),.9,1,['beans','tomat','sardine'])); box('card','sack',-.95,-.35,-.85,-.45,0,.006,.001) if 0 else None
prop('power_box_01',(1.35,D2-.05,1.65),0,1,dec=.5); tube('conduit','steel',[(1.35,1.785,1.9),(1.35,1.785,2.2),(1.35,1.785,2.54)],.012,2); tube('conduit','steel',[(-2.08,-1.0,2.3),(0,-1.77,2.3),(2.08,-1.77,2.3)],.02,2) if 0 else None
prop('wall_clock',(-.2,-D2,1.95),P,1); box('sign','red',.55,1.15,-D2+.002,-D2+.012,1.55,1.85,.002); text('KEEP CLEAN','paper',(1.11,-D2+.0135,1.66),.082,(P/2,0,P)); blind(4)
