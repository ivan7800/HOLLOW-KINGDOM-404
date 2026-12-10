import { fileURLToPath } from 'node:url'
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
const prefix = '/HOLLOW-KINGDOM-404/'
export function serve(port = 8080, root = resolve('dist')) {
  return http
    .createServer(async (req, res) => {
      try {
        let file = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
        if (file.startsWith(prefix)) file = file.slice(prefix.length)
        if (file.endsWith('/') || !file) file += 'index.html'
        let path = resolve(root, file.replace(/^\/+/, ''))
        if (!path.startsWith(root + sep)) throw Error()
        let data = await readFile(path)
        res.writeHead(200, {
          'Content-Type':
            {
              '.js': 'text/javascript',
              '.css': 'text/css',
              '.html': 'text/html',
              '.png': 'image/png',
              '.woff2': 'font/woff2',
              '.svg': 'image/svg+xml',
              '.webmanifest': 'application/manifest+json',
            }[extname(path)] || 'text/plain',
          'Cache-Control': 'no-cache',
        })
        res.end(data)
      } catch {
        res.writeHead(404)
        res.end('404')
      }
    })
    .listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + prefix))
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(Number(process.env.PORT) || 8080)
