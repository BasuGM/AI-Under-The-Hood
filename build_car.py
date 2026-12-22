# blender -b -t 4 -P build_car.py
import bpy as b, math, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
out=os.path.dirname(os.path.abspath(__file__))
def paint(name,h,metal=0):
 m=b.data.materials.new(name)
 m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(h))+(1,)
 m.metallic=metal
 m.roughness=.34
 return m
white=paint('Pearl','edf5f2',.22)
green=paint('Spruce','008254',.2)
dark=paint('Forest','00482f')
black=paint('Rubber','242b31')
silver=paint('Alloy','a6bbbf',.55)
glass=paint('Tint','285359',.35)
lime=paint('Signal','a8ea4c')
red=paint('Tail','ee4738')
def part(name):
 global parent
 parent=b.data.objects.new(name,None)
 sc.collection.objects.link(parent)
def finish(m,r=0):
 o=b.context.object
 o.parent=parent
 o.data.materials.append(m)
 if r:
  mod=o.modifiers.new('Round','BEVEL')
  mod.width=r
  mod.segments=4
  b.ops.object.modifier_apply(modifier=mod.name)
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def box(x,y,z,l,w,h,m,r=.025):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=b.context.object
 o.dimensions=(l,w,h)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(m,r)
def disc(x,y,z,r,w,m):
 b.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=w,location=(x,y,z),rotation=(math.pi/2,0,0))
 return finish(m,.012)
def profile(rows,m,r):
 vs=[]; fs=[]
 for x,w,z,t in rows:
  i=len(vs)
  vs.extend([(x,-w,z),(x,w,z),(x,w,t),(x,-w,t)])
  if i:
   for j in range(4):
    k=(j+1)%4
    fs.append((i-4+j,i-4+k,i+k,i+j))
 fs.extend([(3,2,1,0),tuple(range(len(vs)-4,len(vs)))])
 mesh=b.data.meshes.new('Coachwork')
 mesh.from_pydata(vs,[],fs)
 o=b.data.objects.new('Coachwork',mesh)
 sc.collection.objects.link(o)
 b.context.view_layer.objects.active=o
 finish(m,r)
part('Harness')
box(0,0,.34,3.95,1.52,.17,dark,.08)
for s in (-1,1):
 box(0,s*.76,.4,3.76,.09,.09,green)
part('Body')
profile([(-2.14,.76,.46,.86),(-1.77,.88,.46,.99),(.7,.88,.46,.93),(1.8,.85,.46,.878),(2.16,.74,.46,.72)],white,.11)
box(2.12,0,.54,.11,1.37,.17,black,.05)
box(2.17,0,.55,.035,.46,.09,lime)
for s in (-1,1):
 box(0,s*.886,.51,1.83,.045,.11,green)
 box(-.19,s*.889,.82,.21,.025,.035,dark)
 box(2.128,s*.51,.685,.085,.385,.084,glass)
 box(2.173,s*.51,.702,.012,.33,.025,lime)
 box(-2.14,s*.51,.78,.06,.42,.09,red)
part('Context')
profile([(-1.81,.773,.93,.99),(-1.12,.705,.93,1.47),(-.88,.69,.93,1.51),(.18,.68,.90,1.49),(1.09,.787,.88,.93)],glass,.065)
box(-.419,0,1.485,1.42,1.4,.076,white,.037)
for s in (-1,1):
 box(-.45,s*.699,1.208,.075,.056,.55,black)
 box(.69,s*.888,1.01,.215,.194,.115,green,.05)
part('Model')
box(1.32,0,.61,.91,1.09,.35,green,.08)
for i in range(6): box(1.02+i*.12,0,.799,.061,.86,.055,silver)
box(1.32,0,.818,.81,.21,.035,dark)
part('Input')
box(-1.36,0,.605,.81,1.13,.32,dark,.05)
for i in range(5):box(-1.66+i*.15,0,.77,.107,.96,.048,lime)
part('Prompt')
box(.38,0,.57,.31,.69,.27,black)
box(.38,0,.712,.25,.59,.038,lime)
part('Tools')
for s in (-1,1):
 disc(.02,s*.89,.63,.061,.05,black)
 disc(.02,s*.92,.63,.037,.02,lime)
for x in (-1.42,1.42):
 for s in (-1,1):
  part(('Front' if x>0 else 'Rear')+('Near' if s<0 else 'Far'))
  disc(x,s*.896,.445,.445,.278,black)
  disc(x,s*1.04,.445,.32,.03,silver)
  disc(x,s*1.06,.445,.285,.023,black)
  for i in range(5):
   a=i*math.pi/5
   box(x,s*1.08,.445,.57,.033,.05,silver,.012).rotation_euler.y=a
  disc(x,s*1.105,.445,.095,.042,green)
b.ops.export_scene.gltf(filepath=out+'/Car.glb',export_format='GLB',export_apply=True,export_yup=True)
sc.world=b.data.worlds.new('Studio')
sc.world.color=(.8,.9,.88)
b.ops.object.camera_add(location=(5,-8,3.6))
cam=sc.camera=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=6.25
def aim(o):o.rotation_euler=(Vector((0,0,.74))-o.location).to_track_quat('-Z','Y').to_euler()
aim(cam)
b.ops.object.light_add(type='AREA',location=(2,-4,6))
light=b.context.object
light.data.energy=460
light.data.size=5
aim(light)
sc.render.engine='CYCLES'
sc.cycles.use_denoising=False
sc.cycles.samples=16
sc.render.resolution_x=720
sc.render.resolution_y=420
sc.render.resolution_percentage=100
sc.render.filepath=out+'/Car-preview.png'
b.ops.render.render(write_still=True)
