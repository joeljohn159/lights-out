box('rug','rug',-1.25,.95,-.62,.86,0,.011,.004,2)
prop('sofa_02',(-.35,1.28,0)); prop('throw_pillows_01',(-.85,1.42,.36),.2,.75); prop('side_table_01',(.93,1.5,0),0); prop('desk_lamp_arm_01',(1.0,1.55,.63),.5,.75,dec=.25)
prop('alarm_clock_01',(.8,1.42,.547),.2,1,dec=.5); prop('potted_plant_02',(1.65,1.35,0),.4,1.05,dec=.3,collide=False)
prop('modern_coffee_table_01',(-.2,.1,0),P/2); T2=.39
settle(prop('wooden_bowl_01',(-.55,.12,T2),.3,.8,dec=.5)); settle(prop('chess_set',(.16,.12,T2),.25,.75,dec=.35)); settle(prop('gamepad',(-.2,.0,T2),.9,.42,dec=.5)); settle(prop('tea_set_01',(-.42,.02,T2),0,.95,['cup_small_01','saucer_circular_04'],dec=.6))
prop('ArmChair_01',(1.42,.1,0),-P/2-.25); prop('ClassicConsole_01',(-.2,-1.45,0),P); C.view_layer.update()
settle(prop('Television_01',(-.25,-1.5,1.0),P,1.15)); settle(prop('mantel_clock_01',(-.8,-1.5,1.0),P,.8,dec=.3)); settle(prop('ceramic_vase_01',(.38,-1.5,1.0),0,.75,dec=.5))
prop('wooden_bookshelf_worn',(-1.8,-1.08,0),P/2); 
for x,y,z,r in((-1.8,-.98,1.2,P/2),(-1.8,-1.35,.8,P/2),(-1.8,-1.0,1.65,P/2)): settle(prop('book_encyclopedia_set_01',(x,y,z),r,.95,dec=.12))
prop('boombox',(1.05,-1.58,0),P+.2,.75,dec=.7); prop('football',(.72,-.88,0),.5,.95,['inflated'],dec=.7); prop('Ukulele_01',(.35,1.3,.39),.4,1,rot=Matrix.Rotation(1.1,4,'Z')@Matrix.Rotation(-1.45,4,'X'),dec=.6)
prop('fancy_picture_frame_01',(-.9,D2-.004,1.6),0,1.1); prop('fancy_picture_frame_02',(.75,D2-.004,1.7),0,.8,dec=.2)
prop('wall_clock',(1.0,-D2,1.8),P,1); prop('wicker_basket_02',(-1.05,-1.62,0),.3,1,dec=.35)
for y0,y1 in((-.32,.0),(1.05,1.37)): drape('curt','curtain',(2.02,y0),(2.02,y1),.12,2.24,.028,4)
tube('crail','steel',[(2.02,-.42,2.26),(2.02,.5,2.26),(2.02,1.47,2.26)],.012)
