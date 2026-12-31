"""Quanto das superfícies curvas de cada GLB sai facetado: arestas de 3 a 30 graus em que os dois lados não têm a mesma normal.

Uso: python3 ref/blender/facetas.py (precisa de numpy). Perto de 0 %: liso. Perto de 100 %: o sombreado suave não foi gravado (P93).
"""
import glob, json, struct
import numpy as np
T={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}
def acc(j,b,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC3':3}[a['type']]
    return np.frombuffer(b,T[a['componentType']],a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
from pathlib import Path
for f in sorted(glob.glob(str(Path(__file__).resolve().parents[2] / 'lab/public/pecas/detalhado/*.glb'))):
    d=open(f,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[28+n:]
    if any('KHR_draco' in str(m) for m in j['meshes']): continue
    suaves=facet=0
    for m in j['meshes']:
        for p in m['primitives']:
            P=acc(j,b,p['attributes']['POSITION']); N=acc(j,b,p['attributes']['NORMAL']); I=acc(j,b,p['indices']).reshape(-1,3).astype(int)
            _,q=np.unique(np.round(P*1e6).astype(np.int64),axis=0,return_inverse=True); q=q.ravel(); Q=q[I]
            G=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); G/=np.linalg.norm(G,axis=1,keepdims=True)+1e-20
            E={}
            e=np.concatenate([np.stack([Q[:,a],Q[:,c]],1) for a,c in((0,1),(1,2),(2,0))]); va=np.concatenate([I[:,0],I[:,1],I[:,2]]); t=np.tile(np.arange(len(I)),3)
            k=np.sort(e,1); o=np.lexsort((k[:,1],k[:,0])); k=k[o]; s=np.where((k[1:]==k[:-1]).all(1))[0]; A,B=o[s],o[s+1]
            ang=np.degrees(np.arccos(np.clip((G[t[A]]*G[t[B]]).sum(1),-1,1))); c=(ang>3)&(ang<30)
            vb=np.concatenate([I[:,1],I[:,2],I[:,0]])[B]          # mesmo ponto, no triângulo vizinho
            dif=np.degrees(np.arccos(np.clip((N[va[A]]*N[vb]).sum(1),-1,1))); suaves+=c.sum(); facet+=(c&(dif>2)).sum()
    print(f.split('/')[-1],f'{100*facet/max(suaves,1):.0f}% de {suaves}')
