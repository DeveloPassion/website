// Static server for the mockups: bun serve.mjs  ->  http://localhost:8377/
import { file } from 'bun'
const root = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
Bun.serve({ port: 8377, fetch(req) { const p = decodeURIComponent(new URL(req.url).pathname); return new Response(file(root + (p === '/' ? '/index.html' : p))) } })
console.log('http://localhost:8377/')
