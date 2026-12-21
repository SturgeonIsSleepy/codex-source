import {at,low,high,ground,along} from './terrain.mjs'
export const HOLD=12
export const RADIUS=7.5
export const TRAIN=59
const obj=(name,x,z,r=RADIUS)=>({name,x,z,r})
const zone=(key,name,place,brief,points,attack,defend,scene,look,weather='sun',time=300,tickets=54)=>
 ({key,name,place,brief,points,spawns:[attack,defend],scene,look,weather,time,tickets})
const pt=(name,p,r)=>obj(name,p.x,p.z,r)
export const sectors=[
 zone('01','站台封锁','镰仓高校前站','穿过木廊夺下站台，沿海堤包抄公路检查站。轨道和站台之间有四座临时踏步。',
 [obj('江之电站台',108,3.9,7.4),obj('海防哨站',93,-9.1,8.2)],
 [at(139,3.72),at(142,-8.6),at(124,-30)],[at(72,4.5),at(63,-8),at(70,-30)],
 [124,10,-27],[103,1.6,2],'morning',300,58),
 zone('02','白浪登陆','七里滨','沿沙滩夺取中继台，利用堤岸斜梯攻入路口。烟雾能掩护开阔地带的推进。',
 [obj('滩头中继台',27,-34,9),obj('海岸路口',6,-9,7.4)],
 [at(68,-31),at(43,-7),at(38,4.5)],[at(-17,-35),at(-30,-8),at(-25,.3)],
 [57,7,-48],[11,0,-9],'sun',310,60),
 zone('03','越过日坂','江之电道口','穿过道口，夺取坡上通信节点。石墙边的补给能让队友在坡道上坚持更久。',
 [obj('江之电道口',0,.2,7.2),obj('日坂坡道',.3,32.5,8.6)],
 [at(27,-7.1),at(-32,-6),at(16,-29)],[at(-.4,66),low(27),at(1.2,54)],
 [2.7,9.3,38],[0,.3,-9],'sunset',340,68),
 zone('04','风暴防线','国道 134 号','从铁路和沙滩分进。两处入口都能直达海防阵地，留意车辆之间的侧翼火力。',
 [obj('海堤车队',-89,-7.4,8.3),obj('浪区仓库',-100,-34,9)],
 [at(-47,-7),at(-55,-34),at(-50,.4)],[at(-133,-9),at(-129,-37),at(-140,0)],
 [-63,10,-42],[-95,0,-8],'rain',320,62),
 zone('05','双线推进','七里滨二丁目','在岔路分兵，高台和沿线小巷同时作战。利用小队指令把预备队派去压力更大的据点。',
 [pt('沿线小巷',low(72),8.5),pt('高台路口',high(74),8.8)],
 [low(33),high(42),low(18)],[low(110),high(112),high(104)],
 [-41,22,45],[-75,11,35],'overcast',340,66),
 zone('06','最后一级','临海阶梯','两条街在 72 级石阶相连。控制楼梯两端，挡住反扑，完成全线突破。',
 [pt('阶梯下口',low(147.8),8),pt('高台前哨',high(147.8),8)],
 [low(109),high(110),high(101)],[low(191),high(190),low(207)],
 [-150,26.2,65],[-148,9,22],'sunset',360,70)
]
export const conquest = zone('07','全境征服','镰仓全域','夺取多数据点削减敌方兵力。阵亡时可在安全的友方据点重新部署。战术地图可查看所有战线。',
 [sectors[0].points[0],sectors[1].points[0],sectors[2].points[0],sectors[3].points[0],sectors[4].points[1],sectors[5].points[0],sectors[5].points[1]],
 [at(151,-9),at(113,3.6),at(70,-30),at(42,-7)],[high(205),low(203),at(-182,-6),at(-118,-32)],
 [18,32,-48],[-40,6,11],'sun',720,190)
export const range=zone('00','靶场与漫游','海岸训练场','射击移动靶，熟悉武器和移动。打开地图可自由前往所有战区。',
 [obj('移动靶场',-180,-7)],[at(-196,-8)],[at(-155,-8)],[-198,5,-18],[-168,1,-7],'sun',0,0)

export const modes=['全线突破','单区攻防','全境征服','靶场漫游']
export const difficulties=[
 {name:'标准',aim:1.24,delay:1.27,damage:.74,focus:.8,speed:.95,grit:.84},
 {name:'老兵',aim:.98,delay:.97,damage:.9,focus:1,speed:1.03,grit:1.1},
 {name:'极限',aim:.77,delay:.77,damage:1,focus:1.13,speed:1.08,grit:1.3}
]
export const classes=[
 {name:'突击',tag:'BREACH',skill:'机动强化',desc:'8 秒内加速、快速换弹并恢复体力',cool:31},
 {name:'医疗',tag:'MEDIC',skill:'急救信标',desc:'为 8 米内队友持续治疗，加快救援',cool:32},
 {name:'支援',tag:'SUPPORT',skill:'补给站',desc:'部署弹药和护甲补给，队友可共用',cool:40},
 {name:'侦察',tag:'RECON',skill:'脉冲扫描',desc:'短暂标记 53 米内敌人，显示在地图上',cool:36}
]
export const grenades=['破片弹','烟雾弹','闪光弹']
export const kits=['医疗包','防弹插板','弹药箱']
export const sights=['反射瞄具','全息瞄具','变倍瞄具']
export const mods=['制退器','消音器','扩容弹匣']
export const support=['侦察脉冲','空投补给','集结信标']
export const presets=[
 ['AR-36','突击步枪',30,150,30,.092,1.9,.014,40,46,.014],
 ['VX-9','冲锋枪',38,190,23,.064,1.52,.017,20,50,.009],
 ['M7','泵动霰弹枪',8,48,18,.71,2.38,.052,13,51,.058],
 ['SR-8','栓动狙击步枪',6,36,114,1.19,2.7,.033,112,18,.078],
 ['MG-64','轻机枪',75,225,28,.081,3.57,.02,42,43,.016],
 ['P-12','半自动手枪',15,75,36,.175,1.23,.014,27,53,.017],
 ['DM-17','精确射手步枪',20,100,57,.255,2.09,.017,74,34,.028],
 ['K-21','三连发卡宾枪',33,165,33,.073,1.76,.013,36,45,.01]
]
export const primary=[0,1,2,3,4,6,7]
export const weapons=presets.map(([name,type,mag,reserve,dmg,delay,reload,spread,range,fov,kick],id)=>
 ({id,name,type,mag,reserve,dmg,delay,reload,spread,range,fov,kick,pellets:id===2?9:1,
  mode:id===7?'三连发':[2,3,5,6].includes(id)?'单发':'全自动'}))
export function configure(id,sight=0,mod=0){
 const w={...weapons[id],sight,mod}
 if(id===5)return {...w,sight:0,mod:-1}
 if(id===3)w.fov=[20,16,11][sight]
 else w.fov*= [1,.84,.55][sight]
 if(mod===0)w.kick*=.76
 if(mod===1){w.range*=.89;w.kick*=.93}
 if(mod===2){w.mag=Math.ceil(w.mag*1.32);w.reload*=1.14}
 return w
}
export const defaults={team:0,mode:0,sector:0,difficulty:1,role:0,weapon:0,kit:1,grenade:0,sight:0,mod:0,weather:-1}
export const weatherNames=['morning','sun','sunset','rain','overcast']
export const weatherText=['清晨','晴昼','金色黄昏','风雨','阴天']
export const conditions=(loadout,op)=>weatherNames[loadout.weather]||op.weather
export const operation=l=>l.mode===3?range:l.mode===2?conquest:sectors[l.sector]
export const bookmarks=[
 ['道口',at(.7,12),0],['车站',at(110,3.7),1.55],['七里滨',at(8,-34),-.3],['日坂',at(.5,67),0],
 ['滨海道路',at(-96,-11),-1.55],['小巷',low(86),-1.5],['高台',high(120),1.3],['阶梯',at(-147.8,53),0],
 ['远端住宅',low(208),-1.64],['靶场',range.spawns[0][0],-Math.PI/2]
]
export const supplies=[at(81,-4.3),at(124,4.1),at(56,-29),at(6,-3.7),at(3,18),at(-71,-6),at(-117,-36),at(116,-32),at(-115,-4),low(54),high(56),low(129),high(129),high(167),low(173)]
export function objectiveLabel(i){return String.fromCharCode(65+i)}


