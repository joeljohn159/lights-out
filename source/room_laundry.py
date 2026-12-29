def washer(x,dk):
    box('wash','enamel',x,x+.6,1.18,1.78,.015,.86,.012,3); box('wpanel','trim',x+.02,x+.58,1.172,1.2,.74,.84,.004); cx,cz=x+.3,.42
    ring=lambda r,y:[(cx+r*math.cos(i/40*2*P),y,cz+r*math.sin(i/40*2*P)) for i in range(40)]
    loft('wdoor','steel',[ring(r,y) for r,y in((.215,1.181),(.215,1.16),(.2,1.148),(.165,1.148),(.155,1.16),(.155,1.181))],False,False); loft('wglass','dark',[ring(.158,1.18),ring(.158,1.166),ring(.1,1.156),ring(.03,1.153)]); box('wdraw','enamel',x+.05,x+.22,1.166,1.175,.755,.825,.004)
    ring=lambda r,y,a=x+.45,c=.79:[(a+r*math.cos(i/24*2*P),y,c+r*math.sin(i/24*2*P)) for i in range(24)]
    loft('wdial',dk,[ring(.026,1.174),ring(.026,1.155),ring(.022,1.15)]); [box('wled','red' if i else 'steel',x+.27+i*.035,x+.285+i*.035,1.166,1.174,.783,.797,.002) for i in(0,1,2)]
washer(-1.36,'dark'); washer(-.72,'steel'); box('wtop','top',-1.4,-.08,1.15,1.795,.875,.91,.004); D=.91
for z in(1.0,): tube('hose','rubber',[(-1.06,1.79,.7),(-1.06,1.76,.95),(-1.06,1.78,1.15)],.012)
box('scar','cab',.06,.76,1.3,D2,.1,.82); box('skick','dark',.08,.74,1.36,D2,0,.1,0); panel('sd','cab',.07,.405,.12,.8,1.3); panel('sd','cab',.415,.75,.12,.8,1.3); handle(.37,.65,1.28); handle(.45,.65,1.28)
c=raw('stop',.03,.79,1.26,D2,.82,.86); q=raw('c',.14,.68,1.36,1.7,.7,.9); cut(c,q); finish(c,'porcelain',.004)
def basin(x0,x1,y0,y1,z0,z1,t=.008):
    for s in((x0-t,x0,y0-t,y1+t),(x1,x1+t,y0-t,y1+t),(x0,x1,y0-t,y0),(x0,x1,y1,y1+t)): box('sb','porcelain',*s,z0,z1,.002)
    box('sb','porcelain',x0-t,x1+t,y0-t,y1+t,z0-t,z0,.002)
basin(.148,.672,1.368,1.692,.64,.858); tube('stap','steel',[(.41,1.75,.86),(.41,1.75,1.08),(.41,1.67,1.13),(.41,1.58,1.06)],.011); box('stapb','steel',.34,.48,1.73,1.77,.86,.88,.006)
box('wshelf','top',-1.35,.75,1.56,1.795,1.46,1.49,.004); [tube('br','steel',[(x,1.795,1.3),(x,1.7,1.43),(x,1.58,1.46)],.007) for x in(-1.2,-.3,.6)]; C.view_layer.update()
for n,x,r,k in(('all_purpose_cleaner',-1.2,.3,.9),('multi_cleaner_5_litre',-.9,.1,1),('multi_cleaner_bottle',-.62,.5,1),('bleach_bottle',-.42,0,1),('cleaner_tin_01',-.2,0,1),('drain_cleaner',.02,.4,1),('cleaner_tin_01',.42,2,1)): settle(prop(n,(x,1.68,1.49),r,k,dec=.7))
box('powder','blue',.16,.32,1.62,1.72,1.49,1.72,.004); settle(prop('wicker_basket_01',(-.95,1.42,D),.05,1.25,dec=.35)); [box('tw',m,-1.12,-.8,1.32,1.52,.93+i*.04,.965+i*.04,.017,4) for i,m in enumerate(('towel','denim','mat_','linen'))]
[box('tf',m,-.52,-.22,1.36,1.6,.912+i*.042,.95+i*.042,.018,4) for i,m in enumerate(('mat_','towel','fleece'))]
# ironing board and iron
X,Y=-.45,-1.12
loft('iron_b','gingham',[[(X+(a*(1 if c>0 else 1)*c)*(1),Y+b*s*(1-.35*max(0,c)**2),z) for c,s in((math.cos(i/40*2*P),math.sin(i/40*2*P)) for i in range(40))] for z,a,b in((.84,.6,.17),(.846,.615,.18),(.866,.615,.18),(.872,.6,.17))])
for s_ in(-.11,.11): tube('ileg','steel',[(X-.42,Y+s_,.0),(X,Y+s_*.7,.42),(X+.38,Y+s_*.4,.84)],.011,3); tube('ileg','steel',[(X+.42,Y+s_,.0),(X,Y+s_*.7,.43),(X-.38,Y+s_*.4,.84)],.011,3)
for x in(-.42,.42): tube('ifoot','steel',[(X+x,Y-.17,.011),(X+x,Y,.011),(X+x,Y+.17,.011)],.011,3)
def ironr(k,h,x=X+.25): return [(x+k*(.11*c if c>0 else .085*c),Y+k*.055*s*(1-.55*max(0,c)),h) for c,s in((math.cos(i/30*2*P),math.sin(i/30*2*P)) for i in range(30))]
loft('ironp','steel',[ironr(.97,.8725),ironr(1,.876),ironr(1,.884)]); loft('ironbdy','blue',[ironr(.98,.884),ironr(.94,.91),ironr(.75,.935),ironr(.5,.945)]); tube('ironh','dark',[(X+.18,Y,.93),(X+.17,Y,.985),(X+.24,Y,.995),(X+.31,Y,.94)],.013)
box('shirt','linen',X-.42,X-.02,Y-.13,Y+.13,.872,.884,.005,3)
prop('plastic_container',(1.58,.42,0),P/2,.9); [box('pile',m,1.4+a,1.72+a,.16+i*.05,.62+i*.03,.24+i*.055,.31+i*.055,.032,4) for i,(m,a) in enumerate((('linen',0),('denim',.03),('fleece',-.02),('mat_',.03)))]
settle(prop('wicker_basket_01',(.35,.25,0),.6,1.4,dec=.35)); [box('bt',m,.17,.5,.14,.36,.03+i*.05,.085+i*.05,.026,4) for i,m in enumerate(('towel','denim'))]
tube('line','paper',[(-1.98,-1.62,2.0),(-.6,-1.62,1.965),(.7,-1.62,1.965),(2.09,-1.62,2.0)],.003,10); [drape('hang',m,(a,-1.62),(b,-1.62),z,1.97,.012,3,.008) for m,a,b,z in(('towel',-1.8,-1.25,1.05),('denim',-1.1,-.65,.75),('quilt',-.5,.3,1.1),('mat_',.45,.95,1.2),('linen',1.1,1.55,.9))]
for x in(-1.75,-1.3,-1.05,-.7,-.45,.25,.5,.9,1.15,1.5): box('peg','door',x-.006,x+.006,-1.63,-1.61,1.95,2.02,.002)
prop('plastic_broom',(1.9,1.62,0),-P/2,.95,dec=.6); prop('dustpan',(1.35,1.55,0),2.5,.9); prop('wooden_bucket_02',(1.62,1.35,0),.4,.75); prop('painted_wooden_stool',(-1.75,1.2,0),.2,.9)
for x,y,r in((.75,-.4,.4),(-.25,.55,1.9)): loft('sock','mat_' if x>0 else 'gingham',[[(x+px*math.cos(r)-py*math.sin(r),y+px*math.sin(r)+py*math.cos(r),z) for px,py,_ in oval(0,0,0,a,b,2.4,24)] for z,a,b in((0,.03,.09),(.006,.036,.1),(.014,.034,.098),(.02,.024,.085))])
box('lmat','mat_',-1.3,-.15,.72,1.1,0,.012,.005,2); prop('wall_clock',(1.15,D2,1.85),0,1); blind(10)
