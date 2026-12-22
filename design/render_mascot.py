"""Original 3D portfolio mascot, rendered offline in Blender 4.x.
Run: blender -b -t 6 -P design/render_mascot.py
The transparent render has independent white eyes for HTML/CSS gaze tracking.
"""
import bpy, math, random, json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'public'/'assets'
ASSETS.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
random.seed(42)
def mat(name,color,rough=.45,metal=0,subsurface=0):
    out=bpy.data.materials.new(name); out.diffuse_color=(*color,1); out.use_nodes=True
    b=out.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1)
    b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal
    b.inputs['Subsurface Weight'].default_value=subsurface
    return out
skin=mat('Warm caramel sculpted skin',(.55,.275,.155),.54,0,.065)
skin_lip=mat('Warm lower lip',(.36,.127,.092),.52,0,.04)
skin_shadow=mat('Soft skin crease',(.26,.105,.078),.66)
hair=mat('Dark cocoa hair',(.027,.018,.014),.34)
hair_light=mat('Hair sculpt highlights',(.055,.033,.022),.32)
brows=mat('Brow',(.035,.018,.011),.52)
eye_white=mat('Pearl warm white',(.84,.85,.79),.27)
headset=mat('Slate headset',(.028,.048,.075),.32,.16)
rubber=mat('Graphite ear cushion',(.018,.026,.034),.74)
teal=mat('Brushed turquoise earcups',(.018,.32,.31),.31,.42)
copper=mat('Warm brass detail',(.68,.32,.105),.27,.65)
hoodie=mat('Sea green knit hoodie',(.047,.24,.24),.74)
hoodie_dark=mat('Dark sea green hood',(.025,.12,.14),.78)
lace=mat('Cream hoodie cords',(.76,.73,.61),.74)
def ell(name,loc,scale,m,rotation=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=56,ring_count=32,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler=rotation;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def curve(name,points,r,m):
    d=bpy.data.curves.new(name,'CURVE');d.dimensions='3D';d.resolution_u=20;d.bevel_resolution=5;d.bevel_depth=r
    spl=d.splines.new('BEZIER');spl.bezier_points.add(len(points)-1)
    for p,co in zip(spl.bezier_points,points):
        p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def cylinder(name,loc,r,depth,m,rotation=(0,math.pi/2,0),bevel=.035):
    bpy.ops.mesh.primitive_cylinder_add(vertices=80,radius=r,depth=depth,location=loc,rotation=rotation)
    o=bpy.context.object;o.name=name;o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new('Soft molded edge','BEVEL');mod.width=bevel;mod.segments=4
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    for p in o.data.polygons:p.use_smooth=True
    return o

# Rounded bust and hoodie collar. Front faces toward negative Y.
ell('Torso', (0,.12,.35), (1.42,.66,.92), hoodie)
ell('Left shoulder',(-.91,.08,.39),(.63,.59,.58),hoodie,(0,-.16,0))
ell('Right shoulder',(.91,.08,.39),(.63,.59,.58),hoodie,(0,.16,0))
ell('Neck',(0,.01,1.24),(.41,.39,.53),skin)
ell('Hood', (0,.22,1.02),(1.00,.67,.42),hoodie_dark)
curve('Hood collar left',[(-.76,-.20,1.11),(-.53,-.51,.92),(-.30,-.62,.62),(0,-.66,.46)],.115,hoodie)
curve('Hood collar right',[(.76,-.20,1.11),(.53,-.51,.92),(.30,-.62,.62),(0,-.66,.46)],.115,hoodie)
for sign in (-1,1):
    x=sign*.30
    ell('Cord eyelet',(x,-.64,.77),(.068,.038,.068),copper)
    curve('Drawstring',[(x,-.68,.77),(x-sign*.035,-.72,.52),(x+sign*.075,-.68,.28)],.025,lace)
    ell('Cord end',(x+sign*.075,-.68,.25),(.033,.033,.07),copper)

# Sculpted face with subtly tapered jaw/chin.
head=ell('Head',(0,0,2.45),(.91,.72,1.06),skin)
for v in head.data.vertices:
    z=v.co.z
    if z<-.24: v.co.x*=1-.22*((-z-.24)/.76)
    if z<-.4: v.co.y*=1-.06*((-z-.4)/.6)
# Cheek accents from soft anatomy, blended close to the head.
for sign in (-1,1):
    ell('Ear',(sign*.88,.005,2.38),(.18,.23,.31),skin)
    ell('Ear inner',(sign*.97,-.12,2.39),(.07,.095,.17),skin_shadow)
# Eyes, baked sclera; the browser supplies independently movable iris overlays.
eyes=[]
for sign in (-1,1):
    pos=(sign*.335,-.675,2.68)
    sclera=ell('Eye white',pos,(.263,.107,.159),eye_white)
    eyes.append((pos,.263,.159))
    # Sculpt the lower and upper eye rims following the ellipse.
    curve('Upper eyelid',[(sign*.335+.263*math.cos(t),-.750+.030*abs(math.cos(t)),2.68+.159*math.sin(t)) for t in [0,.36,.74,1.15,1.57,1.99,2.40,2.80,math.pi]],.019,skin)
    curve('Lower eyelid',[(sign*.335+.258*math.cos(t),-.741+.027*abs(math.cos(t)),2.68+.151*math.sin(t)) for t in [math.pi,3.54,4.0,4.4,4.71,5.12,5.54,5.92,2*math.pi]],.021,skin)
    # Expressive eyebrow arcs.
    curve('Thick eyebrow',[(sign*.335-.235,-.655,2.92),(sign*.335-.10,-.724,3.006),(sign*.335+.095,-.72,3.018),(sign*.335+.22,-.651,2.96)],.041,brows)
# Nose and slightly curved quiet smile.
ell('Nose bridge',(0,-.70,2.49),(.112,.125,.225),skin)
ell('Nose tip',(0,-.822,2.36),(.155,.124,.098),skin)
for sign in (-1,1):
    ell('Nostril wing',(sign*.10,-.767,2.345),(.071,.075,.057),skin)
    ell('Nostril shadow',(sign*.085,-.827,2.311),(.036,.019,.013),skin_shadow)
curve('Lower lip',[(-.205,-.674,2.13),(-.085,-.735,2.08),(.085,-.735,2.08),(.205,-.674,2.13)],.029,skin_lip)
curve('Smile',[(-.215,-.674,2.15),(-.115,-.738,2.116),(0,-.750,2.107),(.115,-.738,2.116),(.215,-.674,2.15)],.013,skin_shadow)

# Swept sculptural haircut, custom hair cap mesh and separate carved locks.
verts=[];faces=[];N=104;R=28
for j in range(R+1):
    frac=j/R
    for i in range(N):
        a=2*math.pi*i/N
        # Front hairline is higher; sides and back fall toward the ears.
        front=max(0,-math.sin(a))
        limit=1.50-.42*front+.13*math.sin(a*3+.5)*front
        t=.002+frac*limit
        verts.append((.95*math.sin(t)*math.cos(a),.755*math.sin(t)*math.sin(a)+.035,2.48+1.12*math.cos(t)))
for j in range(R):
    for i in range(N):faces.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
mesh=bpy.data.meshes.new('Hair cap');mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Hand-shaped hair cap',mesh);bpy.context.collection.objects.link(obj);obj.data.materials.append(hair)
for p in obj.data.polygons:p.use_smooth=True
# Swept locks have varied lengths, orientation and warm specular highlights.
for i in range(7):
    x=-.66+i*.205
    z=3.19+.25*(1-(x/.82)**2)
    y=-.56+.09*(x/.82)**2
    ell('Swept sculpt lock', (x,y,z), (.19,.24,.34), hair_light if i%3==0 else hair, (0,-.58+.11*i,-.25))
for i in range(5):
    x=-.55+i*.25
    ell('Crown lock',(x,-.15,3.48+.08*(1-abs(x)) ),(.20,.38,.23),hair,(0,-.55,.20))
# Headphone arch, thick padded rail and brushed accents.
arch=[(1.03*math.cos(t),.02,2.49+1.36*math.sin(t)) for t in [i*math.pi/24 for i in range(25)]]
curve('Headphone headband',arch,.091,headset)
arch_inner=[(0.965*math.cos(t),-.015,2.49+1.27*math.sin(t)) for t in [i*math.pi/22 for i in range(23)]]
curve('Padded inner band',arch_inner,.065,rubber)
for sign in (-1,1):
    cylinder('Cushion',(sign*.913,0,2.42),.35,.20,rubber,bevel=.065)
    cylinder('Molded headset cup',(sign*1.025,0,2.42),.365,.23,headset,bevel=.06)
    cylinder('Brushed accent rim',(sign*1.151,0,2.42),.306,.035,copper,bevel=.012)
    cylinder('Turquoise face',(sign*1.180,0,2.42),.265,.05,teal,bevel=.026)
    curve('Hinge',[(sign*1.03,.02,2.89),(sign*1.12,.01,2.76),(sign*1.16,0,2.58)],.054,headset)
    ell('Front headset indicator',(sign*1.105,-.335,2.42),(.045,.028,.10),teal)
# Studio lighting and camera.
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
scene.render.film_transparent=True;scene.render.resolution_x=720;scene.render.resolution_y=840;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.world.color=(.18,.18,.18)
scene.view_settings.view_transform='AgX'
def lamp(name,loc,target,power,color,size):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
lamp('Warm portrait key',(-3.8,-5.0,6.7),(0,0,2.5),840,(1,.82,.68),4.7)
lamp('Cool fill',(4.2,-3.8,3.7),(0,0,2.4),560,(.64,.87,1),3.7)
lamp('Mint rim',(-2.0,2.5,4.8),(0,0,2.6),780,(.48,.89,1),3.0)
lamp('Soft front catchlight',(0,-5.5,4.5),(0,0,2.4),170,(1,1,1),2.2)
bpy.ops.object.camera_add(location=(0,-12,2.04))
camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,2.04))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO';camera.data.ortho_scale=4.05;scene.camera=camera
bpy.context.view_layer.update()
# Normalized pupil clip geometry; CSS uses these measured coordinates.
eye_boxes=[]
for pos,rx,rz in eyes:
    center=world_to_camera_view(scene,camera,Vector(pos))
    right=world_to_camera_view(scene,camera,Vector((pos[0]+rx,pos[1],pos[2])))
    upper=world_to_camera_view(scene,camera,Vector((pos[0],pos[1],pos[2]+rz)))
    eye_boxes.append({'left':round((center.x-(right.x-center.x))*100,4),'top':round((1-center.y-(upper.y-center.y))*100,4),'width':round(2*(right.x-center.x)*100,4),'height':round(2*(upper.y-center.y)*100,4)})
print('EYE_BOXES',json.dumps(eye_boxes))
(ASSETS/'mascot-eye-layout.json').write_text(json.dumps(eye_boxes,indent=2))
scene.render.filepath=str(ASSETS/'developer-mascot.png')
bpy.ops.render.render(write_still=True)
