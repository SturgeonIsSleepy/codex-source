// Share the district, lighting, local audio and HDR pipeline with the walk.
const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
module.exports=()=>{
 const walk=read('10-walk.part')
 const game=read('fps/game.part')
 const imports=/^import .+$/gm
 function section(from,to){
  const a=walk.indexOf(from),b=walk.indexOf(to,a+1)
  if(a<0||b<=a)throw Error('Missing shared scene section '+from)
  return walk.slice(a,b)
 }
 return [
  ...game.match(imports),
  ...fs.readdirSync('.').filter(f=>/^0[1-9]-.*\.part$/.test(f)).sort().map(read),
  section('// Synthesized local ambience','function sound()'),
  section('let envRT=', 'let renderStats='),
  game.replace(imports,'')
 ].join('\n')
}

