import { build } from 'esbuild'
import { rmSync, cpSync, readdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
rmSync('dist', { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  outfile: 'dist/hollow.js',
  target: 'es2021',
  minify: true,
  legalComments: 'eof',
  define: { __QA__: String(process.env.HK_QA === '1') },
})
let files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => './' + (d.parentPath + '/' + d.name).replaceAll('\\', '/').split('dist/').pop())
  .sort()
let hash = createHash('sha256')
for (let f of files) hash.update(readFileSync('dist/' + f))
if (existsSync('tools/sw-template.js'))
  writeFileSync(
    'dist/sw.js',
    readFileSync('tools/sw-template.js', 'utf8')
      .replace('%HASH%', hash.digest('hex').slice(0, 14))
      .replace("['__FILES__']", JSON.stringify(['./', ...files])),
  )
console.log('Static client', files.length, 'files')
