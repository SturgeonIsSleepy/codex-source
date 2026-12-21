const fs=require("fs")
const files=fs.readdirSync('.').filter(f=>/^\d\d-.*\.part$/.test(f)).sort()
fs.writeFileSync('main.js',files.map(f=>fs.readFileSync(f,'utf8')).join('\n'))
require('./build.cjs')

