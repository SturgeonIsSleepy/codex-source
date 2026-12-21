import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arena,capture,createMatch,distance,RADIUS,HOLD,weapons} from './match.mjs'
import {freshCampaign,completeChapter,campaignComplete} from './campaign.mjs'

const map=arena()
function round(team=0,weapon=0,grenade=0,kit=0){
 let seed=1752
 return createMatch(map,team,{weapon,grenade,kit},()=>{},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
}
function advance(m,s,input){
 for(let k=0;k<Math.round(s*60);k++)m.tick(1/60,input)
}
function empty(m){
 for(const p of m.players)if(!p.human){p.hp=0;p.respawn=900}
}
test('Exactly 10 per side with one player on the chosen side',()=>{
 for(const team of [0,1]){
  const m=round(team)
  assert.equal(m.me.team,team)
  assert.equal(m.players.filter(p=>p.human).length,1)
  for(const s of [0,1])assert.equal(m.players.filter(p=>p.team===s&&map.free(p.x,p.z)).length,10)
 }
})
test('Both squads can reach both objectives around cover',()=>{
 for(const side of [0,1]){
  const m=round(side)
  for(const p of m.players)if(p.team!==side){p.hp=0;p.respawn=900}
  advance(m,16)
  for(const p of m.players.filter(p=>p.team===side&&!p.human)){
   assert(distance(p,m.points[p.goal])<RADIUS,'stranded bot '+p.id)
  }
 }
})
test('Contests, recapture, hold reset, victory and clock expiry',()=>{
 const m=round();empty(m)
 const [a,b]=m.points
 const enter=(p,o)=>Object.assign(p,{hp:100,x:o.x,z:o.z})
 enter(m.me,a);enter(m.players[10],a);capture(m,7);assert.equal(a.value,0)
 m.players[10].hp=0;capture(m,6);assert.equal(a.owner,0)
 enter(m.me,b);capture(m,6);assert.equal(b.owner,0)
 enter(m.players[10],a);capture(m,6)
 assert.equal(a.owner,1);assert.equal(m.hold,0);assert.equal(m.players[10].caps,1)
 m.players[10].hp=0;enter(m.me,a);capture(m,6)
 assert.equal(m.winner,null);capture(m,HOLD);assert.equal(m.winner,0)
 const d=round(1);d.time=1;capture(d,1);assert.equal(d.winner,1)
})
test('All primary weapons fire, reload, and switch to a loaded pistol',()=>{
 for(let i=0;i<5;i++){
  const m=round(0,i);empty(m)
  advance(m,.4);m.tick(.02,{fire:true})
  const a=m.me.ammo[0]
  assert.equal(a.mag,weapons[i].mag-1)
  m.reload();advance(m,4);assert.equal(a.mag,weapons[i].mag);assert.equal(a.reserve,weapons[i].reserve-1)
  m.switchTo(1);assert.equal(m.me.gun.id,5);assert.equal(m.me.ammo[1].mag,15)
 }
})
test('Walls block shots, low cover allows standing fire, hit kills and respawns',()=>{
 const m=round(0,3);empty(m)
 const q=m.players[10],p=m.me
 Object.assign(p,{x:-30,z:-10})
 Object.assign(q,{hp:100,x:-20,z:-10})
 advance(m,2.2)
 Object.assign(q,{x:-20,z:-10,shield:0,cooldown:99})
 m.tick(.01,{fire:true,aim:true,yaw:-Math.PI/2})
 assert.equal(q.hp,100)
 Object.assign(p,{x:-22,z:-10,cooldown:0})
 m.tick(.01,{fire:true,aim:true,yaw:-Math.PI/2})
 assert.equal(q.hp,0);assert.equal(p.kills,1)
 advance(m,8);assert(q.hp>0)
 assert.equal(map.trace({x:-9,z:-12},{x:-5,z:-12},1.59,1.59),1)
 assert(map.trace({x:-9,z:-12},{x:-5,z:-12},1,1)<1)
})
test('Smoke cuts sight and expires, frag can damage thrower, kits have distinct effects',()=>{
 const m=round(0,1,1);empty(m);advance(m,.5)
 m.toss(-Math.PI/2,0);advance(m,2.5)
 assert.equal(m.clouds.length,1);assert(m.obscured(m.me,m.clouds[0]))
 advance(m,10);assert.equal(m.clouds.length,0)
 m.me.hp=35;m.use();advance(m,1.5);assert.equal(m.me.hp,100);assert.equal(m.me.kit,1)
 const a=round(0,0,0,1);empty(a);assert.equal(a.me.armor,45)
 advance(a,2.2);a.toss(0,-1.4);advance(a,1.8);assert(a.me.armor<45)
 const r=round(0,0,0,2);r.me.ammo[0].reserve=10;r.use();assert.equal(r.me.ammo[0].reserve,150)
})
test('Full-map conquest loads every sector objective',()=>{
 const m=round(0);const c=round(0);
 c.sector=conquest;assert.equal(conquest.points.length,7);assert(conquest.points.some(o=>o.name.includes('阶梯')))
})
test('Campaign progress unlocks chapters in order',()=>{
 const storage={data:new Map(),getItem(k){return this.data.get(k)||null},setItem(k,v){this.data.set(k,v)}}
 let state=freshCampaign();state=completeChapter(state,0,{kills:4},storage)
 assert.equal(state.current,1);assert.deepEqual(state.cleared,[0]);assert.equal(campaignComplete(state),false)
 state=completeChapter(state,5,{kills:8},storage)
 assert(state.cleared.includes(5));assert.equal(state.current,6)
})
test('Vehicles can be entered, driven and exited',()=>{
 const m=round(0);const v=m.vehicles[0]
 Object.assign(m.me,{x:v.x,z:v.z})
 m.use();assert.equal(m.me.vehicle,v.id);const before=m.me.x
 m.tick(.2,{dx:1,dz:0,yaw:m.me.yaw,vehicle:true});assert.notEqual(m.me.x,before)
 m.use();assert.equal(m.me.vehicle,null);assert.equal(v.driver,null)
})
test('Destructible cover is removed from the navigation grid',()=>{
 const cover=map.geometry.find(o=>o.hp);assert(cover)
 assert.equal(map.damage(cover,cover.hp+1),true);assert.equal(cover.alive,false)
})

test('An unattended round finishes and freezes; a rematch starts clean',()=>{
 const m=round(1)
 advance(m,301)
 assert([0,1].includes(m.winner))
 assert(m.players.some(p=>p.kills>0))
 assert(m.players.some(p=>p.deaths>0))
 assert(m.players.some(p=>p.caps>0))
 const finalTime=m.time
 advance(m,1,{fire:true})
 assert.equal(m.time,finalTime)
 const next=round(1)
 assert.equal(next.winner,null);assert.equal(next.hold,0)
 assert(next.players.every(p=>p.kills===0&&p.deaths===0&&p.caps===0))
 assert(next.points.every(o=>o.owner===1))
})

import {conquest} from './operations.mjs'


