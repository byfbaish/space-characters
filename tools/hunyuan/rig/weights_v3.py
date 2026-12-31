# -*- coding: utf-8 -*-
# 生成 rig_spec.json / weights.json；需要同目录下由底板导出的 mesh_tris.json 与 seg_colors.json（提取缓存，未随仓库提交）
import json, os, math
p=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(os.path.join(p,"mesh_tris.json"))); verts=d["verts"]; tris=d["tris"]
seg=json.load(open(os.path.join(p,"seg_colors.json"))); hair_flag=seg["hair"]
n=len(verts)
def S(v,a,b):
    if a==b: return 1.0 if v>=b else 0.0
    t=max(0.0,min(1.0,(v-a)/(b-a)))
    return t*t*(3-2*t)
def clamp(x,a=0,b=1): return max(a,min(b,x))
def dist_seg(pt,a,b):
    vx=b[0]-a[0]; vy=b[1]-a[1]; vz=b[2]-a[2]
    wx=pt[0]-a[0]; wy=pt[1]-a[1]; wz=pt[2]-a[2]
    L2=vx*vx+vy*vy+vz*vz
    t=clamp((wx*vx+wy*vy+wz*vz)/L2) if L2>0 else 0
    dx=wx-vx*t; dy=wy-vy*t; dz=wz-vz*t
    return math.sqrt(dx*dx+dy*dy+dz*dz)

bones=[
 ("Root",(0,0,0),(0,0,0.10),None,False),
 ("Hips",(0.02,0.01,0.29),(0.02,0.01,0.35),"Root",False),
 ("Spine",(0.02,0.01,0.35),(0.02,0.0,0.41),"Hips",True),
 ("Chest",(0.02,0.0,0.41),(0.02,-0.005,0.47),"Spine",True),
 ("Neck",(0.02,-0.01,0.47),(0.02,-0.02,0.52),"Chest",True),
 ("Head",(0.02,-0.02,0.52),(0.02,-0.02,0.92),"Neck",True),
 ("UpperArm.L",(0.11,0.0,0.41),(0.21,-0.05,0.35),"Chest",False),
 ("Forearm.L",(0.21,-0.05,0.35),(0.29,-0.14,0.30),"UpperArm.L",True),
 ("Hand.L",(0.29,-0.14,0.30),(0.34,-0.22,0.28),"Forearm.L",True),
 ("UpperArm.R",(-0.10,0.0,0.41),(-0.18,-0.05,0.38),"Chest",False),
 ("Forearm.R",(-0.18,-0.05,0.38),(-0.23,-0.14,0.36),"UpperArm.R",True),
 ("Hand.R",(-0.23,-0.14,0.36),(-0.255,-0.215,0.345),"Forearm.R",True),
 ("Leg.L",(0.055,0.0,0.26),(0.055,-0.01,0.035),"Hips",False),
 ("Leg.R",(-0.045,0.0,0.26),(-0.045,-0.01,0.035),"Hips",False),
 ("SkirtFront.L",(0.08,-0.04,0.30),(0.14,-0.12,0.11),"Hips",False),
 ("SkirtFront.R",(-0.04,-0.04,0.30),(-0.10,-0.12,0.11),"Hips",False),
 ("SkirtBack.L",(0.08,0.08,0.30),(0.15,0.12,0.10),"Hips",False),
 ("SkirtBack.R",(-0.04,0.08,0.30),(-0.11,0.12,0.10),"Hips",False),
 ("HairBack.01",(0.02,0.08,0.72),(0.04,0.17,0.50),"Head",False),
 ("HairBack.02",(0.04,0.17,0.50),(0.04,0.23,0.20),"HairBack.01",True),
 ("HairSide.L",(0.21,0.03,0.55),(0.33,0.06,0.20),"Head",False),
 ("HairSide.R",(-0.19,0.03,0.55),(-0.31,0.06,0.20),"Head",False),
 ("Braid.01",(0.12,-0.12,0.46),(0.09,-0.19,0.36),"Head",False),
 ("Braid.02",(0.09,-0.19,0.36),(0.05,-0.20,0.25),"Braid.01",True),
]
bmap={b[0]:b for b in bones}
armL_bones=["UpperArm.L","Forearm.L","Hand.L"]
armR_bones=["UpperArm.R","Forearm.R","Hand.R"]

# welded components (1e-4) to identify small rigid accessories (tassels, beads)
parent=list(range(n))
def find(a):
    while parent[a]!=a:
        parent[a]=parent[parent[a]]; a=parent[a]
    return a
def union(a,b):
    ra,rb=find(a),find(b)
    if ra!=rb: parent[rb]=ra
keymap={}
for i,(x,y,z) in enumerate(verts):
    k=(round(x*10000),round(y*10000),round(z*10000))
    if k in keymap: union(i,keymap[k])
    else: keymap[k]=i
for a,b,c in tris: union(a,b); union(b,c)
comps={}
for i in range(n): comps.setdefault(find(i),[]).append(i)
comp_id=[0]*n; comp_size=[0]*n; comp_ctr=[None]*n
for ci,(r,vs) in enumerate(sorted(comps.items(), key=lambda kv:-len(kv[1]))):
    ctr=[sum(verts[i][k] for i in vs)/len(vs) for k in range(3)]
    comp_ctr[ci]=ctr
    for i in vs: comp_id[i]=ci; comp_size[i]=len(vs)
print("COMPS", len(comps), "main", comp_size[0])

def nearest_of(pt, names):
    return min(names, key=lambda b: dist_seg(pt,bmap[b][1],bmap[b][2]))

W=[None]*n
for i,(x,y,z) in enumerate(verts):
    w={}
    cx=0.02
    hf=bool(hair_flag[i])
    feet = (1-S(z,0.075,0.105)) * (1-S(abs(x-cx),0.10,0.14)) * (1-S(y,0.045,0.085))
    braid_zone = S(x,0.025,0.045)*(1-S(x,0.15,0.18))*S(-y,-0.01,0.03)*S(z,0.18,0.21)*(1-S(z,0.43,0.47))
    braid = braid_zone if hf else 0.0
    outer_mid = S(abs(x-cx),0.19,0.27)*S(y,0.005,0.035)*(1-S(z,0.52,0.60))
    outer_low = S(abs(x-cx),0.24,0.31)*S(y,-0.035,0.005)*(1-S(z,0.46,0.52))
    long_hair_zone = max(S(y,0.035,0.07), outer_mid, outer_low) * (1-S(z,0.72,0.78))
    long_hair = (1.0 if hf else 0.0) * clamp(long_hair_zone) * (1-braid)
    topL = S(x,0.105,0.14) * S(z,0.325,0.355) * (1-S(z,0.46,0.49)) * (1-S(y,0.07,0.10))
    lowL = S(x,0.225,0.26) * S(z,0.10,0.13) * (1-S(z,0.33,0.36)) * (1-S(y,0.06,0.095))
    armL = clamp(max(topL,lowL)) * (1-braid) * (1-long_hair)
    topR = S(-x,0.085,0.12) * S(z,0.325,0.355) * (1-S(z,0.59,0.62)) * (1-S(y,0.07,0.10))
    lowR = S(-x,0.225,0.26) * S(z,0.10,0.13) * (1-S(z,0.33,0.36)) * (1-S(y,0.06,0.095))
    armR = clamp(max(topR,lowR)) * (1-braid) * (1-long_hair)
    # fan blade: front of right hand, upper-left fan area -> rigid Hand.R
    fan = S(-x,0.105,0.14) * S(-y,0.105,0.14) * S(z,0.335,0.375) * (1-S(z,0.60,0.64))
    fan = min(fan, armR)

    remaining = 1.0
    if feet > 0.001:
        wf = min(remaining, feet); remaining -= wf
        l = S(x, 0.0, 0.02)
        if wf*l > 0.001: w["Leg.L"] = w.get("Leg.L",0)+wf*l
        if wf*(1-l) > 0.001: w["Leg.R"] = w.get("Leg.R",0)+wf*(1-l)
    if braid > 0.001:
        wb = min(remaining, braid); remaining -= wb
        top = S(z,0.42,0.47)
        if z >= 0.36:
            if top > 0.001: w["Head"]=w.get("Head",0)+wb*top
            if (1-top)>0.001: w["Braid.01"]=w.get("Braid.01",0)+wb*(1-top)
        else:
            t = S(0.37 - z, 0.0, 0.11)
            if (1-t)>0.001: w["Braid.01"]=w.get("Braid.01",0)+wb*(1-t)
            if t>0.001: w["Braid.02"]=w.get("Braid.02",0)+wb*t
    if long_hair > 0.001:
        wh = min(remaining, long_hair); remaining -= wh
        sideScore = S(abs(x-cx),0.17,0.31)
        sideW = sideScore * 0.9
        backW = 1.0 - sideW
        if backW > 0.001:
            wb = wh*backW
            if z >= 0.50:
                t = S(z,0.60,0.76)
                if t>0.001: w["Head"]=w.get("Head",0)+wb*t
                if (1-t)>0.001: w["HairBack.01"]=w.get("HairBack.01",0)+wb*(1-t)
            elif z >= 0.32:
                t = S(0.52-z,0.0,0.16)
                if (1-t)>0.001: w["HairBack.01"]=w.get("HairBack.01",0)+wb*(1-t)
                if t>0.001: w["HairBack.02"]=w.get("HairBack.02",0)+wb*t
            else:
                w["HairBack.02"]=w.get("HairBack.02",0)+wb
        if sideW > 0.001:
            ws = wh*sideW
            top = S(z,0.48,0.62)
            if top>0.001: w["Head"]=w.get("Head",0)+ws*top
            if (1-top)>0.001:
                bn = "HairSide.L" if x >= cx else "HairSide.R"
                w[bn]=w.get(bn,0)+ws*(1-top)
    for mask, side, bn_list in ((armL,"L",armL_bones),(armR,"R",armR_bones)):
        if mask > 0.001:
            wa = min(remaining, mask); remaining -= wa
            wa2 = wa
            if side=="R" and fan > 0.001:
                wf = wa * clamp(fan / max(mask,1e-6))
                if wf>0.001: w["Hand.R"]=w.get("Hand.R",0)+wf
                wa2 = wa - wf
            if wa2 > 0.001:
                ds=[max(1e-4, dist_seg((x,y,z), bmap[b][1], bmap[b][2])) for b in bn_list]
                pw=[1.0/((dv+0.025)**3) for dv in ds]; tot=sum(pw)
                for b,ww in zip(bn_list,pw):
                    val=wa2*ww/tot
                    if val>0.001: w[b]=w.get(b,0)+val
    if remaining > 0.001:
        if z < 0.30:
            sk = S(0.295 - z, 0.02, 0.17)
            hipsW = 1.0 - sk
            if sk > 0.001:
                f = 1.0 - S(y,-0.03,0.05)
                l = S(x,-0.01,0.07)
                q = {"SkirtFront.L": f*l, "SkirtFront.R": f*(1-l), "SkirtBack.L": (1-f)*l, "SkirtBack.R": (1-f)*(1-l)}
                for b,qq in q.items():
                    if qq>0.001: w[b]=w.get(b,0)+remaining*sk*qq
            if hipsW>0.001: w["Hips"]=w.get("Hips",0)+remaining*hipsW
        else:
            if z <= 0.31: bw={"Hips":1.0}
            elif z < 0.37: t=S(z,0.31,0.37); bw={"Hips":1-t,"Spine":t}
            elif z < 0.43: t=S(z,0.37,0.43); bw={"Spine":1-t,"Chest":t}
            elif z < 0.49: t=S(z,0.43,0.49); bw={"Chest":1-t,"Neck":t}
            elif z < 0.55: t=S(z,0.49,0.55); bw={"Neck":1-t,"Head":t}
            else: bw={"Head":1.0}
            for b,ww in bw.items():
                if ww>0.001: w[b]=w.get(b,0)+remaining*ww
    tot=sum(w.values())
    W[i]={b:v/tot for b,v in w.items()}

# rigid overrides for small welded components (tassels, beads, hat ornaments)
override_count=0
for i,(x,y,z) in enumerate(verts):
    if comp_size[i] >= 500: continue
    c=comp_ctr[comp_id[i]]
    if c[2] > 0.46: bn="Head"
    elif c[2] > 0.38: bn="Chest"
    elif c[1] < -0.10 and c[0] < -0.18: bn="Hand.R"
    elif c[0] > 0.20 and c[2] < 0.24: bn=nearest_of(c, armL_bones)
    elif c[0] < -0.20 and c[2] < 0.24: bn=nearest_of(c, armR_bones)
    elif c[0] > 0.18 and c[2] >= 0.24: bn=nearest_of(c, armL_bones)
    elif c[0] < -0.18 and c[2] >= 0.24: bn=nearest_of(c, armR_bones)
    elif c[2] < 0.30:
        if c[1] < -0.02: bn = "SkirtFront.L" if c[0] >= 0.02 else "SkirtFront.R"
        else: bn = "SkirtBack.L" if c[0] >= 0.02 else "SkirtBack.R"
    else: bn="Hips"
    W[i]={bn:1.0}; override_count+=1
print("OVERRIDE", override_count)

adj=[set() for _ in range(n)]
for a,b,c in tris:
    adj[a].add(b); adj[a].add(c); adj[b].add(a); adj[b].add(c); adj[c].add(a); adj[c].add(b)
# smooth only main-component vertices; keep small rigid accessories untouched
for it in range(2):
    W2=[]
    for i in range(n):
        if comp_size[i] < 500:
            W2.append(W[i]); continue
        acc={b:v*0.65 for b,v in W[i].items()}
        nb=adj[i]; k=0.35/max(1,len(nb))
        for j in nb:
            for b,v in W[j].items(): acc[b]=acc.get(b,0)+v*k
        tot=sum(acc.values()); W2.append({b:v/tot for b,v in acc.items()})
    W=W2

out=[]; from collections import Counter
dom=Counter()
for i,w in enumerate(W):
    items=sorted(w.items(), key=lambda kv:-kv[1])[:4]
    items=[(b,v) for b,v in items if v>=0.008]
    tot=sum(v for b,v in items)
    items=[(b,round(v/tot,5)) for b,v in items]
    dom[items[0][0]]+=1
    out.append(items)
print("DOMINANT", dict(dom))
json.dump({"bones":[{"name":b[0],"head":list(b[1]),"tail":list(b[2]),"parent":b[3],"connect":b[4]} for b in bones]}, open(os.path.join(p,"rig_spec.json"),"w"))
json.dump(out, open(os.path.join(p,"weights.json"),"w"))
print("WROTE weights.json")

