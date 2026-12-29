# Turns Rocketbox motion capture clips (MIT licence) into one small file per body type: motion_m.bin / motion_f.bin.
# Per frame and bone: rotation inside the parent (int16 quaternion), plus the pelvis position and how firmly each foot is planted.
# args: <clips folder> <m|f> <out.bin> name[:start:end] ...
import bpy,sys,json,struct,numpy as np
from mathutils import Matrix,Quaternion,Vector
A=sys.argv[sys.argv.index('--')+1:]; D,SX,OUT=A[:3]; FPS=20
CV=Matrix(((1,0,0),(0,0,1),(0,-1,0))).to_quaternion()        # Blender z-up -> three y-up
_h=open(__file__.replace('motion.py','human.py')).read(); exec(_h[_h.index("B={"):_h.index("for b in arm.data.bones")])
R={v:'Bip01 '+k for k,v in B.items()}
PAR={'pelvis':None,'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','head':'neck_01'}
for c in 'lr':
    PAR.update({f'clavicle_{c}':'neck_01',f'upperarm_{c}':f'clavicle_{c}',f'lowerarm_{c}':f'upperarm_{c}',f'hand_{c}':f'lowerarm_{c}',f'thigh_{c}':'spine_01',f'calf_{c}':f'thigh_{c}',f'foot_{c}':f'calf_{c}',f'ball_{c}':f'foot_{c}'})
    for f in('thumb','index','middle','ring','pinky'):
        for j in(1,2,3): PAR[f'{f}_0{j}_{c}']=f'hand_{c}' if j==1 else f'{f}_0{j-1}_{c}'
BN=list(PAR); idx={b:i for i,b in enumerate(BN)}; head={'fps':FPS,'bones':BN,'clips':{}}; blob=b''
for spec in A[3:]:
    n,*rng=spec.split(':'); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{D}/{SX}_{n}.max.fbx'); S=bpy.context.scene
    arm=max((o for o in bpy.data.objects if o.type=='ARMATURE'),key=lambda o:len(o.data.bones)); f0,f1=[int(x) for x in arm.animation_data.action.frame_range]; T=(f1-f0)/30; a=float(rng[0]) if rng else 0; b=min(float(rng[1]),T) if rng else T; loop=not rng
    N=max(2,round((b-a)*FPS)); Q=np.zeros((N,len(BN),4)); P=np.zeros((N,3)); W={}; Z=np.zeros((N,2,3))
    def sample(t):
        fr=f0+t*30; S.frame_set(int(fr),subframe=fr-int(fr)); mw=arm.matrix_world; q={}
        for k in BN: q[k]=CV@(mw@arm.pose.bones[R[k]].matrix).to_quaternion()
        loc=[ (q[k] if PAR[k] is None else q[PAR[k]].inverted()@q[k]) for k in BN]; pt=lambda k:CV@(mw@arm.pose.bones[R[k]].head); return loc,pt('pelvis'),[pt('ball_l'),pt('ball_r')]
    dt=(b-a)/N
    for i in range(N):
        l,p,z=sample(a+i*dt); Q[i]=[[x.x,x.y,x.z,x.w] for x in l]; P[i]=p; Z[i]=z
    _,pe,_=sample(b); drift=np.array(pe)-P[0]; drift[1]=0
    if not loop:                                              # fade the tail of a cut piece into its own start so that it loops
        K=min(N//4,12); 
        for i in range(K):
            k=(i+1)/(K+1); k=k*k*(3-2*k); j=N-K+i; s=np.sign((Q[j]*Q[0]).sum(1,keepdims=True)); s[s==0]=1; q=Q[j]*(1-k)+Q[0]*s*k; Q[j]=q/np.linalg.norm(q,axis=1,keepdims=True); P[j]=P[j]*(1-k)+(P[0]+drift*0)*k
        drift=np.zeros(3)
    travel=np.hypot(drift[0],drift[2]); sp=travel/(b-a) if travel>.25 else 0
    v=np.linalg.norm(np.roll(Z,-1,0)-Z,axis=2)/dt
    if loop: v[-1]=np.linalg.norm(Z[0]+drift-Z[-1],axis=1)/dt
    v=(v+np.roll(v,1,0))/2; lo=Z[:,:,1].min(0); plant=((v<(.42 if sp else .3))&(Z[:,:,1]-lo<.05)).astype(np.uint8)
    line=np.outer(np.arange(N)/N,drift); P-=line; mean=P.mean(0) if sp else P.mean(0); P[:,0]-=mean[0]; P[:,2]-=mean[2]
    for i in range(1,N):
        s=(Q[i]*Q[i-1]).sum(1)<0; Q[i][s]*=-1
    head['clips'][n]=dict(n=N,at=len(blob),speed=round(float(sp),3),dir=[round(float(x),3) for x in drift]); blob+=np.round(Q*32767).astype('<i2').tobytes()+P.astype('<f4').tobytes()+plant.tobytes(); blob+=b'\0'*(-len(blob)%4)
    print('CLIP',SX,n,'frames',N,'speed',round(sp,2),'plant',plant.mean(0).round(2),'pelvis',P[:,1].min().round(3),P[:,1].max().round(3),flush=True)
h=json.dumps(head).encode(); h+=b' '*(-len(h)%4); open(OUT,'wb').write(struct.pack('<I',len(h))+h+blob); print('BYTES',len(blob))
