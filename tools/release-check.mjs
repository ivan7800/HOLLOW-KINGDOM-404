import assert from 'node:assert/strict'
import { readFileSync as read, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const pkg=JSON.parse(read('package.json','utf8')),lock=JSON.parse(read('package-lock.json','utf8'))
assert.equal(pkg.version,lock.version)
assert.equal(pkg.version,lock.packages[''].version)
assert.deepEqual(pkg.dependencies,lock.packages[''].dependencies)
for(const name of Object.keys(pkg.dependencies)){
 const p=lock.packages['node_modules/'+name]
 assert.equal(p.version,pkg.dependencies[name])
 assert.ok(p.integrity?.startsWith('sha512-'))
 assert.ok(p.license)
}
const portable='release/HOLLOW-KINGDOM-404-v'+pkg.version+'.html'
const files=['dist/index.html','dist/hollow.js','dist/sw.js','dist/style.css','dist/THREE-LICENSE.txt','dist/fonts/cinzel-LICENSE.txt','dist/fonts/eb-garamond-LICENSE.txt','dist/fonts/inter-LICENSE.txt',portable]
for(const f of files)assert.ok(read(f).length>0,f)
const page=read(files[0],'utf8'),offline=read(portable,'utf8')
assert.ok(page.includes('Content-Security-Policy')&&page.includes("script-src 'self'"))
assert.ok(offline.includes("default-src 'none'")&&offline.includes('third-party-licenses'))
assert.ok(offline.includes('window.__HK_PORTABLE__=true'))
assert.ok(!offline.includes('<script defer src='))
assert.ok(!read('dist/sw.js','utf8').includes('%HASH%'))
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)])}
const entries=[...walk('dist'),portable].sort().map(path=>{
 const bytes=read(path)
 return {path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
})
mkdirSync('qa',{recursive:true})
writeFileSync('qa/release-manifest.json',JSON.stringify({version:pkg.version,commit:process.env.GITHUB_SHA||null,entries},null,2)+'\n')
console.log('Release integrity:',entries.length,'files; version',pkg.version)
