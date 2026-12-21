import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ground,weapons} from './match.mjs'

// Bake small solid-colour parts together. Only moving joints need separate draws.
function parts(){
 const shapes=[]
 function put(g,c,x,y,z,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
  const v=new Float32Array(g.attributes.position.count*3),color=new T.Color(c)
  for(let i=0;i<v.length;i+=3)color.toArray(v,i)
  g.setAttribute('color',new T.BufferAttribute(v,3));shapes.push(g)
 }
 return {
  box:(c,x,y,z,w,h,d,r=0,...rot)=>put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,...rot),
  oval:(c,x,y,z,w,h,d,rx=0)=>put(new T.SphereGeometry(1,12,9).scale(w,h,d),c,x,y,z,rx),
  tube:(c,x,y,z,r,d)=>put(new T.CylinderGeometry(r,r,d,20),c,x,y,z,Math.PI/2),
  mesh:(metalness=0)=>{
   const obj=new T.Mesh(mergeGeometries(shapes),new T.MeshStandardMaterial({vertexColors:true,metalness,roughness:.62}))
   obj.castShadow=obj.receiveShadow=true;return obj
  }
 }
}
const rubber=0x151b22,gray=0x36424b,edge=0x59626a,cloth=0x48564c,glove=0x242d31,brass=0xd3a758
function uniform(team){
 const accent=team?0xff7336:0x16e6df,fabric=team?0x8b5b40:0x316179
 const torso=parts(),{box,oval,tube}=torso
 oval(fabric,0,1.18,0,.249,.394,.165)
 box(gray,0,1.19,-.013,.46,.46,.336,.065)
 box(rubber,0,1.23,.18,.373,.47,.185,.048)
 box(fabric,0,1.18,.268,.318,.28,.065,.022)
 box(accent,0,1.31,.307,.289,.048,.013)
 box(rubber,0,.917,0,.48,.1,.343,.024)
 for(let i=-1;i<=1;i++)box(cloth,i*.119,1.11,-.196,.105,.185,.07,.015)
 oval(glove,0,1.566,-.052,.147,.192,.151)
 oval(fabric,0,1.695,-.041,.179,.134,.19)
 oval(accent,0,1.666,-.048,.18,.029,.197)
 box(rubber,0,1.727,-.197,.082,.084,.041,.01)
 box(edge,0,1.727,-.22,.042,.037,.011)
 for(let j=0;j<3;j++)box(rubber,0,1.18-j*.056,.301,.316,.018,.013)
 box(rubber,0,1.6,-.168,.286,.087,.108,.027)
 box(0x829bad,0,1.605,-.219,.224,.051,.015,.006)
 for(const s of [-1,1]){
  oval(fabric,s*.253,1.265,-.041,.108,.203,.121,.35)
  box(accent,s*.266,1.317,-.058,.198,.065,.247,.024)
  box(gray,s*.246,.939,.032,.102,.146,.185,.012)
  box(fabric,s*.147,1.158,.3,.058,.254,.054,.013)
  const z=s===1?-.238:-.354
  box(glove,s*.172,1.209,z,.163,.15,s===1?.32:.522,.057,.34,s*.38)
 }
 box(rubber,.083,1.372,-.376,.109,.117,.619,.018)
 box(gray,.083,1.386,-.58,.094,.091,.332)
 tube(rubber,.083,1.385,-.77,.029,.375)
 box(gray,.083,1.227,-.395,.083,.203,.11,.01,.19)
 tube(rubber,.083,1.478,-.337,.044,.159)
 const leg=parts()
 leg.box(fabric,0,-.184,0,.196,.427,.237,.067,-.12)
 leg.box(fabric,0,-.602,.017,.164,.413,.18,.052,.14)
 leg.box(gray,0,-.423,-.097,.182,.19,.113,.042)
 leg.box(glove,0,-.423,0,.202,.08,.221,.015)
 leg.box(cloth,0,-.221,.012,.212,.156,.246,.027,-.12)
 leg.box(rubber,0,-.721,.017,.168,.095,.201,.015)
 leg.box(rubber,0,-.802,-.051,.18,.164,.316,.039)
 const model=new T.Group();model.add(torso.mesh())
 const l=leg.mesh();model.add(l,l.clone())
 const muzzle=new T.Mesh(new T.IcosahedronGeometry(.092,0),new T.MeshBasicMaterial({color:0xffc552}))
 muzzle.position.set(.083,1.386,-.987);model.add(muzzle)
 return model
}
export function buildUnits(parent,loaded){
 const templates=[uniform(0),uniform(1)]
 const actors=Array.from({length:20},(_,i)=>{
  const actor=templates[i<10?0:1].clone()
  const source=loaded[i<10?'special-forces-soldier':'army-soldier-in-desert-camouflage']
  let mesh;source.traverse(o=>{if(o.isMesh)mesh=o})
  const body=mesh.clone()
  body.geometry=mesh.geometry.clone()
  const geo=body.geometry;geo.computeBoundingBox()
  const bb=geo.boundingBox,s=1.83/(bb.max.y-bb.min.y)
  geo.translate(0,-bb.min.y,0);geo.scale(s,s,s);geo.rotateY(Math.PI)
  const pos=geo.attributes.position
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
   const k=T.MathUtils.smoothstep(Math.abs(x),.198,.275)*T.MathUtils.smoothstep(y,.661,.8)*(1-T.MathUtils.smoothstep(y,1.24,1.48))
   const bend=T.MathUtils.smoothstep(1.14-y,0,.42)
   pos.setXYZ(j,x+(x<0?.32:-.235)*bend*k,y+.52*bend*k,z-(.185+(x<0?.49:.17)*bend)*k)
  }
  geo.computeVertexNormals()
  body.material=mesh.material.clone()
  body.material.color.set(i<10?0xc0dafa:0xffd3ab)
  const swing={value:0}
  const deform=shader=>{
   shader.uniforms.stride=swing
   shader.vertexShader='uniform float stride;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat a=stride*sign(position.x)*(1.-smoothstep(.65,.97,position.y));vec2 q=position.yz-vec2(.88,0.);transformed.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q+vec2(.88,0.);')
  }
  body.material.onBeforeCompile=deform
  body.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  body.customDepthMaterial.onBeforeCompile=deform
  actor.children.slice(0,3).forEach(c=>c.visible=false)
  const gun=parts()
  gun.box(gray,.072,1.36,-.42,.082,.113,.63,.013)
  gun.tube(rubber,.072,1.374,-.813,.025,.302)
  gun.tube(rubber,.072,1.461,-.35,.037,.17)
  gun.box(rubber,.072,1.21,-.44,.058,.216,.085,.012,.18)
  gun.box(i<10?0x22dacd:0xf05620,0,1.34,.17,.257,.052,.052,.01)
  actor.add(body,gun.mesh());actor.swing=swing
  parent.add(actor);return actor
 })
 return players=>{
  for(const p of players){
   const o=actors[p.id]
   o.visible=!p.human&&p.hp>0&&(p.team!==players.find(t=>t.human).team||Math.hypot(p.x-players.find(t=>t.human).x,p.z-players.find(t=>t.human).z)>.98)
   if(!o.visible)continue
   o.position.set(p.x,ground(p.x,p.z),p.z);o.rotation.y=p.yaw
   const [torso,l,r,muzzle]=o.children
   torso.position.y=.023*Math.sin(p.walk*2)
   l.position.set(-.122,.878,0);r.position.set(.122,.878,0)
   l.rotation.x=Math.sin(p.walk)*.52*(p.stride||0)+.095;r.rotation.x=-l.rotation.x
   o.swing.value=l.rotation.x;o.rotation.x=-p.flinch*.51;o.rotation.z=p.flinch*.23;muzzle.visible=p.flash>0
  }
 }
}
function weapon(id){
 const p=parts(),{box,oval,tube}=p
 const pistol=id===5,sniper=id===3,mg=id===4,pump=id===2
 const body=[0x67746b,0x455664,0x774b34,0x887e63,0x565e44,0x545b64][id]
 const length=[.56,.392,.673,.806,.665,.16][id]
 const base=pistol?.074:.13
 box(rubber,0,-.018,0,.083,.075,base*2,.013)
 box(body,0,.018,-.037,.091,.064,base*2+.089,.011)
 box(gray,0,-.114,.046,.065,.168,.088,.012,-.21)
 for(let k=0;k<7;k++)box(rubber,0,-.067-k*.016,.054+k*.003,.068,.008,.089,.003,-.21)
 box(rubber,0,-.087,-.034,.036,.012,.12,.004)
 box(rubber,0,-.068,-.088,.037,.051,.014,.003)
 tube(gray,0,.005,-length*.55,.021,length*.9)
 tube(rubber,0,.005,-length,.029,.09)
 for(let k=0;k<5;k++)tube(edge,0,.005,-length+.03-k*.011,.03,.004)
 box(edge,-.046,.012,-.06,.005,.035,.114,.002)
 box(rubber,-.049,.012,-.06,.006,.026,.099,.002)
 box(brass,-.053,.012,-.046,.003,.012,.052)
 for(let k=0;k<8;k++)box(gray,-.046,.018,.007+k*.008,.006,.044,.003,0,-.2)
 if(!pistol){
  box(gray,0,.006,-length*.52,.082,.085,length*.48,.016)
  for(let i=0;i<12;i++){
   const z=-.172-i*.022
   if(z< -length*.76)break
   box(pump?body:rubber,0,.002,z,.087,.091,.013,.004)
   box(edge,0,.052,z,.053,.009,.018)
  }
  if(pump)tube(rubber,0,-.032,-length*.59,.021,length*.65)
  else box(mg?cloth:rubber,0,-.117,-.136,mg?.183:.062,mg?.144:.209,mg?.156:.091,.009,.15)
  box(gray,0,.05,-.048,.052,.012,.34,.003)
  for(let i=0;i<18;i++)box(edge,0,.061,.104-i*.018,.059,.011,.011)
  box(rubber,0,.072,-.065,.077,.019,.106,.004)
  if(sniper){
   tube(rubber,0,.122,-.086,.052,.374)
   for(const z of [.092,.07,-.206,-.232,-.267])tube(gray,0,.122,z,.059,.015)
   tube(0x172632,0,.122,.103,.049,.012)
   tube(0x354755,0,.122,.11,.038,.003)
   box(edge,0,.178,-.06,.048,.036,.05,.006)
  }else{
   for(const s of [-1,1])box(rubber,s*.034,.11,-.071,.011,.069,.052,.004)
   box(rubber,0,.145,-.071,.079,.012,.052,.004)
   box(body,0,.153,-.071,.061,.005,.048)
   box(0xe3b55a,0,.083,-.034,.013,.004,.007)
  }
  const z=-Math.min(length*.59,.386)
  box(cloth,-.161,-.17,z+.18,.156,.157,.462,.048,.458,-.48)
  box(rubber,-.126,-.134,z+.142,.156,.159,.066,.021,.458,-.48)
  box(edge,-.139,-.089,z+.139,.092,.05,.083,.012,.458,-.48)
  box(glove,-.069,-.083,z+.023,.131,.133,.178,.038,-.42,-.36)
  for(let i=0;i<4;i++)oval(0x363e3c,-.023,-.048,z-.062+i*.033,.069,.035,.021)
  box(glove,-.06,-.01,z+.015,.045,.051,.118,.018,-.31)
  for(let j=0;j<3;j++)box(gray,-.126,-.058,z-.032+j*.035,.023,.065,.028,.007,-.3)
 }else{
  for(const s of [-1,1])box(rubber,s*.025,.056,.055,.018,.022,.026)
  box(edge,0,.058,-.14,.01,.021,.018)
 }
 box(glove,.018,-.12,.086,.135,.135,.152,.032,-.22)
 box(cloth,.081,-.201,.198,.148,.16,.324,.04,.48,.27)
 const gun=p.mesh(.24)
 const muzzle=new T.Mesh(new T.IcosahedronGeometry(.047,1),new T.MeshBasicMaterial({color:0xffdb79}))
 muzzle.position.set(0,.005,-length-.082);muzzle.scale.z=2.1;gun.add(muzzle)
 return gun
}
export function buildView(ren){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.01,3)
 const key=new T.DirectionalLight(0xffebc7,2.6)
 key.position.set(-2,5,-1);scene.add(key,new T.HemisphereLight(0xe0f4ff,0x857c74,1.85))
 const guns=weapons.map(w=>weapon(w.id));scene.add(...guns)
 return (p,ads,kick,late,motion,t)=>{
  if(p.gun.id===3&&ads>.85)return
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  key.color.set(late?0xffbf86:0xffebc7)
  const id=p.gun.id,g=guns[id]
  guns.forEach(o=>o.visible=o===g)
  const hip=1-ads,tilt=Math.sin(Math.PI*p.reload/p.gun.reload),bob=hip*motion*.012
  g.position.set(.186*hip+Math.sin(p.walk)*bob,-.192*hip-(id===5?.073:.11)*ads-.124*tilt+Math.sin(2*p.walk)*bob+.002*Math.sin(t*2),-.391+kick)
  g.rotation.set(.041*hip+kick*1.65+tilt*.49,.174*hip+tilt*.37,-.062*hip+tilt*.94,'YXZ')
  g.children[0].visible=p.flash>.018
  ren.autoClear=false;ren.clearDepth();ren.render(scene,camera);ren.autoClear=true
 }
}

