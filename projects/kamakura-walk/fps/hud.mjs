import {Vector3} from 'three'
import {distance,ground,clamp,RADIUS,HOLD,covers} from './match.mjs'

const colors=['#6ff4df','#ff9866'],white='#f4fafb',dark='#061722d9',sub='#c1d2d8'
const two=n=>String(n).padStart(2,'0')
export function paint(a,{match:m,map,cam,yaw,ads,marker,confirmed,hurt,from,hurtTime,now,notices,feed,name,keys,kit,grenade,mute}){
 const canvas=a.canvas,dpr=Math.min(devicePixelRatio,1.5)
 const w=innerWidth,h=innerHeight,X=w/2,Y=h/2
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 a.setTransform(dpr,0,0,dpr,0,0);a.clearRect(0,0,w,h)
 const p=m.me,team=p.team,accent=colors[team],enemy=colors[1-team],ammo=p.ammo[p.slot]
 const small=w<920,margin=small?14:32
 function rect(x,y,b,c,color=dark){a.fillStyle=color;a.fillRect(x,y,b,c)}
 function text(s,x,y,size=14,color=white,align='center',weight=700){
  a.save();a.textAlign=align;a.textBaseline='middle';a.font=weight+' '+size+'px Arial,"Microsoft YaHei UI",sans-serif'
  a.fillStyle=color;a.shadowColor='#001320';a.shadowBlur=4;a.shadowOffsetY=1;a.fillText(s,x,y);a.restore()
 }
 function line(x,y,u,v,color=white,l=1){
  a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.strokeStyle=color;a.lineWidth=l;a.stroke()
 }
 function dot(x,y,r,col){
  a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fillStyle=col;a.fill()
 }
 function diamond(x,y,r,color){
  a.save();a.translate(x,y);a.rotate(Math.PI/4);rect(-r,-r,r*2,r*2,color);a.restore()
 }
 const smoke=m.clouds.find(c=>distance(c,p)<c.radius)
 if(smoke)rect(0,0,w,h,'#9faeb3f5')
 if(p.gun.id===3&&ads>.85){
  const r=Y*.87
  a.fillStyle='#03080af8';a.beginPath();a.rect(0,0,w,h);a.moveTo(X+r,Y);a.arc(X,Y,r,0,Math.PI*2);a.fill('evenodd')
  a.strokeStyle='#0a1013';a.lineWidth=10;a.stroke()
  for(const s of [-1,1]){
   line(X+s*r,Y,X+s*3,Y,'#151b1e',1.5);line(X,Y+s*r,X,Y+s*3,'#151b1e',1.5)
   for(let k=1;k<=8;k++){
    const d=s*r*k*.093,r2=k%2?3:6
    line(X+d,Y-r2,X+d,Y+r2,'#111');line(X-r2,Y+d,X+r2,Y+d,'#111')
   }
  }
 }
 if(p.hp){
  for(const q of m.players){
   if(!q.hp||q===p)continue
   const ally=q.team===team,d=distance(p,q)
   if(d<1||d>48||m.obscured(p,q)||map.trace(p,q,m.height(p),m.height(q))<1)continue
   const point=new Vector3(q.x,ground(q.x,q.z)+2.02,q.z).project(cam)
   if(point.z>1||point.z<0)continue
   const x=X+point.x*X,y=Y-point.y*Y
   if(p.gun.id===3&&ads>.85&&Math.hypot(x-X,y-Y)>Y*.86)continue
   if(!ally&&q.seen<=0&&Math.hypot(point.x*X,point.y*Y)>95)continue
   diamond(x,y,5,'#041a24cb');diamond(x,y,3.4,colors[q.team])
   if(!ally&&q.hp<100){rect(x-14,y-11,28,3);rect(x-14,y-11,28*q.hp/100,3,enemy)}
  }
  let nearest=null
  for(const o of m.points){
   const d=distance(o,p),color=colors[o.owner]
   if(d<=RADIUS){nearest=o;continue}
   const v=new Vector3(o.x,ground(o.x,o.z)+3.36,o.z).project(cam)
   const offset=(o.x-p.x)*Math.cos(yaw)-(o.z-p.z)*Math.sin(yaw)
   const off=v.z>1||Math.abs(v.x)>.95
   const x=off?(offset<0?36:w-36):clamp(X+v.x*X,36,w-36)
   let y=off?Y*.79:clamp(Y-v.y*Y,144,h-170)
   if(off)y+=o.key==='A'?-36:36
   if(!off&&Math.abs(x-X)<90)y=Math.min(Y-(ads>.75?110:87),y)
   diamond(x,y,14,color);diamond(x,y,12,dark);text(o.key,x,y,16,color)
   text(Math.ceil(d)+' m',x,y+30,12)
  }
  if(nearest){
   const {key,name:n,value,count,owner}=nearest
   const advantage=count[team]-count[1-team]
   const label=advantage===0?'争夺中':advantage>0?(owner===team?'守备中':team?'夺回中':'占领中'):'敌方占优'
   rect(X-137,121,274,46)
   text(key+'  '+n+'    '+label,X-123,141,14,white,'left')
   text(count[0]+'',X+79,141,17,colors[0]);text('/',X+95,141,14);text(count[1]+'',X+111,141,17,colors[1])
   rect(X-137,163,274,4,colors[1]);rect(X-137,163,value*274,4,colors[0])
  }
  a.save();a.translate(X,Y)
  a.shadowColor='#000';a.shadowBlur=3
  if(ads<.7){
   const gap=6+p.gun.spread*182+(p.flash?4:0)
   for(let k=0;k<4;k++){line(0,gap,0,gap+7,white,1.75);a.rotate(Math.PI/2)}
  }
  dot(0,0,ads>.7?2.3:1.6,ads>.7?'#ff4535':white)
  if(marker>0){
   text(confirmed?'击倒':'命中',0,34,15,confirmed?'#ff7645':white)
   a.rotate(Math.PI/4)
   for(let k=0;k<4;k++){line(0,7,0,20,confirmed?'#ff6948':white,2.7);a.rotate(Math.PI/2)}
  }
  a.restore()
  if(hurt>0){
   const grad=a.createRadialGradient(X,Y,Y*.4,X,Y,Math.hypot(X,Y))
   grad.addColorStop(0,'#a7151000');grad.addColorStop(1,'rgba(202,28,13,'+hurt+')')
   rect(0,0,w,h,grad)
  }
  if(now-hurtTime<1.25){
   a.save();a.translate(X,Y);a.rotate(from+yaw)
   a.beginPath();a.arc(0,0,78,-1.94,-1.2);a.strokeStyle='#ff664a';a.lineWidth=5;a.stroke();a.restore()
  }
  const action=p.heal?'治疗中　'+p.heal.toFixed(1):p.reload?'换弹中　'+p.reload.toFixed(1):!ammo.mag?'没有弹药　切换武器':p.shield?'部署保护　'+p.shield.toFixed(1):ammo.mag<=p.gun.mag*.2?'R　换弹':''
  if(action)text(action,X,Y+62,14,white)
  notices.forEach((n,i)=>text(n.text,X,Y+105+i*25,16,accent))
 }
 // Top centre shows ownership, independent progress and the objective timer.
 const time=Math.ceil(m.time)
 rect(X-174,23,348,48)
 text(two(Math.floor(time/60))+':'+two(time%60),X,47,25,time<45?'#ffac86':white)
 if(m.points.length<=2){
  m.points.forEach((o,i)=>{
   const x=X+(i?111:-111)
   text(o.key,x-32,45,23,colors[o.owner])
   text(o.name,x+14,45,12)
   rect(x-53,67,106,4,colors[1]);rect(x-53,67,106*o.value,4,colors[0])
  })
 }else{
  const gap=Math.min(71,(w-120)/m.points.length),start=X-gap*(m.points.length-1)/2
  text('全境征服　'+m.points.filter(o=>o.owner===0).length+'/'+m.points.length,X,30,13,colors[team])
  m.points.forEach((o,i)=>{
   const x=start+i*gap
   text(o.key,x,46,15,colors[o.owner])
   rect(x-gap*.39,61,gap*.78,4,colors[1]);rect(x-gap*.39,61,gap*.78*o.value,4,colors[0])
  })
 }
 const label=m.hold?'全线控制　'+Math.ceil(HOLD-m.hold)+' s':team?'守住当前战线或夺回失地':'推进并保持多数据点'
 rect(X-152,75,304,31);text(label,X,91,14,m.hold?colors[0]:white)
 // North is uphill. The map covers the entire active arena.
 const full=keys.KeyV,scale=full?Math.min((w-65)/412,(h-170)/133):small?1.43:2.18
 const mw=full?412*scale:110*scale,mh=full?133*scale:55*scale,mx=full?X-mw/2:margin,my=full?Y-mh/2:h-margin-mh
 const u=x=>mx+mw/2+((full?-22:p.x)-x)*scale,v=z=>my+mh/2+((full?16.75:p.z)-z)*scale
 rect(mx,my,mw,mh,'#061520ed');a.save();a.beginPath();a.rect(mx,my,mw,mh);a.clip()
 if(!map.radar){
  const t=document.createElement('canvas');t.width=map.width;t.height=map.height
  const b=t.getContext('2d')
  map.base.forEach((on,i)=>{if(!on)return;const q=map.point(i);b.fillStyle=q.z<-16?'#706553':'#496373';b.fillRect(t.width-1-i%map.width,t.height-1-Math.floor(i/map.width),1,1)})
  map.radar=t
 }
 a.drawImage(map.radar,u(184),v(83),412*scale,132.5*scale)
 for(const [x,z,b,d] of [...covers,[59,0,25,2.6]])rect(u(x+b/2),v(z+d/2),b*scale,d*scale,'#b0c3d3a7')
 for(const o of m.points){
  dot(u(o.x),v(o.z),RADIUS*scale,colors[o.owner]+'95')
  text(o.key,u(o.x),v(o.z)-.1,12)
 }
 for(const q of m.players)if(q.hp&&q!==p&&(q.team===team||q.seen>0&&!m.obscured(p,q)))dot(u(q.x),v(q.z),2.65,colors[q.team])
 a.save();a.translate(u(p.x),v(p.z));a.rotate(-yaw)
 a.beginPath();a.moveTo(0,9);a.lineTo(-5,-5);a.lineTo(0,-3);a.lineTo(5,-5);a.closePath()
 a.fillStyle=white;a.fill();a.strokeStyle=dark;a.lineWidth=1;a.stroke();a.restore();a.restore()
 text(m.sector.name+'　 F '+(m.scanCd>0?Math.ceil(m.scanCd)+'s':'扫描')+'　Q '+(m.order<0?'自主':m.points[m.order].key),mx,my-60,13,white,'left')
 rect(mx,my-45,mw,42)
 text(team?'防守方':'进攻方',mx+12,my-23,14,accent,'left')
 text('✚ '+Math.ceil(p.hp),mx+mw-10,my-24,21,p.hp<31?'#ff9477':white,'right')
 if(p.armor)text('甲 '+Math.ceil(p.armor),mx+mw*.51,my-23,13,accent)
 rect(mx,my-6,mw*p.hp/100,3,accent)
 const b=w-margin,r=small?205:265,y=h-margin
 rect(b-r,y-103,r,103)
 rect(b-r,y-103,3,103,accent)
 text(p.gun.name,b-r+17,y-76,17,white,'left')
 text(p.gun.type,b-r+17,y-50,12,sub,'left')
 text(ammo.mag,b-75,y-66,37,ammo.mag<=p.gun.mag*.2?'#ff976b':white,'right')
 text('/ '+ammo.reserve,b-15,y-62,17,sub,'right')
 line(b-r+15,y-33,b-15,y-33,'#ffffff52')
 text('G  '+grenade+' ×'+p.gear,b-r+15,y-17,12,white,'left')
 text(kit==='防弹插板'?'插板  '+Math.ceil(p.armor):'E  '+kit+' ×'+p.kit,b-15,y-17,12,white,'right')
 if(!small){
  text((mute?'已静音　　':'')+'Tab  战绩　　 Esc  暂停',margin,38,13,white,'left')
  feed.forEach((f,i)=>{
   const y=38+i*27
   rect(w-margin-218,y-12,218,24,'#0615209a')
   text(f.by,b-178,y,13,colors[f.team]);text(f.weapon,b-108,y,12,white)
   text(f.victim,b-38,y,13,colors[f.by===f.victim?f.team:1-f.team])
  })
 }
 if(!p.hp){
  rect(0,0,w,h,'#07131f80');rect(X-158,Y-54,316,108)
  text('重新部署　'+Math.ceil(p.respawn)+' s',X,Y-15,25,accent)
  text('击倒 '+p.kills+'　 阵亡 '+p.deaths+'　 夺点 '+p.caps,X,Y+22,14)
 }
 if(keys.Tab){
  rect(0,0,w,h,'#07141eba')
  const bw=Math.min(365,w*.46),dy=Math.min(34,h/15)
  for(const side of [0,1]){
   const x=X+(side?10:-bw-10),top=Y-6*dy
   rect(x,top,bw,12*dy,dark);rect(x,top,bw,3,colors[side])
   text(side?'防守方':'进攻方',x+20,top+dy,17,colors[side],'left')
   for(const [i,n] of ['击倒','阵亡','夺点'].entries())text(n,x+bw*(.57+i*.16),top+dy,13)
   const sorted=m.players.filter(q=>q.team===side).sort((a,b)=>b.kills-a.kills)
   sorted.forEach((q,i)=>{
    const y=top+dy*(2+i)
    if(q===p)rect(x,y-dy*.5,bw,dy,accent+'36')
    text(name(q)+(q.hp?'':'   ×'),x+20,y,14,q.hp?white:sub,'left')
    ;[q.kills,q.deaths,q.caps].forEach((n,k)=>text(n,x+bw*(.57+k*.16),y,15))
   })
  }
 }
}

