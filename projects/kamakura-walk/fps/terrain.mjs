// Same alignment and elevations as 06-lanes.part, shared by navigation, rays and HUD.
const {min,max,abs}=Math
export const clamp=(t,a,b)=>max(a,min(b,t)),lerp=(a,b,k)=>a+(b-a)*k
export const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const hill=z=>max(0,z-3)*.122

// Shichirigahama 2-chome, local distance d grows eastward. Anchors from GSI survey/marks.json.
function alignment(p){
 let slopes=p.map(([x,y],i)=>{
 let a=p[max(0,i-1)],b=p[min(i+1,p.length-1)]
 if((y-a[1])*(b[1]-y)<=0)return 0
 return 2*(b[1]-y)*(y-a[1])/((b[1]-y)*(x-a[0])+(y-a[1])*(b[0]-x))
 })
 return x=>{
  if(x<=p[0][0])return p[0][1]
  for(let i=0;i<p.length-1;i++){
   let [a,y]=p[i],[b,z]=p[i+1]
   if(x>b)continue
   let t=(x-a)/(b-a)
   return y+(z-y)*t*t*(3-2*t)+(b-a)*t*(1-t)*((1-t)*slopes[i]-t*slopes[i+1])
  }
  return p.at(-1)[1]
 }
}
const lowZ=alignment([[3,18.1],[9,18.1],[23,21.48],[33,22.75],[51,23.05],[91,24.48],[123,23.84],[157,22.36],[184,20.46],[215,21.22],[247,24.43]])
const lowY=alignment([[3,1.842],[5.34,1.842],[12,2.913],[23,4.997],[41,7.245],[66,8.99],[91,9.143],[123,7.98],[157,7.814],[184,6.857],[213,6.657],[250,6.22]])
const highZ=alignment([[30,22.56],[36,23.02],[42,26.04],[55,39.75],[65,47.68],[78,50],[116,55.94],[145,59.16],[171,63.93],[196,66.35],[218,68.73],[234,74],[258,102]])
const highY=alignment([[31,6.103],[39,7.11],[44,7.73],[56,9.817],[65,11.383],[90,14.12],[116,16.37],[145,19.645],[171,22.42],[196,23.84],[218,25.21],[234,27.44],[258,31]])
const roadBottom=(d,z)=>lowY(d)+.122*(z-lowZ(d))*clamp((20-d)/14,0,1)
const roadTop=(d,z)=>lerp(roadBottom(d,z),highY(d),smooth(d,42,52))
const lowWidth=d=>3.03+2.74*(1-smooth(d,7,23))
const highWidth=d=>3.317+1.498*smooth(d,35,48)*(1-smooth(d,53,67))
const stairD=147.8,land0=lowZ(stairD)+3.044,land1=highZ(stairD)-3.337
const stairBase=lowY(stairD),stairRise=highY(stairD)-stairBase
const stepH=stairRise/72,run=(land1-land0)/6
function stairY(z,smooth=false){
 let a=clamp((z-land0)/run,0,6),flight=Math.floor(a)
 let y=clamp((a-flight)*run-.548,0,3.58)*12/3.58
 return stairBase+stepH*(12*flight+(smooth?y:Math.floor(y+.0001)))
}
function streetHeight(d,z){
 if(d<5.34)return hill(z)
 if(abs(d-stairD)<2.09&&z>land0-.08&&z<land1+.08)return stairY(z,true)
 if(d>=37&&z>(lowZ(d)+highZ(d))*.5)return roadTop(d,z)
 return roadBottom(d,z)
}
function streetAllowed(d,z){
 if(d>219||d<3.62)return false
 if(abs(d-stairD)<1.287&&z>land0-.61&&z<land1+.61)return true
 return abs(z-lowZ(d))<lowWidth(d)-.242||d>36&&abs(z-highZ(d))<highWidth(d)-.24
}
export {lowZ,lowY,highZ,highY,lowWidth,highWidth,stairD,land0,land1,stairY}

export const bounds={left:-228,right:184,bottom:-49.5,top:83}
export const bridges=[-118.75,-86.25,-53.75,-16.25,43.75,73.75,106.25,123.75]
export const railGaps=[-210,-168,-150,-127,-113,-95,-81,-66,-47,-31,-14,0,15,29,42,56,77,92,104,119,132,147,168]
export const trackOpen=x=>railGaps.some(v=>abs(x-v)<(v===0?6:3.85))
export const platformGaps=[88,104,120,136]
export const accessGaps=[15,38,74]
export const stairRun=10.8
export const beachY=z=>-5.749+.05004*(z+39.6)
export const railBed=(x,z)=>abs(x)>4.3&&abs(z)<2.34?-.106:0
export const beachStairs=x=>lerp(.08,beachY(-17.44),clamp((x-9.933)/8.68,0,1))
export const rampY=z=>lerp(.086,beachY(-16-stairRun),clamp((-16-z)/stairRun,0,1))
export function ground(x,z){
 if(z< -15.52){
  if(x>7.62&&x<18.64&&z> -18.46)return beachStairs(x)
  if(z> -16-stairRun&&bridges.some(v=>abs(x-v)<1.55))return rampY(z)
  return beachY(z)
 }
 if(z< -13.22)return .086
 if(x< -3.63&&z>11.99)return streetHeight(-x,z)
 if(x>5.34&&x<78&&z>2.41)return lerp(hill(z)+.123,.118,smooth(x,5.33,11.8))
 if(x>=78&&x<=146.1&&z>=1.49)return .94*clamp((x-78)/8,0,1)
 if(x>=86&&x<=146.1&&z> -1.55&&platformGaps.some(v=>abs(v-x)<1.45))return lerp(-.08,.94,clamp((z+1.55)/3.04,0,1))
 if(z>3&&x<=5.34)return hill(z)+(x>3.23?.128:0)
 return railBed(x,z)
}
export function land(x,z){
 if(x<bounds.left||x>bounds.right||z<bounds.bottom||z>bounds.top)return false
 if(z< -15.14){
  if(abs(x)>=132.25)return false
  if(bridges.some(v=>abs(x-v)<1.18))return true
  if(x>8.03&&x<9.77&&z> -18.04)return true
  if(x>8.1&&x<19.43&&z< -16.32&&z> -18.04)return true
  if(z> -16.84||(x>=7.31&&x<=18.71&&z> -18.73))return false
  if(z> -26.55&&bridges.some(v=>abs(v-x)<1.78))return false
  return true
 }
 if(z<2.18){
  if(x>=78&&x<=146.4&&z>1.16&&z<1.85&&!platformGaps.some(v=>abs(v-x)<1.15)&&x>80)return false
  if(z> -1.55&&z<1.86&&platformGaps.some(v=>abs(v-x)>1.15&&abs(v-x)<1.72))return false
  return true
 }
 if(x>=74.5&&x<146&&z<5.78)return true
 if(x>4.94&&x<78&&abs(z-(4.38+1.103*smooth(x,6,13)))<.77+1.51*smooth(x,5.36,12))return true
 if(x>=5&&x<=77.7&&z<4.66&&(x<10.6||accessGaps.some(v=>abs(v-x)<1.85)))return true
 if(x< -3.63)return streetAllowed(-x,z)
 return x<5.06
}
// Occupied cells are sampled as solid terrain for ballistic line of sight.
// A rail or curb can be seen over; a house or retaining wall cannot.
export function obstruction(x,z){
 if(z< -15.13){
  if(z>=-16.64)return 1.02
  if(z>=-18.75&&x>7.3&&x<19)return beachStairs(x)+.94
  if(z>=-26.6&&bridges.some(v=>abs(x-v)<1.95))return rampY(z)+.9
  return beachY(z)
 }
 if(z<2.45)return x>78?.96:0
 if(x>4.93&&x<78&&z<7.89)return 1.24
 if(x< -3.6&&abs(-x-stairD)<1.9&&z>=land0&&z<=land1)return stairY(z,true)+.95
 if(x< -3.6&&z<lowZ(-x)-lowWidth(-x)){
   const h=lowY(-x)
   if(z<3.2)return h+.16
   return h+(z>lowZ(-x)-lowWidth(-x)-1.6?1.18:6.4)
 }
 if(x< -3.6)return streetHeight(-x,z)+5.8
 return 12
}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const at=(x,z)=>({x,z})
export const low=d=>at(-d,lowZ(d)),high=d=>at(-d,highZ(d))
export const along=(p,dx,dz)=>at(p.x+dx,p.z+dz)
export function region(p) {
 if(p.z< -16)return '七里滨海滩'
 if(p.z>11.95&&p.x< -4){
  if(Math.abs(-p.x-stairD)<1.8&&p.z>=land0&&p.z<=land1)return '临海阶梯'
  return p.z>highZ(-p.x)-4&&p.x<-40?'高台住宅街':'沿线小巷'
 }
 if(p.z>7.9)return p.z>42?'日坂坡顶':'日坂'
 if(p.x>77&&p.z>=1.35)return '镰仓高校前站'
 if(p.z>2.2&&p.x>7)return '站前街'
 if(abs(p.x)<6&&p.z> -4.6)return '江之电道口'
 return p.z< -3?'国道 134 号':'江之电沿线'
}


