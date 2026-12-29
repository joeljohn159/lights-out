# Falls, getting up, swatting and hopping from the CMU motion capture database (mocap.cs.cmu.edu, BVH conversion by Bruce Hahne),
# moved onto the game's skeleton and added to motion_m.bin / motion_f.bin.
# args: <folder with the .bvh files> <rest pose .json of a person> <old motion.bin> <out.bin>
import sys,json,struct,numpy as np
D,REST,OLD,OUT=sys.argv[1:5]
def load(p):
    L=open(p).read().split('MOTION'); J=[];st=[];ch=0
    for l in L[0].splitlines():
        s=l.split()
        if not s: continue
        if s[0] in('ROOT','JOINT'): J.append(dict(n=s[1],p=st[-1] if st else -1,ch=[]));cur=len(J)-1
        elif s[0]=='End': J.append(dict(n=J[cur]['n']+'_end',p=cur,ch=[],c0=ch));cur=len(J)-1
        elif s[0]=='{': st.append(cur)
        elif s[0]=='}': st.pop()
        elif s[0]=='OFFSET': J[cur]['o']=np.array([float(x) for x in s[1:]])
        elif s[0]=='CHANNELS': J[cur]['ch']=s[2:];J[cur]['c0']=ch;ch+=len(s)-2
    m=L[1].split('\n'); return J,np.array([[float(x) for x in l.split()] for l in m[3:] if l.strip()]),float(m[2].split()[2])
def rot(a,d):
    d=np.radians(d);c,s=np.cos(d),np.sin(d);o=np.zeros(len(d));i=o+1
    return np.stack({'X':[i,o,o,o,c,-s,o,s,c],'Y':[c,o,s,o,i,o,-s,o,c],'Z':[c,-s,o,s,c,o,o,o,i]}[a],-1).reshape(-1,3,3)
def fk(J,D):
    R=[];P=[]
    for j in J:
        M=np.tile(np.eye(3),(len(D),1,1));t=np.tile(j['o'],(len(D),1)).astype(float)
        for k,c in enumerate(j['ch']):
            v=D[:,j['c0']+k]
            if 'position' in c: t[:,'XYZ'.index(c[0])]=v
            else: M=M@rot(c[0],v)
        if j['p']<0: R.append(M);P.append(t)
        else: q=R[j['p']];R.append(q@M);P.append(P[j['p']]+np.einsum('nij,nj->ni',q,t))
    n=[j['n'] for j in J]; return {k:R[i] for i,k in enumerate(n)},{k:P[i] for i,k in enumerate(n)}
def q2m(q): x,y,z,w=np.array(q)/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def m2q(m):
    t=np.trace(m); K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],t]]); w,v=np.linalg.eigh(K,'L'); return v[:,-1]
def swing(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c)
Y=lambda a:rot('Y',np.degrees(np.array([a])))[0]
rest=json.load(open(REST)); BQ={k:q2m(v) for k,v in rest['q'].items()}; BP={k:np.array(v) for k,v in rest['p'].items()}
b=open(OLD,'rb').read(); n=struct.unpack('<I',b[:4])[0]; head=json.loads(b[4:4+n]); blob=b[4+n:]; BN=head['bones']; NB=len(BN)
MINE=('fall_slip','fall_faint','get_up','swat','hop'); old={k:v for k,v in head['clips'].items() if k not in MINE}
cut=min([v['at'] for k,v in head['clips'].items() if k in MINE]+[len(blob)]); blob=blob[:cut]; head['clips']=old
i0=old['idle_breathe_01']; idle=np.frombuffer(blob,'<i2',NB*4,i0['at']).reshape(NB,4)/32767; STAND=np.frombuffer(blob,'<f4',3,i0['at']+i0['n']*NB*8)[1]
SRC={'pelvis':'Hips','spine_01':'LowerBack','spine_02':'Spine','spine_03':'Spine1','neck_01':'Neck1','head':'Head'}; SEG={}
PAR={'pelvis':None,'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','head':'neck_01'}
for c,S in(('l','Left'),('r','Right')):
    SRC.update({f'clavicle_{c}':S+'Shoulder',f'upperarm_{c}':S+'Arm',f'lowerarm_{c}':S+'ForeArm',f'hand_{c}':S+'Hand',f'thigh_{c}':S+'UpLeg',f'calf_{c}':S+'Leg',f'foot_{c}':S+'Foot',f'ball_{c}':S+'ToeBase'})
    SEG.update({f'upperarm_{c}':(f'lowerarm_{c}',S+'Arm',S+'ForeArm'),f'lowerarm_{c}':(f'hand_{c}',S+'ForeArm',S+'Hand'),f'thigh_{c}':(f'calf_{c}',S+'UpLeg',S+'Leg'),f'calf_{c}':(f'foot_{c}',S+'Leg',S+'Foot')})
    PAR.update({f'clavicle_{c}':'neck_01',f'upperarm_{c}':f'clavicle_{c}',f'lowerarm_{c}':f'upperarm_{c}',f'hand_{c}':f'lowerarm_{c}',f'thigh_{c}':'spine_01',f'calf_{c}':f'thigh_{c}',f'foot_{c}':f'calf_{c}',f'ball_{c}':f'foot_{c}'})
def take(f,a,b,fps,speed=1):
    J,M,ft=load(f'{D}/{f}.bvh'); N=int(round((b-a)*fps/speed))+1; t=(a+np.arange(N)*speed/fps)/ft; i=np.clip(t.astype(int),1,len(M)-1); keep=np.r_[0,i]; R,P=fk(J,M[keep])
    R0={k:v[0] for k,v in R.items()}; P0={k:v[0] for k,v in P.items()}; sole=min(P0['LeftToeBase'][1],P0['RightToeBase'][1])-.35; S=STAND/(P0['Hips'][1]-sole)
    R_,P_=fk(J,M[1::4]); fl=np.percentile(np.minimum(P_['LeftToeBase'][:,1],P_['RightToeBase'][:,1]),5)-.35
    W={}
    for k,s in SRC.items():
        A=np.eye(3)
        g=SEG.get(k) or SEG.get({'hand_l':'lowerarm_l','hand_r':'lowerarm_r'}.get(k))
        if g: q=k.replace('hand','lowerarm'); A=swing(BP[g[0]]-BP[q],P0[g[2]]-P0[g[1]])
        W[k]=np.einsum('nij,jk->nik',R[s][1:],R0[s].T@A@BQ[k])
    p=P['Hips'][1:].copy(); p[:,1]-=fl; p*=S; axis=(P['Head']-P['Hips'])[1:]; fw=np.einsum('nij,j->ni',R['Hips'][1:],[0,0,1.]); toes=[P[k][1:]*S-[0,fl*S,0] for k in('LeftToeBase','RightToeBase')]
    return dict(W=W,p=p,axis=axis,fw=fw,toes=np.stack(toes,1),fps=fps)
def turn(c,a,o):                                       # turn a clip about the vertical and move it
    Q=Y(a)
    for k in c['W']: c['W'][k]=np.einsum('ij,njk->nik',Q,c['W'][k])
    for k in('p','axis','fw'): c[k]=c[k]@Q.T
    c['toes']=c['toes']@Q.T; c['p']=c['p']+o; c['toes']=c['toes']+o; return c
ang=lambda v:np.arctan2(v[0],v[2])
def save(name,c,once,**x):
    global blob; N=len(c['p']); Q=np.zeros((N,NB,4))
    for j,k in enumerate(BN):
        if k not in PAR: Q[:,j]=idle[j]; continue
        for i in range(N): Q[i,j]=m2q(c['W'][k][i] if PAR[k] is None else c['W'][PAR[k]][i].T@c['W'][k][i])
    for i in range(1,N): s=(Q[i]*Q[i-1]).sum(1)<0; Q[i][s]*=-1
    Z=c['toes']; v=np.linalg.norm(np.diff(Z,axis=0,append=Z[-1:]),axis=2)*c['fps']; pl=((v<.6)&(Z[:,:,1]<x.pop('low',.07))).astype(np.uint8)
    P=c['p'].copy()
    if not once:
        m=P.mean(0); P[:,0]-=m[0]; P[:,2]-=m[2]; K=min(N//3,int(.35*c['fps']))
        for i in range(K):
            k=(i+1)/(K+1);k=k*k*(3-2*k);j=N-K+i;s=np.sign((Q[j]*Q[0]).sum(1,keepdims=True));s[s==0]=1;q=Q[j]*(1-k)+Q[0]*s*k;Q[j]=q/np.linalg.norm(q,axis=1,keepdims=True);P[j]=P[j]*(1-k)+P[0]*k
    blob+=b'\0'*(-len(blob)%4); head['clips'][name]=dict(n=N,at=len(blob),speed=0,dir=[0,0,0],fps=c['fps'],once=int(once),**x)
    blob+=np.round(Q*32767).astype('<i2').tobytes()+P.astype('<f4').tobytes()+pl.tobytes(); blob+=b'\0'*(-len(blob)%4); print(name,'frames',N,'s',round(N/c['fps'],2),'pelvis start',P[0].round(2),'end',P[-1].round(2),'plant',pl.mean(0).round(2),x)
# 1. a foot shoots forward, both legs fly up, the back hits the floor (the slide forward is shortened: rooms are small)
c=take('90_17',2.5,3.95,30); c=turn(c,-np.radians(0),0); c['p'][:,[0,2]]-=c['p'][0,[0,2]]; c['p'][:,2]*=.5; save('fall_slip',c,1,hit=1.12,air=[.42,1.12])
# 2. the legs give way: down onto the seat, then flat on the back
c=take('90_18',.5,1.7,30,.8); c['p'][:,[0,2]]-=c['p'][0,[0,2]]; save('fall_faint',c,1,hit=.72,air=[9,9])
# 3. from flat on the back: sits up, turns onto a knee, stands. Starts at the origin with the head towards -z.
c=take('140_08',.9,5.45,30); c=turn(c,np.pi-ang(c['axis'][0]),0); c['p'][:,[0,2]]-=c['p'][0,[0,2]]; e=ang(c['fw'][-1]); save('get_up',c,1,end=[round(float(c['p'][-1,0]),3),round(float(c['p'][-1,2]),3),round(float(e),3)])
# 4. bent over, slapping insects off   5. hopping on one foot
c=take('76_05',1.05,3.15,30); c=turn(c,-ang(c['fw'].mean(0)),0); save('swat',c,0)
c=take('49_02',8.05,9.95,30); c=turn(c,-ang(c['fw'].mean(0)),0); m=c['p'][:,1].min(); c['p'][:,1]=m+(c['p'][:,1]-m)*.6; save('hop',c,0,low=.13)
h=json.dumps(head).encode();h+=b' '*(-len(h)%4);open(OUT,'wb').write(struct.pack('<I',len(h))+h+blob);print('BYTES',4+len(h)+len(blob))
