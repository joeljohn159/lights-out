box('rug','rug',-1.15,1.25,-1.12,-.1,0,.011,.004,2)
prop('GothicBed_01',(-.15,.72,0)); prop('ClassicNightstand_01',(-1.22,1.55,0)); prop('ClassicNightstand_01',(.98,1.55,0))
settle(prop('vintage_oil_lamp',(-1.32,1.62,.72),.3,.62,dec=.6)); settle(prop('alarm_clock_01',(-1.08,1.5,.72),.3,1,dec=.5)); settle(prop('standing_picture_frame_01',(1.1,1.62,.72),-P/2+.3)); settle(prop('book_encyclopedia_set_01',(.8,1.5,.72),.2,.8,['book01','book02','book03'],dec=.12))
prop('GothicCommode_01',(-.2,-1.49,0),P); C.view_layer.update(); settle(prop('ceramic_vase_01',(-.6,-1.5,1.22),0,.7,dec=.5)); settle(prop('mantel_clock_01',(.18,-1.52,1.22),P-.2,.85,dec=.3)); prop('ornate_mirror_01',(-.2,-D2+.008,1.75),P,1)
prop('painted_wooden_cabinet',(-1.79,-1.1,0),P/2); prop('Rockingchair_01',(1.5,.62,-.1),-P/2+.35,.95); prop('vintage_suitcase',(1.62,-1.63,0),0,1,['case_02'],dec=.7)
prop('potted_plant_02',(1.68,1.42,0),.4,.95,dec=.3,collide=False); prop('fancy_picture_frame_01',(-.15,D2-.004,1.85),0,1.1); prop('fancy_picture_frame_02',(1.3,D2-.004,1.6),0,.75,dec=.2)
for x,r in((.42,.1),(.56,-.05)): loft('slip','red',[[(x+px*math.cos(r)-py*math.sin(r),-.48+px*math.sin(r)+py*math.cos(r),z) for px,py,_ in oval(0,0,0,a,b,2.2,26)] for z,a,b in((.011,.04,.125),(.016,.045,.132),(.026,.045,.132),(.03,.04,.125))])
settle(prop('throw_pillows_01',(-1.25,.1,.02),.7,.7,['01'])) ; box('blanket','fleece',-.84,.6,-.31,.25,.6,.64,.018,3) if 0 else None
prop('wall_clock',(.95,-D2,1.8),P,1); curtains(); prop('football',(-.35,-.02,0),.8,.8,['inflated'],dec=.6)
