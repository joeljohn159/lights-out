# Joins two motion files made by motion.py. args: <a.bin> <b.bin> <out.bin>
import sys,json,struct
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[:4])[0]; return json.loads(b[4:4+n]),b[4+n:]
(h,b),(g,c)=load(sys.argv[1]),load(sys.argv[2]); assert h['bones']==g['bones'] and h['fps']==g['fps']
for k,v in g['clips'].items(): h['clips'][k]={**v,'at':v['at']+len(b)}
j=json.dumps(h).encode(); j+=b' '*(-len(j)%4); open(sys.argv[3],'wb').write(struct.pack('<I',len(j))+j+b+c); print(len(h['clips']),'clips')
