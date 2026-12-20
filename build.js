import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
const source=p=>read(p,'utf8')
const cfg=JSON.parse(source('iuiu.config.json'))
const sdk=source('node_modules/@iuiu-game/sdk/dist/index.js')
const bundle=[
 'const createGameClient=(()=>{'+sdk.slice(0,sdk.lastIndexOf('export {'))+'\nreturn createGameClient})();',
 source('game.js').replace(/^export /gm,''),
 'const {draw,icon}=(()=>{'+source('art.js').replace(/^export /gm,'')+'\nreturn {draw,icon}})();',
 source('client.js').replace(/^import .*$/gm,'').replace('/* PUBLIC_CONFIG */{}',JSON.stringify(cfg))
].join('\n')
new Function(bundle)
mkdirSync('dist',{recursive:true})
write('dist/index.html',source('index.html').replace('/* APP */',()=>bundle.replace(/<\/script/gi,'<\\/script')))
console.log('Built Cart Clash • '+Math.ceil(Buffer.byteLength(bundle)/1024)+' KiB JS')
