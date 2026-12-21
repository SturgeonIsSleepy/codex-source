import {bounds,land,ground,obstruction,at,distance,clamp} from './terrain.mjs'
import {solidsForMap} from './cover.mjs'

const MINX=bounds.left, MINZ=bounds.bottom
const W=(bounds.right-MINX)*2+1,H=(bounds.top-MINZ)*2+1,N=W*H
const dirs=[1,-1,W,-W,W+1,W-1,-W+1,-W-1]
const index=(x,z)=>Math.round((x-MINX)*2)+Math.round((z-MINZ)*2)*W
const X=i=>MINX+(i%W)*.5, Z=i=>MINZ+Math.floor(i/W)*.5
const point=i=>({x:X(i),z:Z(i)})
const tile=(x,z)=>Math.floor((x-MINX)*.2)+100*Math.floor((z-MINZ)*.2)
const maxHeight=1.94,body=.305

// Static half-metre ground and barrier raster. Exact x/z collisions are resolved
// against the nearby five-metre spatial bins, including destructible props.
export function arena(blocks=[]){
 const floor=new Float32Array(N),base=new Uint8Array(N),open=new Uint8Array(N),mask=new Uint8Array(N)
 const geometry=solidsForMap(blocks),bins=new Map()
 for(const b of geometry){
  b.l=b.x-b.w*.5;b.r=b.x+b.w*.5;b.b=b.z-b.d*.5;b.t=b.z+b.d*.5
  for(let x=Math.floor((b.l-MINX-.7)*.2);x<=Math.floor((b.r-MINX+.7)*.2);x++)
  for(let z=Math.floor((b.b-MINZ-.7)*.2);z<=Math.floor((b.t-MINZ+.7)*.2);z++){
   const k=x+100*z
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(b)
  }
 }
 const nothing=[]
 function nearby(x,z){return bins.get(tile(x,z))||nothing}
 function blocked(x,z,feet=-99,rad=body){
  for(const b of nearby(x,z))if(b.alive&&feet<b.top-.04&&x>b.l-rad&&x<b.r+rad&&z>b.b-rad&&z<b.t+rad)return b
  return null
 }
 function free(x,z,feet=-99){return land(x,z)&&!blocked(x,z,feet)}
 for(let i=0;i<N;i++){
  const x=X(i),z=Z(i),ok=land(x,z)
  base[i]=ok?1:0;floor[i]=ok?ground(x,z):obstruction(x,z)
 }
 const cache=new Map(),queue=new Int32Array(N)
 function rebuild(){
  cache.clear()
  for(let i=0;i<N;i++)open[i]=base[i]&&!blocked(X(i),Z(i),-99,.345)?1:0
  mask.fill(0)
  // Cardinal edges are symmetric. Each diagonal needs both adjacent corridors.
  for(let i=0;i<N;i++)if(open[i]){
   if(i%W<W-1&&open[i+1]&&Math.abs(floor[i+1]-floor[i])<.52){mask[i]|=1;mask[i+1]|=2}
   if(open[i+W]&&Math.abs(floor[i+W]-floor[i])<.52){mask[i]|=4;mask[i+W]|=8}
  }
  for(let i=0;i<N;i++)if(open[i]){
   if((mask[i]&5)===5&&(mask[i+W+1]&10)===10){mask[i]|=16;mask[i+W+1]|=128}
   if((mask[i]&6)===6&&(mask[i+W-1]&9)===9){mask[i]|=32;mask[i+W-1]|=64}
  }
 }
 rebuild()
 function closest(p,limit=15,valid=null){
  const r=Math.round(limit*2),cx=clamp(Math.round((p.x-MINX)*2),0,W-1),cz=clamp(Math.round((p.z-MINZ)*2),0,H-1)
  let best=-1,dist=Infinity
  for(let k=0;k<=r;k++){
   for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i+=Math.abs(j)===k?1:Math.max(1,k*2)){
    const u=cx+i,v=cz+j
    if(u<0||u>=W||v<0||v>=H)continue
    const a=u+v*W
    if(!open[a]||valid&&!valid(a))continue
    const d=(X(a)-p.x)**2+(Z(a)-p.z)**2
    if(d<dist){dist=d;best=a}
   }
   if(best>=0&&dist<=(.5*k+.23)**2)break
  }
  return best
 }
 function nearest(p,limit,valid){const i=closest(p,limit,valid);return i===-1?null:point(i)}
 // Reuse a field for any squad converging on the same objective. Integer steps
 // with corner guards allow narrow stair flights and landings to stay connected.
 function field(target){
  const root=closest(target)
  if(root<0)throw new Error('Outside paths '+JSON.stringify(target))
  if(cache.has(root))return cache.get(root)
  const cost=new Uint16Array(N)
  cost.fill(65535);cost[root]=0
  let head=0,n=1
  queue[0]=root
  while(head<n){
   const i=queue[head++],c=cost[i]+1,m=mask[i]
   for(let k=0;k<4;k++)if(m&(1<<k)){
    const j=i+dirs[k]
    if(cost[j]===65535){cost[j]=c;queue[n++]=j}
   }
  }
  if(cache.size>=40)cache.delete(cache.keys().next().value)
  cache.set(root,cost)
  return cost
 }
 function pathDistance(p,q){
  const i=closest(p,3),f=field(q)
  return i===-1||f[i]===65535?Infinity:f[i]*.5
 }
 function walkable(p,q){
  const dx=q.x-p.x,dz=q.z-p.z,n=Math.ceil(Math.hypot(dx,dz)*5)
  let y=ground(p.x,p.z)
  for(let k=1;k<=n;k++){
   const x=p.x+dx*k/n,z=p.z+dz*k/n,h=ground(x,z)
   if(!free(x,z)||Math.abs(h-y)>.49)return false
   y=h
  }
  return true
 }
 function next(p,goal){
  const cost=field(goal)
  let center=index(p.x,p.z),i=center,score=Infinity
  for(let k=-1;k<8;k++){
   const j=center+(k<0?0:dirs[k])
   if(!open[j]||cost[j]===65535)continue
   const q=point(j),d=distance(p,q),s=cost[j]+d*1.87
   if(s<score&&walkable(p,q)){score=s;i=j}
  }
  if(score===Infinity)return nearest(p,2)||p
  const first=point(i)
  if(cost[i]===0)return first
  const dx=goal.x-p.x,dz=goal.z-p.z
  for(let n=0;n<5&&cost[i];n++){
   let j=i,s=cost[i]*10
   for(let k=0;k<8;k++)if(mask[i]&(1<<k)){
    const t=i+dirs[k]
    if(cost[t]>=cost[i])continue
    const bias=Math.abs((X(t)-p.x)*dz-(Z(t)-p.z)*dx)/(Math.hypot(dx,dz)+1)
    const rank=cost[t]*10+Math.min(4,bias)+(k>=4?4.1:0)
    if(rank<s){s=rank;j=t}
   }
   if(j===i||!walkable(p,point(j)))break
   i=j
  }
  return point(i)
 }
 function move(p,dx,dz,canClimb=false){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.17))
  let travelled=0
  for(let k=0;k<n;k++){
   const x=p.x,z=p.z,y=ground(x,z),foot=y+(canClimb?(p.jump||0):-5)
   if(free(x+dx/n,z,foot)&&Math.abs(ground(x+dx/n,z)-y)<.48)p.x+=dx/n
   if(free(p.x,z+dz/n,foot)&&Math.abs(ground(p.x,z+dz/n)-y)<.48)p.z+=dz/n
   travelled+=Math.hypot(x-p.x,z-p.z)
  }
  return travelled
 }
 // Segment traversal samples ground separately from the exact slab intersection
 // for props. Returns the object and surface normal for decals and ricochets.
 let sequence=0
 function cast(a,b,y,Y,ignore=null){
  const dx=b.x-a.x,dz=b.z-a.z,dy=Y-y
  const length=Math.hypot(dx,dz),sx=dx||1e-11,sz=dz||1e-11
  const id=++sequence,steps=Math.max(1,Math.ceil(length*2.85),Math.ceil(Math.abs(dy)*.44))
  let f=1,hit=null,kind='air',last=-1001,nx=0,ny=1,nz=0
  for(let k=0;k<=steps;k++){
   const u=k/steps
   if(u>f)break
   const x=a.x+dx*u,z=a.z+dz*u,h=y+dy*u
   if(x<MINX||x>bounds.right||z<MINZ||z>bounds.top)break
   const key=tile(x,z)
   if(key!==last){
    last=key
    for(const o of bins.get(key)||nothing){
     if(!o.alive||o.ray===id||o===ignore)continue
     o.ray=id
     if(Math.min(y,Y)>o.top)continue
     const xx=((sx>0?o.l:o.r)-a.x)/sx,zz=((sz>0?o.b:o.t)-a.z)/sz
     let near=Math.max(0,xx,zz)
     const far=Math.min(1,((sx>0?o.r:o.l)-a.x)/sx,((sz>0?o.t:o.b)-a.z)/sz)
     if(near>far||near>=f)continue
     if(y+near*dy>o.top){
      if(dy>=0)continue
      near=(o.top-y)/dy
     }
     if(near>far||near>=f)continue
     f=near;hit=o;kind=o.material
     nx=near===xx?-Math.sign(dx):0;nz=near===zz?-Math.sign(dz):0;ny=nx||nz?0:1
    }
   }
   if(u<=f&&h<floor[index(x,z)]-.04){
    f=Math.max(0,u-.15/steps);hit=null;kind=z< -18?'sand':'stone'
    ny=base[index(x,z)]?1:0;nx=ny?0:-dx/(length||1);nz=ny?0:-dz/(length||1)
    break
   }
  }
  return {f,hit,kind,x:a.x+dx*f,z:a.z+dz*f,y:y+dy*f,nx,ny,nz}
 }
 function trace(a,b,y,Y){return cast(a,b,y,Y).f}
 function reset(){
  for(const o of geometry){o.alive=true;if(o.hp!==undefined)o.hp=o.full}
  rebuild()
 }
 for(const o of geometry)if(o.hp)o.full=o.hp
 function damage(o,dmg){
  if(!o?.alive||!o.hp)return false
  o.hp=Math.max(0,o.hp-dmg)
  if(o.hp<=0){o.alive=false;rebuild();return true}
  return false
 }
 return {open,base,floor,mask,blocked,move,walkable,nearest,free,point,index,trace,cast,geometry,field,pathDistance,next,reset,damage,
   width:W,height:H,origin:at(MINX,MINZ)}
}

