const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--use-angle=d3d11']})
try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 await p.addInitScript(()=>{Element.prototype.requestPointerLock=()=>Promise.reject(new Error('denied for test'))})
 await p.goto(require('url').pathToFileURL(path.resolve('Kamakura-FPS.html')).href)
 await p.waitForFunction(()=>window.ready||document.getElementById('loading')?.textContent.includes('失败'),null,{timeout:70000})
 const get=()=>p.evaluate(()=>window.battleState())
 const snap=async f=>p.screenshot({path:'fps/'+f+'.jpg',quality:91})
 fs.writeFileSync('fps/reports/blocks.json',JSON.stringify((await get()).blocks))
 await snap('deploy')
 for(let i=0;i<6;i++){
 await p.selectOption('#mode','sector');await p.selectOption('#zone',{index:i});await p.click('#deploy');await p.waitForTimeout(700)
 const s=await get();console.log(i,s.state,s.time,s.players[0].x);assert.equal(s.players.length,20)
 await snap(i===0?'combat':'reports/zone'+i)
 await p.mouse.move(730,350);await p.mouse.move(806,350);assert.notEqual(s.yaw,(await get()).yaw)
 await p.mouse.down();await p.waitForTimeout(280);await p.mouse.up();await p.keyboard.press('q');await p.keyboard.press('f')
 if(i===1){await p.keyboard.down('v');await snap('reports/map');await p.keyboard.up('v')}
 await p.keyboard.press('Escape');await p.click('#back')
 }
 await p.selectOption('#mode','conquest');await p.click('#deploy');await p.waitForTimeout(700)
 const conquest=await get();assert.equal(conquest.players.length,20);assert.equal(conquest.points.length,7)
 await snap('reports/conquest')
 await p.keyboard.press('Escape');await p.click('#back')
 await p.selectOption('#mode','campaign');await p.click('#deploy');await p.waitForTimeout(700)
 const campaign=await get();assert.equal(campaign.points.length,2)
 await p.keyboard.press('e');await p.waitForTimeout(220)
 assert.equal((await get()).players[0].vehicle,0);await snap('reports/campaign-vehicle')
 assert.equal(errors.length,0);console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


