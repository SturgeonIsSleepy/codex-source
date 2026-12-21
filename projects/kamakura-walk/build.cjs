const fs=require('fs'),es=require('esbuild')
const fps=process.argv.includes('--fps')
let source=fps?require('./fps/entry.cjs')():fs.readFileSync('main.js','utf8')
source=source.replace('const {sin','async function main(){const {sin')+'\n}main().catch(e=>{console.error(e);document.getElementById("loading").textContent="载入失败 · "+e.message})'
let out=es.buildSync({stdin:{contents:source,resolveDir:__dirname},bundle:true,write:false,minify:true,target:'es2022',legalComments:'inline'}).outputFiles[0].text
let pack={}
for(let s of ['qwantani_late_afternoon_puresky','kloofendal_48d_partly_cloudy_puresky','asphalt_02','asphalt_06','concrete_wall_004','concrete_block_wall','gravel_stones','coast_sand_02','white_plaster_02','grey_roof_tiles','concrete_floor_02','leafy_grass','bark_brown_01']){
 for(let ext of ['','-n']){
 if(!source.includes("'"+s+"'")||ext&& !['asphalt_02','asphalt_06','concrete_wall_004','concrete_block_wall','gravel_stones','concrete_floor_02'].includes(s))continue
 pack[s+ext]='data:image/jpeg;base64,'+fs.readFileSync('public/assets/'+s+ext+'.jpg').toString('base64')
 }}
for(let f of ["black-sedan-car","blue-minivan","compact-boxy-minivan","japanese-kei-car","japanese-kei-truck","chinese-woman-in-casual-clothes","korean-man-in-casual-clothes","japanese-woman-in-casual-clothes","man-in-jeans","woman-in-long-skirt","man-in-polo-shirt","student-with-backpack","tourist-with-camera","shrub_03","shrub_04","grass_medium_01","periwinkle_plant","weed_plant_02"])pack[f+'.glb']='data:model/gltf-binary;base64,'+fs.readFileSync('public/assets/'+f+'.glb').toString('base64')
for(let s of ['concrete_pavement_02','concrete_wall_007','tree_small_02'])for(let t of ['',s==='tree_small_02'?'-a':'-n'])pack[s+t]='data:image/jpeg;base64,'+fs.readFileSync('public/assets/'+s+t+'.jpg').toString('base64')
for(let f of ['rock_04','rock_boulder_dry','mossy_rock','rock_06'])for(let suffix of ['','-n','-h'])pack[f+suffix]='data:image/jpeg;base64,'+fs.readFileSync('public/assets/'+f+suffix+'.jpg').toString('base64')
if(fs.existsSync('public/assets/lighting.bin'))pack.light=fs.readFileSync('public/assets/lighting.bin').toString('base64')
if(fps) for(const key of Object.keys(pack)) if(/(woman|man-|student|tourist)/.test(key)) delete pack[key]
if(fps)for(const name of fs.readdirSync('fps/assets')){
 if(!/\.(glb|wav)$/.test(name)||name.includes('helicopter'))continue
 pack[name]='data:'+(name.endsWith('.wav')?'audio/wav':'model/gltf-binary')+';base64,'+fs.readFileSync('fps/assets/'+name).toString('base64')
}
fs.writeFileSync(fps?'Kamakura-FPS.html':'Kamakura.html',fs.readFileSync(fps?'fps/game.html':'template.html','utf8').replace('</head>',()=>'<\x21--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n--></head>').replace('PACKED',()=>JSON.stringify(pack)).replace('BUNDLE',()=>out.replaceAll('</script','<\\/script')))


