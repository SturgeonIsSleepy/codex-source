import {lowZ,highZ,ground,bridges,trackOpen,accessGaps,land} from './terrain.mjs'
import {TRAIN,supplies} from './operations.mjs'

// Shared, metre-scale world placements. Hit volumes and visual pivots agree.
export function placements(){
 const items=[]
 function add(type,x,z,w,d,h,material='metal',extras={}){
  const id=items.length
  items.push({id,type,x,z,w,d,h,y:ground(x,z),material,...extras})
 }
 const sand=(x,z,side=0,long=2.6)=>add('bag',x,z,side?.78:long,side?long:.78,1.13,'sand')
 const block=(x,z,side=0,l=2.7)=>add('jersey',x,z,side?.73:l,side?l:.73,1.04,'stone')
 const crate=(x,z,side=0,high=true)=>add('crate',x,z,side?1.11:1.85,side?1.85:1.11,high?1.91:1.04,'wood',{hp:high?295:180})
 const jeep=(x,z,side=0)=>add('car',x,z,side?2.33:4.84,side?4.84:2.33,2.12)
 const truck=(x,z,side=0)=>add('truck',x,z,side?2.58:6.4,side?6.4:2.58,3.05)
 const container=(x,z,side=0)=>add('container',x,z,side?2.52:6.2,side?6.2:2.52,2.55)
 const fuel=(x,z)=>add('fuel',x,z,.55,.48,.87,'metal',{hp:43})
 // Station platform, approaches, parked train, coastline and road chicanes.
 add('train',TRAIN,0,25.3,2.63,3.87)
 for(const x of [90,98,114,128,139]){
  if(x===98||x===128)sand(x,3.31,1,1.77)
  else crate(x,x===114?3.86:2.82,1)
 }
 for(const x of [10.4,26.3,46.1,59,72.1]){
  if(x===26.3||x===59)sand(x,4.41,1,1.66)
  else crate(x,5.85,1,x!==10.4)
 }
 for(const x of [-213,-162,-146,-123,-103,-84,-65,-42,-18,16,36,81,93,113,127,150,171]){
  if(x%2===0)sand(x,-.4,1,2.6)
  else crate(x,.02,1,true)
 }
 for(const [x,z] of [[-146,-10],[-115,-7.7],[-79,-11.3],[-38,-7.2],[-11,-10.5],[21,-11.25],[43,-6.43],[78,-8.9],[109,-11.05],[132,-7.5],[157,-10.4]])jeep(x,z)
 for(const [x,z] of [[-206,-7.6],[-130,-4.82],[-96,-5.33],[-59,-8.92],[31,-5.57],[63,-10.64],[99,-5.28],[120,-8.54]])truck(x,z)
 for(const [x,z] of [[-153,-5],[-137,-11.75],[-111,-12],[-88,-10.68],[-71,-5.97],[-49,-11.54],[-29,-10.86],[-17,-4.64],[-4,-6.1],[12,-6.53],[27,-9.68],[39,-12],[52,-7],[70,-4.81],[86,-11.45],[102,-10.54],[115,-5.1],[127,-12.1],[144,-10.2],[169,-6]])crate(x,z,1)
 for(const [x,z] of [[-122,-9.66],[-101,-8.8],[-83,-6.78],[-66,-12],[-34,-4.8],[-7,-12],[2,-11.3],[17,-7],[35,-7],[55,-11.3],[73,-11],[89,-6.3],[105,-6.5],[113,-9.2],[137,-6.2],[150,-6]])sand(x,z,1,2.96)
 for(const [x,z] of [[-139,-7],[-106,-6],[-92,-11.5],[-57,-4],[-22,-8],[6,-5.64],[22,-4.42],[48,-10.5],[83,-5],[96,-10.7],[132,-11.95]])block(x,z,1)
 for(const [x,z] of [[-114,-12.82],[-92,-6.3],[-56,-7],[-25,-11],[-1,-4.5],[35.9,-5.65],[77,-6.4],[106,-11.5],[120,-5.9]])fuel(x,z)
 // Dunes: staggered cross-cover so both fronts can use the length of the sand.
 for(const x of [-123,-106,-74,-43,-9,17,49,84,111]){
  const k=Math.abs(x)%3
  container(x,-(k===0?40:k===1?32:23),k===1?1:0)
  if(k!==0)jeep(x+3,-40)
 }
 for(let i=0;i<19;i++){
  const x=-126+i*13.69
  const z=-28-Math.sin(i*2.12)*5.1
  if(!bridges.some(b=>Math.abs(b-x)<2.8)&&!items.some(p=>Math.abs(p.x-x)<5&&Math.abs(p.z-z)<5))crate(x,z,1)
  sand(x-1.9,-37-Math.cos(i*.91)*7,1,3.37)
  if(i%3!==0)block(x+4,-20.8,1,2)
  if(i%4===0)fuel(x+2.9,-36.1)
 }
 // Leave open routes around the crossing, up the slope and through the junction.
 sand(1.87,2.25,0,2.35);crate(-2.53,6.62,1);block(2.26,11.6)
 jeep(2.03,23.6,1);sand(-2.29,27.3,0,2.03);crate(2.69,35.11,1)
 sand(-1.78,38.9);crate(-2.43,48.1,1);block(1.85,54)
 jeep(1.71,62.35,1);sand(-1.63,71)
 // Upper and lower roads are different, but never block a junction or the stairway.
 for(const upper of [false,true]){
  const Z=upper?highZ:lowZ
  const locations=upper?[53,62,69,80,94,108,117,128,141,154,165,177,193,205]:
   [13,22,32,49,60,67,79,94,108,117,130,141,156,166,182,197,210]
  locations.forEach((d,i)=>{
   const z=Z(d)+(i%2===0?1:-1)*1.34
   if(i%4===0&&d>60)jeep(-d,z)
   else if(i%4===1)sand(-d,z,1,2.02)
   else if(i%4===2)crate(-d,z,1)
   else block(-d,z,1,2.2)
  })
 }
 for(const p of supplies)add('supply',p.x,p.z,1.23,.74,.92)
 // Retain only separated placements. No interpenetrating stacks on narrow roads.
 const result=[]
 for(const it of items.sort((a,b)=>(b.type==='supply')-(a.type==='supply'))){
  if(!land(it.x,it.z))continue
  if(result.some(b=>Math.abs(it.x-b.x)<(it.w+b.w)/2+.19&&Math.abs(it.z-b.z)<(it.d+b.d)/2+.19))continue
  result.push(it)
 }
 return result
}

export const props=placements()
export function solidsForMap(blocks=[]){
 const solids=props.map(o=>({...o,alive:true,top:o.y+o.h}))
 function add(x,z,w,d,h,material='stone',type='static'){
  solids.push({x,z,w,d,top:ground(x,z)+h,alive:true,material,type})
 }
 for(const [l,r,b,t] of blocks){
  const w=r-l-.48,d=t-b-.48,x=(l+r)/2,z=(t+b)/2
  add(x,z,w+.025,d+.025,w>=4?1.8:w>2.1?.95:w>.6?1.91:4.8,'metal')
 }
 for(let x=-205;x<=205;x+=2.5){
  if(Math.abs(x)>5.3&&!trackOpen(x+Math.sign(x)*1.25))add(x+Math.sign(x)*1.25,-2.49,2.54,.172,.89)
 }
 for(let x=11.5;x<77.92;x+=1.15)if(!accessGaps.some(v=>Math.abs(v-x-.56)<2))add(x+.57,2.86,1.16,.14,1.14,'metal')
 return solids
}

