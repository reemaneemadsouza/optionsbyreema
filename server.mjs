import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'

import serverEntrypoint from './dist/server/server.js'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const CLIENT_DIR = join(__dirname, 'dist', 'client')
const PORT = Number(process.env.PORT || 5000)
const HOST = process.env.HOST || '0.0.0.0'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

async function serveStatic(pathname) {
  const safe = normalize(pathname).replace(/^([.][.][/\\])+/, '')
  const filePath = join(CLIENT_DIR, safe)
  if (!filePath.startsWith(CLIENT_DIR)) return null
  try {
    const s = await stat(filePath)
    if (!s.isFile()) return null
    const data = await readFile(filePath)
    const type = MIME[extname(filePath).toLowerCase()] || 'application/octet-stream'
    return { data, type }
  } catch {
    return null
  }
}

function nodeReqToWebRequest(req) {
  const protocol = 'http'
  const host = req.headers.host || `${HOST}:${PORT}`
  const url = new URL(req.url || '/', `${protocol}://${host}`)
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) v.forEach((vv) => headers.append(k, vv))
    else if (v != null) headers.set(k, String(v))
  }
  const init = { method: req.method, headers }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = Readable.toWeb(req)
    init.duplex = 'half'
  }
  return new Request(url.toString(), init)
}

async function sendWebResponse(res, webRes) {
  res.statusCode = webRes.status
  webRes.headers.forEach((value, key) => {
    res.setHeader(key, value)
  })
  if (webRes.body) {
    const reader = webRes.body.getReader()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      res.write(value)
    }
  }
  res.end()
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`)
    const pathname = url.pathname

    if (req.method === 'GET' || req.method === 'HEAD') {
      if (pathname !== '/' && !pathname.startsWith('/api/')) {
        const file = await serveStatic(pathname)
        if (file) {
          res.statusCode = 200
          res.setHeader('content-type', file.type)
          if (pathname.startsWith('/assets/')) {
            res.setHeader('cache-control', 'public, max-age=31536000, immutable')
          }
          res.end(file.data)
          return
        }
      }
    }

    const webReq = nodeReqToWebRequest(req)
    const webRes = await serverEntrypoint.fetch(webReq)
    await sendWebResponse(res, webRes)
  } catch (err) {
    console.error('Request handler error:', err)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('content-type', 'text/plain')
    }
    res.end('Internal Server Error')
  }
})

server.listen(PORT, HOST, () => {
  console.log(`TradeIQ Pro production server listening on http://${HOST}:${PORT}`)
})
