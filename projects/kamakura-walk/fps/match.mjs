import {ground,distance,clamp,at} from './terrain.mjs'
import {sectors,conquest,difficulties,supplies} from './operations.mjs'
import {props} from './cover.mjs'
export {ground,distance,clamp}
export {arena} from './navigation.mjs'
export const objectives=sectors[0].points,covers=props.map(o=>[o.x,o.z,o.w,o.d,o.h])
export const weapons=[
 // name, type, magazine, reserve, damage, interval, reload, spread, falloff, ADS FOV, recoil
 ['AR-36','突击步枪',30,150,27,.095,1.85,.012,30,44,.012],
 ['VX-9','冲锋枪',40,200,20,.063,1.5,.018,15,49,.009],
 ['M7','霰弹枪',7,42,16,.74,2.3,.055,11,53,.051],
 ['SR-8','狙击步枪',6,36,108,1.18,2.55,.028,65,19,.067],
 ['MG-64','轻机枪',75,225,25,.083,3.5,.022,33,46,.015],
 ['P-12','手枪',15,75,32,.19,1.2,.014,21,50,.017]
].map(([name,type,mag,reserve,dmg,delay,reload,spread,range,fov,kick],id)=>({id,name,type,mag,reserve,dmg,delay,reload,spread,range,fov,kick}))
export const ROUND=300,HOLD=10,RADIUS=7.2
export function capture(m,dt){
 let secured=m.points.every(o=>o.owner===0)
 for(const o of m.points){
  const count=[0,0]
  for(const p of m.players)if(p.hp>0&&distance(o,p)<=RADIUS)count[p.team]++
  o.count=count
  const delta=count[0]-count[1]
  if(delta){
   o.value=clamp(o.value+Math.sign(delta)*dt*Math.min(2.5,1+.5*(Math.abs(delta)-1))/6,0,1)
   const owner=o.value===1?0:o.value===0?1:o.owner
   if(owner!==o.owner){
    o.owner=owner
    m.emit('capture',{o,owner})
    for(const p of m.players)if(p.hp>0&&p.team===owner&&distance(p,o)<=RADIUS)p.caps++
   }
  }
  if(o.owner!==0)secured=false
 }
 m.hold=secured?m.hold+dt:0
 m.time=Math.max(0,m.time-dt)
 if(m.hold>=HOLD)m.winner=0
 else if(!m.time)m.winner=1
}
export function createMatch(map,team,loadout,emit=()=>{},random=Math.random){
 const sector=loadout.mode==='conquest'?conquest:sectors[loadout.sector??0],difficulty=difficulties[loadout.difficulty??1]
 const m={sector,order:-1,scan:0,scanCd:0,points:sector.points.map((o,i)=>({...o,key:String.fromCharCode(65+i),owner:1,value:0,count:[0,0]})),time:ROUND,hold:0,winner:null,players:[],emit,clouds:[],grenades:[],vehicles:sector.spawns.map((g,i)=>({id:i,x:g[0].x,z:g[0].z,health:360,maxHealth:360,driver:null,team:i}))}
 for(const v of m.vehicles){const q=map.nearest(v,8);if(q){v.x=q.x;v.z=q.z}}
 const players=m.players
 function spawn(p,first=false){
  const i=p.id%10,def=p.team===1
  if(p.vehicle!==null&&m.vehicles[p.vehicle])m.vehicles[p.vehicle].driver=null
  const group=sector.spawns[p.team],goal=m.points[i%2]
  let source=group[i%group.length]
  if(!p.human&&first&&def)source=goal
  if(!p.human&&!first){
   const choices=group.slice().sort((a,b)=>map.pathDistance(a,goal)-map.pathDistance(b,goal))
   source=choices[i%3===2?1:0]
  }
  if(p.human)source=group[loadout.spawn||0]
  const {x,z}=map.nearest({x:source.x+(p.human?0:Math.sin(i*2.4)*3.3),z:source.z+(p.human?0:Math.cos(i*2.4)*3.1)})
  const weapon=p.human?loadout.weapon:[0,1,2,0,4,1,3,0,1,4][i]
  Object.assign(p,{x,z,weapon,slot:0,gun:weapons[weapon],ammo:[weapon,5].map(id=>({mag:weapons[id].mag,reserve:weapons[id].reserve})),
   hp:100,armor:p.human&&loadout.kit===1?45:0,gear:2,kit:p.human?(loadout.kit===1?0:2):0,heal:0,low:false,
   cooldown:.25,reload:0,shield:first?1.5:2.1,respawn:0,yaw:Math.atan2(x-goal.x,z-goal.z),walk:0,
   target:null,nextThink:0,burst:0,goal:i%2,retask:0,flash:0,seen:0,regen:0,
   role:['assault','support','flank','breacher'][i%4],suppressed:0,vehicle:null})
  p.dest=map.nearest({x:goal.x+Math.sin(i*2.4)*3,z:goal.z+Math.cos(i*2.4)*3});p.nextStep=0;p.flinch=0;if(p.human)emit('spawn',p)
 }
 for(let i=0;i<20;i++){
  const p={id:i,team:Math.floor(i/10),human:i===team*10,kills:0,deaths:0,caps:0}
  players.push(p);spawn(p,true)
  if(p.human)m.me=p
 }
 function damage(p,d,by,head=false,explosion=false){
  if(p.hp<=0||p.shield>0)return
  if(p.vehicle!==null){
   const v=m.vehicles[p.vehicle]
   if(v){v.health=Math.max(0,v.health-d);if(v.health<=0){v.driver=null;p.vehicle=null;emit('vehicleDestroyed',v)}else{p.flinch=.08;emit('vehicleHit',{p,by,v,d});return}}
  }
  const absorbed=Math.min(d,p.armor)
  p.armor-=absorbed;p.hp=Math.max(0,p.hp-d+absorbed);p.regen=7
  if(!p.hp){
   p.deaths++;p.respawn=p.human?4:(p.team?5.5:4.45)+random()*1.6
   if(p!==by)by.kills++
   p.reload=p.heal=0
  }
  p.flinch=.19;p.suppressed=Math.max(p.suppressed||0,.85);p.lastHit={x:by.x,z:by.z};emit('damage',{p,by,head,explosion,d})
 }
 const height=p=>ground(p.x,p.z)+(p.low?1.03:1.59)
 function obscured(a,b){
  const dx=b.x-a.x,dz=b.z-a.z
  return m.clouds.some(c=>{
   const k=clamp(((c.x-a.x)*dx+(c.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
   return Math.hypot(a.x+dx*k-c.x,a.z+dz*k-c.z)<c.radius
  })
 }
 function reload(p){
  const a=p.ammo[p.slot]
  if(a.mag<p.gun.mag&&a.reserve&&p.hp&&!p.reload&&!p.heal){
   p.reload=p.gun.reload
   if(p.human)emit('reload',p)
  }
 }
 function shoot(p,yaw,pitch,aim=false){
  const gun=p.gun,a=p.ammo[p.slot]
  if(!p.hp||p.cooldown>0||p.reload||p.heal)return
  if(!a.mag){reload(p);return}
  a.mag--;p.cooldown=gun.delay;p.flash=.065;p.shield=0;p.seen=.65
  const y=height(p)
  const spread=p.human?gun.spread*(aim?(gun.id===3?.022:gun.id===2?.8:.31):1)*(p.low?.75:1):gun.id===2?.078:(.019+distance(p,p.target)*.00045)*(p.team===team?1.2:difficulty.aim)
  for(let i=0;i<(gun.id===2?9:1);i++){
   const rad=spread*Math.sqrt(random()),ang=random()*Math.PI*2
   const u=yaw+Math.cos(ang)*rad,v=Math.tan(pitch+Math.sin(ang)*rad)
   const dx=-Math.sin(u),dz=-Math.cos(u)
   const ray=map.cast(p,{x:p.x+dx*100,z:p.z+dz*100},y,y+v*100)
   let range=100*ray.f,hit=null,head=false
   for(const q of players){
    if(q.team===p.team||!q.hp||q.shield>0)continue
    const x=q.x-p.x,z=q.z-p.z,d=x*dx+z*dz
    if(d<0||d>=range)continue
    const h=y+v*d-ground(q.x,q.z),top=q.low?1.22:1.8
    if(h<0||h>top||Math.abs(dx*z-dz*x)>(h>top-.34?.194:.305))continue
    hit=q;head=h>top-.34;range=d
   }
   if(hit)damage(hit,Math.round(gun.dmg*(p.human?1:p.team===team?.68:difficulty.damage)*(head?1.65:1)*clamp(gun.range/range,.38,1)),p,head)
   else if(ray.hit?.hp){
    const destroyed=map.damage(ray.hit,Math.round(gun.dmg*(p.human?1:difficulty.damage)))
    emit('coverDamage',{cover:ray.hit,by:p,destroyed})
   }
   if(!i)emit('shot',{p,y,end:{x:p.x+dx*range,z:p.z+dz*range,y:y+range*v},hit})
  }
 }
 function bot(p,dt){
  const id=p.id%10
  p.nextThink-=dt;p.retask-=dt;p.suppressed=Math.max(0,(p.suppressed||0)-dt)
  if(p.retask<=0){
   // Flexible reserves reinforce the last missing point or a threatened sector.
   const need=m.points.map(o=>o.owner!==p.team?2:o.count[1-p.team]>o.count[p.team]?1:0)
   p.goal=p.role==='flank'?(id+1)%m.points.length:id%Math.min(2,m.points.length)
   if(id>=6&&need[0]!==need[1])p.goal=need[0]>need[1]?0:1
   if(p.team===team&&id>6&&m.order>=0)p.goal=m.order
   const o=m.points[p.goal];p.dest=map.nearest({x:o.x+Math.sin(id*2.4)*3.9,z:o.z+Math.cos(id*2.4)*3.9});p.retask=1.8+random()
  }
  if(p.nextThink<=0){
   p.nextThink=.12+random()*.11
   let target=null,best=Infinity
   for(const q of players){
    if(!q.hp||q.shield>0||q.team===p.team)continue
    const d=distance(p,q)
    if(obscured(p,q)||map.trace(p,q,height(p),height(q)-.13)<1)continue
    const score=d+(q.human?-18:0)+(q.hp<35?-9:0)+(p.role==='support'&&q.hp>50?5:0)
    if(score>=best)continue
    target=q;best=score
   }
   if(p.target!==target)p.cooldown=Math.max(p.cooldown,(.19+random()*.28)*(p.team===team?1.3:difficulty.delay))
   p.target=target
  }
  const q=p.target,goal=m.points[p.goal]
  if(p.suppressed>0&&p.lastHit){
   const dx=p.x-p.lastHit.x,dz=p.z-p.lastHit.z,d=Math.max(.1,Math.hypot(dx,dz))
   p.dest=map.nearest({x:p.x+dx/d*7+(-dz/d)*((id%2)*2-1)*3,z:p.z+dz/d*7+(dx/d)*((id%2)*2-1)*3})||p.dest
  }
  const dest=(p.nextStep-=dt)<=0||!p.waypoint||distance(p,p.waypoint)<.34?(p.nextStep=.13,p.waypoint=map.next(p,p.dest)):p.waypoint
  let dx=dest.x-p.x,dz=dest.z-p.z
  if(q?.hp){
   const d=distance(p,q)
   p.yaw=Math.atan2(p.x-q.x,p.z-q.z)
   if(!p.cooldown&&map.trace(p,q,height(p),height(q)-.24)===1&&!obscured(p,q)){
    shoot(p,p.yaw,Math.atan2(height(q)-height(p)-.24,d))
    if(++p.burst>=5){p.burst=0;p.cooldown+=.33+random()*.42}
   }
  }else if(Math.hypot(dx,dz)>.1)p.yaw=Math.atan2(-dx,-dz)
  if(q?.hp&&distance(p,goal)<8){dx+=Math.cos(p.yaw)*.83*Math.sin(m.time*2+id);dz-=Math.sin(p.yaw)*.83*Math.sin(m.time*2+id)}
  const speed=q?.hp&&distance(p,goal)<10?2.35:5+(id%4)*.26
  const factor=speed/Math.max(.6,Math.hypot(dx,dz))
  dx*=factor;dz*=factor
  for(const other of players)if(other!==p&&other.hp){
   const d=distance(p,other)
   if(d<.87&&d>.001){
    const f=(.87-d)*(distance(p,goal)<4?4:1.35)/d
    dx+=(p.x-other.x)*f;dz+=(p.z-other.z)*f
   }
  }
  const x=p.x,z=p.z
  map.move(p,dx*dt,dz*dt)
  const travel=Math.hypot(p.x-x,p.z-z)
  p.walk+=travel*3.3
  p.stride=Math.min(1,travel/(dt*2.5))
 }
 function toss(yaw,pitch){
  const p=m.me
  if(!p.hp||!p.gear||p.cooldown||p.heal||p.reload)return
  p.gear--;p.cooldown=.7;p.shield=0
  m.grenades.push({x:p.x,z:p.z,y:height(p),vx:-Math.sin(yaw)*15*Math.cos(pitch),vz:-Math.cos(yaw)*15*Math.cos(pitch),vy:4.5+15*Math.sin(pitch),life:1.65,smoke:loadout.grenade===1})
 }
 function ordnance(dt){
  for(const c of m.clouds){c.life-=dt;c.radius=Math.min(4.6,c.radius+dt*9,c.life*4.6)}
  m.clouds=m.clouds.filter(c=>c.life>0)
  for(const g of m.grenades){
   g.vy-=13*dt
   const q={x:g.x+g.vx*dt,z:g.z+g.vz*dt},y=g.y+g.vy*dt
   if(map.trace(g,q,g.y,y)<1||q.z< -49||q.z>83||q.x< -228||q.x>184){
    g.vx*=-.28;g.vz*=-.28
   }else Object.assign(g,q)
   g.y=Math.max(ground(g.x,g.z)+.12,y)
   if(g.y>y){g.vy*=-.35;g.vx*=.53;g.vz*=.53}
   if((g.life-=dt)>0)continue
   if(g.smoke)m.clouds.push({...g,life:9,radius:.4})
   else for(const p of players){
    const d=distance(p,g)
    if(p.hp&&(p.team!==team||p.human)&&d<6.5&&map.trace(g,p,g.y+.24,height(p)-.5)===1)damage(p,Math.round(165*(1-d/6.5)),m.me,false,true)
   }
   emit('detonate',g)
  }
  m.grenades=m.grenades.filter(g=>g.life>0)
 }
 function tick(dt,input={}){
  if(m.winner!==null)return
  for(const p of players){
   if(!p.hp){if((p.respawn-=dt)<=0)spawn(p);continue}
   for(const k of ['flinch','cooldown','shield','seen','flash','regen'])p[k]=Math.max(0,p[k]-dt)
   if(!p.regen&&p.hp<100)p.hp=Math.min(100,p.hp+dt*5)
   const a=p.ammo[p.slot]
   if(p.reload>0&&(p.reload=Math.max(0,p.reload-dt))===0){
    const n=Math.min(a.reserve,p.gun.mag-a.mag);a.mag+=n;a.reserve-=n
    if(!p.human)a.reserve=p.gun.reserve
   }
   if(p.heal>0&&(p.heal=Math.max(0,p.heal-dt))===0)p.hp=100
   if(!a.mag)reload(p)
   if(!p.human){bot(p,dt);continue}
   p.yaw=input.yaw??p.yaw;p.low=!!input.low
   const x=input.dx||0,z=input.dz||0
   const speed=input.vehicle?10.5:(p.low?2.3:input.aim?2.65:input.run?6.8:4.6)/Math.max(1,Math.hypot(x,z))
   const ox=p.x,oz=p.z
   map.move(p,x*speed*dt,z*speed*dt)
   p.walk+=Math.hypot(p.x-ox,p.z-oz)*3.1
   if(input.fire)shoot(p,p.yaw,input.pitch||0,input.aim)
  }
  m.scan=Math.max(0,m.scan-dt);m.scanCd=Math.max(0,m.scanCd-dt)
  if(m.scan)for(const q of players)if(q.team!==team&&distance(m.me,q)<70)q.seen=.5
  ordnance(dt);capture(m,dt)
 }
 return Object.assign(m,{pulse(){if(!m.scanCd&&m.me.hp){m.scan=6;m.scanCd=32}},tick,obscured,height,toss,reload:()=>reload(m.me),switchTo(slot){
  const p=m.me
  if(!p.hp||slot===p.slot||p.heal)return
  p.slot=slot;p.gun=weapons[slot?5:p.weapon];p.reload=0;p.cooldown=.28
 },use(){
  const p=m.me
  if(!p.hp)return
  if(p.vehicle!==null){
   const v=m.vehicles[p.vehicle];if(v)v.driver=null;p.vehicle=null;emit('vehicleExit',p);return
  }
  if(p.kit&&loadout.kit===0&&p.hp<100){p.kit--;p.heal=1.25;emit('use',p);return}
  if(p.kit&&loadout.kit===2&&p.ammo.some((a,i)=>a.reserve<weapons[i?5:p.weapon].reserve)){
   p.kit--;p.ammo.forEach((a,i)=>a.reserve=weapons[i?5:p.weapon].reserve);emit('use',p);return
  }
  const near=m.vehicles.find(v=>v.driver===null&&distance(v,p)<4.2&&v.health>0)
  if(near){const seat=map.nearest({x:near.x+1.15,z:near.z},4);if(seat){p.x=seat.x;p.z=seat.z;near.x=seat.x;near.z=seat.z}p.vehicle=near.id;near.driver=p.id;p.low=false;p.reload=p.heal=0;emit('vehicleEnter',near);return}
  if(!p.kit||p.reload||p.heal)return
  if(loadout.kit===0){if(p.hp>=100)return;p.heal=1.25}
  else {if(p.ammo.every((a,i)=>a.reserve===weapons[i?5:p.weapon].reserve))return
   p.ammo.forEach((a,i)=>a.reserve=weapons[i?5:p.weapon].reserve)}
  p.kit--;emit('use',p)
 }})
}


