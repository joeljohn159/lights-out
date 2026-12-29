table('bench','plyw','door',-1.0,1.0,1.14,1.78,.9,.05,.24,.08); D=.9; box('peg','plyw',-1.0,1.0,1.772,1.79,1.15,1.95); C.view_layer.update()
prop('handsaw_wood',(-.75,1.755,1.72),-P/2); prop('cross_pein_hammer',(-.2,1.752,1.6),0,1.1); prop('cross_pein_hammer',(-.05,1.752,1.6),0,.85)
for i in range(4): prop('screwdriver',(.12+i*.07,1.752,1.65),0,1-.1*i)
for x,z in((-.75,1.735),(-.2,1.71),(-.05,1.69),(.12,1.7),(.19,1.69),(.26,1.68),(.33,1.67)): tube('hook','steel',[(x,1.775,z),(x,1.75,z),(x,1.735,z+.015)],.003,4)
prop('bench_vice_01',(-.72,1.3,D),0,1.1,['bench_vice']); prop('drill_press_01',(.62,1.42,D),0,1,dec=.35); prop('metal_toolbox',(-.3,1.5,D),.1,.9,dec=.7); settle(prop('hand_plane_no4',(-.05,1.28,D),.5)); settle(prop('spray_paint_bottles',(.2,1.6,D),.2,1)); settle(prop('measuring_tape_01',(.27,1.3,D),.8)); settle(prop('Drill_01',(-.42,1.24,D),.4))
settle(prop('metal_jerrycan',(-.7,1.5,.24),.3,.9,dec=.4)); prop('wooden_crate_01',(-.1,1.48,.25),0,.95); settle(prop('trashbag',(.62,1.48,.24),.4,.9))
prop('wooden_ladder',(-1.62,1.26,0),P/2,1); 
for i,z in enumerate((.08,.245,.41)): prop('old_tyre',(1.72+.02*i,1.44-.015*i,z),0,1,rot=Matrix.Rotation(i*.7,4,'Z')@Matrix.Rotation(P/2,4,'X'))
prop('old_tyre',(1.3,1.62,.29),.0,.97,rot=Matrix.Rotation(-.28,4,'X')); prop('portable_generator',(1.62,.42,0),-P/2,.95,dec=.7); prop('tool_cart',(-.9,-1.39,0),P,1,dec=.6); C.view_layer.update()
settle(prop('oil_tin',(-.7,-1.4,.98),.4)); settle(prop('Drill_01',(-1.1,-1.35,.98),1)); settle(prop('can_rusted',(-.95,-1.5,.98),0,.8,dec=.5)); 
prop('worn_metal_rack',(.42,-1.48,0),P,.95); C.view_layer.update()
for n,x,z,r,k in(('oil_tin',.25,.5,.2,1),('spray_paint_bottles',.6,.5,.1,1),('metal_toolbox',.45,1.0,.0,.8),('cleaner_tin_01',.2,1.45,0,1),('can_rusted',.65,1.45,0,.8),('industrial_pastic_container',.45,.12,P/2,.75)): settle(prop(n,(x,-1.47,z),r,k,dec=.7))
prop('metal_tool_chest',(1.32,-1.55,0),P); prop('cement_bag',(-1.72,-.62,0),P/2+.1,.9); prop('cement_bag',(-1.7,-.6,.16),P/2-.12,.9); prop('korean_fire_extinguisher_01',(1.95,1.0,0),-P/2,.8) if 0 else None
tube('cord','red',[(1.2,.45,.02),(.8,.6,.008),(.3,.25,.008),(.6,-.2,.008),(1.0,.0,.008),(.7,.3,.012),(.2,.75,.008),(.4,1.05,.008)],.006,12)
box('plank','door',-.55,.5,-.35,-.23,0,.025,.003); box('plank','plyw',-.4,.7,-.52,-.38,0,.02,.003); prop('wall_clock',(-.85,-D2,1.85),P,1); blind(6)
