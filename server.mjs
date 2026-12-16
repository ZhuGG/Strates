import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'}
createServer(async (req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html'
  try {
    if (!/^(assets\/(audio\/)?)?[\w-]+\.\w+$/.test(path) || !mime[extname(path)]) throw Error()
    const bytes=await readFile(new URL(path,import.meta.url))
    res.writeHead(200,{'Content-Type':mime[extname(path)]}).end(bytes)
  } catch { res.writeHead(404).end() }
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
