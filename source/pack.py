# Packs the raw baked light into small 8-bit textures (square-root encoded).
import numpy as np,bpy,sys,json
O=sys.argv[-1]; L=lambda n:np.nan_to_num(np.load(f'{O}/{n}.npy').astype(np.float32))*np.pi
def blur(a,n=1):
    for _ in range(n):
        for x in(0,1): a=(np.roll(a,1,x)+2*a+np.roll(a,-1,x))/4
    return a
def save(n,a,s):
    a=np.sqrt(np.clip(a/s,0,1)); h,w=a.shape[:2]; i=bpy.data.images.new(n,w,h,alpha=False); i.colorspace_settings.name='Non-Color'
    p=np.ones((h,w,4),np.float32); p[:,:,:3]=a if a.ndim==3 else a[:,:,None]; i.pixels.foreach_set(p.ravel()); i.filepath_raw=f'{O}/{n}.png'; i.file_format='PNG'; i.save()
q=lambda a:float(np.percentile(a,99.7))
N=blur(L('moonI')+L('skyA'),2); I=blur(L('lampI'),2); H=blur(L('hallI')[:,:,0],2); D=np.stack([L('lampD')[:,:,0],L('moonD')[:,:,2],L('hallD')[:,:,0]],2)
s=dict(n=q(N),l=q(I),h=q(H),d=[q(D[:,:,i][D[:,:,i]>1e-3])for i in range(3)]); s['d'][1]=float(D[:,:,1].max())
save('lmN',N,s['n']);save('lmL',I,s['l']);save('lmH',H,s['h']);save('lmD',D/np.array(s['d'],np.float32),1)
s['med']=[float(np.median(N[N>1e-5])),float(np.median(I[I>1e-4]))]; json.dump(s,open(f'{O}/light.json','w')); print('SCALE',s)
