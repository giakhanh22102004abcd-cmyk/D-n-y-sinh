"""TN03 R7 • CadQuery 2.7.0 • mm • Python R7.py trong thư mục trống.
Cụm lưng nhìn từ sau. X sang phải, Y lên vai. Gốc tại mặt áo. Khối màng,
phích cắm và chốt chỉ là bao hình tham khảo. Chỉ in các tệp trong 01_STL.
"""
from pathlib import Path as P
import cadquery as cq, json, math
from cadquery import exporters as ex
V=cq.Vector
K=P('kit');F=K/'01_STL';C=K/'03_STEP';G=P('geo')
for d in [F,C,G]:d.mkdir(exist_ok=True,parents=True)
def box(x,y,z,a,b,t,r=0):
 q=cq.Workplane('XY',origin=(x,y,z)).box(a,b,t,centered=(True,True,False))
 return (q.edges('|Z').fillet(r) if r else q).val()
def circ(x,y,z,d,t):return cq.Solid.makeCylinder(d/2,t,V(x,y,z))
def edge(a,face,r):return cq.Workplane(obj=a).faces(face).edges().fillet(r).val()
def cut(a,*b):return a.cut(*b).clean()
def mesh(o,path):o.exportStl(str(path),tolerance=.012,angularTolerance=.095,ascii=False,relative=False)
def emit(o,name):
 assert len(o.Solids())==1 and o.isValid(),name
 mesh(o.translate((0,0,-o.BoundingBox().zmin)),F/(name+'.stl'))
 ex.export(o,str(C/(name+'.step')))
def group(seq):return cq.Compound.makeCompound(list(seq))
def holes(d,z,t):return [circ(x,y,z,d,t) for x,y in pins]
S=(-1,1);rows=(44,0,-44);pins=[(31*i,22*j) for i in S for j in S]
seats=[(27.5*i,y) for y in rows for i in S]
Z=4.4; film=.203; hp=2.2;glue=.1
H=Z+film+hp+glue;D=H+2.4; height=D+5.5
base=box(0,0,2,98,140,2.4,14)
slots=[box(i*44.5,j*22,0,3,14,7,1.45) for i in S for j in S]
gates=[box(i*52,y,-1,18,18,10,2) for i in S for y in rows]
base=cut(base,*holes(4.2,0,7),*gates,*slots)
plate=cut(box(0,0,H,78,132,2.4,12),*holes(4.4,H-1,6))
liner=cut(box(0,0,0,102,144,2,15),*holes(10,.6,3),*[box(i*46,j*22,-1,16,16,6,2) for i in S for j in S])
pad=edge(box(0,0,D+1.5,70,34,4,9),'>Z',2.7)
ring=cut(box(0,0,D,70,34,1.5,9),circ(0,0,D-1,20,4),box(-22,0,D-1,44,11,4,1))
fsr=circ(0,0,D,18,.5).fuse(box(-26,0,D,44,7,.5,1)).clean()
# Trên mặt tấm, lực ngoài tâm được đỡ song song bởi mút và miếng truyền mềm
small=circ(0,0,D+.5,8,1)
# Dưỡng chỉ dùng với bốn cọc căn tạm trước khi lắp đệm, không ở trong đường lực.
jig=cut(box(0,0,0,78,132,1.6,12),*holes(4.3,-1,4),
        *[circ(x,y,-1,8.55,4) for x,y in seats],*[circ(0,y,-1,9.53,4) for y in rows],
        box(0,62,-1,6,14,4,2),*[box(0,y,-1,43,15,4,5) for y in (-22,22)])
gauge=cut(box(0,0,0,34,14,2.4,3),*[circ(x,0,-1,d,5) for x,d in [(-11,4.2),(-3,4.4),(8,8.55)]])
# Đường in mực trắng trên đệm.
def rr(w,h,r,d,z):return cut(box(0,0,z,w,h,.05,r),box(0,0,z-1,w-2*d,h-2*d,2,r-d))
def main():
 for a,n in [(base,'L1_De_ngoai_x1'),(plate,'L2_Tam_thu_x1'),(jig,'J1_Duong_can_tam_x1'),(gauge,'J2_Mau_lo_x1')]:emit(a,n)
 for o,n in [(liner,'L0_Lot_ao'),(ring,'L3_Vien_mem'),(pad,'L4_Dem_tay'),(small,'L5_Elastomer'),(circ(0,0,0,8.3,hp),'P1_Dia_POM')]:ex.export(o,str(C/(n+'.step')))
 ass=cq.Assembly(name='R7'); parts=[]; shapes=[]
 def add(o,key,n,col,role,mv):
  assert o.isValid(),key
  ass.add(o,name=key,color=cq.Color(*[int(col[i:i+2],16)/255 for i in (1,3,5)]))
  mesh(o,G/(key+'.stl'))
  parts.append(dict(file=key+'.stl',color=col,role=role,name=n,explode=[0,0,mv],unit='L'))
  shapes.append((key,o))
 add(liner,'L0','L0  ·  Lót mềm áp áo','#1e2934','foam',-15)
 add(base,'L1','L1  ·  Đế cố định','#202935','base',0)
 for k,(x,y) in enumerate(seats):
  i=1 if x>0 else -1;n=['TL','TR','ML','MR','BL','BR'][k]
  add(box(x+i*5.7,y,Z,25.4,14,film,1.4),'A'+n,n+'  ·  A301-100','#df9b3e','film',14)
  add(circ(x,y,Z+film,8.3,hp),'P'+n,n+'  ·  Đĩa tỳ POM','#ede1c7','puck',26)
  add(circ(x,y,Z+film+hp,8.3,glue),'G'+n,n+'  ·  Lớp dán trên đĩa','#798b91','bond',26.15)
  add(box(i*51.9,y,2.75,12,7,3.6,.8),'C'+n,n+'  ·  Khoảng giắc ngoài','#304052','cable',11)
 add(plate,'L2','L2  ·  Tấm phân lực chung','#e6ecee','plate',43)
 for k,(x,y) in enumerate(pins):
  pin=circ(x,y,2,4,7.7).fuse(circ(x,y,.8,8,1.2),circ(x,y,9.7,8,1.2)).clean()
  add(pin,'Q'+str(k),'Q  ·  Chốt vai '+str(k+1),'#516172','bolts',7)
 for j,y in enumerate(rows):
  s=['trên','giữa','dưới'][j]
  for o,key,n,col,role,mv in [(ring,'L3','Viền mềm','#293845','cover',66),(fsr,'F','FSR M1','#c97534','sensor',54),(small,'L5','Nút mềm','#9aa6ac','cover',66),(pad,'L4','Đệm EVA','#15212a','cover',84)]:
   add(o.translate((0,y,0)),key+'_'+str(j),n+'  ·  '+s,col,role,mv)
  z=height+.02
  a=[rr(61,25,6,.6,z),cut(circ(0,0,z,15,.05),circ(0,0,z-.2,12.9,.55)),circ(0,0,z,4,.05),box(-22,0,z,6,.9,.05,.4)]
  for k in range(j+1):a.append(circ(22,(k-j*.5)*3.8,z,1.9,.05))
  add(group(a).translate((0,y,0)),'Mark'+str(j),'Dấu vùng  ·  '+s,'#f8faf9','ink',84.1)
 ass.save(str(C/'R7_Lung_Lap_tham_khao.step'))
 for i,(n,o) in enumerate(shapes):
  b=o.BoundingBox()
  for m,u in shapes[:i]:
   c=u.BoundingBox()
   if all(min(getattr(b,d+'max'),getattr(c,d+'max'))-max(getattr(b,d+'min'),getattr(c,d+'min'))>.00001 for d in 'xyz'):
    assert o.intersect(u).Volume()<.00001,(m,n)
 (G/'rear.json').write_text(json.dumps(parts,ensure_ascii=False,indent=1))
 print('CAD CHECK OK',len(shapes),height, 'clearances',9.7-D,(9.53-8.3)/2)
if __name__=='__main__':main()
